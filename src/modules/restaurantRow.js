'use strict';

const restaurantRow = (restaurant, isFavourite = false) => {
    const {name, address, city, company} = restaurant;

    const tr = document.createElement('tr');

    const nameTd = document.createElement('td');
    nameTd.className   = 'td-name';
    nameTd.textContent = name;

    const addressTd = document.createElement('td');
    addressTd.textContent = address;

    const cityTd = document.createElement('td');
    cityTd.textContent = city;

    const companyTd = document.createElement('td');
    companyTd.textContent = company;

    const favTd = document.createElement('td');
    favTd.className = 'td-fav';

    const star = document.createElement('button');
    star.className   = 'fav-btn';
    star.title       = isFavourite ? 'Poista suosikeista' : 'Lisää suosikiksi';
    star.textContent = isFavourite ? '★' : '☆';
    star.setAttribute('aria-label', 'Suosikki');
    star.dataset.restaurantId = restaurant._id;
    if (isFavourite) star.classList.add('fav-active');
    favTd.append(star);

    tr.append(nameTd, addressTd, cityTd, companyTd, favTd);
    return tr;
};

export default restaurantRow;
