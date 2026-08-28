import axios from "axios";

const API_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================
// Antes de cada petición:
// - Busca el access_token
// - Si existe, lo coloca en Authorization
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================
// Si Django responde 401:
// 1. Intentamos usar refresh_token
// 2. Obtenemos un nuevo access_token
// 3. Repetimos la petición original
// 4. Si el refresh falla, eliminamos la sesión
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // Si NO es 401, simplemente devolvemos el error
    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Evita intentar renovar infinitamente
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = localStorage.getItem("refresh_token");

    // ==================================================
    // NO TENEMOS REFRESH TOKEN
    // ==================================================
    // El usuario realmente no puede renovar su sesión.
    if (!refreshToken) {
      localStorage.removeItem("user");
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");

      return Promise.reject(error);
    }

    try {
      // ==================================================
      // PEDIR NUEVO ACCESS TOKEN
      // ==================================================

      const response = await axios.post(
        `${API_URL}/auth/token/refresh/`,
        {
          refresh: refreshToken,
        }
      );

      const newAccessToken = response.data.access;

      // Guardamos el nuevo token
      localStorage.setItem("access_token", newAccessToken);

      // Actualizamos la petición original
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      // Repetimos la petición que había fallado
      return api(originalRequest);

    } catch (refreshError) {
      // ==================================================
      // EL REFRESH TOKEN TAMBIÉN FALLÓ
      // ==================================================

      console.error("Refresh token inválido o expirado.");

      localStorage.removeItem("user");
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");

      return Promise.reject(refreshError);
    }
  }
);

// ======================================================
// AUTENTICACIÓN
// ======================================================

export const registerApi = (userData) =>
  api.post("/auth/register/", {
    username: userData.username,
    email: userData.email,
    password: userData.password,
    password2: userData.password2,
  });

export const loginApi = (username, password) =>
  api.post("/auth/login/", {
    username: String(username),
    password: String(password),
  });

export const logout = () => {
  const refreshToken = localStorage.getItem("refresh_token");

  return api.post("/auth/logout/", {
    refresh: refreshToken,
  });
};

export const getUserProfile = () => api.get("/auth/profile/");

// ======================================================
// PRODUCTOS
// ======================================================

export const getProductos = () => api.get("/productos/");

export const getProducto = (id) =>
  api.get(`/productos/${id}/`);

export const getProductosDestacados = () =>
  api.get("/productos/destacados/");

export const getProductosRecomendados = (id) =>
  api.get(`/productos/${id}/recomendados/`);

// ======================================================
// CATEGORÍAS
// ======================================================

export const getCategorias = () =>
  api.get("/categorias/");

export const getCategoria = (id) =>
  api.get(`/categorias/${id}/`);

export const getProductosPorCategoria = (id) =>
  api.get(`/categorias/${id}/productos/`);

// ======================================================
// CARRITO
// ======================================================

export const getCarrito = () =>
  api.get("/carrito/");

export const addItemCarrito = (producto_id, cantidad = 1) =>
  api.post("/carrito/add_item/", {
    producto_id,
    cantidad,
  });

export const updateItemCarrito = (item_id, cantidad) =>
  api.patch("/carrito/update_item/", {
    item_id,
    cantidad,
  });

export const removeItemCarrito = (item_id) =>
  api.delete(`/carrito/remove_item/?item_id=${item_id}`);

export const clearCarrito = () =>
  api.delete("/carrito/clear/");

export const getCart = getCarrito;

// ======================================================
// ÓRDENES
// ======================================================

export const getOrdenes = () =>
  api.get("/ordenes/");

export const getOrden = (id) =>
  api.get(`/ordenes/${id}/`);

export const getOrderHistory = getOrdenes;

// ======================================================
// STRIPE
// ======================================================

export const createPaymentIntent = () =>
  api.post("/ordenes/crear_payment_intent/");

export const confirmOrder = (data) =>
  api.post("/ordenes/confirmar_pago/", data);

export default api;