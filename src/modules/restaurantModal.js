'use strict';
import fetchData from './fetchData.js';
import {teeDailyMenuHTML, teeWeeklyMenuHTML} from './teeMenuHTML.js';

const API_URL = 'https://media2.edu.metropolia.fi/restaurant/api/v1';

const restaurantModal = (restaurant) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'modal-restaurant';

    const header = document.createElement('div');
    header.className = 'modal-header';

    const nameH3 = document.createElement('h3');
    nameH3.textContent = restaurant.name;

    const meta = document.createElement('p');
    meta.className   = 'modal-meta';
    meta.textContent = `${restaurant.address}, ${restaurant.city} · ${restaurant.company}`;

    header.append(nameH3, meta);

    const toggleBar = document.createElement('div');
    toggleBar.className = 'menu-toggle';

    const dayBtn = document.createElement('button');
    dayBtn.className   = 'menu-toggle-btn active';
    dayBtn.textContent = 'Päivän menu';
    dayBtn.dataset.type = 'daily';

    const weekBtn = document.createElement('button');
    weekBtn.className   = 'menu-toggle-btn';
    weekBtn.textContent = 'Viikon menu';
    weekBtn.dataset.type = 'weekly';

    toggleBar.append(dayBtn, weekBtn);

    const menuContent = document.createElement('div');
    menuContent.className = 'menu-content';

    const loadMenu = async (type) => {
        menuContent.innerHTML = '<p class="menu-loading">Ladataan ruokalistaa…</p>';
        try {
            if (type === 'daily') {
                const data = await fetchData(`${API_URL}/restaurants/daily/${restaurant._id}/fi`);
                const courses = Array.isArray(data) ? data : (data.courses ?? []);
                menuContent.innerHTML = '';
                menuContent.append(teeDailyMenuHTML(courses));
            } else {
                const data = await fetchData(`${API_URL}/restaurants/weekly/${restaurant._id}/fi`);
                const days = Array.isArray(data) ? data : (data.days ?? []);
                menuContent.innerHTML = '';
                menuContent.append(teeWeeklyMenuHTML(days));
            }
        } catch (err) {
            menuContent.innerHTML = `<p class="menu-error">Ruokalistaa ei voitu ladata: ${err.message}</p>`;
        }
    };

    [dayBtn, weekBtn].forEach(btn => {
        btn.addEventListener('click', () => {
            [dayBtn, weekBtn].forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadMenu(btn.dataset.type);
        });
    });

    loadMenu('daily');

    wrapper.append(header, toggleBar, menuContent);
    return wrapper;
};

export default restaurantModal;