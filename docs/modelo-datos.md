# Modelo de datos y base de datos

## Relaciones

```mermaid
erDiagram
    USERS ||--|| PROFILES : "tiene un"
    PROFILES ||--o{ COURSES : "incluye"
    PROFILES ||--o{ SKILLS : "incluye"
    PROFILES ||--o{ EXPERIENCES : "incluye"
    PROFILES ||--o{ PROJECTS : "incluye"

    USERS {
        bigint id PK
        string name
        string email UK
        string password
    }
    PROFILES {
        bigint id PK
        bigint user_id FK
        string professional_title
        text presentation
        text education
        string photo_path
    }
    COURSES {
        bigint id PK
        bigint profile_id FK
        string name
        string institution
        smallint completion_year
    }
    SKILLS {
        bigint id PK
        bigint profile_id FK
        string name
        string level
    }
    EXPERIENCES {
        bigint id PK
        bigint profile_id FK
        string position
        string company
        text description
        date start_date
        date end_date
    }
    PROJECTS {
        bigint id PK
        bigint profile_id FK
        string name
        text description
        string project_url
        string repository_url
    }
```

Cada cuenta tiene un perfil, y ese perfil puede tener varios cursos, habilidades, experiencias y proyectos. La columna `profiles.user_id` es única para impedir perfiles duplicados para una misma cuenta. Las tablas relacionadas guardan `profile_id` como clave foránea. Si se elimina un perfil, sus registros dependientes se eliminan en cascada.

## Elección de SQLite

Usamos SQLite porque es una base relacional compatible con Laravel que no necesita un servidor de base de datos adicional. Las claves foráneas representan las relaciones y las migraciones permiten reconstruir el esquema desde el código.

En Docker, el archivo de SQLite se guarda dentro del volumen `sqlite_data` definido en `compose.yaml`. El volumen conserva la base al recrear o reiniciar el contenedor.

## Archivos relacionados

- `app/Models/`: modelos Eloquent y relaciones entre entidades.
- `database/migrations/`: estructura y claves foráneas de las tablas.
- `database/seeders/DatabaseSeeder.php`: crea las tres cuentas iniciales y sus perfiles de demostración.
- `compose.yaml`: configura la base SQLite persistente para Docker.

## Comandos para inicializar y revisar

Desde la raíz del proyecto:

```powershell
docker compose up -d --build
docker compose exec app php artisan migrate --seed
docker compose exec app php artisan migrate:status
```

Para comprobar que los registros sobreviven al reinicio:

```powershell
docker compose restart app
docker compose exec app php artisan migrate:status
```

El volumen de SQLite conserva los datos durante el reinicio normal del servicio. No se debe ejecutar `docker compose down -v` si se quieren mantener los datos, porque la opción `-v` elimina el volumen.
