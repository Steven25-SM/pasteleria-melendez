from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import Categoria, Producto, Carrito, ItemCarrito, Orden, ItemOrden

class CategoriaSerializer(serializers.ModelSerializer):
    productos_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'descripcion', 'imagen', 'productos_count']
    
    def get_productos_count(self, obj):
        return obj.productos.filter(disponible=True).count()

class ProductoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    precio_con_descuento = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    ahorro = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = Producto
        fields = [
            'id', 'nombre', 'descripcion', 'precio', 'categoria', 
            'categoria_nombre', 'imagen', 'stock', 'peso', 
            'tiempo_preparacion', 'ingredientes', 'disponible',
            'en_oferta', 'porcentaje_descuento', 'precio_con_descuento', 
            'ahorro', 'destacado'
        ]

class ProductoDetalleSerializer(serializers.ModelSerializer):
    categoria = CategoriaSerializer(read_only=True)
    
    class Meta:
        model = Producto
        fields = '__all__'


# Serializers para Carrito
class ProductoCarritoSerializer(serializers.ModelSerializer):
    """Serializer simplificado de Producto para el carrito"""
    imagen = serializers.SerializerMethodField()
    
    class Meta:
        model = Producto
        fields = ['id', 'nombre', 'precio', 'imagen', 'stock', 'disponible']
    
    def get_imagen(self, obj):
        """Retornar URL completa de la imagen"""
        if obj.imagen:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.imagen.url)
            return obj.imagen.url
        return None


class ItemCarritoSerializer(serializers.ModelSerializer):
    producto = ProductoCarritoSerializer(read_only=True)
    producto_id = serializers.IntegerField(write_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = ItemCarrito
        fields = ['id', 'producto', 'producto_id', 'cantidad', 'precio_unitario', 'subtotal']
        read_only_fields = ['precio_unitario']
    
    def validate_cantidad(self, value):
        if value < 1:
            raise serializers.ValidationError("La cantidad debe ser al menos 1")
        return value
    
    def validate(self, data):
        # Validar stock al crear o actualizar
        producto_id = data.get('producto_id') or (self.instance.producto.id if self.instance else None)
        cantidad = data.get('cantidad', 1)
        
        try:
            producto = Producto.objects.get(id=producto_id)
        except Producto.DoesNotExist:
            raise serializers.ValidationError("El producto no existe")
        
        if not producto.disponible:
            raise serializers.ValidationError("Este producto no está disponible")
        
        if cantidad > producto.stock:
            raise serializers.ValidationError(
                f"Stock insuficiente. Disponible: {producto.stock}"
            )
        
        return data


class CarritoSerializer(serializers.ModelSerializer):
    items = ItemCarritoSerializer(many=True, read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    cantidad_total_items = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Carrito
        fields = ['id', 'items', 'total', 'cantidad_total_items', 'fecha_creacion', 'fecha_actualizacion']


# NUEVOS SERIALIZERS PARA AUTENTICACIÓN Y ÓRDENES

class UserSerializer(serializers.ModelSerializer):
    """Serializer para información básica del usuario"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['id']


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer para registro de nuevos usuarios"""
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password2']
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Las contraseñas no coinciden"})
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer para login"""
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class ItemOrdenSerializer(serializers.ModelSerializer):
    """Serializer para items de una orden con información completa del producto."""
    producto = ProductoCarritoSerializer(read_only=True)  # ← OBJETO COMPLETO
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = ItemOrden
        fields = ['id', 'producto', 'cantidad', 'precio_unitario', 'subtotal']
    
    def get_producto_imagen(self, obj):
        if obj.producto.imagen:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.producto.imagen.url)
            return obj.producto.imagen.url
        return None


class OrdenSerializer(serializers.ModelSerializer):
    """Serializer para crear una orden"""
    items = ItemOrdenSerializer(many=True, read_only=True)
    usuario_nombre = serializers.CharField(source='usuario.username', read_only=True)
    
    class Meta:
        model = Orden
        fields = [
            'id', 'usuario', 'usuario_nombre', 'fecha_creacion', 'estado',
            'nombre_completo', 'email', 'telefono', 'direccion', 'ciudad', 'codigo_postal',
            'total', 'metodo_pago', 'notas', 'items'
        ]
        read_only_fields = ['id', 'fecha_creacion', 'usuario']


class CrearOrdenSerializer(serializers.Serializer):
    """Serializer para crear una nueva orden desde el carrito"""
    nombre_completo = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    telefono = serializers.CharField(max_length=20)
    direccion = serializers.CharField()
    ciudad = serializers.CharField(max_length=100)
    codigo_postal = serializers.CharField(max_length=10)
    notas = serializers.CharField(required=False, allow_blank=True)