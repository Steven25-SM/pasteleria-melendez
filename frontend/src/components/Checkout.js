import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from './CheckoutForm';
import { getCart } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Checkout.css';

// Clave pública de Stripe (modo test)
const stripePromise = loadStripe(
  'pk_test_51SZpDJ2HqWHHPQ50f2tfY9qE4gLJkCmr5RBRuU0mCbmH5pEAYok8ifBz1oWNMCpaAISxMYmPwduE3UJQe2EWwrgX00s7c7R4F9'
);

function Checkout() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await getCart();       // 👈 axios response
      const data = res.data;             // 👈 aquí está el JSON real
      setCartItems(data.items || []);
    } catch (error) {
      console.error('Error al cargar el carrito:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    return cartItems
      .reduce(
        (sum, item) => sum + Number(item.producto.precio) * item.cantidad,
        0
      )
      .toFixed(2);
  };

  if (loading) {
    return (
      <div className="checkout-container">
        <div className="loading">Cargando...</div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="checkout-container">
        <div className="empty-cart">
          <h2>Tu carrito está vacío</h2>
          <p>Agrega productos antes de proceder al pago</p>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-content">
        {/* Resumen del pedido */}
        <div className="order-summary">
          <h2>Resumen del Pedido</h2>
          <div className="summary-items">
            {cartItems.map((item) => (
              <div key={item.id} className="summary-item">
                <div className="item-details">
                  <span className="item-name">{item.producto.nombre}</span>
                  <span className="item-quantity">x{item.cantidad}</span>
                </div>
                <span className="item-price">
                  S/{' '}
                  {(
                    Number(item.producto.precio) * item.cantidad
                  ).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="summary-total">
            <span>Total:</span>
            <span className="total-amount">S/ {calculateTotal()}</span>
          </div>
        </div>

        {/* Sección de pago */}
        <div className="payment-section">
          <h2>Información de Pago</h2>
          <p className="user-info">
            Comprando como: <strong>{user?.username}</strong>
          </p>

          <Elements stripe={stripePromise}>
            <CheckoutForm
              amount={calculateTotal()}
              onSuccess={() => setCartItems([])}
            />
          </Elements>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
