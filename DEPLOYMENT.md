# Pastelería Meléndez 

Aplicación web de comercio electrónico para una pastelería, desarrollada con **React** y **Django REST Framework**.

## 🛠️ Tecnologías

### Frontend

* React
* React Router
* React Query
* Axios
* Stripe.js

### Backend

* Python
* Django 4.2
* Django REST Framework
* Simple JWT
* SQLite
* Stripe
* Pillow
* django-cors-headers

---

# 📋 Requisitos

Antes de comenzar, instala:

* **Python 3**
* **Node.js**
* **npm**
* **Git**

---

# 📥 Instalación

Clona el repositorio:

```bash
git clone https://github.com/Steven25-SM/pasteleria-melendez.git
cd pasteleria-melendez
```

---

# 🐍 Backend — Django

Desde la carpeta raíz del proyecto:

```bash
pip install Django==4.2
pip install djangorestframework
pip install djangorestframework-simplejwt
pip install django-cors-headers
pip install Pillow
pip install stripe
pip install requests
```

También puedes instalar todas las dependencias de una sola vez:

```bash
pip install -r requirements.txt
```

Después aplica las migraciones:

```bash
python manage.py migrate
```

Inicia el servidor:

```bash
python manage.py runserver
```

El backend estará disponible en:

```text
http://127.0.0.1:8000/
```

La API estará disponible en:

```text
http://127.0.0.1:8000/api/
```

---

# 🔐 Configuración de Stripe

El proyecto utiliza **Stripe** para procesar los pagos.

Crea un archivo `.env` en la carpeta raíz del proyecto y agrega tu clave secreta de Stripe:

```env
STRIPE_SECRET_KEY=tu_clave_secreta
```

Utiliza una clave de **prueba (Test)** para ejecutar el proyecto localmente.

> Nunca subas tu clave secreta de Stripe al repositorio.

---

# ⚛️ Frontend — React

Abre una segunda terminal.

Entra a la carpeta frontend:

```bash
cd frontend
```

Instala las dependencias:

```bash
npm ci
```

Inicia React:

```bash
npm start
```

El frontend estará disponible en:

```text
http://localhost:3000/
```

---

# ▶️ Ejecutar el proyecto

Para utilizar Pastelería Meléndez necesitas ejecutar **el backend y el frontend al mismo tiempo**.

### Terminal 1 — Django

Desde la carpeta raíz:

```bash
python manage.py runserver
```

### Terminal 2 — React

Desde la carpeta `frontend`:

```bash
npm start
```

Después abre:

```text
http://localhost:3000
```

---

# 💳 Prueba de pagos

Para probar los pagos utiliza una tarjeta de prueba de Stripe:

```text
Número: 4242 4242 4242 4242
Fecha: cualquier fecha futura
CVC: cualquier valor
```

El pago se procesa mediante **Stripe PaymentIntents** y, después de una confirmación exitosa, el pedido se registra en el historial.

---

# ✨ Funcionalidades

* Registro de usuarios
* Inicio y cierre de sesión
* Autenticación mediante JWT
* Visualización de productos
* Categorías
* Detalle de productos
* Carrito de compras
* Modificación de cantidades
* Eliminación de productos
* Checkout
* Pagos con Stripe
* Confirmación de pedidos
* Historial de pedidos

---

# 📁 Estructura del proyecto

```text
pasteleria-melendez/
│
├── backend/
├── productos/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── hooks/
│       └── services/
│
├── manage.py
├── requirements.txt
└── .gitignore
```

## 📌 Nota

El proyecto utiliza **SQLite** como base de datos para facilitar su ejecución local.

Está orientado principalmente a **demostración y portafolio**.
