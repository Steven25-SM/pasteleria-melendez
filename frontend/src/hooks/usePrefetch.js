import { useQueryClient } from '@tanstack/react-query';
import { getProducto, getProductosPorCategoria } from '../services/api';

/**
 * Hook para prefetch de datos
 */
export const usePrefetch = () => {
  const queryClient = useQueryClient();

  /**
   * Prefetch de un producto específico
   * @param {number} productoId - ID del producto a precargar
   */
  const prefetchProducto = (productoId) => {
    if (!productoId) return;

    queryClient.prefetchQuery({
      queryKey: ['producto', productoId],
      queryFn: async () => {
        const response = await getProducto(productoId);
        return response.data;
      },
      staleTime: 1000 * 60 * 5, // 5 minutos
    });
  };

  /**
   * Prefetch de productos de una categoría
   * @param {number} categoriaId - ID de la categoría
   */
  const prefetchProductosPorCategoria = (categoriaId) => {
    if (!categoriaId) return;

    queryClient.prefetchQuery({
      queryKey: ['productos', 'categoria', categoriaId],
      queryFn: async () => {
        const response = await getProductosPorCategoria(categoriaId);
        return response.data;
      },
      staleTime: 1000 * 60 * 5,
    });
  };

  return {
    prefetchProducto,
    prefetchProductosPorCategoria,
  };
};