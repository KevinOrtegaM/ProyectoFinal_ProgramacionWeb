<!doctype html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Trayectoria — Portafolio profesional</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <header class="site-header">
        <a class="brand" href="#equipo" aria-label="Trayectoria, inicio">
            <span class="brand-mark">T.</span> trayectoria
        </a>
        <button class="button button-primary" id="login-open">
            Iniciar sesión <span aria-hidden="true">↗</span>
        </button>
    </header>

    <main>
        <section class="team-section" id="equipo">
            <div class="section-heading">
                <div>
                    <p class="eyebrow">PORTAFOLIO PROFESIONAL · 2026</p>
                    <h1>Perfiles del equipo<span class="accent">.</span></h1>
                </div>
                <p class="section-intro">
                    Conoce sus currículums, habilidades y proyectos.<br>
                    Selecciona una tarjeta para ver más.
                </p>
            </div>
            <section class="about-team" aria-labelledby="about-team-title">
                <div class="about-team-heading">
                    <p class="eyebrow">QUIÉNES SOMOS</p>
                    <h2 id="about-team-title">Sobre nosotros<span class="accent">.</span></h2>
                </div>
                <div class="about-team-copy">
                    <p>Somos un equipo de tres programadores y amigos que comparten el interés por la tecnología, el desarrollo web y la creación de soluciones digitales. Nos caracterizamos por el trabajo en equipo, la creatividad y el compromiso con cada proyecto, combinando nuestros conocimientos para desarrollar páginas web funcionales, intuitivas y atractivas.</p>
                    <p>Contamos con conocimientos en Frontend y Backend, abarcando desde el diseño de interfaces y la experiencia del usuario hasta la lógica del servidor, la gestión de bases de datos y las operaciones CRUD (crear, leer, actualizar y eliminar información). Además, buscamos aplicar buenas prácticas de programación, mantener un código organizado y trabajar de manera colaborativa durante cada etapa del desarrollo.</p>
                    <p>Nuestro objetivo es transformar ideas en proyectos funcionales, aprender constantemente y superar nuevos desafíos mediante la programación y la colaboración.</p>
                </div>
            </section>
            <div class="team-grid" id="profiles-grid" aria-live="polite">
                <div class="loading-card">Cargando perfiles…</div>
            </div>
            <p class="api-note" id="api-note" hidden></p>
        </section>

        <section class="profile-section" id="perfil" hidden>
            <button class="back-link" id="back-team">← Volver a los perfiles</button>
            <div id="profile-content"></div>
        </section>

        <section class="admin-section" id="admin" hidden>
            <div class="admin-heading">
                <div>
                    <p class="eyebrow">ESPACIO PERSONAL</p>
                    <h2>Mi currículum<span class="accent">.</span></h2>
                </div>
                <button class="button button-outline" id="logout-button">Cerrar sesión</button>
            </div>
            <div class="admin-profile" id="admin-profile"></div>
            <div class="admin-tabs" role="tablist" aria-label="Secciones del currículum"></div>
            <div class="admin-toolbar">
                <p id="resource-count">Información de mi currículum</p>
                <button class="button button-primary" id="add-resource">Añadir elemento <span>＋</span></button>
            </div>
            <div id="resource-list" class="resource-list"></div>
        </section>
    </main>

    <footer>
        <a class="brand" href="#equipo"><span class="brand-mark">T.</span> trayectoria</a>
        <span>PORTAFOLIOS DEL EQUIPO · 2026</span>
        <a href="#equipo">Volver arriba ↑</a>
    </footer>

    <dialog id="login-dialog" class="modal">
        <form id="login-form" class="modal-card">
            <button type="button" class="modal-close" id="login-close" aria-label="Cerrar">×</button>
            <p class="eyebrow">ACCESO DE INTEGRANTES</p>
            <h2>Iniciar sesión<span class="accent">.</span></h2>
            <p class="modal-copy">Entra para actualizar tu propio currículum.</p>
            <label for="email">Correo electrónico</label>
            <input id="email" name="email" type="email" autocomplete="username" required placeholder="tu@correo.com">
            <label for="password">Contraseña</label>
            <input id="password" name="password" type="password" autocomplete="current-password" required placeholder="Tu contraseña">
            <p class="form-message" id="login-message" aria-live="polite"></p>
            <button class="button button-primary button-wide" type="submit">Entrar <span>↗</span></button>
        </form>
    </dialog>

    <dialog id="resource-dialog" class="modal">
        <form id="resource-form" class="modal-card">
            <button type="button" class="modal-close" id="resource-close" aria-label="Cerrar">×</button>
            <p class="eyebrow" id="resource-form-kicker">CURRÍCULUM</p>
            <h2 id="resource-form-title">Añadir elemento<span class="accent">.</span></h2>
            <div id="resource-fields"></div>
            <p class="form-message" id="resource-message" aria-live="polite"></p>
            <div class="form-actions">
                <button class="button button-outline" type="button" id="resource-cancel">Cancelar</button>
                <button class="button button-primary" type="submit">Guardar cambios <span>↗</span></button>
            </div>
        </form>
    </dialog>

    <dialog id="profile-dialog" class="modal">
        <form id="profile-form" class="modal-card">
            <button type="button" class="modal-close" id="profile-close" aria-label="Cerrar">×</button>
            <p class="eyebrow">DATOS PROFESIONALES</p>
            <h2>Editar perfil<span class="accent">.</span></h2>
            <label for="profile-title">Título profesional</label>
            <input id="profile-title" name="professional_title" maxlength="150">
            <label for="profile-presentation">Presentación</label>
            <textarea id="profile-presentation" name="presentation"></textarea>
            <label for="profile-education">Formación académica</label>
            <textarea id="profile-education" name="education"></textarea>
            <label for="profile-photo">Ruta o URL de la fotografía (opcional)</label>
            <input id="profile-photo" name="photo_path" type="text" placeholder="https://...">
            <label for="profile-photo-file">O selecciona una foto desde tu dispositivo</label>
            <input id="profile-photo-file" name="photo" type="file" accept="image/jpeg,image/png,image/webp">
            <p class="photo-help">Formatos JPG, PNG o WEBP. Tamaño máximo: 5 MB.</p>
            <p class="form-message" id="profile-message" aria-live="polite"></p>
            <div class="form-actions">
                <button class="button button-outline" type="button" id="profile-cancel">Cancelar</button>
                <button class="button button-primary" type="submit">Guardar perfil <span>↗</span></button>
            </div>
        </form>
    </dialog>
</body>
</html>
