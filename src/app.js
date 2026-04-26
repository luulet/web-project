'use strict';
import fetchData       from './modules/fetchData.js';
import restaurantModal from './modules/restaurantModal.js';
import restaurantRow   from './modules/restaurantRow.js';
import {
    isLoggedIn, getCurrentUser, clearSession,
    login, register, refreshUserInfo,
    updateUserInfo, uploadAvatar,
} from './modules/auth.js';

const API_URL     = 'https://media2.edu.metropolia.fi/restaurant/api/v1';
const AVATAR_BASE = 'https://media2.edu.metropolia.fi/restaurant/uploads/';

const authArea       = document.getElementById('auth-area');
const tbody          = document.getElementById('restaurant-body');
const favTbody       = document.getElementById('favourites-body');
const cityFiltersCtr = document.getElementById('city-filters');
const companyBtns    = document.querySelectorAll('.filter-btn[data-company]');
const searchInput    = document.getElementById('search-input');
const menuModal      = document.getElementById('modal');
const authModal      = document.getElementById('auth-modal');
const profileModal   = document.getElementById('profile-modal');

let rowMap        = new Map();
let activeCompany = 'all';
let activeCity    = 'all';

const closeAndClear = (dialog) => {
    dialog.close();
    dialog.innerHTML = '';
};

const FAV_KEY = 'resto_favourites';

const getFavourites = () => {
    try { return JSON.parse(localStorage.getItem(FAV_KEY)) ?? []; }
    catch { return []; }
};

const saveFavourites = (arr) =>
    localStorage.setItem(FAV_KEY, JSON.stringify(arr));

const isFavourite = (id) => getFavourites().includes(id);

const toggleFavourite = (id) => {
    const favs = getFavourites();
    const idx  = favs.indexOf(id);
    if (idx === -1) favs.push(id);
    else favs.splice(idx, 1);
    saveFavourites(favs);
    return idx === -1;
};

const renderAuthArea = () => {
    authArea.innerHTML = '';
    const user = getCurrentUser();

    if (isLoggedIn() && user) {
        const img = document.createElement('img');
        img.className = 'header-avatar';
        img.alt       = user.username;
        img.src       = user.avatar
            ? `${AVATAR_BASE}${user.avatar}`
            : 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5" fill="%23ccc"/><path d="M2 20c0-4 4-7 10-7s10 3 10 7" fill="%23ccc"/></svg>';

        const nameSpan = document.createElement('span');
        nameSpan.className   = 'header-username';
        nameSpan.textContent = user.username;

        const profileBtn = document.createElement('button');
        profileBtn.className   = 'btn btn-outline';
        profileBtn.textContent = 'Profiili';
        profileBtn.addEventListener('click', openProfileModal);

        const logoutBtn = document.createElement('button');
        logoutBtn.className   = 'btn btn-outline';
        logoutBtn.textContent = 'Kirjaudu ulos';
        logoutBtn.addEventListener('click', () => {
            clearSession();
            renderAuthArea();
            refreshAllStars();
        });

        authArea.append(img, nameSpan, profileBtn, logoutBtn);
    } else {
        const loginBtn = document.createElement('button');
        loginBtn.className   = 'btn btn-primary';
        loginBtn.textContent = 'Kirjaudu';
        loginBtn.addEventListener('click', () => openAuthModal('login'));

        const registerBtn = document.createElement('button');
        registerBtn.className   = 'btn btn-outline';
        registerBtn.textContent = 'Rekisteröidy';
        registerBtn.addEventListener('click', () => openAuthModal('register'));

        authArea.append(loginBtn, registerBtn);
    }
};

const openAuthModal = (tab = 'login') => {
    authModal.innerHTML = '';

    const container = document.createElement('div');
    container.className = 'dialog-inner';

    const tabBar = document.createElement('div');
    tabBar.className = 'tab-bar';

    const loginTab = document.createElement('button');
    loginTab.className   = 'tab-btn';
    loginTab.textContent = 'Kirjaudu';

    const registerTab = document.createElement('button');
    registerTab.className   = 'tab-btn';
    registerTab.textContent = 'Rekisteröidy';

    tabBar.append(loginTab, registerTab);

    const pane = document.createElement('div');
    pane.className = 'tab-pane';

    const errorP = document.createElement('p');
    errorP.className = 'form-error';

    const renderLogin = () => {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        pane.innerHTML = '';
        errorP.textContent = '';

        const form = buildForm([
            {id: 'username', label: 'Käyttäjätunnus', type: 'text',     required: true},
            {id: 'password', label: 'Salasana',        type: 'password', required: true},
        ], 'Kirjaudu', async (vals) => {
            try {
                await login(vals.username, vals.password);
                closeAndClear(authModal);
                renderAuthArea();
                refreshAllStars();
            } catch (err) {
                errorP.textContent = `Kirjautuminen epäonnistui: ${err.message}`;
            }
        });

        pane.append(form, errorP);
    };

    const renderRegister = () => {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        pane.innerHTML = '';
        errorP.textContent = '';

        const form = buildForm([
            {id: 'username', label: 'Käyttäjätunnus', type: 'text',     required: true},
            {id: 'email',    label: 'Sähköposti',     type: 'email',    required: true},
            {id: 'password', label: 'Salasana',        type: 'password', required: true},
        ], 'Rekisteröidy', async (vals) => {
            try {
                await register(vals.username, vals.email, vals.password);
                try {
                    await login(vals.username, vals.password);
                    closeAndClear(authModal);
                    renderAuthArea();
                    refreshAllStars();
                } catch {
                    errorP.textContent = '';
                    pane.innerHTML = '';
                    const ok = document.createElement('p');
                    ok.className   = 'form-success';
                    ok.textContent = 'Tili luotu! Tarkista sähköpostisi aktivointilinkki, sitten kirjaudu sisään.';
                    pane.append(ok);
                    setTimeout(() => renderLogin(), 3000);
                }
            } catch (err) {
                errorP.textContent = `Rekisteröityminen epäonnistui: ${err.message}`;
            }
        });

        pane.append(form, errorP);
    };

    loginTab.addEventListener('click', renderLogin);
    registerTab.addEventListener('click', renderRegister);

    container.append(buildCloseButton(() => closeAndClear(authModal)), tabBar, pane);
    authModal.append(container);
    authModal.showModal();

    if (tab === 'login') renderLogin();
    else renderRegister();
};

const openProfileModal = async () => {
    profileModal.innerHTML = '';

    const container = document.createElement('div');
    container.className = 'dialog-inner';

    const titleH3 = document.createElement('h3');
    titleH3.textContent = 'Omat tiedot';

    const errorP = document.createElement('p');
    errorP.className = 'form-error';

    const successP = document.createElement('p');
    successP.className = 'form-success';

    let user;
    try { user = await refreshUserInfo(); }
    catch { user = getCurrentUser(); }

    const avatarSection = document.createElement('div');
    avatarSection.className = 'avatar-section';

    const avatarImg = document.createElement('img');
    avatarImg.className = 'profile-avatar';
    avatarImg.alt = user?.username ?? '';
    avatarImg.src = user?.avatar
        ? `${AVATAR_BASE}${user.avatar}`
        : 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="8" r="5" fill="%23aaa"/><path d="M2 20c0-4 4-7 10-7s10 3 10 7" fill="%23aaa"/></svg>';

    const avatarLabel = document.createElement('label');
    avatarLabel.className   = 'btn btn-outline avatar-upload-btn';
    avatarLabel.textContent = 'Vaihda kuva';

    const fileInput = document.createElement('input');
    fileInput.type   = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        if (!file) return;
        try {
            const updated = await uploadAvatar(file);
            avatarImg.src = `${AVATAR_BASE}${updated.avatar}`;
            successP.textContent = 'Profiilikuva päivitetty!';
            errorP.textContent   = '';
            renderAuthArea();
        } catch (err) {
            errorP.textContent   = `Kuvan lataus epäonnistui: ${err.message}`;
            successP.textContent = '';
        }
    });
    avatarLabel.append(fileInput);
    avatarSection.append(avatarImg, avatarLabel);

    const form = buildForm([
        {id: 'username', label: 'Käyttäjätunnus',              type: 'text',     value: user?.username ?? ''},
        {id: 'email',    label: 'Sähköposti',                  type: 'email',    value: user?.email    ?? ''},
        {id: 'password', label: 'Uusi salasana (jätä tyhjäksi)', type: 'password', value: '', required: false},
    ], 'Tallenna', async (vals) => {
        const updates = {username: vals.username, email: vals.email};
        if (vals.password) updates.password = vals.password;
        try {
            await updateUserInfo(updates);
            successP.textContent = 'Tiedot päivitetty!';
            errorP.textContent   = '';
            renderAuthArea();
        } catch (err) {
            errorP.textContent   = `Päivitys epäonnistui: ${err.message}`;
            successP.textContent = '';
        }
    });

    container.append(buildCloseButton(() => closeAndClear(profileModal)), titleH3, avatarSection, form, errorP, successP);
    profileModal.append(container);
    profileModal.showModal();
};

const buildForm = (fields, submitLabel, onSubmit) => {
    const form = document.createElement('form');
    form.className = 'dialog-form';

    for (const {id, label, type, value = '', required = true} of fields) {
        const lbl = document.createElement('label');
        lbl.htmlFor     = `f-${id}`;
        lbl.textContent = label;

        const inp = document.createElement('input');
        inp.type     = type;
        inp.id       = `f-${id}`;
        inp.name     = id;
        inp.value    = value;
        inp.required = required;

        form.append(lbl, inp);
    }

    const submitBtn = document.createElement('button');
    submitBtn.type        = 'submit';
    submitBtn.className   = 'btn btn-primary';
    submitBtn.textContent = submitLabel;
    form.append(submitBtn);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        const vals = Object.fromEntries(
            [...form.querySelectorAll('input')].map(i => [i.name, i.value])
        );
        await onSubmit(vals);
        submitBtn.disabled = false;
    });

    return form;
};

const buildCloseButton = (onClick) => {
    const btn = document.createElement('button');
    btn.className   = 'dialog-close-btn';
    btn.textContent = '✕';
    btn.title       = 'Sulje';
    btn.type        = 'button';
    btn.addEventListener('click', onClick);
    return btn;
};

const refreshAllStars = () => {
    document.querySelectorAll('.fav-btn').forEach(btn => {
        const fav = isFavourite(btn.dataset.restaurantId);
        btn.textContent = fav ? '★' : '☆';
        btn.title       = fav ? 'Poista suosikeista' : 'Lisää suosikiksi';
        btn.classList.toggle('fav-active', fav);
    });
};

const rebuildFavouritesSection = () => {
    const favIds = getFavourites();
    const existingSep = favTbody.querySelector('.fav-separator');
    if (existingSep) existingSep.remove();

    if (favIds.length === 0) {
        [...favTbody.querySelectorAll('tr:not(.fav-separator)')].forEach(tr => tbody.append(tr));
        return;
    }

    const sep = document.createElement('tr');
    sep.className = 'fav-separator';
    sep.innerHTML = '<td colspan="5">⭐ Suosikkiravintolat</td>';
    favTbody.prepend(sep);

    for (const [id, {tr}] of rowMap) {
        if (favIds.includes(id)) favTbody.append(tr);
        else tbody.append(tr);
    }
};

const filterRows = () => {
    const q = searchInput.value.toLowerCase().trim();
    for (const [id, {tr, company, city, name}] of rowMap) {
        const matchCompany = activeCompany === 'all' || company === activeCompany;
        const matchCity    = activeCity    === 'all' || city    === activeCity;
        const matchSearch  = !q || name.toLowerCase().includes(q);
        tr.style.display   = (matchCompany && matchCity && matchSearch) ? '' : 'none';
    }
};

const buildCityFilters = (restaurants) => {
    const cities = [...new Set(restaurants.map(r => r.city))].sort();
    cityFiltersCtr.innerHTML = '';

    const allBtn = document.createElement('button');
    allBtn.className    = 'filter-btn active';
    allBtn.dataset.city = 'all';
    allBtn.textContent  = 'Kaikki';
    cityFiltersCtr.append(allBtn);

    for (const city of cities) {
        const btn = document.createElement('button');
        btn.className    = 'filter-btn';
        btn.dataset.city = city;
        btn.textContent  = city;
        cityFiltersCtr.append(btn);
    }

    cityFiltersCtr.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn[data-city]');
        if (!btn) return;
        cityFiltersCtr.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCity = btn.dataset.city;
        filterRows();
    });
};

const openMenuModal = (restaurant) => {
    menuModal.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.append(buildCloseButton(() => closeAndClear(menuModal)), restaurantModal(restaurant));
    menuModal.append(wrapper);
    menuModal.showModal();
};

const showToast = (message, duration = 5000) => {
    const existing = document.getElementById('toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id          = 'toast';
    toast.textContent = message;
    document.body.append(toast);
    requestAnimationFrame(() => toast.classList.add('toast-visible'));
    setTimeout(() => {
        toast.classList.remove('toast-visible');
        setTimeout(() => toast.remove(), 400);
    }, duration);
};

(async () => {
    renderAuthArea();

    let restaurants;
    try {
        const res = await fetchData(`${API_URL}/restaurants`);
        restaurants = res.restaurants ?? res;
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="5" class="table-error">Ravintoloiden haku epäonnistui: ${err.message}</td></tr>`;
        return;
    }

    restaurants.sort((a, b) => a.name.toUpperCase() > b.name.toUpperCase() ? 1 : -1);

    companyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            companyBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCompany = btn.dataset.company;
            filterRows();
        });
    });

    searchInput.addEventListener('input', filterRows);
    buildCityFilters(restaurants);

    for (const restaurant of restaurants) {
        const tr = restaurantRow(restaurant, isFavourite(restaurant._id));

        tr.addEventListener('click', (e) => {
            if (e.target.classList.contains('fav-btn')) return;
            document.querySelectorAll('.highlight').forEach(el => el.classList.remove('highlight'));
            tr.classList.add('highlight');
            openMenuModal(restaurant);
        });

        tr.querySelector('.fav-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            const added = toggleFavourite(restaurant._id);
            refreshAllStars();
            rebuildFavouritesSection();
            showToast(added
                ? `⭐ ${restaurant.name} lisätty suosikkeihin`
                : `${restaurant.name} poistettu suosikeista`
            );
        });

        tbody.append(tr);
        rowMap.set(restaurant._id, {tr, company: restaurant.company, city: restaurant.city, name: restaurant.name});
    }

    rebuildFavouritesSection();
})();
