'use strict';

const DIET_ICONS = {
    G:   {icon: '🌾🚫', label: 'Gluteeniton'},
    L:   {icon: '🥛🚫', label: 'Laktoositon'},
    M:   {icon: '🥛',   label: 'Maidoton'},
    VL:  {icon: '🌱🥛', label: 'Vähälaktoosinen'},
    V:   {icon: '🌿',   label: 'Vegaaninen'},
    VEG: {icon: '🥗',   label: 'Vegetaarinen'},
    A:   {icon: '🐟',   label: 'Kala'},
};

const parseDiets = (diets) => {
    if (!diets) return [];
    if (Array.isArray(diets)) return diets.map(d => String(d).trim()).filter(Boolean);
    return String(diets).split(/[,\s]+/).map(d => d.trim()).filter(Boolean);
};

const buildCourse = (course) => {
    const {name, price} = course;
    const diets = parseDiets(course.diets);

    const article = document.createElement('article');
    article.className = 'course';

    const nameP = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = name || 'Ei ilmoitettu';
    nameP.append(strong);

    const priceP = document.createElement('p');
    priceP.className   = 'course-price';
    priceP.textContent = price ? `Hinta: ${price}` : '';

    const dietsP = document.createElement('p');
    dietsP.className = 'course-diets';
    diets.forEach(d => {
        const entry = DIET_ICONS[d.toUpperCase()];
        const span = document.createElement('span');
        span.className   = 'diet-badge';
        span.title       = entry ? entry.label : d;
        span.textContent = entry ? entry.icon  : d;
        dietsP.append(span);
    });

    article.append(nameP, priceP, dietsP);
    return article;
};

const teeDailyMenuHTML = (courses = []) => {
    const container = document.createElement('div');
    if (!Array.isArray(courses) || !courses.length) {
        const p = document.createElement('p');
        p.className   = 'menu-empty';
        p.textContent = 'Ei ruokalistaa tälle päivälle.';
        container.append(p);
        return container;
    }
    courses.forEach(c => container.append(buildCourse(c)));
    return container;
};

const teeWeeklyMenuHTML = (days = []) => {
    const container = document.createElement('div');
    if (!Array.isArray(days) || !days.length) {
        const p = document.createElement('p');
        p.className   = 'menu-empty';
        p.textContent = 'Ei viikkoruokalistaa.';
        container.append(p);
        return container;
    }
    days.forEach(day => {
        const section = document.createElement('section');
        section.className = 'week-day';

        const dateH4 = document.createElement('h4');
        dateH4.className = 'week-day-title';
        const d = new Date(day.date);
        dateH4.textContent = isNaN(d)
            ? day.date
            : d.toLocaleDateString('fi-FI', {weekday: 'long', day: 'numeric', month: 'numeric'});

        section.append(dateH4);
        (day.courses || []).forEach(c => section.append(buildCourse(c)));
        container.append(section);
    });
    return container;
};

export {teeDailyMenuHTML, teeWeeklyMenuHTML};
