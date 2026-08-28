import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCarrito,
  addItemCarrito,
  updateItemCarrito,
  removeItemCarrito,
  clearCarrito
} from '../services/api';

// Query key constantes
export const CARRITO_QUERY_KEY = ['carrito'];

/**
 * Hook para obtener el carrito actual
 */
export const useCarritoQuery = () => {
  return useQuery({
    queryKey: CARRITO_QUERY_KEY,
    queryFn: async () => {
      const response = await getCarrito();
      return response.data;
    },
    staleTime: 1000 * 60, // 1 minuto
  });
};

/**
 * Hook para agregar producto al carrito con optimistic update
 */
export const useAddItemCarrito = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productoId, cantidad, producto }) =>
      addItemCarrito(productoId, cantidad),

    // Optimistic Update: Actualiza la UI inmediatamente
    onMutate: async ({ producto, cantidad }) => {
      // Cancelar queries en progreso
      await queryClient.cancelQueries({ queryKey: CARRITO_QUERY_KEY });

      // Snapshot del estado anterior (para rollback)
      const previousCarrito = queryClient.getQueryData(CARRITO_QUERY_KEY);

      // Actualizar optimísticamente
      queryClient.setQueryData(CARRITO_QUERY_KEY, (old) => {
        if (!old) return old;

        // Buscar si el producto ya existe
        const itemExistente = old.items?.find(
          item => item.producto.id === producto.id
        );

        let newItems;
        if (itemExistente) {
          // Actualizar cantidad
          newItems = old.items.map(item =>
            item.producto.id === producto.id
              ? { ...item, cantidad: item.cantidad + cantidad }
              : item
          );
        } else {
          // Agregar nuevo item
          const nuevoItem = {
            id: Date.now(), // ID temporal
            producto: producto,
            cantidad: cantidad,
            precio_unitario: producto.precio,
            subtotal: (parseFloat(producto.precio) * cantidad).toFixed(2)
          };
          newItems = [...(old.items || []), nuevoItem];
        }

        // Recalcular totales
        const total = newItems.reduce(
          (sum, item) => sum + parseFloat(item.subtotal),
          0
        ).toFixed(2);

        const cantidad_total_items = newItems.reduce(
          (sum, item) => sum + item.cantidad,
          0
        );

        return {
          ...old,
          items: newItems,
          total,
          cantidad_total_items
        };
      });

      return { previousCarrito };
    },

    // Si hay error, hacer rollback
    onError: (err, variables, context) => {
      if (context?.previousCarrito) {
        queryClient.setQueryData(CARRITO_QUERY_KEY, context.previousCarrito);
      }
      console.error('Error al agregar al carrito:', err);
    },

    // Siempre refrescar después de la mutación
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CARRITO_QUERY_KEY });
    },
  });
};

/**
 * Hook para actualizar cantidad de un item
 */
export const useUpdateItemCarrito = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, cantidad }) => updateItemCarrito(itemId, cantidad),
    
    onMutate: async ({ itemId, cantidad }) => {
      await queryClient.cancelQueries({ queryKey: CARRITO_QUERY_KEY });
      const previousCarrito = queryClient.getQueryData(CARRITO_QUERY_KEY);

      queryClient.setQueryData(CARRITO_QUERY_KEY, (old) => {
        if (!old) return old;

        const newItems = old.items.map(item => {
          if (item.id === itemId) {
            const subtotal = (parseFloat(item.precio_unitario) * cantidad).toFixed(2);
            return { ...item, cantidad, subtotal };
          }
          return item;
        });

        const total = newItems.reduce(
          (sum, item) => sum + parseFloat(item.subtotal),
          0
        ).toFixed(2);

        const cantidad_total_items = newItems.reduce(
          (sum, item) => sum + item.cantidad,
          0
        );

        return {
          ...old,
          items: newItems,
          total,
          cantidad_total_items
        };
      });

      return { previousCarrito };
    },

    onError: (err, variables, context) => {
      if (context?.previousCarrito) {
        queryClient.setQueryData(CARRITO_QUERY_KEY, context.previousCarrito);
      }
      console.error('Error al actualizar item:', err);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CARRITO_QUERY_KEY });
    },
  });
};

/**
 * Hook para eliminar un item del carrito
 */
export const useRemoveItemCarrito = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId) => removeItemCarrito(itemId),
    
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: CARRITO_QUERY_KEY });
      const previousCarrito = queryClient.getQueryData(CARRITO_QUERY_KEY);

      queryClient.setQueryData(CARRITO_QUERY_KEY, (old) => {
        if (!old) return old;

        const newItems = old.items.filter(item => item.id !== itemId);

        const total = newItems.reduce(
          (sum, item) => sum + parseFloat(item.subtotal),
          0
        ).toFixed(2);

        const cantidad_total_items = newItems.reduce(
          (sum, item) => sum + item.cantidad,
          0
        );

        return {
          ...old,
          items: newItems,
          total,
          cantidad_total_items
        };
      });

      return { previousCarrito };
    },

    onError: (err, variables, context) => {
      if (context?.previousCarrito) {
        queryClient.setQueryData(CARRITO_QUERY_KEY, context.previousCarrito);
      }
      console.error('Error al eliminar item:', err);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CARRITO_QUERY_KEY });
    },
  });
};

/**
 * Hook para vaciar el carrito
 */
export const useClearCarrito = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: clearCarrito,
    
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: CARRITO_QUERY_KEY });
      const previousCarrito = queryClient.getQueryData(CARRITO_QUERY_KEY);

      queryClient.setQueryData(CARRITO_QUERY_KEY, (old) => {
        if (!old) return old;
        return {
          ...old,
          items: [],
          total: '0.00',
          cantidad_total_items: 0
        };
      });

      return { previousCarrito };
    },

    onError: (err, variables, context) => {
      if (context?.previousCarrito) {
        queryClient.setQueryData(CARRITO_QUERY_KEY, context.previousCarrito);
      }
      console.error('Error al vaciar carrito:', err);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CARRITO_QUERY_KEY });
    },
  });
};
