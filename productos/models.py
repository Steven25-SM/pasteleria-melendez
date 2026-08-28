from django.db import models
from django.core.exceptions import ValidationError
from django.contrib.auth.models import User

class Categoria(models.Model):
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True)
    imagen = models.ImageField(upload_to='categorias/', null=True, blank=True)
    
    class Meta:
        verbose_name_plural = "Categorías"
    
    def __str__(self):
        return self.nombre

class Producto(models.Model):
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    categoria = models.ForeignKey(Categoria, on_delete=models.CASCADE, related_name='productos')
    imagen = models.ImageField(upload_to='productos/', null=True, blank=True)
    stock = models.IntegerField(default=0)
    peso = models.CharField(max_length=50, blank=True)
    tiempo_preparacion = models.CharField(max_length=50, blank=True)
    ingredientes = models.TextField(blank=True)
    disponible = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    
    # Campos para promociones
    en_oferta = models.BooleanField(default=False)
    porcentaje_descuento = models.IntegerField(default=0, help_text="Porcentaje de descuento (0-100)")
    destacado = models.BooleanField(default=False, help_text="Producto destacado en la página principal")
    
    def __str__(self):
        return self.nombre
    
    class Meta:
        ordering = ['-fecha_creacion']
    
    @property
    def precio_con_descuento(self):
        if self.en_oferta and self.porcentaje_descuento > 0:
            descuento = self.precio * (self.porcentaje_descuento / 100)
            return self.precio - descuento
        return self.precio
    
    @property
    def ahorro(self):
        if self.en_oferta and self.porcentaje_descuento > 0:
            return self.precio * (self.porcentaje_descuento / 100)
        return 0


class Carrito(models.Model):
    session_key = models.CharField(max_length=255, unique=True, null=True, blank=True)
    usuario = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='carritos')
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Carrito"
        verbose_name_plural = "Carritos"

    def __str__(self):
        if self.usuario:
            return f"Carrito de {self.usuario.username}"
        return f"Carrito {self.id}"

    
    @property
    def cantidad_total_items(self):
        return sum(item.cantidad for item in self.items.all())
    
    @property
    def total(self):
        return sum(item.subtotal for item in self.items.all())


class ItemCarrito(models.Model):
    carrito = models.ForeignKey(Carrito, on_delete=models.CASCADE, related_name='items')
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    cantidad = models.IntegerField(default=1)
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2)
    fecha_agregado = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Item del Carrito"
        verbose_name_plural = "Items del Carrito"
        unique_together = ['carrito', 'producto']
    
    def __str__(self):
        return f"{self.cantidad}x {self.producto.nombre}"
    
    @property
    def subtotal(self):
        return self.precio_unitario * self.cantidad
    
    def clean(self):
        # Validar stock disponible
        if self.cantidad > self.producto.stock:
            raise ValidationError(f'Stock insuficiente. Disponible: {self.producto.stock}')
        
        # Validar cantidad mínima
        if self.cantidad < 1:
            raise ValidationError('La cantidad debe ser al menos 1')
        
        # Validar que el producto esté disponible
        if not self.producto.disponible:
            raise ValidationError('Este producto no está disponible')
    
    def save(self, *args, **kwargs):
        # Guardar el precio actual del producto al momento de agregar
        if not self.precio_unitario:
            self.precio_unitario = self.producto.precio
        
        self.clean()
        super().save(*args, **kwargs)


# NUEVOS MODELOS PARA ÓRDENES/COMPRAS
class Orden(models.Model):
    ESTADO_CHOICES = [
        ('pendiente', 'Pendiente'),
        ('pagado', 'Pagado'),
        ('procesando', 'Procesando'),
        ('enviado', 'Enviado'),
        ('entregado', 'Entregado'),
        ('cancelado', 'Cancelado'),
    ]
    
    usuario = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ordenes')
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='pendiente')
    
    # Información de envío
    nombre_completo = models.CharField(max_length=200)
    email = models.EmailField()
    telefono = models.CharField(max_length=20)
    direccion = models.TextField()
    ciudad = models.CharField(max_length=100)
    codigo_postal = models.CharField(max_length=10)
    
    # Información de pago
    total = models.DecimalField(max_digits=10, decimal_places=2)
    metodo_pago = models.CharField(max_length=50, default='stripe')
    stripe_payment_intent_id = models.CharField(max_length=255, blank=True, null=True)
    
    # Notas adicionales
    notas = models.TextField(blank=True)
    
    class Meta:
        verbose_name = "Orden"
        verbose_name_plural = "Órdenes"
        ordering = ['-fecha_creacion']
    
    def __str__(self):
        return f"Orden #{self.id} - {self.usuario.username} - {self.estado}"


class ItemOrden(models.Model):
    orden = models.ForeignKey(Orden, on_delete=models.CASCADE, related_name='items')
    producto = models.ForeignKey(Producto, on_delete=models.PROTECT)
    cantidad = models.IntegerField()
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2)
    
    class Meta:
        verbose_name = "Item de Orden"
        verbose_name_plural = "Items de Orden"
    
    def __str__(self):
        return f"{self.cantidad}x {self.producto.nombre}"
    
    @property
    def subtotal(self):
        return self.precio_unitario * self.cantidad