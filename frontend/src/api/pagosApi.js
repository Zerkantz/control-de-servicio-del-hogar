// Centraliza las llamadas HTTP al backend de pagos.
import { api } from './client';

export async function getPagos(hogarId) {
  const { data } = await api.get('/pagos', { params: hogarId ? { hogar_id: hogarId } : {} });
  return data;
}

export async function getPago(id) {
  const { data } = await api.get(`/pagos/${id}`);
  return data;
}

export async function createPago(pago) {
  const { data } = await api.post('/pagos', pago);
  return data;
}

export async function updatePago(id, pago) {
  const { data } = await api.put(`/pagos/${id}`, pago);
  return data;
}

export async function deletePago(id) {
  const { data } = await api.delete(`/pagos/${id}`);
  return data;
}
