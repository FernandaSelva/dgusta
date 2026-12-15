import axios from 'axios';

const api = axios.create({
  baseURL: 'https://dgusta-api.onrender.com',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const definirToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export default api;