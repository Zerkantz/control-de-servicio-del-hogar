// Llamadas de autenticacion al backend.
import { api } from './client';

export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}

export async function getProfile() {
  const { data } = await api.get('/auth/me');
  return data;
}
