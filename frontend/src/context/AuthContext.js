import React, { createContext, useState, useContext, useEffect } from "react";

import {
  loginApi,
  registerApi,
  logout as logoutApi,
  getUserProfile,
} from "../services/api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ======================================================
  // COMPROBAR SESIÓN AL ABRIR LA APLICACIÓN
  // ======================================================

  useEffect(() => {
    const restoreSession = async () => {
      const savedUser = localStorage.getItem("user");
      const accessToken = localStorage.getItem("access_token");
      const refreshToken = localStorage.getItem("refresh_token");

      // No hay tokens → usuario visitante
      if (!accessToken || !refreshToken) {
        setLoading(false);
        return;
      }

      try {
        /*
         * Pedimos el perfil.
         *
         * Si el access token todavía sirve:
         *     → Django responde 200
         *
         * Si expiró:
         *     → Axios intenta usar el refresh token
         *     → obtiene un nuevo access token
         *     → repite esta petición
         */
        const response = await getUserProfile();

        setUser(response.data);

        // Actualizamos también el usuario guardado
        localStorage.setItem(
          "user",
          JSON.stringify(response.data)
        );

      } catch (error) {
        /*
         * Si llegamos aquí significa que:
         *
         * - el access token falló
         * - y el refresh token tampoco pudo renovar
         *
         * Por tanto, la sesión ya no es válida.
         */

        console.log("Sesión expirada.");

        localStorage.removeItem("user");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");

        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // ======================================================
  // LOGIN
  // ======================================================

  const login = async ({ username, password }) => {
    try {
      const response = await loginApi(username, password);

      const { user, tokens } = response.data;

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      localStorage.setItem(
        "access_token",
        tokens.access
      );

      localStorage.setItem(
        "refresh_token",
        tokens.refresh
      );

      setUser(user);

      return {
        success: true,
      };

    } catch (error) {
      console.log(
        "LOGIN ERROR:",
        error.response?.data
      );

      return {
        success: false,
        error:
          error.response?.data?.error ||
          error.response?.data?.username?.[0] ||
          "Credenciales inválidas",
      };
    }
  };

  // ======================================================
  // REGISTER
  // ======================================================

  const register = async ({
    username,
    email,
    password,
  }) => {
    try {
      await registerApi({
        username,
        email,
        password,
      });

      return {
        success: true,
      };

    } catch (error) {
      console.error(
        "REGISTER ERROR:",
        error.response?.data
      );

      return {
        success: false,
        error:
          error.response?.data?.username?.[0] ||
          error.response?.data?.email?.[0] ||
          error.response?.data?.password?.[0] ||
          "Error al registrar usuario",
      };
    }
  };

  // ======================================================
  // LOGOUT
  // ======================================================

  const logout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error(
        "Logout error:",
        error
      );
    }

    localStorage.removeItem("user");
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    setUser(null);
  };

  // ======================================================
  // VALOR DEL CONTEXTO
  // ======================================================

  const value = {
    user,
    loading,
    login,
    register,
    logout,

    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};