from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import Categoria, Producto, Carrito, ItemCarrito
from .serializers import (
    CategoriaSerializer, ProductoSerializer, ProductoDetalleSerializer,
    CarritoSerializer, ItemCarritoSerializer
)

class CategoriaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    
    @action(detail=True, methods=['get'])
    def productos(self, request, pk=None):
        """Obtener todos los productos de una categoría"""
        categoria = self.get_object()
        productos = categoria.productos.filter(disponible=True)
        serializer = ProductoSerializer(productos, many=True, context={'request': request})
        return Response(serializer.data)

class ProductoViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Producto.objects.filter(disponible=True)
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nombre', 'descripcion', 'categoria__nombre']
    ordering_fields = ['precio', 'fecha_creacion', 'nombre']
    ordering = ['-fecha_creacion']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductoDetalleSerializer
        return ProductoSerializer
    
    @action(detail=False, methods=['get'])
    def destacados(self, request):
        """Obtener productos destacados (los primeros 8)"""
        productos = self.queryset[:8]
        serializer = self.get_serializer(productos, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def recomendados(self, request, pk=None):
        """
        Obtener productos recomendados basados en el producto actual
        - Misma categoría
        - Destacados
        - Excluyendo el producto actual
        """
        producto_actual = self.get_object()
        
        # Productos de la misma categoría (máximo 3)
        misma_categoria = Producto.objects.filter(
            categoria=producto_actual.categoria,
            disponible=True
        ).exclude(id=producto_actual.id).order_by('-destacado', '-fecha_creacion')[:3]
        
        # Si no hay suficientes, complementar con destacados
        if misma_categoria.count() < 3:
            adicionales = Producto.objects.filter(
                disponible=True,
                destacado=True
            ).exclude(
                id=producto_actual.id
            ).exclude(
                id__in=[p.id for p in misma_categoria]
            )[:3 - misma_categoria.count()]
            
            productos_recomendados = list(misma_categoria) + list(adicionales)
        else:
            productos_recomendados = misma_categoria
        
        serializer = self.get_serializer(productos_recomendados, many=True)
        return Response(serializer.data)


@method_decorator(csrf_exempt, name='dispatch')
class CarritoViewSet(viewsets.ViewSet):
    """
    ViewSet para gestionar el carrito de compras
    """
    
    def _get_or_create_carrito(self, request):
        # Si el usuario está autentificado → carrito por usuario
        if request.user.is_authenticated:
            carrito, _ = Carrito.objects.get_or_create(usuario=request.user)
            return carrito

        # Caso contrario → carrito por sesión
        if not request.session.session_key:
            request.session.create()

        session_key = request.session.session_key
        carrito, _ = Carrito.objects.get_or_create(session_key=session_key)
        return carrito

    
    def list(self, request):
        """GET /api/carrito/ - Obtener el carrito actual"""
        carrito = self._get_or_create_carrito(request)
        serializer = CarritoSerializer(carrito, context={'request': request})
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def add_item(self, request):
        """POST /api/carrito/add_item/ - Agregar producto al carrito"""
        carrito = self._get_or_create_carrito(request)
        
        producto_id = request.data.get('producto_id')
        cantidad = request.data.get('cantidad', 1)
        
        if not producto_id:
            return Response(
                {'error': 'producto_id es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            producto = Producto.objects.get(id=producto_id)
        except Producto.DoesNotExist:
            return Response(
                {'error': 'Producto no encontrado'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Verificar si el producto ya está en el carrito
        item_existente = ItemCarrito.objects.filter(
            carrito=carrito,
            producto=producto
        ).first()
        
        if item_existente:
            # Actualizar cantidad
            nueva_cantidad = item_existente.cantidad + int(cantidad)
            
            if nueva_cantidad > producto.stock:
                return Response(
                    {'error': f'Stock insuficiente. Disponible: {producto.stock}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            item_existente.cantidad = nueva_cantidad
            item_existente.save()
            serializer = ItemCarritoSerializer(item_existente)
        else:
            # Crear nuevo item
            serializer = ItemCarritoSerializer(data={
                'producto_id': producto_id,
                'cantidad': cantidad
            })
            
            if serializer.is_valid():
                serializer.save(
                    carrito=carrito,
                    precio_unitario=producto.precio
                )
            else:
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        # Devolver carrito actualizado
        carrito_serializer = CarritoSerializer(carrito, context={'request': request})
        return Response(carrito_serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['patch'])
    def update_item(self, request):
        """PATCH /api/carrito/update_item/ - Actualizar cantidad de un item"""
        item_id = request.data.get('item_id')
        cantidad = request.data.get('cantidad')
        
        if not item_id or cantidad is None:
            return Response(
                {'error': 'item_id y cantidad son requeridos'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            item = ItemCarrito.objects.get(id=item_id)
        except ItemCarrito.DoesNotExist:
            return Response(
                {'error': 'Item no encontrado'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = ItemCarritoSerializer(item, data={'cantidad': cantidad}, partial=True)
        
        if serializer.is_valid():
            serializer.save()
            carrito_serializer = CarritoSerializer(item.carrito, context={'request': request})
            return Response(carrito_serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['delete'])
    def remove_item(self, request):
        """DELETE /api/carrito/remove_item/ - Eliminar un item del carrito"""
        item_id = request.query_params.get('item_id')
        
        if not item_id:
            return Response(
                {'error': 'item_id es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            item = ItemCarrito.objects.get(id=item_id)
            carrito = item.carrito
            item.delete()
            
            carrito_serializer = CarritoSerializer(carrito, context={'request': request})
            return Response(carrito_serializer.data)
        except ItemCarrito.DoesNotExist:
            return Response(
                {'error': 'Item no encontrado'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['delete'])
    def clear(self, request):
        """DELETE /api/carrito/clear/ - Vaciar el carrito"""
        carrito = self._get_or_create_carrito(request)
        carrito.items.all().delete()
        
        carrito_serializer = CarritoSerializer(carrito, context={'request': request})
        return Response(carrito_serializer.data)