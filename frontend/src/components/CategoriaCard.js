import React from 'react';
import { Link } from 'react-router-dom';
import { usePrefetch } from '../hooks/usePrefetch';
import './CategoriaCard.css';

const CategoriaCard = ({ categoria }) => {
  const { prefetchProductosPorCategoria } = usePrefetch();

  // Prefetch al pasar el mouse
  const handleMouseEnter = () => {
    prefetchProductosPorCategoria(categoria.id);
  };

  return (
    <Link 
      to={`/categoria/${categoria.id}`} 
      className="categoria-card"
      onMouseEnter={handleMouseEnter}
    >
      <div className="categoria-imagen-container">
        {categoria.imagen ? (
          <img 
            src={categoria.imagen} 
            alt={categoria.nombre}
            className="categoria-imagen"
          />
        ) : (
          <div className="categoria-sin-imagen">
            <span>🎂</span>
          </div>
        )}
        <div className="categoria-overlay">
          <span className="categoria-count">{categoria.productos_count} productos</span>
        </div>
      </div>
      
      <div className="categoria-info">
        <h3 className="categoria-nombre">{categoria.nombre}</h3>
        <p className="categoria-descripcion">
          {categoria.descripcion || 'Explora nuestra selección'}
        </p>
      </div>
    </Link>
  );
};

export default CategoriaCard;