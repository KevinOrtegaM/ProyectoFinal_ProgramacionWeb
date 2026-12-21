const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'trayectoria.jwt';
const state = { profiles: [], token: localStorage.getItem(TOKEN_KEY), user: null, profile: null, section: 'cursos', items: [], editing: null };
const resources = {
    cursos: { label: 'Cursos', endpoint: '/cursos', collection: 'courses', fields: [{ key: 'name', label: 'Nombre del curso', required: true }, { key: 'institution', label: 'Institución' }, { key: 'completion_year', label: 'Año de finalización', type: 'number' }] },
    habilidades: { label: 'Habilidades', endpoint: '/habilidades', collection: 'skills', fields: [{ key: 'name', label: 'Habilidad', required: true }, { key: 'level', label: 'Nivel' }] },
    experiencias: { label: 'Experiencias', endpoint: '/experiencias', collection: 'experiences', fields: [{ key: 'position', label: 'Cargo', required: true }, { key: 'company', label: 'Empresa', required: true }, { key: 'start_date', label: 'Fecha de inicio', type: 'date' }, { key: 'end_date', label: 'Fecha de término', type: 'date' }, { key: 'description', label: 'Descripción', type: 'textarea' }] },
    proyectos: { label: 'Proyectos', endpoint: '/proyectos', collection: 'projects', fields: [{ key: 'name', label: 'Nombre del proyecto', required: true }, { key: 'project_url', label: 'Enlace del proyecto', type: 'url' }, { key: 'repository_url', label: 'Repositorio', type: 'url' }, { key: 'description', label: 'Descripción', type: 'textarea' }] },
};
const $ = (selector) => document.querySelector(selector);
const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const initials = (name = 'Perfil') => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
function arrayFrom(data) { if (Array.isArray(data)) return data; return data?.data ?? data?.perfiles ?? data?.items ?? []; }
function apiUrl(path) { return `${API_BASE}/api${path}`; }
async function request(path, options = {}) {
    const headers = { Accept: 'application/json', ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}), ...(options.headers || {}) };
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
    const user = data.user || profile?.user || {};
    return { ...data, id: data.id ?? profile?.id, nombre: data.nombre_completo || data.nombre || data.name || user.name || profile?.name || 'Perfil sin nombre', descripcion: data.descripcion || data.presentation || data.presentacion || data.bio || '', rol: data.professional_title || data.titulo_profesional || data.titulo || data.profesion || data.role || 'Integrante del equipo', foto: data.photo_path || data.foto || data.fotografia || data.imagen || data.photo || '', formacion: data.education || data.formacion || [], cursos: data.courses || data.cursos || [], habilidades: data.skills || data.habilidades || [], experiencias: data.experiences || data.experiencias || data.experiencias_laborales || [], proyectos: data.projects || data.proyectos || [] };
}
function renderProfiles() {
    const grid = $('#profiles-grid');
    if (!state.profiles.length) { grid.innerHTML = '<div class="loading-card">No hay perfiles publicados todavía. Cuando el endpoint <code>GET /api/perfiles</code> esté disponible, aparecerán aquí.</div>'; return; }
    grid.innerHTML = state.profiles.map((raw, index) => {
        const person = profileInfo(raw);
        const portrait = person.foto ? `<img src="${esc(person.foto)}" alt="Fotografía de ${esc(person.nombre)}" loading="lazy" onerror="this.outerHTML='<div class=\'portrait-fallback\'>${esc(initials(person.nombre))}</div>'">` : `<div class="portrait-fallback">${esc(initials(person.nombre))}</div>`;
        return `<article class="profile-card" tabindex="0" role="link" data-profile="${esc(person.id ?? index)}"><div class="portrait">${portrait}<span class="portrait-tag">PERFIL 0${index + 1}</span></div><div class="card-body"><span class="card-number">INTEGRANTE 0${index + 1}</span><h2>${esc(person.nombre)}</h2><p class="card-role">${esc(person.rol)}</p><p class="card-bio">${esc(person.descripcion || 'Explora su formación, habilidades y proyectos.')}</p><span class="card-link">VER CURRÍCULUM <span>↗</span></span></div></article>`;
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
    if (typeof items === 'string' && items.trim()) return `<p class="section-intro">${esc(items).replace(/\n/g, '<br>')}</p>`;
    if (!Array.isArray(items) || !items.length) return `<p class="section-intro">${emptyText}</p>`;
    return `<div class="detail-list">${items.map((item) => `<article class="detail-item"><strong>${esc(item.name || item.position || item.nombre || item.cargo || item.titulo || 'Elemento')}</strong><span>${esc([item.institution || item.company || item.level || item.completion_year || item.start_date, item.end_date, item.rol].filter(Boolean).join(' · '))}</span>${item.description || item.descripcion ? `<span>${esc(item.description || item.descripcion)}</span>` : ''}</article>`).join('')}</div>`;
}
async function showProfile(id) {
    let raw = state.profiles.find((profile, index) => String(profileInfo(profile).id ?? index) === String(id));
    try { const response = await request(`/perfiles/${encodeURIComponent(id)}`); raw = response?.data || response?.perfil || response || raw; } catch { /* Use the public list if detail route is not implemented. */ }
    if (!raw) return;
    const person = profileInfo(raw);
    const image = person.foto ? `<img class="profile-portrait" src="${esc(person.foto)}" alt="Fotografía de ${esc(person.nombre)}">` : `<div class="profile-portrait portrait-fallback">${esc(initials(person.nombre))}</div>`;
    $('#profile-content').innerHTML = `<div class="profile-hero"><div><p class="eyebrow">PERFIL PROFESIONAL · TRAYECTORIA</p><h1>${esc(person.nombre)}<span class="accent">.</span></h1><p class="card-role">${esc(person.rol)}</p><p>${esc(person.descripcion || 'Perfil profesional del equipo.')}</p></div>${image}</div>${['formacion', 'cursos', 'habilidades', 'experiencias', 'proyectos'].map((key) => { const labels = { formacion: 'Formación académica', cursos: 'Cursos aprobados', habilidades: 'Habilidades técnicas', experiencias: 'Experiencia laboral', proyectos: 'Proyectos desarrollados' }; const values = person[key] || []; return `<section class="profile-block"><h3>${labels[key]}</h3>${detailCards(values, 'Información por agregar.')}</section>`; }).join('')}`;
    $('#perfil').hidden = false; $('#perfil').scrollIntoView({ behavior: 'smooth' });
}
function clearSession() {
    state.token = null; state.user = null; state.profile = null;
    localStorage.removeItem(TOKEN_KEY);
    $('#admin').hidden = true;
    $('#login-open').innerHTML = 'Iniciar sesión <span aria-hidden="true">↗</span>';
}
function showAdmin(user) {
    state.user = user?.user || user?.data || user || {};
    $('#login-open').innerHTML = 'Mi espacio <span aria-hidden="true">↓</span>';
    $('#admin-profile').innerHTML = `<div><strong>${esc(state.profile?.user?.name || state.user.nombre || state.user.name || state.user.email || 'Integrante')}</strong><span>${esc(state.user.email || '')}</span></div><button class="button button-outline" id="edit-profile">Editar datos profesionales</button>`;
    $('#edit-profile').addEventListener('click', openProfileForm);
    $('#admin').hidden = false;
    $('#perfil').hidden = true;
    renderTabs(); loadResources();
}
async function loadOwnProfile() {
    try {
        const response = await request('/perfiles');
        const profiles = arrayFrom(response);
        state.profile = response?.profile || response?.perfil || profiles.find((item) => String(item.user_id) === String(state.user?.id) || String(item.user?.id) === String(state.user?.id)) || null;
    } catch { state.profile = state.user?.profile || null; }
}
function openProfileForm() {
    if (!state.profile?.id) {
        $('#profile-message').textContent = 'No se encontró el perfil asociado a esta cuenta. El backend debe exponer GET /api/perfiles para obtenerlo.';
        $('#profile-dialog').showModal();
        return;
    }
    $('#profile-title').value = state.profile.professional_title || '';
    $('#profile-presentation').value = state.profile.presentation || '';
    $('#profile-education').value = state.profile.education || '';
    $('#profile-photo').value = state.profile.photo_path || '';
    $('#profile-photo-file').value = '';
    $('#profile-message').textContent = '';
    $('#profile-dialog').showModal();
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
    $('#resource-list').innerHTML = state.items.map((item) => `<article class="resource-row"><div><strong>${esc(item.name || item.position || item.nombre || item.cargo || 'Elemento')}</strong><small>${esc([item.institution || item.company || item.level || item.completion_year || item.start_date, item.end_date].filter(Boolean).join(' · '))}</small></div><div class="row-actions"><button class="mini-button" data-edit="${esc(item.id)}">Editar</button><button class="mini-button delete" data-delete="${esc(item.id)}">Eliminar</button></div></article>`).join('');
    $('#resource-list').querySelectorAll('[data-edit]').forEach((button) => button.addEventListener('click', () => openResourceForm(state.items.find((item) => String(item.id) === button.dataset.edit))));
    $('#resource-list').querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => deleteResource(button.dataset.delete)));
}
function openResourceForm(item = null) {
    state.editing = item;
    const meta = resources[state.section];
    $('#resource-form-title').innerHTML = item ? 'Editar elemento<span class="accent">.</span>' : 'Añadir elemento<span class="accent">.</span>';
    $('#resource-fields').innerHTML = meta.fields.map((field) => `<label for="field-${field.key}">${field.label}${field.required ? ' *' : ''}</label>${field.type === 'textarea' ? `<textarea id="field-${field.key}" name="${field.key}" ${field.required ? 'required' : ''}>${esc(item?.[field.key] || '')}</textarea>` : `<input id="field-${field.key}" name="${field.key}" type="${field.type || 'text'}" value="${esc(item?.[field.key] || '')}" ${field.required ? 'required' : ''}>`}`).join('');
    $('#resource-message').textContent = ''; $('#resource-dialog').showModal();
}
async function deleteResource(id) {
    if (!window.confirm('¿Eliminar este elemento de tu currículum?')) return;
    try { await request(`${resources[state.section].endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' }); await loadResources(); }
    catch (error) { window.alert(`No se pudo eliminar: ${error.message}`); }
}
$('#login-open').addEventListener('click', () => {
    if (state.token) { $('#admin').scrollIntoView({ behavior: 'smooth' }); return; }
    $('#login-message').textContent = ''; $('#login-dialog').showModal();
});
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
        state.user = currentUser?.user || currentUser?.data || currentUser;
        await loadOwnProfile();
        showAdmin(currentUser);
    } catch (error) { message.textContent = error.message; message.style.color = '#a4483b'; }
    finally { button.disabled = false; }
});
$('#logout-button').addEventListener('click', async () => { try { if (state.token) await request('/logout', { method: 'POST' }); } catch { /* Always remove the local session, even when the API is unreachable. */ } clearSession(); $('#perfil').hidden = true; $('#equipo').scrollIntoView({ behavior: 'smooth' }); });
$('#back-team').addEventListener('click', () => { $('#perfil').hidden = true; $('#equipo').scrollIntoView({ behavior: 'smooth' }); });
$('#add-resource').addEventListener('click', () => openResourceForm());
$('#resource-close').addEventListener('click', () => $('#resource-dialog').close());
$('#resource-cancel').addEventListener('click', () => $('#resource-dialog').close());
$('#resource-form').addEventListener('submit', async (event) => {
    event.preventDefault(); const form = event.currentTarget; const payload = Object.fromEntries(new FormData(form).entries()); const meta = resources[state.section]; const endpoint = state.editing ? `${meta.endpoint}/${encodeURIComponent(state.editing.id)}` : meta.endpoint;
    try { await request(endpoint, { method: state.editing ? 'PUT' : 'POST', body: JSON.stringify(payload) }); $('#resource-dialog').close(); await loadResources(); }
    catch (error) { $('#resource-message').textContent = error.message; }
});
$('#profile-close').addEventListener('click', () => $('#profile-dialog').close());
$('#profile-cancel').addEventListener('click', () => $('#profile-dialog').close());
$('#profile-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!state.profile?.id) return;
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
        const photo = $('#profile-photo-file').files[0];
        delete payload.photo;
        const response = await request(`/perfiles/${encodeURIComponent(state.profile.id)}`, { method: 'PUT', body: JSON.stringify(payload) });
        state.profile = response?.profile || response?.perfil || response?.data || { ...state.profile, ...payload };
        if (photo) {
            const form = new FormData();
            form.append('photo', photo);
            state.profile = await request(`/perfiles/${encodeURIComponent(state.profile.id)}/foto`, { method: 'POST', body: form });
        }
        $('#profile-dialog').close(); showAdmin(state.user); loadProfiles();
    } catch (error) { $('#profile-message').textContent = error.message; }
});
async function restoreSession() {
    if (!state.token) return;
    try { const user = await request('/me'); state.user = user?.user || user?.data || user; await loadOwnProfile(); showAdmin(user); }
    catch { clearSession(); }
}
loadProfiles();
restoreSession();
