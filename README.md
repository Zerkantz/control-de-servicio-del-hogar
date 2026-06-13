# Control de Servicios del Hogar

SPA responsiva para administrar servicios del hogar por usuario y por hogar. La version actual usa frontend React, backend Express y MySQL en el servidor SSH del equipo 07.

## Requisitos

- Node.js
- MySQL en el servidor SSH
- Acceso SSH a `equipo_07ricardo_martinez@2.25.174.243`

## Ejecucion local del frontend

La base de datos oficial vive en el SSH. En desarrollo, el frontend apunta al API del servidor:

```bash
cd frontend
npm install
npm run dev
```

Abre:

```text
http://localhost:5173
```

Si necesitas apuntar a otro API temporalmente:

```bash
set VITE_API_URL=http://localhost:3001/api
npm run dev
```

## Cuenta predeterminada

El backend crea una cuenta inicial si no existe:

- Email: `ricardo@controlhogar.local`
- Contrasena: `Ricardo123`

Puedes cambiarla antes de arrancar el backend modificando estas variables:

```env
DEFAULT_USER_NAME=Ricardo Martinez
DEFAULT_USER_EMAIL=ricardo@controlhogar.local
DEFAULT_USER_PASSWORD=Ricardo123
```

## Rutas

- `/`: dashboard de resumen
- `/hogares`: alta y seleccion de hogares
- `/servicios`: servicios por hogar
- `/pagos`: lista con busqueda y filtro
- `/reportes`: estadisticas por mes, seis meses o ano
- `/pagos/registrar`: formulario de registro
- `/pagos/editar/:id`: formulario de edicion

## API

En produccion el frontend llama a:

```text
/equipo_07ricardo_martinez/api
```

Endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/hogares`
- `POST /api/hogares`
- `GET /api/servicios`
- `POST /api/servicios`
- `GET /api/pagos`
- `GET /api/pagos/:id`
- `POST /api/pagos`
- `PUT /api/pagos/:id`
- `DELETE /api/pagos/:id`

## Despliegue

Usa [DEPLOY_EQUIPO_07.md](DEPLOY_EQUIPO_07.md). Este proyecto se despliega con:

- frontend en `/home/equipo_07ricardo_martinez/public/`
- backend en `/home/equipo_07ricardo_martinez/app/`
- SQL importado en `db_equipo_07ricardo_martinez`
