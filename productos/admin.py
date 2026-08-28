from django.contrib import admin
from .models import Categoria, Producto, Carrito, ItemCarrito, Orden, ItemOrden

@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'descripcion']
    search_fields = ['nombre']

@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'categoria', 'precio', 'precio_con_descuento_display', 
                    'porcentaje_descuento', 'stock', 'en_oferta', 'destacado', 'disponible']
    list_filter = ['categoria', 'disponible', 'en_oferta', 'destacado']
    search_fields = ['nombre', 'descripcion']
    list_editable = ['precio', 'stock', 'disponible', 'en_oferta', 'porcentaje_descuento', 'destacado']
    
    def precio_con_descuento_display(self, obj):
        if obj.en_oferta:
            return f"S/ {obj.precio_con_descuento:.2f}"
        return "-"
    precio_con_descuento_display.short_description = 'Precio con Desc.'


class ItemCarritoInline(admin.TabularInline):
    model = ItemCarrito
    extra = 0
    readonly_fields = ['precio_unitario', 'subtotal']
    fields = ['producto', 'cantidad', 'precio_unitario', 'subtotal']

@admin.register(Carrito)
class CarritoAdmin(admin.ModelAdmin):
    list_display = ['id', 'usuario', 'session_key', 'cantidad_total_items', 'total', 'fecha_creacion']
    readonly_fields = ['session_key', 'fecha_creacion', 'fecha_actualizacion']
    inlines = [ItemCarritoInline]
    
    def cantidad_total_items(self, obj):
        return obj.cantidad_total_items
    cantidad_total_items.short_description = 'Items'
    
    def total(self, obj):
        return f"S/ {obj.total}"
    total.short_description = 'Total'

@admin.register(ItemCarrito)
class ItemCarritoAdmin(admin.ModelAdmin):
    list_display = ['id', 'carrito', 'producto', 'cantidad', 'precio_unitario', 'subtotal']
    list_filter = ['carrito']
    readonly_fields = ['subtotal']


# ADMIN PARA ÓRDENES
class ItemOrdenInline(admin.TabularInline):
    model = ItemOrden
    extra = 0
    readonly_fields = ['producto', 'cantidad', 'precio_unitario', 'subtotal']
    can_delete = False

@admin.register(Orden)
class OrdenAdmin(admin.ModelAdmin):
    list_display = ['id', 'usuario', 'nombre_completo', 'total', 'estado', 'metodo_pago', 'fecha_creacion']
    list_filter = ['estado', 'metodo_pago', 'fecha_creacion']
    search_fields = ['usuario__username', 'nombre_completo', 'email', 'stripe_payment_intent_id']
    readonly_fields = ['fecha_creacion', 'stripe_payment_intent_id']
    inlines = [ItemOrdenInline]
    
    fieldsets = (
        ('Información de la Orden', {
            'fields': ('usuario', 'fecha_creacion', 'estado', 'total')
        }),
        ('Información del Cliente', {
            'fields': ('nombre_completo', 'email', 'telefono')
        }),
        ('Dirección de Envío', {
            'fields': ('direccion', 'ciudad', 'codigo_postal')
        }),
        ('Pago', {
            'fields': ('metodo_pago', 'stripe_payment_intent_id')
        }),
        ('Notas', {
            'fields': ('notas',)
        }),
    )

@admin.register(ItemOrden)
class ItemOrdenAdmin(admin.ModelAdmin):
    list_display = ['id', 'orden', 'producto', 'cantidad', 'precio_unitario', 'subtotal']
    list_filter = ['orden__estado']
    readonly_fields = ['subtotal']