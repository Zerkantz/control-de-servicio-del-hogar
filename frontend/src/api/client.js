// Cliente Axios compartido con token de sesion.
import axios from 'axios';

const productionApiUrl = `${import.meta.env.BASE_URL}api`;
const developmentApiUrl = 'http://2.25.174.243/equipo_07ricardo_martinez/api';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? developmentApiUrl : productionApiUrl)
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}
