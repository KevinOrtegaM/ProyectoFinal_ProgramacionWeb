# Trayectoria — Portafolio profesional

Aplicación Laravel para presentar los currículums del equipo y permitir que cada integrante administre su información. El cliente usa HTML, CSS, JavaScript puro y Fetch API; Laravel expone la API y JWT protege las operaciones privadas.

## Tecnologías

- Laravel 13 y PHP 8.4
- JavaScript sin frameworks, CSS y Blade
- SQLite persistente en un volumen Docker
- JWT con `php-open-source-saver/jwt-auth`
- Docker Compose; Vite compila los assets durante la construcción de la imagen

## Ejecutar con Docker

Requiere Docker Desktop con Docker Compose. Desde la raíz del proyecto, crea el archivo local de entorno y levanta la aplicación:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

La primera construcción instala Composer y npm, compila Vite, prepara claves de Laravel/JWT en el volumen persistente, ejecuta migraciones y carga las cuentas iniciales. Abre [http://localhost:8000](http://localhost:8000). Para detenerla, presiona `Ctrl+C`; para iniciarla después, usa `docker compose up`.

La base SQLite se conserva en el volumen `sqlite_data` al detener o recrear el contenedor. Para borrar la base y sus datos de prueba intencionalmente, ejecuta `docker compose down -v`.

## Cuentas de demostración

La clave de demostración es `PerfilDemo2026!` para las tres cuentas:

| Integrante | Correo |
|---|---|
| Kevin Ortega | `kevin.ortega@example.test` |
| Ryan Alegria | `ryan.alegria@example.test` |
| Monserrat Gallardo | `monserrat.gallardo@example.test` |

Son credenciales de prueba, no contraseñas personales.

## API implementada

Las rutas disponibles actualmente son:

| Método | Ruta | Acceso |
|---|---|---|
| `POST` | `/api/login` | Público; responde con `access_token` |
| `GET` | `/api/me` | JWT requerido |
| `POST` | `/api/logout` | JWT requerido |

Prueba de login con PowerShell:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:8000/api/login `
  -ContentType 'application/json' `
  -Body '{"email":"kevin.ortega@example.test","password":"PerfilDemo2026!"}'
```

Para `/api/me`, envía el token devuelto en la cabecera `Authorization: Bearer <token>`. El frontend lo guarda en `localStorage`, lo envía con las solicitudes protegidas y lo elimina al cerrar sesión.

## Integración frontend pendiente

La portada y el panel ya están preparados para consultar perfiles y administrar cursos, habilidades, experiencias y proyectos. El backend todavía debe declarar e implementar `GET /api/perfiles`, `GET/PUT /api/perfiles/{id}` y las rutas CRUD para `/api/cursos`, `/api/habilidades`, `/api/experiencias` y `/api/proyectos`, con validación de propiedad y respuestas JSON. Hasta que estén implementadas, esas secciones mostrarán un aviso de API no disponible.

Si la API se sirve desde otro host, define `VITE_API_BASE_URL` durante la compilación de Vite con el origen correspondiente; por defecto se usa el mismo host de Laravel.

## Declaración sobre IA

Se utilizó ChatGPT para apoyar el diseño de la interfaz, la implementación del cliente Fetch/JWT y la documentación. El equipo debe revisar y comprender el código antes de presentarlo.
