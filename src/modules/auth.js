'use strict';
import fetchData from './fetchData.js';

const API_URL   = 'https://media2.edu.metropolia.fi/restaurant/api/v1';
const TOKEN_KEY = 'resto_token';
const USER_KEY  = 'resto_user';

const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getCurrentUser = () => {
    const u = localStorage.getItem(USER_KEY);
    return u ? JSON.parse(u) : null;
};
export const isLoggedIn = () => !!getToken();

const saveSession = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};

export const login = async (username, password) => {
    const res = await fetchData(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username, password}),
    });
    saveSession(res.token, res.data);
    return res.data;
};

export const register = async (username, email, password) => {
    const res = await fetchData(`${API_URL}/users`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username, email, password}),
    });
    return res.data;
};

export const refreshUserInfo = async () => {
    const token = getToken();
    if (!token) return null;
    const user = await fetchData(`${API_URL}/users/token`, {
        headers: {'Authorization': `Bearer ${token}`},
    });
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
};

export const updateUserInfo = async (updates) => {
    const token = getToken();
    const res = await fetchData(`${API_URL}/users`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
    });
    localStorage.setItem(USER_KEY, JSON.stringify(res.data));
    return res.data;
};

export const uploadAvatar = async (file) => {
    const token = getToken();
    const fd = new FormData();
    fd.append('avatar', file);
    const res = await fetchData(`${API_URL}/users/avatar`, {
        method: 'POST',
        headers: {'Authorization': `Bearer ${token}`},
        body: fd,
    });
    const updated = {...(getCurrentUser() ?? {}), ...res.data};
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
    return updated;
};
