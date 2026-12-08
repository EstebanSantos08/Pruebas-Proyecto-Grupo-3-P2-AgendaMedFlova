# Flova Backend (MVC Local)

Backend monolítico con arquitectura **MVC** en español y conexión directa a **PostgreSQL** mediante **Prisma ORM**, pensado para ejecución local.

## Estructura del Proyecto

```text
Flova_back/
├── prisma/
│   ├── schema.prisma        # Modelos de base de datos (Usuario, Medico, HorarioAtencion, Terapia, Cita, TokenRevocado)
│   └── seed.ts              # Datos iniciales de prueba
├── src/
│   ├── models/              # Acceso a datos con Prisma
│   ├── controllers/         # Lógica de negocio y respuestas HTTP
│   ├── routes/              # Definición de rutas Express
│   ├── middlewares/         # Autenticación JWT, roles y manejo de errores
│   ├── utils/               # JWT, encriptación y validadores
│   ├── prisma.ts            # Cliente singleton de Prisma
│   └── index.ts             # Punto de entrada del servidor
├── .env.example
├── package.json
└── tsconfig.json
```

## Requisitos Previos

- Node.js 18+
- PostgreSQL ejecutándose en local

## Configuración y Ejecución Local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Copia `.env.example` a `.env` y ajusta `DATABASE_URL` con tus credenciales locales de PostgreSQL.

3. **Generar cliente Prisma, aplicar esquema y poblar datos:**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

4. **Iniciar en desarrollo:**
   ```bash
   npm run dev
   ```

   O compilar y ejecutar en modo producción local:
   ```bash
   npm run build
   npm start
   ```

## Endpoints Principales

- `GET /api/salud` — Estado del servidor
- `/api/auth` — `POST /registro`, `POST /login`, `GET /perfil`, `POST /logout`
- `/api/usuarios` — CRUD de usuarios
- `/api/medicos` — Listado y filtro por especialidad
- `/api/terapias` — Listado y CRUD (admin)
- `/api/citas` — Agendar, listar, actualizar, cancelar y consultar `/horarios-disponibles`
- `/api/estadisticas` — `/admin` y `/finanzas` (admin)
