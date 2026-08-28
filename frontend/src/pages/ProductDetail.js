import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { addItemCarrito, getProducto } from '../services/api';
import './ProductDetail.css';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [quantity, setQuantity] = React.useState(1);
  const [adding, setAdding] = React.useState(false);

  const {
    data: product,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['producto', id],
    queryFn: async () => {
      const response = await getProducto(id);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  const handleAddToCart = async () => {
    if (!user) {
      alert('Debes iniciar sesión para agregar productos al carrito');
      return;
    }

    if (!product) {
      return;
    }

    if (product.stock !== undefined && quantity > product.stock) {
      alert(`Solo hay ${product.stock} unidades disponibles`);
      return;
    }

    setAdding(true);

    try {
      await addItemCarrito(product.id, quantity);

      await queryClient.invalidateQueries({
        queryKey: ['carrito'],
      });

      alert(
        `${quantity} ${product.nombre}(s) agregado(s) al carrito`
      );

      navigate('/cart');
    } catch (error) {
      console.error('Error al agregar al carrito:', error);
      alert('Error al agregar el producto');
    } finally {
      setAdding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="modal-backdrop">
        <div className="modal-content">
          <div className="modal-body">
            <p>Cargando producto...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="modal-backdrop">
        <div className="modal-content">
          <button
            className="modal-close"
            onClick={() => navigate(-1)}
          >
            ✕
          </button>

          <div className="modal-body">
            <div className="modal-info">
              <h2>No se pudo cargar el producto</h2>
              <p>
                El producto solicitado no existe o no pudo obtenerse
                desde el servidor.
              </p>

              <button
                onClick={() => navigate('/')}
                className="btn-continue-shopping"
              >
                Volver al inicio
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const imageUrl = product.imagen
    ? product.imagen.startsWith('http')
      ? product.imagen
      : `http://localhost:8000${product.imagen}`
    : null;

  return (
    <div className="modal-backdrop">
      <div className="modal-content">

        <button
          className="modal-close"
          onClick={() => navigate(-1)}
        >
          ✕
        </button>

        <div className="modal-body">

          <div className="modal-image">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.nombre}
              />
            ) : (
              <div className="no-image">
                Sin imagen
              </div>
            )}
          </div>

          <div className="modal-info">

            <h2>{product.nombre}</h2>

            <p className="modal-description">
              {product.descripcion}
            </p>

            {product.categoria_nombre && (
              <div className="modal-category">
                <span className="category-badge">
                  📁 {product.categoria_nombre}
                </span>
              </div>
            )}

            <div className="modal-price">
              <span className="price-label">
                Precio:
              </span>

              <span className="price-value">
                S/ {parseFloat(product.producto_precio ?? product.precio).toFixed(2)}
              </span>
            </div>

            {product.stock !== undefined && (
              <div className="modal-stock">
                <span
                  className={`stock-badge ${
                    product.stock > 0
                      ? 'in-stock'
                      : 'out-stock'
                  }`}
                >
                  {product.stock > 0
                    ? `✓ En stock (${product.stock})`
                    : '✗ Agotado'}
                </span>
              </div>
            )}

            <div className="modal-quantity">
              <label>Cantidad:</label>

              <div className="quantity-controls">

                <button
                  onClick={() =>
                    setQuantity(
                      Math.max(1, quantity - 1)
                    )
                  }
                  disabled={quantity <= 1}
                >
                  -
                </button>

                <span>{quantity}</span>

                <button
                  onClick={() =>
                    setQuantity(
                      product.stock !== undefined
                        ? Math.min(quantity + 1, product.stock)
                        : quantity + 1
                    )
                  }
                  disabled={
                    product.stock !== undefined &&
                    quantity >= product.stock
                  }
                >
                  +
                </button>

              </div>
            </div>

            <div className="modal-actions">

              <button
                onClick={handleAddToCart}
                disabled={
                  adding ||
                  !user ||
                  (product.stock !== undefined &&
                    product.stock === 0)
                }
                className="btn-add-to-cart"
              >
                {adding
                  ? 'Agregando...'
                  : !user
                  ? 'Inicia sesión para comprar'
                  : product.stock === 0
                  ? 'Producto agotado'
                  : 'Agregar al carrito'}
              </button>

              <button
                onClick={() => navigate(-1)}
                className="btn-continue-shopping"
              >
                Seguir comprando
              </button>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;