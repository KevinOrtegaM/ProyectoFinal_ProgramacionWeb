const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'trayectoria.jwt';
const state = { profiles: [], token: localStorage.getItem(TOKEN_KEY), user: null, section: 'cursos', items: [], editing: null };
const resources = {
    cursos: { label: 'Cursos', endpoint: '/cursos', fields: [{ key: 'nombre', label: 'Nombre del curso', required: true }, { key: 'institucion', label: 'Institución' }, { key: 'fecha', label: 'Fecha / año' }, { key: 'descripcion', label: 'Descripción', type: 'textarea' }] },
    habilidades: { label: 'Habilidades', endpoint: '/habilidades', fields: [{ key: 'nombre', label: 'Habilidad', required: true }, { key: 'nivel', label: 'Nivel' }, { key: 'descripcion', label: 'Descripción', type: 'textarea' }] },
    experiencias: { label: 'Experiencias', endpoint: '/experiencias', fields: [{ key: 'cargo', label: 'Cargo', required: true }, { key: 'empresa', label: 'Empresa' }, { key: 'periodo', label: 'Periodo' }, { key: 'descripcion', label: 'Descripción', type: 'textarea' }] },
    proyectos: { label: 'Proyectos', endpoint: '/proyectos', fields: [{ key: 'nombre', label: 'Nombre del proyecto', required: true }, { key: 'rol', label: 'Rol / tecnologías' }, { key: 'url', label: 'Enlace' }, { key: 'descripcion', label: 'Descripción', type: 'textarea' }] },
};
const $ = (selector) => document.querySelector(selector);
const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const initials = (name = 'Perfil') => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
function arrayFrom(data) { if (Array.isArray(data)) return data; return data?.data ?? data?.perfiles ?? data?.items ?? []; }
function apiUrl(path) { return `${API_BASE}/api${path}`; }
async function request(path, options = {}) {
    const headers = { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}), ...(options.headers || {}) };
    const response = await fetch(apiUrl(path), { ...options, headers });
    let payload = null;
    try { payload = await response.json(); } catch { /* Empty responses are valid for DELETE. */ }
    if (!response.ok) {
        if (response.status === 401 && state.token) clearSession();
        const message = payload?.message || payload?.error || `La API respondió con estado ${response.status}.`;
        throw new Error(message);
    }
    return payload;
}
function profileInfo(profile) {
    const data = profile?.perfil || profile?.profile || profile?.data || profile || {};
    return { ...data, id: data.id ?? profile?.id, nombre: data.nombre_completo || data.nombre || data.name || profile?.name || 'Perfil sin nombre', descripcion: data.descripcion || data.presentacion || data.bio || '', rol: data.titulo_profesional || data.titulo || data.profesion || data.role || 'Integrante del equipo', foto: data.foto || data.fotografia || data.imagen || data.photo || '', cursos: data.cursos || [], habilidades: data.habilidades || [], experiencias: data.experiencias || data.experiencias_laborales || [], proyectos: data.proyectos || [] };
}
function renderProfiles() {
    const grid = $('#profiles-grid');
    if (!state.profiles.length) { grid.innerHTML = '<div class="loading-card">No hay perfiles publicados todavía. Cuando el endpoint <code>GET /api/perfiles</code> esté disponible, aparecerán aquí.</div>'; return; }
    grid.innerHTML = state.profiles.map((raw, index) => {
        const person = profileInfo(raw);
        const portrait = person.foto ? `<img src="${esc(person.foto)}" alt="Fotografía de ${esc(person.nombre)}" loading="lazy" onerror="this.outerHTML='<div class=\'portrait-fallback\'>${esc(initials(person.nombre))}</div>'">` : `<div class="portrait-fallback">${esc(initials(person.nombre))}</div>`;
        return `<article class="profile-card" tabindex="0" role="link" data-profile="${esc(person.id ?? index)}"><div class="portrait">${portrait}<span class="portrait-tag">PERFIL 0${index + 1}</span></div><div class="card-body"><span class="card-number">INTEGRANTE 0${index + 1}</span><h3>${esc(person.nombre)}</h3><p class="card-role">${esc(person.rol)}</p><p class="card-bio">${esc(person.descripcion || 'Explora su formación, habilidades y proyectos.')}</p><span class="card-link">VER CURRÍCULUM <span>↗</span></span></div></article>`;
    }).join('');
    grid.querySelectorAll('.profile-card').forEach((card) => {
        const open = () => showProfile(card.dataset.profile);
        card.addEventListener('click', open);
        card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
    });
}
async function loadProfiles() {
    try { state.profiles = arrayFrom(await request('/perfiles')); renderProfiles(); $('#api-note').hidden = true; }
    catch (error) { state.profiles = []; renderProfiles(); const note = $('#api-note'); note.hidden = false; note.textContent = `No se pudo conectar con la API (${error.message}). Verifica que el backend esté iniciado y que GET /api/perfiles esté implementado.`; }
}
function detailCards(items, emptyText) {
    if (!Array.isArray(items) || !items.length) return `<p class="section-intro">${emptyText}</p>`;
    return `<div class="detail-list">${items.map((item) => `<article class="detail-item"><strong>${esc(item.nombre || item.cargo || item.titulo || item.name || 'Elemento')}</strong><span>${esc([item.institucion || item.empresa || item.organizacion, item.nivel || item.fecha || item.periodo || item.rol].filter(Boolean).join(' · '))}</span>${item.descripcion ? `<span>${esc(item.descripcion)}</span>` : ''}</article>`).join('')}</div>`;
}
async function showProfile(id) {
    let raw = state.profiles.find((profile, index) => String(profileInfo(profile).id ?? index) === String(id));
    try { const response = await request(`/perfiles/${encodeURIComponent(id)}`); raw = response?.data || response?.perfil || response || raw; } catch { /* Use the public list if detail route is not implemented. */ }
    if (!raw) return;
    const person = profileInfo(raw);
    const image = person.foto ? `<img class="profile-portrait" src="${esc(person.foto)}" alt="Fotografía de ${esc(person.nombre)}">` : `<div class="profile-portrait portrait-fallback">${esc(initials(person.nombre))}</div>`;
    $('#profile-content').innerHTML = `<div class="profile-hero"><div><p class="eyebrow">PERFIL PROFESIONAL · TRAYECTORIA</p><h1>${esc(person.nombre)}<span class="accent">.</span></h1><p class="card-role">${esc(person.rol)}</p><p>${esc(person.descripcion || 'Perfil profesional del equipo.')}</p></div>${image}</div>${['formacion', 'cursos', 'habilidades', 'experiencias', 'proyectos'].map((key) => { const labels = { formacion: 'Formación académica', cursos: 'Cursos aprobados', habilidades: 'Habilidades técnicas', experiencias: 'Experiencia laboral', proyectos: 'Proyectos desarrollados' }; const values = person[key] || []; return `<section class="profile-block"><h3>${labels[key]}</h3>${detailCards(values, 'Información por agregar.')}</section>`; }).join('')}`;
    $('#perfil').hidden = false; $('#equipo').hidden = true; $('.quote-band').hidden = true; $('#perfil').scrollIntoView({ behavior: 'smooth' });
}
function clearSession() { state.token = null; state.user = null; localStorage.removeItem(TOKEN_KEY); $('#admin').hidden = true; }
function showAdmin(user) {
    state.user = user?.user || user?.data || user || {};
    $('#admin-profile').innerHTML = `<strong>${esc(state.user.nombre || state.user.name || state.user.email || 'Integrante')}</strong><span>${esc(state.user.email || '')}</span>`;
    $('#admin').hidden = false; $('#perfil').hidden = true; $('#equipo').hidden = true; $('.quote-band').hidden = true; $('#admin').scrollIntoView({ behavior: 'smooth' });
    renderTabs(); loadResources();
}
function renderTabs() {
    $('.admin-tabs').innerHTML = Object.entries(resources).map(([key, meta]) => `<button class="admin-tab ${state.section === key ? 'active' : ''}" role="tab" aria-selected="${state.section === key}" data-section="${key}">${meta.label}</button>`).join('');
    $('.admin-tabs').querySelectorAll('button').forEach((button) => button.addEventListener('click', () => { state.section = button.dataset.section; renderTabs(); loadResources(); }));
}
async function loadResources() {
    const meta = resources[state.section];
    try { state.items = arrayFrom(await request(meta.endpoint)); renderResourceList(); }
    catch (error) { state.items = []; $('#resource-list').innerHTML = `<div class="empty-state">No se pudieron cargar ${meta.label.toLowerCase()}. ${esc(error.message)}<br>Confirma que la ruta GET /api${meta.endpoint} esté disponible.</div>`; }
}
function renderResourceList() {
    const meta = resources[state.section]; $('#resource-count').textContent = `${state.items.length} elemento${state.items.length === 1 ? '' : 's'} · ${meta.label}`;
    if (!state.items.length) { $('#resource-list').innerHTML = '<div class="empty-state">Todavía no hay elementos en esta sección. Añade el primero con el botón de arriba.</div>'; return; }
    $('#resource-list').innerHTML = state.items.map((item) => `<article class="resource-row"><div><strong>${esc(item.nombre || item.cargo || item.titulo || item.name || 'Elemento')}</strong><small>${esc([item.institucion || item.empresa || item.nivel || item.rol, item.fecha || item.periodo].filter(Boolean).join(' · '))}</small></div><div class="row-actions"><button class="mini-button" data-edit="${esc(item.id)}">Editar</button><button class="mini-button delete" data-delete="${esc(item.id)}">Eliminar</button></div></article>`).join('');
    $('#resource-list').querySelectorAll('[data-edit]').forEach((button) => button.addEventListener('click', () => openResourceForm(state.items.find((item) => String(item.id) === button.dataset.edit))));
    $('#resource-list').querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => deleteResource(button.dataset.delete)));
}
function openResourceForm(item = null) {
    state.editing = item;
    const meta = resources[state.section];
    $('#resource-form-title').innerHTML = item ? 'Editar elemento<span class="accent">.</span>' : 'Añadir elemento<span class="accent">.</span>';
    $('#resource-fields').innerHTML = meta.fields.map((field) => `<label for="field-${field.key}">${field.label}${field.required ? ' *' : ''}</label>${field.type === 'textarea' ? `<textarea id="field-${field.key}" name="${field.key}" ${field.required ? 'required' : ''}>${esc(item?.[field.key] || '')}</textarea>` : `<input id="field-${field.key}" name="${field.key}" type="${field.key === 'url' ? 'url' : 'text'}" value="${esc(item?.[field.key] || '')}" ${field.required ? 'required' : ''}>`}`).join('');
    $('#resource-message').textContent = ''; $('#resource-dialog').showModal();
}
async function deleteResource(id) {
    if (!window.confirm('¿Eliminar este elemento de tu currículum?')) return;
    try { await request(`${resources[state.section].endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' }); await loadResources(); }
    catch (error) { window.alert(`No se pudo eliminar: ${error.message}`); }
}
$('#login-open').addEventListener('click', () => { $('#login-message').textContent = ''; $('#login-dialog').showModal(); });
$('#login-close').addEventListener('click', () => $('#login-dialog').close());
$('#login-form').addEventListener('submit', async (event) => {
    event.preventDefault(); const button = event.currentTarget.querySelector('[type=submit]'); const message = $('#login-message'); button.disabled = true; message.textContent = 'Validando credenciales…'; message.style.color = '#777a70';
    try {
        const response = await request('/login', { method: 'POST', body: JSON.stringify({ email: $('#email').value, password: $('#password').value }) });
        const token = response?.token || response?.access_token || response?.data?.token || response?.data?.access_token;
        if (!token) throw new Error('La respuesta no incluye un token JWT (campo token o access_token).');
        state.token = token; localStorage.setItem(TOKEN_KEY, token); $('#login-dialog').close(); $('#login-form').reset();
        let currentUser = response?.user || response?.data?.user || null;
        try { currentUser = await request('/me'); } catch { /* Login response can already contain the user. */ }
        showAdmin(currentUser);
    } catch (error) { message.textContent = error.message; message.style.color = '#a4483b'; }
    finally { button.disabled = false; }
});
$('#logout-button').addEventListener('click', async () => { try { if (state.token) await request('/logout', { method: 'POST' }); } catch { /* Always remove the local session, even when the API is unreachable. */ } clearSession(); $('#equipo').hidden = false; $('.quote-band').hidden = false; $('#equipo').scrollIntoView({ behavior: 'smooth' }); });
$('#back-team').addEventListener('click', () => { $('#perfil').hidden = true; $('#equipo').hidden = false; $('.quote-band').hidden = false; $('#equipo').scrollIntoView({ behavior: 'smooth' }); });
$('#add-resource').addEventListener('click', () => openResourceForm());
$('#resource-close').addEventListener('click', () => $('#resource-dialog').close());
$('#resource-cancel').addEventListener('click', () => $('#resource-dialog').close());
$('#resource-form').addEventListener('submit', async (event) => {
    event.preventDefault(); const form = event.currentTarget; const payload = Object.fromEntries(new FormData(form).entries()); const meta = resources[state.section]; const endpoint = state.editing ? `${meta.endpoint}/${encodeURIComponent(state.editing.id)}` : meta.endpoint;
    try { await request(endpoint, { method: state.editing ? 'PUT' : 'POST', body: JSON.stringify(payload) }); $('#resource-dialog').close(); await loadResources(); }
    catch (error) { $('#resource-message').textContent = error.message; }
});
loadProfiles();
if (state.token) request('/me').then(showAdmin).catch(() => clearSession());
