// Llamadas para administrar servicios del hogar en la API.
import { api } from './client';

export async function getServicios(hogarId) {
  const { data } = await api.get('/servicios', { params: hogarId ? { hogar_id: hogarId } : {} });
  return data;
}

export async function createServicio(servicio) {
  const { data } = await api.post('/servicios', servicio);
  return data;
}
