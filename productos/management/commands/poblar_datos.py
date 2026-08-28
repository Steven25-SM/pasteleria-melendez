from django.core.management.base import BaseCommand
from productos.models import Categoria, Producto

class Command(BaseCommand):
    help = 'Poblar la base de datos con productos de pastelería'

    def handle(self, *args, **kwargs):
        # Limpiar datos existentes
        Producto.objects.all().delete()
        Categoria.objects.all().delete()
        
        # Crear categorías
        categorias_data = [
            {
                'nombre': 'Tortas Clásicas',
                'descripcion': 'Nuestras deliciosas tortas tradicionales para toda ocasión'
            },
            {
                'nombre': 'Tortas Temáticas',
                'descripcion': 'Tortas personalizadas para celebraciones especiales'
            },
            {
                'nombre': 'Postres Individuales',
                'descripcion': 'Pequeños placeres perfectos para compartir o disfrutar solo'
            },
            {
                'nombre': 'Pasteles Especiales',
                'descripcion': 'Opciones saludables y especiales para todos los gustos'
            },
            {
                'nombre': 'Complementos',
                'descripcion': 'Todo lo que necesitas para complementar tu celebración'
            }
        ]
        
        categorias = {}
        for cat_data in categorias_data:
            cat = Categoria.objects.create(**cat_data)
            categorias[cat.nombre] = cat
            self.stdout.write(self.style.SUCCESS(f'Categoría creada: {cat.nombre}'))
        
        # Crear productos
        productos_data = [
            # Tortas Clásicas
            {
                'nombre': 'Torta de Chocolate',
                'descripcion': 'Deliciosa torta de chocolate con relleno de ganache y cobertura de chocolate belga',
                'precio': 89.90,
                'categoria': categorias['Tortas Clásicas'],
                'stock': 15,
                'peso': '1kg',
                'tiempo_preparacion': '24 horas',
                'ingredientes': 'Harina, chocolate, huevos, azúcar, mantequilla'
            },
            {
                'nombre': 'Torta de Vainilla',
                'descripcion': 'Clásica torta de vainilla esponjosa con crema chantilly',
                'precio': 79.90,
                'categoria': categorias['Tortas Clásicas'],
                'stock': 20,
                'peso': '1kg',
                'tiempo_preparacion': '24 horas',
                'ingredientes': 'Harina, vainilla, huevos, azúcar, crema'
            },
            {
                'nombre': 'Red Velvet',
                'descripcion': 'Torta de terciopelo rojo con queso crema y decoración elegante',
                'precio': 95.90,
                'categoria': categorias['Tortas Clásicas'],
                'stock': 12,
                'peso': '1kg',
                'tiempo_preparacion': '48 horas',
                'ingredientes': 'Harina, cacao, colorante, queso crema, azúcar'
            },
            {
                'nombre': 'Tres Leches',
                'descripcion': 'Tradicional torta tres leches bañada en mezcla de leches',
                'precio': 85.90,
                'categoria': categorias['Tortas Clásicas'],
                'stock': 18,
                'peso': '1.2kg',
                'tiempo_preparacion': '24 horas',
                'ingredientes': 'Harina, leche evaporada, leche condensada, crema de leche'
            },
            
            # Tortas Temáticas
            {
                'nombre': 'Torta Infantil Personalizada',
                'descripcion': 'Torta decorada con el tema favorito de tu pequeño',
                'precio': 120.00,
                'categoria': categorias['Tortas Temáticas'],
                'stock': 8,
                'peso': '1.5kg',
                'tiempo_preparacion': '72 horas',
                'ingredientes': 'Harina, chocolate o vainilla, fondant, colorantes comestibles'
            },
            {
                'nombre': 'Torta de Bodas',
                'descripcion': 'Elegante torta de varios pisos para tu día especial',
                'precio': 350.00,
                'categoria': categorias['Tortas Temáticas'],
                'stock': 3,
                'peso': '5kg',
                'tiempo_preparacion': '7 días',
                'ingredientes': 'Harina, fondant, flores comestibles, diversos sabores'
            },
            {
                'nombre': 'Torta de Cumpleaños Número',
                'descripcion': 'Torta con forma de número, perfecta para celebrar la edad',
                'precio': 110.00,
                'categoria': categorias['Tortas Temáticas'],
                'stock': 10,
                'peso': '1.8kg',
                'tiempo_preparacion': '48 horas',
                'ingredientes': 'Harina, crema, frutas, decoración temática'
            },
            {
                'nombre': 'Torta Empresarial',
                'descripcion': 'Torta corporativa con logo y colores de tu empresa',
                'precio': 180.00,
                'categoria': categorias['Tortas Temáticas'],
                'stock': 5,
                'peso': '2kg',
                'tiempo_preparacion': '72 horas',
                'ingredientes': 'Harina, fondant, impresión comestible'
            },
            
            # Postres Individuales
            {
                'nombre': 'Cupcakes Surtidos (6 unid)',
                'descripcion': 'Caja de 6 cupcakes con diversos sabores y decoraciones',
                'precio': 35.00,
                'categoria': categorias['Postres Individuales'],
                'stock': 30,
                'peso': '300g',
                'tiempo_preparacion': '12 horas',
                'ingredientes': 'Harina, mantequilla, azúcar, crema de mantequilla'
            },
            {
                'nombre': 'Macarons Franceses (12 unid)',
                'descripcion': 'Delicados macarons franceses en sabores variados',
                'precio': 45.00,
                'categoria': categorias['Postres Individuales'],
                'stock': 25,
                'peso': '200g',
                'tiempo_preparacion': '24 horas',
                'ingredientes': 'Almendra molida, claras de huevo, azúcar, ganache'
            },
            {
                'nombre': 'Mini Cheesecake',
                'descripcion': 'Individual cheesecake de fresa o frutos del bosque',
                'precio': 18.00,
                'categoria': categorias['Postres Individuales'],
                'stock': 40,
                'peso': '150g',
                'tiempo_preparacion': '6 horas',
                'ingredientes': 'Queso crema, galleta, frutas, azúcar'
            },
            {
                'nombre': 'Brownies Gourmet (4 unid)',
                'descripcion': 'Brownies de chocolate belga extra jugosos',
                'precio': 25.00,
                'categoria': categorias['Postres Individuales'],
                'stock': 35,
                'peso': '250g',
                'tiempo_preparacion': '6 horas',
                'ingredientes': 'Chocolate belga, mantequilla, nueces, azúcar'
            },
            
            # Pasteles Especiales
            {
                'nombre': 'Torta Sin Azúcar',
                'descripcion': 'Deliciosa torta endulzada con stevia, ideal para diabéticos',
                'precio': 95.00,
                'categoria': categorias['Pasteles Especiales'],
                'stock': 10,
                'peso': '1kg',
                'tiempo_preparacion': '48 horas',
                'ingredientes': 'Harina integral, stevia, huevos, aceite de coco'
            },
            {
                'nombre': 'Torta Vegana',
                'descripcion': 'Torta 100% vegana de chocolate con crema de coco',
                'precio': 105.00,
                'categoria': categorias['Pasteles Especiales'],
                'stock': 8,
                'peso': '1kg',
                'tiempo_preparacion': '48 horas',
                'ingredientes': 'Harina, cacao, leche de almendras, aceite de coco'
            },
            {
                'nombre': 'Torta Sin Gluten',
                'descripcion': 'Torta libre de gluten con harina de arroz y almendras',
                'precio': 98.00,
                'categoria': categorias['Pasteles Especiales'],
                'stock': 12,
                'peso': '1kg',
                'tiempo_preparacion': '48 horas',
                'ingredientes': 'Harina de arroz, almendras, huevos, azúcar'
            },
            {
                'nombre': 'Torta Keto',
                'descripcion': 'Torta baja en carbohidratos, alta en grasas saludables',
                'precio': 110.00,
                'categoria': categorias['Pasteles Especiales'],
                'stock': 7,
                'peso': '800g',
                'tiempo_preparacion': '48 horas',
                'ingredientes': 'Harina de almendra, eritritol, huevos, mantequilla'
            },
            
            # Complementos
            {
                'nombre': 'Velas de Cumpleaños (Pack 12)',
                'descripcion': 'Set de velas coloridas para decorar tu torta',
                'precio': 8.00,
                'categoria': categorias['Complementos'],
                'stock': 50,
                'peso': '50g',
                'tiempo_preparacion': 'Inmediato',
                'ingredientes': 'Cera, colorantes'
            },
            {
                'nombre': 'Topper Personalizado',
                'descripcion': 'Topper de acrílico personalizado con tu mensaje',
                'precio': 25.00,
                'categoria': categorias['Complementos'],
                'stock': 30,
                'peso': '20g',
                'tiempo_preparacion': '48 horas',
                'ingredientes': 'Acrílico'
            },
            {
                'nombre': 'Caja para Torta Personalizada',
                'descripcion': 'Caja decorativa para transportar tu torta',
                'precio': 15.00,
                'categoria': categorias['Complementos'],
                'stock': 40,
                'peso': '100g',
                'tiempo_preparacion': 'Inmediato',
                'ingredientes': 'Cartón, decoración'
            },
            {
                'nombre': 'Números Decorativos Dorados',
                'descripcion': 'Números grandes dorados para decorar tu torta',
                'precio': 20.00,
                'categoria': categorias['Complementos'],
                'stock': 45,
                'peso': '30g',
                'tiempo_preparacion': 'Inmediato',
                'ingredientes': 'Acrílico dorado'
            },
        ]
        
        for prod_data in productos_data:
            Producto.objects.create(**prod_data)
            self.stdout.write(self.style.SUCCESS(f'Producto creado: {prod_data["nombre"]}'))
        
        self.stdout.write(self.style.SUCCESS('\n¡Base de datos poblada exitosamente!'))
        self.stdout.write(self.style.SUCCESS(f'Total categorías: {Categoria.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'Total productos: {Producto.objects.count()}'))