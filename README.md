#  Pastelería Meléndez

**Pastelería Meléndez** es una aplicación web de comercio electrónico desarrollada como proyecto académico durante el **4.º ciclo de Desarrollo y Diseño de Software**.

El proyecto simula una tienda online de productos de pastelería, permitiendo a los usuarios explorar productos, gestionar su carrito, realizar pagos en línea y consultar sus pedidos.

Posteriormente, el proyecto fue actualizado para **corregir errores, mejorar la interfaz y optimizar algunas funcionalidades**.

## ✨ Funcionalidades

* 👤 Registro e inicio de sesión
* 🔐 Autenticación mediante JWT
* 🍰 Catálogo de productos
* 📂 Categorías
* 🔎 Detalle de productos
* 🛒 Carrito de compras
* ➕ Modificación de cantidades
* 🗑️ Eliminación de productos
* 💳 Pagos mediante Stripe
* 📦 Gestión de pedidos
* 🧾 Historial de pedidos
* ⚡ Prefetch de productos
* 📱 Diseño responsive

## 🛠️ Tecnologías

### Frontend

* **React**
* **React Router**
* **TanStack React Query**
* **Axios**
* **Stripe.js**
* **CSS**

### Backend

* **Python**
* **Django**
* **Django REST Framework**
* **Simple JWT**
* **SQLite**
* **Stripe**
* **Pillow**
* **django-cors-headers**

## 💳 Pagos

El proyecto cuenta con una **integración de pagos mediante Stripe**, utilizando **PaymentIntents** para procesar y confirmar las transacciones.

También permite utilizar **Link**, la solución de pago acelerado de Stripe, cuando está disponible durante el proceso de checkout.

## 🏗️ Arquitectura

```text
React
  │
  │ HTTP / REST API
  ▼
Django REST Framework
  │
  ├── Autenticación JWT
  ├── Productos
  ├── Categorías
  ├── Carrito
  ├── Pedidos
  └── Stripe
       │
       ▼
     SQLite
```

## 📸 Capturas

### 🏠 Página principal

<img width="1902" height="911" alt="Página principal de Pastelería Meléndez" src="https://github.com/user-attachments/assets/53b37c64-d404-4a55-b7c1-90261560da22" />

### 🛍️ Catálogo de productos

<img width="1543" height="757" alt="Catálogo de productos" src="https://github.com/user-attachments/assets/ff9727ce-7c89-4b5b-af54-8bcb3bb11e64" />

### 🍰 Detalle del producto

<img width="1111" height="717" alt="Detalle del producto" src="https://github.com/user-attachments/assets/7cf8530a-37be-4a47-9b0c-f1894e35b32a" />

### 🛒 Carrito de compras

<img width="1161" height="571" alt="Carrito de compras" src="https://github.com/user-attachments/assets/6b031c68-bb03-4134-920a-7436cd33d5ba" />

### 📦 Detalles de la compra

<img width="537" height="782" alt="Detalles de la compra" src="https://github.com/user-attachments/assets/7fae3d1e-cc88-420d-a80d-46ae26ea46cc" />

### 💳 Checkout y pago con Stripe

<img width="1453" height="548" alt="Checkout con Stripe" src="https://github.com/user-attachments/assets/1117b8f4-b243-4bf3-86f3-cc860b45a1a7" />

### 🔐 Inicio de sesión

<img width="557" height="550" alt="Inicio de sesión" src="https://github.com/user-attachments/assets/14c79617-2bd3-4663-b602-0b4e164a3b8f" />

### 📝 Registro de usuario

<img width="647" height="785" alt="Registro de usuario" src="https://github.com/user-attachments/assets/d372f907-ec0b-4140-b2a4-42a8b1f4688c" />


## 🚀 Configuración

Consulta la **[guía de despliegue](DEPLOYMENT.md)** para conocer los requisitos, instalación y configuración completa del proyecto.

## 👨‍💻 Proyecto académico

Desarrollado originalmente durante el **4.º ciclo de Desarrollo y Diseño de Software** y posteriormente incluido al portafolio personal.

**Pastelería Meléndez — E-commerce Web** 🍰
