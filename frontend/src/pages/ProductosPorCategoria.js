import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCategoriaQuery, useProductosPorCategoriaQuery } from '../hooks/useCategorias';
import ProductoCard from '../components/ProductoCard';
import './ProductosPorCategoria.css';

const ProductosPorCategoria = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const { data: categoria, isLoading: loadingCategoria } = useCategoriaQuery(id);
  const { data: productos, isLoading: loadingProductos, error } = useProductosPorCategoriaQuery(id);

  const isLoading = loadingCategoria || loadingProductos;

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">🍰</div>
        <p>Cargando productos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">Error al cargar los productos</p>
        <button onClick={() => navigate('/categorias')} className="btn-volver">
          Volver a categorías
        </button>
      </div>
    );
  }

  return (
    <div className="productos-categoria-container">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <button onClick={() => navigate('/')} className="breadcrumb-link">
          Inicio
        </button>
        <span className="breadcrumb-separator">›</span>
        <button onClick={() => navigate('/categorias')} className="breadcrumb-link">
          Categorías
        </button>
        <span className="breadcrumb-separator">›</span>
        <span className="breadcrumb-current">{categoria?.nombre}</span>
      </div>

      {/* Header de la Categoría */}
      <section className="categoria-header">
        <div className="categoria-header-content">
          <h1 className="categoria-header-titulo">
            {categoria?.nombre}
          </h1>
          {categoria?.descripcion && (
            <p className="categoria-header-descripcion">
              {categoria.descripcion}
            </p>
          )}
          <div className="categoria-stats">
            <span className="stat-badge">
              📦 {productos?.length || 0} productos disponibles
            </span>
          </div>
        </div>
      </section>

      {/* Productos */}
      <section className="productos-section">
        {productos && productos.length > 0 ? (
          <div className="productos-grid">
            {productos.map(producto => (
              <ProductoCard key={producto.id} producto={producto} />
            ))}
          </div>
        ) : (
          <div className="no-productos">
            <div className="no-productos-icon">📭</div>
            <h3>No hay productos en esta categoría</h3>
            <p>Vuelve pronto para ver nuevos productos</p>
            <button 
              onClick={() => navigate('/categorias')} 
              className="btn-volver-categorias"
            >
              Ver otras categorías
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default ProductosPorCategoria;