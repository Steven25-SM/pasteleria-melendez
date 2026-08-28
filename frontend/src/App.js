import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider, useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Home from './components/Home';
import ProductList from './components/ProductList';
import OrderHistory from './components/OrderHistory';

import Carrito from './pages/Carrito';
import Categories from './pages/Categories';
import ProductDetail from './pages/ProductDetail';

import Login from './components/Login';
import Register from './components/Register';
import Checkout from './components/Checkout';

import { getCart } from './services/api';

import './App.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: false }
  }
});

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Cargando...</div>;
  return user ? children : <Navigate to="/login" />;
}

function AppContent() {
  const [cartCount, setCartCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (user) fetchCartCount();
    else setCartCount(0);
  }, [user]);

  const fetchCartCount = async () => {
    try {
      const res = await getCart();
      const count = res.data.items?.reduce((sum, i) => sum + i.cantidad, 0) || 0;
      setCartCount(count);
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="main-content">
        <Routes>

          {/* HOME */}
          <Route path="/" element={<Home />} />

          {/* PRODUCTOS */}
          <Route path="/products" element={<ProductList />} />

          {/* CATEGORÍAS */}
          <Route path="/categorias" element={<Categories />} />

          {/* DETALLE PRODUCTO */}
          <Route path="/producto/:id" element={<ProductDetail />} />

          {/* LOGIN */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* CARRITO */}
          <Route path="/cart" element={
            <ProtectedRoute>
              <Carrito />
            </ProtectedRoute>
          } />

          {/* CHECKOUT */}
          <Route path="/checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />

          {/* HISTORIAL */}
          <Route path="/order-history" element={
            <ProtectedRoute>
              <OrderHistory />
            </ProtectedRoute>
          } />

        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}
