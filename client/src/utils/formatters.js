export function formatRut(value) {
  if (!value) return '';
  const clean = value.replace(/[^\dkK]/g, '').toUpperCase();
  if (clean.length <= 1) return clean;
  const dv = clean.slice(-1);
  const numbers = clean.slice(0, -1);
  const formatted = numbers.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted}-${dv}`;
}

export function cleanRut(rut) {
  if (!rut) return '';
  return rut.replace(/\./g, '').replace(/-/g, '');
}