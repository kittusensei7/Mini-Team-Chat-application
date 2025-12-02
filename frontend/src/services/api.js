const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Get token from localStorage
const getToken = () => localStorage.getItem('token');

// Set token to localStorage
const setToken = (token) => localStorage.setItem('token', token);

// Remove token from localStorage
const removeToken = () => localStorage.removeItem('token');

// Get user from localStorage
const getUser = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};

// Set user to localStorage
const setUser = (user) => localStorage.setItem('user', JSON.stringify(user));

// Remove user from localStorage
const removeUser = () => localStorage.removeItem('user');

// API request helper
const apiRequest = async (endpoint, options = {}) => {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Request failed');
    }

    return data;
};

// Auth API
export const authAPI = {
    signup: async (userData) => {
        const data = await apiRequest('/api/auth/signup', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
        setToken(data.token);
        setUser(data.user);
        return data;
    },

    login: async (credentials) => {
        const data = await apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
        setToken(data.token);
        setUser(data.user);
        return data;
    },

    verify: async () => {
        try {
            const data = await apiRequest('/api/auth/verify');
            setUser(data.user);
            return data;
        } catch (error) {
            removeToken();
            removeUser();
            throw error;
        }
    },

    logout: () => {
        removeToken();
        removeUser();
    },

    getToken,
    getUser,
};

// Channel API
export const channelAPI = {
    getAll: async () => {
        return await apiRequest('/api/channels');
    },

    create: async (channelData) => {
        return await apiRequest('/api/channels', {
            method: 'POST',
            body: JSON.stringify(channelData),
        });
    },

    join: async (channelId) => {
        return await apiRequest(`/api/channels/${channelId}/join`, {
            method: 'POST',
        });
    },

    leave: async (channelId) => {
        return await apiRequest(`/api/channels/${channelId}/leave`, {
            method: 'POST',
        });
    },

    getMembers: async (channelId) => {
        return await apiRequest(`/api/channels/${channelId}/members`);
    },
};

// Message API
export const messageAPI = {
    getByChannel: async (channelId, page = 1, limit = 50) => {
        return await apiRequest(`/api/messages/${channelId}?page=${page}&limit=${limit}`);
    },
};
