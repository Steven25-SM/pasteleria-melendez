import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCarritoQuery } from "../hooks/useCarrito";
import "./Navbar.css";
import logoPasteleria from "../assets/chocolate-icon.png"; // ajusta si tu logo está en otro lugar

function Navbar() {
  const { user, logout } = useAuth();
  const { data } = useCarritoQuery();
  const totalItems = data?.total_items || 0;


  return (
    <nav className="navbar">
      {/* IZQUIERDA: LOGO + TÍTULO */}
      <div className="nav-left">
        <Link to="/" className="nav-logo">
          <img src={logoPasteleria} alt="Pastelería Meléndez" />
          <span>Pastelería Meléndez</span>
        </Link>
      </div>

      {/* CENTRO: LINKS */}
      <div className="nav-links">
        <Link to="/">Inicio</Link>
        <Link to="/categorias">Categorías</Link>
        {user && <Link to="/order-history">Mis pedidos</Link>}
      </div>


      {/* DERECHA: CARRITO + USUARIO */}
      <div className="nav-right">

        {/* CARRITO */}
        {user && (
          <Link to="/cart" className="nav-cart">
            <span className="cart-icon">🛒</span>
            {totalItems > 0 && (
              <span className="cart-badge">{totalItems}</span>
            )}
          </Link>
        )}

        {/* USUARIO */}
        {!user ? (
          <Link to="/login" className="nav-login-btn">
            Iniciar Sesión
          </Link>
        ) : (
          <div className="nav-user">
            <span className="user-name">👤 {user.username}</span>
            <button className="logout-btn" onClick={logout}>
              Cerrar Sesión
            </button>
          </div>
        )}
      </div>

      {/* MOBILE MENU ICON */}
      <input type="checkbox" id="nav-toggle" className="nav-toggle" />
      <label htmlFor="nav-toggle" className="nav-toggle-label">
        ☰
      </label>

      {/* MENÚ RESPONSIVO */}
      <div className="nav-mobile">
        <Link to="/">Inicio</Link>
        <Link to="/products">Productos</Link>
        {user && <Link to="/orders">Mis pedidos</Link>}

        {user && (
          <Link to="/cart" className="mobile-cart">
            🛒 Carrito ({totalItems})
          </Link>
        )}

        {!user ? (
          <Link to="/login">Iniciar Sesión</Link>
        ) : (
          <button onClick={logout} className="mobile-logout">
            Cerrar Sesión
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
