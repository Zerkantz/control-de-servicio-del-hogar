// Formatea montos en pantalla sin perder el valor numerico para guardar.
export function normalizeMoneyInput(value) {
  const cleaned = String(value || '')
    .replace(/[^\d.]/g, '')
    .replace(/(\..*)\./g, '$1');
  const [integer = '', decimal = ''] = cleaned.split('.');
  const limitedInteger = integer.slice(0, 8);
  const limitedDecimal = decimal.slice(0, 2);

  return cleaned.includes('.') ? `${limitedInteger}.${limitedDecimal}` : limitedInteger;
}

export function formatMoneyInput(value) {
  const normalized = normalizeMoneyInput(value);
  const [integer = '', decimal] = normalized.split('.');
  const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return decimal !== undefined ? `${formattedInteger}.${decimal}` : formattedInteger;
}

export function parseMoney(value) {
  return Number(String(value || '').replace(/,/g, ''));
}
