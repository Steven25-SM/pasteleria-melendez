from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from .models import Orden, ItemOrden, Carrito, Producto
from .serializers import OrdenSerializer, CrearOrdenSerializer
import stripe
from django.conf import settings

stripe.api_key = settings.STRIPE_SECRET_KEY


class OrdenViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para gestionar órdenes/compras
    """
    serializer_class = OrdenSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Solo mostrar órdenes del usuario autenticado
        return Orden.objects.filter(usuario=self.request.user)
    
    @action(detail=False, methods=['post'])
    def crear_orden(self, request):
        """
        POST /api/ordenes/crear_orden/
        Crea una orden desde el carrito actual
        """
        serializer = CrearOrdenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            # Obtener carrito del usuario
            carrito = Carrito.objects.filter(usuario=request.user).first()
            
            if not carrito or not carrito.items.exists():
                return Response({
                    'error': 'El carrito está vacío'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Crear orden dentro de una transacción
            with transaction.atomic():
                # Crear la orden
                orden = Orden.objects.create(
                    usuario=request.user,
                    nombre_completo=serializer.validated_data['nombre_completo'],
                    email=serializer.validated_data['email'],
                    telefono=serializer.validated_data['telefono'],
                    direccion=serializer.validated_data['direccion'],
                    ciudad=serializer.validated_data['ciudad'],
                    codigo_postal=serializer.validated_data['codigo_postal'],
                    notas=serializer.validated_data.get('notas', ''),
                    total=carrito.total,
                    estado='pendiente'
                )
                
                # Crear items de la orden desde el carrito
                for item_carrito in carrito.items.all():
                    # Verificar stock
                    if item_carrito.cantidad > item_carrito.producto.stock:
                        raise Exception(f'Stock insuficiente para {item_carrito.producto.nombre}')
                    
                    # Crear item de orden
                    ItemOrden.objects.create(
                        orden=orden,
                        producto=item_carrito.producto,
                        cantidad=item_carrito.cantidad,
                        precio_unitario=item_carrito.precio_unitario
                    )
                    
                    # Reducir stock
                    item_carrito.producto.stock -= item_carrito.cantidad
                    item_carrito.producto.save()
                
                # Vaciar el carrito
                carrito.items.all().delete()
            
            # Serializar y devolver la orden
            orden_serializer = OrdenSerializer(orden, context={'request': request})
            return Response(orden_serializer.data, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def crear_payment_intent(self, request):
        """
        POST /api/ordenes/crear_payment_intent/
        Crea un Payment Intent de Stripe para procesar el pago
        """
        try:
            # Obtener carrito del usuario
            carrito = Carrito.objects.filter(usuario=request.user).first()
            
            if not carrito or not carrito.items.exists():
                return Response({
                    'error': 'El carrito está vacío'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Convertir el total a centavos (Stripe usa centavos)
            amount = int(float(carrito.total) * 100)
            
            # Crear Payment Intent en Stripe
            intent = stripe.PaymentIntent.create(
                amount=amount,
                currency='pen',  # Soles peruanos
                metadata={
                    'usuario_id': request.user.id,
                    'usuario_username': request.user.username,
                }
            )
            
            return Response({
    'client_secret': intent['client_secret'],   # ← requerido por Stripe
    'clientSecret': intent['client_secret'],    # ← requerido por tu frontend
    'paymentIntentId': intent['id'],
    'amount': amount,
    'currency': 'pen'
}, status=status.HTTP_200_OK)

            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def confirmar_pago(self, request):
        """
        POST /api/ordenes/confirmar_pago/
        Confirma el pago y actualiza la orden
        """
        payment_intent_id = request.data.get('payment_intent_id')
        orden_data = request.data.get('orden_data')
        
        if not payment_intent_id or not orden_data:
            return Response({
                'error': 'Faltan datos requeridos'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Verificar el Payment Intent en Stripe
            intent = stripe.PaymentIntent.retrieve(payment_intent_id)
            
            if intent.status != 'succeeded':
                return Response({
                    'error': 'El pago no se completó'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Obtener carrito
            carrito = Carrito.objects.filter(usuario=request.user).first()
            
            if not carrito or not carrito.items.exists():
                return Response({
                    'error': 'El carrito está vacío'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Crear orden dentro de transacción
            with transaction.atomic():
                orden = Orden.objects.create(
                    usuario=request.user,
                    nombre_completo=orden_data['nombre_completo'],
                    email=orden_data['email'],
                    telefono=orden_data['telefono'],
                    direccion=orden_data['direccion'],
                    ciudad=orden_data['ciudad'],
                    codigo_postal=orden_data['codigo_postal'],
                    notas=orden_data.get('notas', ''),
                    total=carrito.total,
                    estado='pagado',
                    metodo_pago='stripe',
                    stripe_payment_intent_id=payment_intent_id
                )
                
                # Crear items y reducir stock
                for item_carrito in carrito.items.all():
                    if item_carrito.cantidad > item_carrito.producto.stock:
                        raise Exception(f'Stock insuficiente para {item_carrito.producto.nombre}')
                    
                    ItemOrden.objects.create(
                        orden=orden,
                        producto=item_carrito.producto,
                        cantidad=item_carrito.cantidad,
                        precio_unitario=item_carrito.precio_unitario
                    )
                    
                    item_carrito.producto.stock -= item_carrito.cantidad
                    item_carrito.producto.save()
                
                # Vaciar carrito
                carrito.items.all().delete()
            
            orden_serializer = OrdenSerializer(orden, context={'request': request})
            return Response({
                'message': 'Pago confirmado exitosamente',
                'orden': orden_serializer.data
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)