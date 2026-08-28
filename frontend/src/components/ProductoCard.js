import React from 'react';
import { useNavigate } from "react-router-dom";
import { useAddItemCarrito } from '../hooks/useCarrito';
import { usePrefetch } from '../hooks/usePrefetch';
import { useQueryClient } from "@tanstack/react-query";
import './ProductoCard.css';

const ProductoCard = ({ producto }) => {
  const navigate = useNavigate();
  const addItemMutation = useAddItemCarrito();
  const { prefetchProducto } = usePrefetch();
  const queryClient = useQueryClient();

  const handleAgregarCarrito = (e) => {
    e.preventDefault();
    e.stopPropagation();

    addItemMutation.mutate(
      {
        productoId: producto.id,
        cantidad: 1,
        producto,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["carrito"] });
          alert("Producto agregado ✓");
        }
      }
    );
  };

  return (
    <div
      className="producto-card"
      onMouseEnter={() => prefetchProducto(producto.id)}
      onClick={() => navigate(`/producto/${producto.id}`)}
      style={{ cursor: "pointer" }}
    >
      <div className="producto-imagen-container">
        {producto.imagen ? (
          <img 
            src={producto.imagen} 
            alt={producto.nombre}
            className="producto-imagen"
          />
        ) : (
          <div className="producto-sin-imagen">
            <span>🍰</span>
          </div>
        )}
      </div>

      <div className="producto-info">
        <h3 className="producto-nombre">{producto.nombre}</h3>
        
        {producto.descripcion && (
          <p className="producto-descripcion">
            {producto.descripcion.length > 100 
              ? `${producto.descripcion.substring(0, 100)}...` 
              : producto.descripcion}
          </p>
        )}

        {producto.categoria_nombre && (
          <span className="producto-categoria">{producto.categoria_nombre}</span>
        )}

        <div className="producto-footer">
          <div className="producto-precio">
            S/ {parseFloat(producto.precio).toFixed(2)}
          </div>
          
          <button 
            className="btn-agregar-carrito"
            onClick={handleAgregarCarrito}
            disabled={addItemMutation.isLoading}
          >
            {addItemMutation.isLoading ? '...' : '🛒 Agregar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductoCard;