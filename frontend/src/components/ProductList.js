import React, { useEffect, useState } from 'react';
import { getProductos } from '../services/api';
import ProductoCard from './ProductoCard';
import './ProductList.css';

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const resp = await getProductos();

        // Normalizamos la respuesta para que SIEMPRE sea un array
        let data = resp;

        // Si viene como { data: [...] }
        if (!Array.isArray(data) && Array.isArray(data.data)) {
          data = data.data;
        }

        // Si viene paginada: { results: [...] }
        if (!Array.isArray(data) && Array.isArray(data.results)) {
          data = data.results;
        }

        if (!Array.isArray(data)) {
          console.error('Formato inesperado de productos:', resp);
          data = [];
        }

        setProducts(data);
        setError(null);
      } catch (err) {
        console.error('Error al cargar productos:', err);
        setError('Error al cargar los productos. Intenta de nuevo.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return <div className="loading">Cargando productos...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <p>{error}</p>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="empty-products">
        <h2>No hay productos disponibles</h2>
        <p>Intenta más tarde.</p>
      </div>
    );
  }

  return (
    <div className="product-list-container">
      <h2>Todos nuestros productos</h2>
      <div className="products-grid">
        {products.map((producto) => (
          <ProductoCard key={producto.id} producto={producto} />
        ))}
      </div>
    </div>
  );
}

export default ProductList;
