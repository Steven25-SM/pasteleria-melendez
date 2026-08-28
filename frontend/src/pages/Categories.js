import React, { useEffect, useState } from 'react';
import { getCategorias, getProductosPorCategoria } from '../services/api';
import ProductoCard from "../components/ProductoCard";
import './Categories.css';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await getCategorias();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar categorías:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = async (categoryId) => {
    setSelectedCategory(categoryId);
    setLoading(true);
    try {
      const resp = await getProductosPorCategoria(categoryId);
      
      // Normalizar respuesta igual que en ProductList
      let data = resp;
      if (!Array.isArray(data) && Array.isArray(data.data)) {
        data = data.data;
      }
      if (!Array.isArray(data) && Array.isArray(data.results)) {
        data = data.results;
      }
      if (!Array.isArray(data)) {
        data = [];
      }
      
      setProducts(data);
    } catch (error) {
      console.error('Error al cargar productos:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading && categories.length === 0) {
    return <div className="loading">Cargando categorías...</div>;
  }

  return (
    <div className="categories-container">
      <h2>Nuestras Categorías</h2>

      <div className="categories-grid">
        {categories.map((category) => (
          <div
            key={category.id}
            className={`category-card ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => handleCategoryClick(category.id)}
          >
            <div className="category-icon">🧁</div>
            <h3>{category.name}</h3>
            <p>{category.description}</p>
          </div>
        ))}
      </div>

      {selectedCategory && (
        <div className="category-products">
          <h3>Productos de esta categoría</h3>
          {loading ? (
            <div className="loading">Cargando productos...</div>
          ) : products.length === 0 ? (
            <p className="no-products">No hay productos en esta categoría</p>
          ) : (
            <div className="products-grid">
              {products.map((producto) => (
                <ProductoCard key={producto.id} producto={producto} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Categories;