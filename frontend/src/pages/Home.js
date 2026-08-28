import React, { useState, useEffect } from 'react';
import { getProductos, getCategorias } from '../services/api';
import ProductoCard from '../components/ProductoCard';
import './Home.css';

const Home = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [productosRes, categoriasRes] = await Promise.all([
        getProductos(),
        getCategorias()
      ]);
      
      setProductos(productosRes.data);
      setCategorias(categoriasRes.data);
      setError(null);
    } catch (err) {
      console.error('Error al cargar datos:', err);
      setError('Error al cargar los productos. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  // Filtrado por categoría y búsqueda
  const productosFiltrados = productos.filter(p => {
    const matchCategoria = categoriaSeleccionada === 'todas' || 
                          p.categoria === parseInt(categoriaSeleccionada);
    
    const matchSearch = searchTerm === '' || 
                       p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       p.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       (p.categoria_nombre && p.categoria_nombre.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchCategoria && matchSearch;
  });

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">🍰</div>
        <p>Cargando deliciosos productos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">{error}</p>
        <button onClick={cargarDatos} className="btn-reintentar">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="hero-icon">🎂</span>
            Pastelería Meléndez
          </h1>
          <p className="hero-subtitle">
            Los mejores pasteles artesanales, hechos con amor para tus momentos especiales
          </p>
        </div>
      </section>

      <section className="search-section">
        <div className="search-container">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Buscar productos por nombre, descripción o categoría..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
            {searchTerm && (
              <button className="search-clear" onClick={clearSearch}>
                ✕
              </button>
            )}
          </div>
          {searchTerm && (
            <p className="search-results-text">
              {productosFiltrados.length} resultado(s) encontrado(s) para "{searchTerm}"
            </p>
          )}
        </div>
      </section>

      <section className="filtros-section">
        <h2 className="filtros-titulo">Nuestras Categorías</h2>
        <div className="filtros-container">
          <button
            className={`filtro-btn ${categoriaSeleccionada === 'todas' ? 'active' : ''}`}
            onClick={() => setCategoriaSeleccionada('todas')}
          >
            🎨 Todos ({productos.length})
          </button>
          {categorias.map(cat => (
            <button
              key={cat.id}
              className={`filtro-btn ${categoriaSeleccionada === cat.id.toString() ? 'active' : ''}`}
              onClick={() => setCategoriaSeleccionada(cat.id.toString())}
            >
              {cat.nombre} ({cat.productos_count})
            </button>
          ))}
        </div>
      </section>

      <section className="productos-section">
        <h2 className="productos-titulo">
          {searchTerm 
            ? `Resultados de búsqueda`
            : categoriaSeleccionada === 'todas' 
              ? 'Todos nuestros productos' 
              : categorias.find(c => c.id.toString() === categoriaSeleccionada)?.nombre}
        </h2>
        
        {productosFiltrados.length === 0 ? (
          <div className="no-productos">
            <div className="no-productos-icon">🔍</div>
            <h3>No se encontraron productos</h3>
            <p>
              {searchTerm 
                ? `No hay productos que coincidan con "${searchTerm}"`
                : 'No hay productos disponibles en esta categoría'}
            </p>
            {searchTerm && (
              <button className="btn-clear-search" onClick={clearSearch}>
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <div className="productos-grid">
            {productosFiltrados.map(producto => (
              <ProductoCard key={producto.id} producto={producto} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;