# Flova — Sistema de Gestión de Citas Médicas (Monorepo Local)

Sistema integral para la gestión de citas médicas, terapias y especialistas, estructurado en **español** para ejecución **100% local**, compuesto por un backend **MVC** con Prisma + PostgreSQL, un frontend en **React + TypeScript + Vite** y una suite de pruebas **E2E con Playwright**.

---

## 📁 Estructura General del Proyecto

```text
Pruebas-Proyecto-Grupo-3-P2-AgendaMedFlova/
├── Flova_back/                     # Backend API REST (Express + TypeScript + Prisma + PostgreSQL)
│   ├── prisma/
│   │   ├── schema.prisma           # Modelos: Usuario, Medico, HorarioAtencion, Terapia, Cita, TokenRevocado
│   │   ├── seed.ts                 # Datos iniciales (admin, médicos, pacientes, terapias, horarios)
│   │   └── migrations/
│   ├── src/
│   │   ├── models/                 # Capa Modelo (consultas Prisma encapsuladas)
│   │   ├── controllers/            # Capa Controlador (reglas de negocio y respuestas HTTP)
│   │   ├── routes/                 # Rutas Express (/api/auth, /api/citas, /api/medicos, etc.)
│   │   ├── middlewares/            # Autenticación JWT, control de roles y manejo de errores
│   │   ├── utils/                  # JWT, bcrypt y validadores (cédula ecuatoriana, anticipación)
│   │   ├── prisma.ts               # Cliente singleton de Prisma
│   │   └── index.ts                # Servidor Express (puerto 3000)
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── Flova_front/                    # Frontend Web (React + TypeScript + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── api/                    # Cliente HTTP (fetch + JWT) y servicios por módulo
│   │   ├── context/                # AuthContext (gestión global de sesión y rol)
│   │   ├── components/             # Layout, RutaProtegida, EstadoBadge
│   │   ├── pages/
│   │   │   ├── publico/            # Inicio (catálogo), Login y Registro
│   │   │   ├── paciente/           # Agendar cita, Mis citas, Mi perfil
│   │   │   ├── medico/             # Agenda del médico (confirmar, completar, notas médicas)
│   │   │   └── admin/              # Dashboard financiero, CRUD de terapias, gestión de usuarios
│   │   └── types/                  # Interfaces TypeScript alineadas al backend
│   ├── tests/                      # Pruebas E2E con Playwright (10 pruebas × 2 navegadores = 20 ejecuciones)
│   │   ├── auth.spec.js            # Interfaz de login, credenciales inválidas y válidas
│   │   ├── citas.spec.js           # Validación, agendamiento, flujo completo con completado y filtrado (Pendientes/Completadas/Todas)
│   │   └── terapias.spec.js        # Validación, creación y eliminación de terapias
│   ├── playwright.config.js        # Configuración (Chromium, Firefox, HTML + List reporter)
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Cómo Funciona la Arquitectura

1. **Backend (`Flova_back`, puerto `3000`):**
   - Sigue el patrón **MVC** (`routes` → `controllers` → `models` → `PostgreSQL/Prisma`).
   - Autenticación mediante **JWT** (`Authorization: Bearer <token>`) con revocación de tokens al cerrar sesión (`TokenRevocado`).
   - Control de acceso por roles: `paciente`, `medico` y `admin`.
   - Reglas de negocio integradas:
     - Validación de cédula ecuatoriana en registro.
     - Cálculo de horarios disponibles en bloques de 30 minutos según `HorarioAtencion` y citas ocupadas.
     - Anticipación mínima de **12 horas** para agendar y **24 horas** para cancelar.
     - Estadísticas administrativas y financieras por estado, terapia y médico.

2. **Frontend (`Flova_front`, puerto `5173`):**
   - Consume directamente la API local en `http://localhost:3000/api`.
   - Redirige automáticamente según el rol al iniciar sesión:
     - `paciente` → `/paciente/citas`
     - `medico` → `/medico/agenda`
     - `admin` → `/admin/dashboard`
   - Utiliza etiquetas accesibles (`<label>`, `role="alert"`) para compatibilidad directa con selectores semánticos de Playwright.

3. **Pruebas E2E (`Flova_front/tests/`):**
   - Ejecutadas con **Playwright** sobre **Chromium** y **Firefox** contra `npm run preview` (`http://localhost:5173`).
   - Cobertura completa de las **8 pruebas funcionales** (10 casos E2E / 20 ejecuciones en verde):
     - Interfaz de autenticación, rechazo de credenciales incorrectas y login válido.
     - Validación de campos vacíos al agendar citas o registrar terapias (`role="alert"`).
     - Creación correcta de citas y terapias.
     - Flujo completo de autenticación, creación, completado (`completed`) y filtrado (`Pendientes`, `Completadas`, `Todas`).
     - Eliminación de registros y verificación de desaparición en la interfaz.
   - Simulan las respuestas de la API mediante `page.route(...)` para ejecutarse de forma determinista y sin depender de estado previo de base de datos.

---

## 🚀 Guía de Ejecución Local

### Requisitos
- **Node.js** 18+
- **PostgreSQL** corriendo en local

### 1. Levantar el Backend (`Flova_back`)

```bash
cd Flova_back
npm install
cp .env.example .env
# Edita .env con tu DATABASE_URL local de PostgreSQL
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```
- API disponible en: `http://localhost:3000`
- Health check: `GET http://localhost:3000/api/salud`

### 2. Levantar el Frontend (`Flova_front`)

```bash
cd Flova_front
npm install
npm run dev
```
- Aplicación disponible en: `http://localhost:5173`

### 3. Ejecutar Pruebas E2E con Playwright

```bash
cd Flova_front
npm run build
npx playwright install chromium firefox
npm run test:e2e
```
Para ver el reporte HTML generado:
```bash
npm run test:e2e:report
```

---

## 🔑 Credenciales de Prueba (`seed.ts`)

| Rol | Cédula / Usuario | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `admin` | `admin123` |
| **Paciente** | `1234567890` | `password123` |
| **Médico** | `1111111111` | `password123` |

---

## 📡 Resumen de Endpoints (`Flova_back`)

- `GET /api/salud` — Estado del servidor
- `POST /api/auth/registro`, `POST /api/auth/login`, `GET /api/auth/perfil`, `POST /api/auth/logout`
- `GET/PUT/DELETE /api/usuarios`
- `GET /api/medicos`, `GET /api/medicos/especialidad/:especialidad`, `GET /api/medicos/:id`
- `GET/POST/PUT/DELETE /api/terapias`
- `GET /api/citas/horarios-disponibles`, `GET/POST/PUT/DELETE /api/citas`
- `GET /api/estadisticas/admin`, `GET /api/estadisticas/finanzas`
