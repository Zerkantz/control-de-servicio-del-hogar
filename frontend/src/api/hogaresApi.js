// Llamadas para administrar hogares en la API.
import { api } from './client';

export async function getHogares() {
  const { data } = await api.get('/hogares');
  return data;
}

export async function createHogar(hogar) {
  const { data } = await api.post('/hogares', hogar);
  return data;
}
