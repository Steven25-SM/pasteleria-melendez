import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCarritoQuery } from "../hooks/useCarrito";
import "./Navbar.css";
import logoPasteleria from "../assets/chocolate-icon.png";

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
        {user && <Link to="/order-history">Mis pedidos</Link>}
      </div>

      {/* DERECHA: USUARIO → CERRAR SESIÓN → CARRITO */}
      <div className="nav-right">

        {/* USUARIO */}
        {user && (
          <span className="user-name">
             {user.username}
          </span>
        )}

        {/* CERRAR SESIÓN */}
        {user ? (
          <button
            className="logout-btn"
            onClick={logout}
          >
            Cerrar Sesión
          </button>
        ) : (
          <Link to="/login" className="nav-login-btn">
            Iniciar Sesión
          </Link>
        )}

        {/* CARRITO */}
        {user && (
          <Link to="/cart" className="nav-cart">
            <span className="cart-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="35"
                height="35"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="8" cy="21" r="1"></circle>
                <circle cx="19" cy="21" r="1"></circle>
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path>
              </svg>
            </span>

            {totalItems > 0 && (
              <span className="cart-badge">
                {totalItems}
              </span>
            )}
          </Link>
        )}

      </div>

      {/* MOBILE MENU ICON */}
      <input
        type="checkbox"
        id="nav-toggle"
        className="nav-toggle"
      />

      <label
        htmlFor="nav-toggle"
        className="nav-toggle-label"
      >
        ☰
      </label>

      {/* MENÚ RESPONSIVO */}
      <div className="nav-mobile">
        <Link to="/">Inicio</Link>
        <Link to="/products">Productos</Link>

        {user && (
          <Link to="/order-history">
            Mis pedidos
          </Link>
        )}

        {user && (
          <Link to="/cart" className="mobile-cart">
            🛒 Carrito ({totalItems})
          </Link>
        )}

        {!user ? (
          <Link to="/login">
            Iniciar Sesión
          </Link>
        ) : (
          <button
            onClick={logout}
            className="mobile-logout"
          >
            Cerrar Sesión
          </button>
        )}
      </div>

    </nav>
  );
}

export default Navbar;
