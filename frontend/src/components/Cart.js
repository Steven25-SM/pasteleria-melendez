import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCarrito, updateItemCarrito, removeItemCarrito, clearCarrito } from '../services/api';
import './Cart.css';

function Cart({ onCartUpdate }) {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await getCarrito();
            const data = response.data;
            setCartItems(data.items || []);
        } catch (error) {
            console.error('Error al cargar el carrito:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateQuantity = async (itemId, newQuantity) => {
        if (newQuantity < 1) return;

        try {
            await updateItemCarrito(itemId, newQuantity);
            fetchCart();
            if (onCartUpdate) onCartUpdate();
        } catch (error) {
            console.error('Error al actualizar cantidad:', error);
        }
    };

    const handleRemoveItem = async (itemId) => {
        try {
            await removeItemCarrito(itemId);
            fetchCart();
            if (onCartUpdate) onCartUpdate();
        } catch (error) {
            console.error('Error al eliminar item:', error);
        }
    };

    const handleClearCart = async () => {
        if (window.confirm('¿Estás seguro de vaciar el carrito?')) {
            try {
                await clearCarrito();
                fetchCart();
                if (onCartUpdate) onCartUpdate();
            } catch (error) {
                console.error('Error al vaciar carrito:', error);
            }
        }
    };

    const calculateTotal = () => {
        return cartItems.reduce((sum, item) => {
            if (!item.product || !item.product.price) return sum;
            return sum + (parseFloat(item.product.price) * item.quantity);
        }, 0).toFixed(2);
    };

    const handleCheckout = () => {
        navigate('/checkout');
    };

    if (loading) {
        return <div className="loading">Cargando carrito...</div>;
    }

    if (cartItems.length === 0) {
        return (
            <div className="empty-cart">
                <h2>Tu carrito está vacío</h2>
                <p>Agrega productos para comenzar tu compra</p>
                <button 
                    onClick={() => navigate('/')}
                    className="btn-seguir-comprando"
                    style={{
                        backgroundColor: '#10b981',
                        color: 'white',
                        padding: '12px 24px',
                        fontSize: '16px',
                        fontWeight: '600',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#059669';
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#10b981';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)';
                    }}
                >
                    🛍️ Ver Productos
                </button>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <div className="cart-header">
                <h2>Mi Carrito</h2>
                <button onClick={handleClearCart} className="btn-clear">
                    Vaciar Carrito
                </button>
            </div>

            <div className="cart-items">
                {cartItems.map((item) => (
                    <div key={item.id} className="cart-item">
                        <div className="item-image">
                            {item.product && item.product.image ? (
                                <img
                                    src={`http://localhost:8000${item.product.image}`}
                                    alt={item.product.name}
                                />
                            ) : (
                                <div className="no-image">Sin imagen</div>
                            )}
                        </div>

                        <div className="item-details">
                            <h3>{item.product?.name || "Producto no disponible"}</h3>
                            <p className="item-price">S/ {item.product?.price || "0.00"}</p>
                        </div>

                        <div className="item-actions">
                            <div className="quantity-controls">
                                <button
                                    onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                >
                                    -
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                    onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                >
                                    +
                                </button>
                            </div>
                            <button
                                onClick={() => handleRemoveItem(item.id)}
                                className="btn-remove"
                            >
                                Eliminar
                            </button>
                        </div>

                        <div className="item-subtotal">
                            S/ {(item.product ? (item.product.price * item.quantity).toFixed(2) : "0.00")}
                        </div>
                    </div>
                ))}
            </div>

            <div className="cart-summary">
                <div className="summary-row">
                    <span>Subtotal:</span>
                    <span>S/ {calculateTotal()}</span>
                </div>
                <div className="summary-row total">
                    <span>Total:</span>
                    <span>S/ {calculateTotal()}</span>
                </div>
                <button 
                    onClick={handleCheckout} 
                    className="btn-checkout"
                    style={{
                        backgroundColor: '#10b981',
                        color: 'white',
                        padding: '14px 28px',
                        fontSize: '18px',
                        fontWeight: '700',
                        border: 'none',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        width: '100%',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                        marginTop: '16px'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#059669';
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#10b981';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                    }}
                >
                    Proceder al Pago 🎉
                </button>
            </div>
        </div>
    );
}

export default Cart;