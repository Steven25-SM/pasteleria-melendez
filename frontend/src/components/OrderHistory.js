import React, { useEffect, useState } from "react";
import { getOrderHistory } from "../services/api";
import "./OrderHistory.css";

function OrderHistory() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const res = await getOrderHistory();
      const data = res.data; // En tu backend, axios devuelve { data: [...] }
      setOrders(data || []);
    } catch (error) {
      console.error("Error cargando historial:", error);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "Fecha no disponible";
    const fecha = new Date(iso);
    if (isNaN(fecha)) return "Fecha inválida";
    return fecha.toLocaleString("es-PE");
  };

  return (
    <div className="order-history-container">
      <h1>Historial de Compras</h1>

      {orders.length === 0 ? (
        <p>No tienes pedidos aún.</p>
      ) : (
        orders.map((orden) => (
          <div key={orden.id} className="order-card">

            <div className="order-header">
              <h2>Pedido #{orden.id}</h2>
              <span className="order-total">S/ {Number(orden.total).toFixed(2)}</span>
            </div>

            <p className="order-date">{formatDate(orden.fecha_creacion)}</p>

            <h3>Productos:</h3>
            <ul className="order-products">
  {(orden.items || []).map((item, idx) => (
    <li key={idx} className="order-product-item">
      <span className="product-name">
        {item.producto?.nombre || "Nombre no disponible"}
      </span>

      <span>x{item.cantidad}</span>

      <span className="product-price">
        S/ {(Number(item.producto?.precio || 0) * item.cantidad).toFixed(2)}
      </span>
    </li>
  ))}
</ul>

          </div>
        ))
      )}
    </div>
  );
}

export default OrderHistory;
