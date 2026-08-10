# Gestor de Finanzas Personal 💰

Una aplicación web moderna y *responsive* diseñada para ayudarte a controlar tus finanzas personales, gestionar ingresos y gastos, y visualizar tus datos a través de gráficos interactivos. Este proyecto ha sido desarrollado como una aplicación full-stack con una arquitectura robusta.

## 🌟 Características Principales

- **Panel de Control (Dashboard):** Visión general de tus finanzas con el saldo neto actual, un desglose de los gastos mensuales en un gráfico circular, y la evolución anual del saldo en un gráfico de líneas.
- **Gestión de Movimientos:** Registro, edición y eliminación de transacciones (ingresos y gastos) con selectores de fecha personalizados y categorías.
- **Categorías Personalizables:** Crea tus propias categorías (ej. *Alimentación*, *Ocio*, *Nómina*), asígnales si son ingresos o gastos y escoge su color representativo para los gráficos.
- **Filtros por Fecha:** Examina tu historial filtrando por cualquier mes y año en particular.
- **Diseño Moderno y Responsivo:** Interfaz oscura (*Dark Mode*), elegante y adaptada tanto a pantallas de escritorio como a dispositivos móviles.

## 💻 Tecnologías Utilizadas

### Frontend
- **React (con Vite):** Framework principal para construir la interfaz de usuario.
- **TypeScript:** Tipado estático para un código más seguro y mantenible.
- **Recharts:** Librería de gráficos para los *PieCharts*, *BarCharts* y *LineCharts*.
- **CSS3:** Estilos Vanilla CSS modulares con variables y diseño adaptativo.

### Backend
- **Java 21 con Spring Boot:** Framework backend para crear la API REST.
- **Spring Data JPA & Hibernate:** ORM para la gestión y persistencia de datos en la base de datos.
- **H2 Database (o la BD que hayas configurado):** Base de datos relacional.
- **Arquitectura MVC:** Separación limpia de Modelos, Controladores y Servicios.

## 🚀 Despliegue Rápido con Docker (Recomendado)

La forma más sencilla de ejecutar esta aplicación es utilizando Docker. No necesitas tener instalado Java, Node.js ni PostgreSQL, el sistema creará entornos aislados automáticamente.

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/gestor-finanzas.git
cd gestor-finanzas
```

### 2. Ejecutar Docker Compose
Asegúrate de tener [Docker](https://www.docker.com/products/docker-desktop/) instalado en tu equipo. Abre una terminal en la raíz del proyecto y ejecuta:
```bash
docker-compose up --build
```

Este comando levantará tres servicios automáticamente:
1. **La base de datos PostgreSQL** (en el puerto 5432).
2. **El backend en Spring Boot** (en el puerto 8080).
3. **El frontend en React servido por Nginx** (en el puerto 5173).

Una vez que termine de compilar e iniciar, abre tu navegador y ve a:
👉 `http://localhost:5173`

---
### Desarrollo Manual (Sin Docker)
Si prefieres levantar los entornos manualmente para desarrollar:
- **Backend:** Ve a `/gestor-finanzas` y ejecuta `./mvnw spring-boot:run`
- **Frontend:** Ve a `/frontend`, ejecuta `npm install` y luego `npm run dev`

---
