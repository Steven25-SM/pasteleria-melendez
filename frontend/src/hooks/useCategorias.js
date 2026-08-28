import { useQuery } from '@tanstack/react-query';
import { getCategorias, getCategoria, getProductosPorCategoria } from '../services/api';

/**
 * Hook para obtener todas las categorías
 */
export const useCategoriasQuery = () => {
  return useQuery({
    queryKey: ['categorias'],
    queryFn: async () => {
      const response = await getCategorias();
      return response.data;
    },
    staleTime: 1000 * 60 * 10, // 10 minutos (las categorías cambian poco)
  });
};

/**
 * Hook para obtener una categoría específica
 */
export const useCategoriaQuery = (id) => {
  return useQuery({
    queryKey: ['categoria', id],
    queryFn: async () => {
      const response = await getCategoria(id);
      return response.data;
    },
    enabled: !!id, // Solo ejecutar si hay id
    staleTime: 1000 * 60 * 10,
  });
};

/**
 * Hook para obtener productos de una categoría específica
 */
export const useProductosPorCategoriaQuery = (categoriaId) => {
  return useQuery({
    queryKey: ['productos', 'categoria', categoriaId],
    queryFn: async () => {
      const response = await getProductosPorCategoria(categoriaId);
      return response.data;
    },
    enabled: !!categoriaId, // Solo ejecutar si hay categoriaId
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
};