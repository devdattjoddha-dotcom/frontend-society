import api from './api';

const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.accessToken) {
        localStorage.setItem('token', response.data.accessToken);
        const user = {
            email: response.data.email,
            fullName: response.data.fullName,
            role: response.data.role
        };
        localStorage.setItem('user', JSON.stringify(user));
        return { ...response.data, user };
    }
    return response.data;
};

const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem('user'));
};

const authService = {
    login,
    register,
    logout,
    getCurrentUser,
};

export default authService;
