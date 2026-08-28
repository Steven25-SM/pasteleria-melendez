import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  useCarritoQuery,
  useUpdateItemCarrito,
  useRemoveItemCarrito,
  useClearCarrito
} from '../hooks/useCarrito';
import { usePrefetch } from '../hooks/usePrefetch';
import './Carrito.css';

const Carrito = () => {
  const navigate = useNavigate();
  const { data: carrito, isLoading, error } = useCarritoQuery();
  const updateItemMutation = useUpdateItemCarrito();
  const removeItemMutation = useRemoveItemCarrito();
  const clearCarritoMutation = useClearCarrito();
  const { prefetchProducto } = usePrefetch();

  const handleCantidadChange = (itemId, nuevaCantidad) => {
    const cantidad = parseInt(nuevaCantidad);
    if (cantidad > 0) {
      updateItemMutation.mutate({ itemId, cantidad });
    }
  };

  const handleEliminar = (itemId, nombreProducto) => {
    if (window.confirm(`¿Estás seguro de eliminar ${nombreProducto} del carrito?`)) {
      removeItemMutation.mutate(itemId);
    }
  };

  const handleVaciarCarrito = () => {
    if (window.confirm('¿Estás seguro de vaciar todo el carrito?')) {
      clearCarritoMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">🛒</div>
        <p>Cargando carrito...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">Error al cargar el carrito</p>
        <button onClick={() => navigate('/')} className="btn-ir-productos">
          Volver a productos
        </button>
      </div>
    );
  }

  if (!carrito?.items || carrito.items.length === 0) {
    return (
      <div className="carrito-vacio">
        <div className="carrito-vacio-icon">🛒</div>
        <h2>Tu carrito está vacío</h2>
        <p>¡Agrega algunos deliciosos productos para comenzar!</p>
        <button
          className="btn-ir-productos"
          onClick={() => navigate('/')}
        >
          Ver productos
        </button>
      </div>
    );
  }

  return (
    <div className="carrito-container">
      <div className="carrito-header">
        <h1 className="carrito-titulo">
          <span className="carrito-icon">🛒</span>
          Mi Carrito
        </h1>
        <button
          className="btn-vaciar-carrito"
          onClick={handleVaciarCarrito}
          disabled={clearCarritoMutation.isPending}
        >
          {clearCarritoMutation.isPending ? 'Vaciando...' : 'Vaciar carrito'}
        </button>
      </div>

      <div className="carrito-content">
        <div className="carrito-items">
          {carrito.items.map(item => (
            <div key={item.id} className="carrito-item">
              <div className="item-imagen-container">
                {/* imagen */}
                {item.producto?.imagen ? (
                  <img
                    src={item.producto.imagen}
                    alt={item.producto.nombre}
                    className="item-imagen"
                  />
                ) : (
                  <div className="item-sin-imagen">🍰</div>
                )}

              </div>

              <div className="item-info">
                {/* nombre */}
                <Link
                  to={item.producto ? `/producto/${item.producto.id}` : '#'}
                  className="item-nombre"
                  onMouseEnter={() => item.producto && prefetchProducto(item.producto.id)}
                >
                  {item.producto?.nombre || 'Producto no disponible'}
                </Link>

                <p className="item-precio-unitario">
                  S/ {parseFloat(item.precio_unitario).toFixed(2)} c/u
                </p>
              </div>

              <div className="item-acciones">
                <div className="item-cantidad">
                  <button
                    className="cantidad-btn"
                    onClick={() => handleCantidadChange(item.id, item.cantidad - 1)}
                    disabled={updateItemMutation.isPending}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    className="cantidad-input"
                    value={item.cantidad}
                    onChange={(e) => handleCantidadChange(item.id, e.target.value)}
                    min="1"
                    max={item.producto?.stock || 99}
                    disabled={updateItemMutation.isPending}
                  />
                  <button
                    className="cantidad-btn"
                    onClick={() => handleCantidadChange(item.id, item.cantidad + 1)}
                    disabled={item.cantidad >= item.producto.stock || updateItemMutation.isPending}
                  >
                    +
                  </button>
                </div>

                <div className="item-subtotal">
                  S/ {parseFloat(item.subtotal).toFixed(2)}
                </div>

                <button
                  className="btn-eliminar"
                  onClick={() => handleEliminar(item.id, item.producto?.nombre || 'este producto')}
                  title="Eliminar producto"
                  disabled={removeItemMutation.isPending}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://w3.org">
                    <path d="M3 6h18v2H3V6zm2 3h14v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9zm3 2v9h2v-9H8zm4 0v9h2v-9h-2z" fill="currentColor" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="carrito-resumen">
          <h2 className="resumen-titulo">Resumen del Pedido</h2>

          <div className="resumen-detalles">
            <div className="resumen-linea">
              <span>Subtotal:</span>
              <span>S/ {parseFloat(carrito.total).toFixed(2)}</span>
            </div>
            <div className="resumen-linea">
              <span>Envío:</span>
              <span className="gratis">¡Gratis!</span>
            </div>
            <div className="resumen-linea total">
              <span>Total:</span>
              <span>S/ {parseFloat(carrito.total).toFixed(2)}</span>
            </div>
          </div>

          <div className="resumen-info">
            <p>Total de productos: {carrito.items.length}</p>
            <p>Total de unidades: {carrito.cantidad_total_items}</p>
          </div>

          <button
            className="btn-proceder-pago"
            onClick={() => navigate("/checkout")}
          >
            Proceder al pago
          </button>


          <button
            className="btn-seguir-comprando"
            onClick={() => navigate('/')}
          >
            Seguir comprando
          </button>
        </div>
      </div>
    </div>
  );
};

export default Carrito;