import axios from 'axios';

const api = axios.create({
  baseURL: 'http://192.168.1.3:3000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Guarda o token para as próximas requisições
export const definirToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export default api;