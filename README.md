# Trayectoria — Portafolio profesional

Aplicación Laravel para presentar los currículums del equipo y permitir que cada integrante administre su información. El cliente usa HTML, CSS, JavaScript puro y Fetch API; Laravel expone la API y JWT protege las operaciones privadas.

## Tecnologías

- Laravel 13 y PHP 8.4
- JavaScript sin frameworks, CSS y Blade
- SQLite persistente en un volumen Docker
- JWT con `php-open-source-saver/jwt-auth`
- Docker Compose; Vite compila los assets durante la construcción de la imagen

## Estructura del proyecto

```text
app/Models/                 Modelos y relaciones
app/Http/Controllers/Api/   Lógica de la API
routes/api.php              Endpoints REST
database/migrations/        Estructura de las tablas
database/seeders/           Cuentas y perfiles iniciales
resources/views/            Vista HTML (Blade)
resources/js/app.js         Cliente Fetch y manejo del JWT
resources/css/app.css       Estilos
docker/entrypoint.sh        Arranque del contenedor
Dockerfile, compose.yaml    Configuración de Docker
```

## Base de datos

Se usa SQLite: es relacional y no necesita un servidor adicional. El modelo se describe en [docs/modelo-datos.md](docs/modelo-datos.md).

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
| `GET` | `/api/perfiles` | Público; perfiles y currículums |
| `GET` | `/api/perfiles/{id}` | Público; detalle de un perfil |
| `PUT` | `/api/perfiles/{id}` | JWT; solo el propietario |
| `POST` | `/api/perfiles/{id}/foto` | JWT; solo el propietario |
| `GET/POST` | `/api/cursos` | JWT; cursos propios |
| `GET/PUT/DELETE` | `/api/cursos/{id}` | JWT; solo recursos propios |
| `GET/POST` | `/api/habilidades` | JWT; habilidades propias |
| `GET/PUT/DELETE` | `/api/habilidades/{id}` | JWT; solo recursos propios |
| `GET/POST` | `/api/experiencias` | JWT; experiencias propias |
| `GET/PUT/DELETE` | `/api/experiencias/{id}` | JWT; solo recursos propios |
| `GET/POST` | `/api/proyectos` | JWT; proyectos propios |
| `GET/PUT/DELETE` | `/api/proyectos/{id}` | JWT; solo recursos propios |

## Probar la autenticación JWT

Con la aplicación en ejecución, en otra terminal de PowerShell:

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://localhost:8000/api/login `
  -ContentType 'application/json' `
  -Body '{"email":"kevin.ortega@example.test","password":"PerfilDemo2026!"}'
$headers = @{ Authorization = "Bearer $($login.access_token)"; Accept = 'application/json' }

# Con token: devuelve el usuario autenticado
Invoke-RestMethod -Uri http://localhost:8000/api/me -Headers $headers

# Cierra la sesión e invalida el token
Invoke-RestMethod -Method Post -Uri http://localhost:8000/api/logout -Headers $headers

# Con el mismo token: ahora responde 401
Invoke-RestMethod -Uri http://localhost:8000/api/me -Headers $headers
```

El token expira a los 60 minutos. El frontend lo guarda en `localStorage`, lo envía en la cabecera `Authorization: Bearer` y lo elimina al cerrar sesión.

## Frontend

La interfaz usa Blade, CSS propio y JavaScript puro. La portada consulta los perfiles públicos y los integrantes pueden administrar con JWT los cursos, habilidades, experiencias y proyectos asociados a su propio perfil. El backend valida la propiedad antes de cada cambio.

Los perfiles iniciales permiten probar la portada y el login. Cada integrante debe completar la información profesional y agregar su fotografía antes de la presentación.

Si la API se sirve desde otro host, define `VITE_API_BASE_URL` durante la compilación de Vite con el origen correspondiente; por defecto se usa el mismo host de Laravel.

## Declaración sobre IA

- ChatGPT: apoyo en el diseño de la interfaz, el cliente Fetch/JWT y la documentación.
- Codex: apoyo en la implementación y la configuración de Docker.
- Claude: revisión del código, preparación de la presentación y redacción de documentación.

El equipo revisa y es responsable del código presentado.
