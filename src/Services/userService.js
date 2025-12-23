import api from './api';

export const registerUser = async (payload) => {
    return await api.post('/users/register', payload);
};

export const verifyOtp = async (payload) => {
    return await api.post('/users/verifyOtp', payload);
};

export const saveProfile = async (payload) => {
    return await api.post('/users/account', payload)
}