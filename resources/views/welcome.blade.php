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
        <a class="brand" href="#inicio" aria-label="Trayectoria, inicio"><span class="brand-mark">T.</span> trayectoria</a>
        <nav aria-label="Navegación principal"><a href="#equipo">El equipo</a><button class="button button-dark" id="login-open">Acceso integrantes <span aria-hidden="true">↗</span></button></nav>
    </header>
    <main>
        <section class="hero" id="inicio">
            <div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span> PORTAFOLIO PROFESIONAL · 2026</p><h1>Personas que<br>convierten ideas<br>en <em>experiencias.</em></h1><p class="hero-text">Un espacio para conocer el talento, el recorrido y los proyectos de nuestro equipo.</p><a class="text-link" href="#equipo">Conoce al equipo <span>↓</span></a></div>
            <div class="hero-art" aria-label="Ilustración abstracta"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-sun"></div><span class="art-label">CREATIVIDAD<br>EN MOVIMIENTO</span><span class="art-index">01 — 03</span><span class="art-star">✳</span></div>
            <div class="hero-foot"><span>DISEÑO · TECNOLOGÍA · PROPÓSITO</span><span>SCROLL PARA EXPLORAR ↓</span></div>
        </section>
        <section class="team-section" id="equipo">
            <div class="section-heading"><div><p class="eyebrow">TRES CAMINOS, UNA VISIÓN</p><h2>El equipo<span class="accent">.</span></h2></div><p class="section-intro">Conoce a quienes están detrás de cada idea.<br>Selecciona un perfil para ver su trayectoria.</p></div>
            <div class="team-grid" id="profiles-grid" aria-live="polite"><div class="loading-card">Cargando perfiles desde la API…</div></div>
            <p class="api-note" id="api-note" hidden></p>
        </section>
        <section class="quote-band"><span class="quote-mark">“</span><p>El talento crece cuando<br>se comparte el camino.</p><span class="quote-caption">NUESTRO EQUIPO · 2026</span></section>
        <section class="profile-section" id="perfil" hidden>
            <button class="back-link" id="back-team">← Volver al equipo</button>
            <div id="profile-content"></div>
        </section>
        <section class="admin-section" id="admin" hidden>
            <div class="admin-heading"><div><p class="eyebrow">ESPACIO PERSONAL</p><h2>Mi trayectoria<span class="accent">.</span></h2></div><button class="button button-outline" id="logout-button">Cerrar sesión</button></div>
            <div class="admin-profile" id="admin-profile"></div>
            <div class="admin-tabs" role="tablist" aria-label="Secciones del currículum"></div>
            <div class="admin-toolbar"><p id="resource-count">Información de mi currículum</p><button class="button button-dark" id="add-resource">Añadir elemento <span>＋</span></button></div>
            <div id="resource-list" class="resource-list"></div>
        </section>
    </main>
    <footer><a class="brand" href="#inicio"><span class="brand-mark">T.</span> trayectoria</a><span>HECHO CON INTENCIÓN · 2026</span><a href="#inicio">Volver arriba ↑</a></footer>
    <dialog id="login-dialog" class="modal"><form id="login-form" class="modal-card"><button type="button" class="modal-close" id="login-close" aria-label="Cerrar">×</button><p class="eyebrow">BIENVENIDO DE VUELTA</p><h2>Acceso <em>integrantes.</em></h2><p class="modal-copy">Inicia sesión para actualizar tu currículum.</p><label for="email">Correo electrónico</label><input id="email" name="email" type="email" autocomplete="username" required placeholder="tu@correo.com"><label for="password">Contraseña</label><input id="password" name="password" type="password" autocomplete="current-password" required placeholder="Tu contraseña"><p class="form-message" id="login-message" aria-live="polite"></p><button class="button button-dark button-wide" type="submit">Iniciar sesión <span>↗</span></button></form></dialog>
    <dialog id="resource-dialog" class="modal"><form id="resource-form" class="modal-card"><button type="button" class="modal-close" id="resource-close" aria-label="Cerrar">×</button><p class="eyebrow" id="resource-form-kicker">CURRÍCULUM</p><h2 id="resource-form-title">Añadir elemento<span class="accent">.</span></h2><div id="resource-fields"></div><p class="form-message" id="resource-message" aria-live="polite"></p><div class="form-actions"><button class="button button-outline" type="button" id="resource-cancel">Cancelar</button><button class="button button-dark" type="submit">Guardar cambios <span>↗</span></button></div></form></dialog>
    <dialog id="profile-dialog" class="modal"><form id="profile-form" class="modal-card"><button type="button" class="modal-close" id="profile-close" aria-label="Cerrar">×</button><p class="eyebrow">DATOS PROFESIONALES</p><h2>Editar perfil<span class="accent">.</span></h2><label for="profile-title">Título profesional</label><input id="profile-title" name="professional_title" maxlength="150"><label for="profile-presentation">Presentación</label><textarea id="profile-presentation" name="presentation"></textarea><label for="profile-education">Formación académica</label><textarea id="profile-education" name="education"></textarea><label for="profile-photo">Ruta o URL de la fotografía</label><input id="profile-photo" name="photo_path" type="text"><p class="form-message" id="profile-message" aria-live="polite"></p><div class="form-actions"><button class="button button-outline" type="button" id="profile-cancel">Cancelar</button><button class="button button-dark" type="submit">Guardar perfil <span>↗</span></button></div></form></dialog>
</body>
</html>
