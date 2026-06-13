// Validaciones de formularios para mantener datos logicos y relacionados al hogar.
const textPattern = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#/_-]+$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cleanText(value) {
  return String(value || '').trim().replace(/\s+/g, ' ');
}

export function validateText(value, label, { min = 2, max = 80, required = true } = {}) {
  const text = cleanText(value);

  if (required && !text) return `${label} es obligatorio.`;
  if (!required && !text) return '';
  if (text.length < min) return `${label} debe tener al menos ${min} caracteres.`;
  if (text.length > max) return `${label} no debe superar ${max} caracteres.`;
  if (!textPattern.test(text)) return `${label} contiene caracteres no permitidos.`;

  return '';
}

export function validateEmail(value) {
  const email = cleanText(value).toLowerCase();
  if (!emailPattern.test(email)) return 'Ingresa un email valido.';
  return '';
}

export function validateAmount(value, label = 'Monto') {
  const amount = Number(String(value || '').replace(/,/g, ''));
  if (!Number.isFinite(amount)) return `${label} debe ser numerico.`;
  if (amount <= 0) return `${label} debe ser mayor a 0.`;
  if (amount > 99999999.99) return `${label} no debe superar 8 digitos enteros.`;
  return '';
}

export function validateDate(
  value,
  label,
  { required = true, allowPast = true, allowFuture = true, maxFutureYears = null } = {}
) {
  if (!value) return required ? `${label} es obligatoria.` : '';

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return `${label} no es valida.`;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const min = new Date(today.getFullYear() - 5, 0, 1);
  const max = new Date(today.getFullYear() + 5, 11, 31);

  if (date < min || date > max) return `${label} debe estar dentro de un rango razonable.`;
  if (!allowPast && date < today) return `${label} no puede estar en el pasado.`;
  if (!allowFuture && date > today) return `${label} no puede estar en el futuro.`;
  if (maxFutureYears !== null) {
    const futureLimit = new Date(today);
    futureLimit.setFullYear(futureLimit.getFullYear() + maxFutureYears);
    if (date > futureLimit) return `${label} no puede superar ${maxFutureYears} ano adelante.`;
  }

  return '';
}

export function todayInputValue() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

export function futureInputValue(yearsAhead = 1) {
  const date = new Date();
  date.setFullYear(date.getFullYear() + yearsAhead);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function firstError(errors) {
  return errors.find(Boolean) || '';
}
