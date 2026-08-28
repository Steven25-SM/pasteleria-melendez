import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useNavigate } from 'react-router-dom';
import { createPaymentIntent, confirmOrder } from '../services/api';
import './Checkout.css';

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#424770',
      '::placeholder': { color: '#aab7c4' }
    },
    invalid: { color: '#9e2146' }
  },
};

function CheckoutForm({ amount, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    try {
      // 1) Crear PaymentIntent desde backend
      const res = await createPaymentIntent();

      console.log("RESPUESTA BACKEND:", res.data); // 🔍 DEBUG IMPORTANTE

      // 2) Tomamos el client secret por si viene en dos estilos
      const clientSecret =
        res.data.client_secret ||
        res.data.clientSecret ||
        null;

      if (!clientSecret) {
        throw new Error("El backend no devolvió un client_secret válido.");
      }

      // 3) Confirmar pago en Stripe
      const { error: stripeError, paymentIntent } =
        await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
          },
        });

      if (stripeError) throw new Error(stripeError.message);

      // 4) Crear orden en backend
      if (paymentIntent.status === "succeeded") {
        await confirmOrder({
          payment_intent_id: paymentIntent.id,
          orden_data: {
            nombre_completo: "Cliente",
            email: "cliente@example.com",
            telefono: "000000000",
            direccion: "Dirección",
            ciudad: "Ciudad",
            codigo_postal: "00000"
          }
        });

        setSuccess(true);
        onSuccess?.();

        setTimeout(() => {
          navigate('/order-history');
        }, 1500);
      }

    } catch (err) {
      console.error(err);
      setError(err.message || "Error procesando el pago.");
    } finally {
      setProcessing(false);
    }
  };

  if (success) {
    return (
      <div className="payment-success">
        <div className="success-icon">✓</div>
        <h3>¡Pago exitoso!</h3>
        <p>Tu pedido ha sido confirmado</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="payment-form">

      <div className="card-element-container">
        <label>Información de la tarjeta</label>
        <CardElement
          options={CARD_ELEMENT_OPTIONS}
          onChange={(e) => setError(e.error?.message || null)}
        />
      </div>

      {error && <div className="payment-error">{error}</div>}

      <button
        type="submit"
        disabled={!stripe || processing}
        className="pay-button"
      >
        {processing ? "Procesando..." : `Pagar S/ ${amount}`}
      </button>

      <p className="secure-payment">🔒 Pago seguro vía Stripe</p>
    </form>
  );
}

export default CheckoutForm;
