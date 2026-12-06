import { API_BASE } from './constants'

export const httpClient = async (endpoint, options = {}) => {
    const url = `${API_BASE}${endpoint}`;
    const token = localStorage.getItem("token");
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? {Authorization : `Bearer ${token}`} : {}),
        ...options.headers,
    };
    try {
        const response = await fetch(url, {
            credentials: 'include',
            ...options,
            headers,
        });


        const text = await response.text();
        const data = text ? JSON.parse(text) : {};

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }
        return data;
    } catch (error) {
        console.error(`API Error at ${endpoint}:`, error.message);
        throw error;
    }
};
