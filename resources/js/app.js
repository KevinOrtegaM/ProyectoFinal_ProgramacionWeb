const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const tokenKey = 'trayectoria.jwt';

const state = {
    profiles: [],
    token: localStorage.getItem(tokenKey),
    user: null,
    profile: null,
    section: 'cursos',
    items: [],
    editingItem: null,
};

const resources = {
    cursos: {
        label: 'Cursos',
        endpoint: '/cursos',
        fields: [
            { name: 'name', label: 'Nombre del curso', required: true },
            { name: 'institution', label: 'Institución' },
            { name: 'completion_year', label: 'Año de finalización', type: 'number' },
        ],
    },
    habilidades: {
        label: 'Habilidades',
        endpoint: '/habilidades',
        fields: [
            { name: 'name', label: 'Habilidad', required: true },
            { name: 'level', label: 'Nivel' },
        ],
    },
    experiencias: {
        label: 'Experiencias',
        endpoint: '/experiencias',
        fields: [
            { name: 'position', label: 'Cargo', required: true },
            { name: 'company', label: 'Empresa', required: true },
            { name: 'start_date', label: 'Fecha de inicio', type: 'date' },
            { name: 'end_date', label: 'Fecha de término', type: 'date' },
            { name: 'description', label: 'Descripción', type: 'textarea' },
        ],
    },
    proyectos: {
        label: 'Proyectos',
        endpoint: '/proyectos',
        fields: [
            { name: 'name', label: 'Nombre del proyecto', required: true },
            { name: 'project_url', label: 'Enlace del proyecto', type: 'url' },
            { name: 'repository_url', label: 'Repositorio', type: 'url' },
            { name: 'description', label: 'Descripción', type: 'textarea' },
        ],
    },
};

const profileSections = [
    { key: 'education', label: 'Formación académica' },
    { key: 'courses', label: 'Cursos aprobados' },
    { key: 'skills', label: 'Habilidades técnicas' },
    { key: 'experiences', label: 'Experiencia laboral' },
    { key: 'projects', label: 'Proyectos desarrollados' },
];

function element(selector) {
    return document.querySelector(selector);
}

function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (character) => {
        const replacements = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        };

        return replacements[character];
    });
}

function initials(name) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase();
}

function apiUrl(path) {
    return `${apiBase}/api${path}`;
}

async function request(path, options = {}) {
    const headers = {
        Accept: 'application/json',
        ...options.headers,
    };

    // The browser adds the correct multipart boundary for uploaded photos.
    if (options.body && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    if (state.token) {
        headers.Authorization = `Bearer ${state.token}`;
    }

    const response = await fetch(apiUrl(path), { ...options, headers });
    const data = response.status === 204 ? null : await response.json();

    if (!response.ok) {
        if (response.status === 401 && state.token) {
            clearSession();
        }

        throw new Error(data?.message || `La API respondió con estado ${response.status}.`);
    }

    return data;
}

function profileDetails(profile) {
    return {
        id: profile.id,
        userId: profile.user_id,
        name: profile.user?.name || 'Integrante del equipo',
        title: profile.professional_title || 'Integrante del equipo',
        presentation: profile.presentation || '',
        education: profile.education || '',
        photo: profile.photo_path || '',
        courses: profile.courses || [],
        skills: profile.skills || [],
        experiences: profile.experiences || [],
        projects: profile.projects || [],
    };
}

function renderProfiles() {
    const grid = element('#profiles-grid');

    if (state.profiles.length === 0) {
        grid.innerHTML = '<div class="loading-card">Todavía no hay perfiles para mostrar.</div>';
        return;
    }

    grid.innerHTML = state.profiles.map((profile, index) => {
        const person = profileDetails(profile);
        const portrait = person.photo
            ? `<img src="${escapeHtml(person.photo)}" alt="Fotografía de ${escapeHtml(person.name)}" loading="lazy">`
            : `<div class="portrait-fallback">${escapeHtml(initials(person.name))}</div>`;

        return `
            <article class="profile-card" tabindex="0" role="link" data-profile-id="${person.id}">
                <div class="portrait">
                    ${portrait}
                    <span class="portrait-tag">PERFIL 0${index + 1}</span>
                </div>
                <div class="card-body">
                    <span class="card-number">INTEGRANTE 0${index + 1}</span>
                    <h2>${escapeHtml(person.name)}</h2>
                    <p class="card-role">${escapeHtml(person.title)}</p>
                    <p class="card-bio">${escapeHtml(person.presentation || 'Explora su formación, habilidades y proyectos.')}</p>
                    <span class="card-link">VER CURRÍCULUM <span>↗</span></span>
                </div>
            </article>
        `;
    }).join('');

    grid.querySelectorAll('.profile-card').forEach((card) => {
        const openProfile = () => showProfile(card.dataset.profileId);

        card.addEventListener('click', openProfile);
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openProfile();
            }
        });
    });
}

async function loadProfiles() {
    const note = element('#api-note');

    try {
        state.profiles = await request('/perfiles');
        renderProfiles();
        note.hidden = true;
    } catch (error) {
        state.profiles = [];
        renderProfiles();
        note.textContent = `No se pudieron cargar los perfiles: ${error.message}`;
        note.hidden = false;
    }
}

function renderList(items, emptyMessage) {
    if (typeof items === 'string' && items.trim()) {
        return `<p class="section-intro">${escapeHtml(items).replace(/\n/g, '<br>')}</p>`;
    }

    if (!Array.isArray(items) || items.length === 0) {
        return `<p class="section-intro">${emptyMessage}</p>`;
    }

    return `
        <div class="detail-list">
            ${items.map((item) => `
                <article class="detail-item">
                    <strong>${escapeHtml(item.name || item.position || 'Elemento')}</strong>
                    <span>${escapeHtml([item.institution || item.company || item.level || item.completion_year || item.start_date, item.end_date].filter(Boolean).join(' · '))}</span>
                    ${item.description ? `<span>${escapeHtml(item.description)}</span>` : ''}
                </article>
            `).join('')}
        </div>
    `;
}

async function showProfile(profileId) {
    try {
        const profile = profileDetails(await request(`/perfiles/${profileId}`));
        const photo = profile.photo
            ? `<img class="profile-portrait" src="${escapeHtml(profile.photo)}" alt="Fotografía de ${escapeHtml(profile.name)}">`
            : `<div class="profile-portrait portrait-fallback">${escapeHtml(initials(profile.name))}</div>`;

        const sections = profileSections.map((section) => `
            <section class="profile-block">
                <h3>${section.label}</h3>
                ${renderList(profile[section.key], 'Información por agregar.')}
            </section>
        `).join('');

        element('#profile-content').innerHTML = `
            <div class="profile-hero">
                <div>
                    <p class="eyebrow">PERFIL PROFESIONAL · TRAYECTORIA</p>
                    <h1>${escapeHtml(profile.name)}<span class="accent">.</span></h1>
                    <p class="card-role">${escapeHtml(profile.title)}</p>
                    <p>${escapeHtml(profile.presentation || 'Perfil profesional del equipo.')}</p>
                </div>
                ${photo}
            </div>
            ${sections}
        `;

        element('#perfil').hidden = false;
        element('#perfil').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        window.alert(`No se pudo abrir el perfil: ${error.message}`);
    }
}

function clearSession() {
    state.token = null;
    state.user = null;
    state.profile = null;

    localStorage.removeItem(tokenKey);
    element('#admin').hidden = true;
    element('#login-open').innerHTML = 'Iniciar sesión <span aria-hidden="true">↗</span>';
}

function showAdmin() {
    element('#login-open').innerHTML = 'Mi espacio <span aria-hidden="true">↓</span>';
    element('#admin-profile').innerHTML = `
        <div>
            <strong>${escapeHtml(state.user.name)}</strong>
            <span>${escapeHtml(state.user.email)}</span>
        </div>
        <button class="button button-outline" id="edit-profile">Editar datos profesionales</button>
    `;

    element('#edit-profile').addEventListener('click', openProfileForm);
    element('#admin').hidden = false;
    element('#perfil').hidden = true;
    renderTabs();
    loadResources();
}

async function loadOwnProfile() {
    const profiles = await request('/perfiles');
    state.profile = profiles.find((profile) => profile.user_id === state.user.id) || null;
}

function openProfileForm() {
    if (!state.profile) {
        element('#profile-message').textContent = 'No se encontró el perfil de esta cuenta.';
        element('#profile-dialog').showModal();
        return;
    }

    element('#profile-title').value = state.profile.professional_title || '';
    element('#profile-presentation').value = state.profile.presentation || '';
    element('#profile-education').value = state.profile.education || '';
    element('#profile-photo').value = state.profile.photo_path || '';
    element('#profile-photo-file').value = '';
    element('#profile-message').textContent = '';
    element('#profile-dialog').showModal();
}

function renderTabs() {
    const tabs = element('.admin-tabs');
    const names = Object.keys(resources);

    tabs.innerHTML = names.map((name) => `
        <button class="admin-tab ${state.section === name ? 'active' : ''}"
                role="tab" aria-selected="${state.section === name}"
                data-section="${name}">
            ${resources[name].label}
        </button>
    `).join('');

    tabs.querySelectorAll('button').forEach((button) => {
        button.addEventListener('click', () => {
            state.section = button.dataset.section;
            renderTabs();
            loadResources();
        });
    });
}

async function loadResources() {
    const resource = resources[state.section];

    try {
        state.items = await request(resource.endpoint);
        renderResourceList();
    } catch (error) {
        state.items = [];
        element('#resource-list').textContent = `No se pudieron cargar ${resource.label.toLowerCase()}: ${error.message}`;
    }
}

function itemName(item) {
    const firstField = resources[state.section].fields[0].name;
    return item[firstField] || 'Elemento';
}

function itemDetails(item) {
    const details = [
        item.institution,
        item.company,
        item.level,
        item.completion_year,
        item.start_date,
        item.end_date,
    ].filter(Boolean);

    return details.join(' · ');
}

function renderResourceList() {
    const list = element('#resource-list');
    const resource = resources[state.section];

    element('#resource-count').textContent = `${state.items.length} elemento${state.items.length === 1 ? '' : 's'} · ${resource.label}`;

    if (state.items.length === 0) {
        list.innerHTML = '<div class="empty-state">Todavía no hay elementos. Añade el primero con el botón de arriba.</div>';
        return;
    }

    list.innerHTML = state.items.map((item) => `
        <article class="resource-row">
            <div>
                <strong>${escapeHtml(itemName(item))}</strong>
                <small>${escapeHtml(itemDetails(item))}</small>
            </div>
            <div class="row-actions">
                <button class="mini-button" data-edit-id="${item.id}">Editar</button>
                <button class="mini-button delete" data-delete-id="${item.id}">Eliminar</button>
            </div>
        </article>
    `).join('');

    list.querySelectorAll('[data-edit-id]').forEach((button) => {
        button.addEventListener('click', () => {
            const item = state.items.find((resourceItem) => resourceItem.id === Number(button.dataset.editId));
            openResourceForm(item);
        });
    });

    list.querySelectorAll('[data-delete-id]').forEach((button) => {
        button.addEventListener('click', () => deleteResource(button.dataset.deleteId));
    });
}

function openResourceForm(item = null) {
    state.editingItem = item;
    const resource = resources[state.section];

    element('#resource-form-title').textContent = item ? 'Editar elemento' : 'Añadir elemento';
    element('#resource-fields').innerHTML = resource.fields.map((field) => {
        const value = escapeHtml(item?.[field.name] || '');
        const required = field.required ? 'required' : '';

        if (field.type === 'textarea') {
            return `<label for="field-${field.name}">${field.label}</label><textarea id="field-${field.name}" name="${field.name}" ${required}>${value}</textarea>`;
        }

        return `<label for="field-${field.name}">${field.label}</label><input id="field-${field.name}" name="${field.name}" type="${field.type || 'text'}" value="${value}" ${required}>`;
    }).join('');

    element('#resource-message').textContent = '';
    element('#resource-dialog').showModal();
}

async function deleteResource(id) {
    if (!window.confirm('¿Eliminar este elemento de tu currículum?')) {
        return;
    }

    try {
        await request(`${resources[state.section].endpoint}/${id}`, { method: 'DELETE' });
        await loadResources();
    } catch (error) {
        window.alert(`No se pudo eliminar: ${error.message}`);
    }
}

async function login(event) {
    event.preventDefault();
    const form = event.currentTarget;

    const button = event.currentTarget.querySelector('[type="submit"]');
    const message = element('#login-message');
    button.disabled = true;
    message.textContent = 'Validando credenciales…';

    try {
        const result = await request('/login', {
            method: 'POST',
            body: JSON.stringify({
                email: element('#email').value,
                password: element('#password').value,
            }),
        });

        state.token = result.access_token;
        localStorage.setItem(tokenKey, state.token);
        state.user = await request('/me');
        await loadOwnProfile();

        element('#login-dialog').close();
        event.currentTarget.reset();
        showAdmin();
    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}

async function logout() {
    try {
        await request('/logout', { method: 'POST' });
    } catch {
        // Clear the browser session even when the server cannot be reached.
    }

    clearSession();
    element('#perfil').hidden = true;
    element('#equipo').scrollIntoView({ behavior: 'smooth' });
}

async function saveResource(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const resource = resources[state.section];
    const isEditing = state.editingItem !== null;
    const endpoint = isEditing
        ? `${resource.endpoint}/${state.editingItem.id}`
        : resource.endpoint;

    try {
        await request(endpoint, {
            method: isEditing ? 'PUT' : 'POST',
            body: JSON.stringify(values),
        });

        element('#resource-dialog').close();
        await loadResources();
    } catch (error) {
        element('#resource-message').textContent = error.message;
    }
}

async function saveProfile(event) {
    event.preventDefault();

    if (!state.profile) {
        return;
    }

    const form = new FormData(event.currentTarget);
    const photo = form.get('photo');
    const profile = {
        professional_title: form.get('professional_title'),
        presentation: form.get('presentation'),
        education: form.get('education'),
        photo_path: form.get('photo_path'),
    };

    try {
        state.profile = await request(`/perfiles/${state.profile.id}`, {
            method: 'PUT',
            body: JSON.stringify(profile),
        });

        if (photo instanceof File && photo.size > 0) {
            const photoForm = new FormData();
            photoForm.append('photo', photo);

            state.profile = await request(`/perfiles/${state.profile.id}/foto`, {
                method: 'POST',
                body: photoForm,
            });
        }

        element('#profile-dialog').close();
        showAdmin();
        await loadProfiles();
    } catch (error) {
        element('#profile-message').textContent = error.message;
    }
}

async function restoreSession() {
    if (!state.token) {
        return;
    }

    try {
        state.user = await request('/me');
        await loadOwnProfile();
        showAdmin();
    } catch {
        clearSession();
    }
}

element('#login-open').addEventListener('click', () => {
    if (state.token) {
        element('#admin').scrollIntoView({ behavior: 'smooth' });
        return;
    }

    element('#login-message').textContent = '';
    element('#login-dialog').showModal();
});

element('#login-close').addEventListener('click', () => element('#login-dialog').close());
element('#login-form').addEventListener('submit', login);
element('#logout-button').addEventListener('click', logout);
element('#back-team').addEventListener('click', () => {
    element('#perfil').hidden = true;
    element('#equipo').scrollIntoView({ behavior: 'smooth' });
});

element('#add-resource').addEventListener('click', () => openResourceForm());
element('#resource-close').addEventListener('click', () => element('#resource-dialog').close());
element('#resource-cancel').addEventListener('click', () => element('#resource-dialog').close());
element('#resource-form').addEventListener('submit', saveResource);

element('#profile-close').addEventListener('click', () => element('#profile-dialog').close());
element('#profile-cancel').addEventListener('click', () => element('#profile-dialog').close());
element('#profile-form').addEventListener('submit', saveProfile);

loadProfiles();
restoreSession();
