import { format } from 'date-fns';

// Indian-formatted currency, e.g. ₹8,50,000
export const formatCurrency = (val) => {
  const n = Number(val);
  if (!val || Number.isNaN(n)) return '₹0';
  return '₹' + n.toLocaleString('en-IN');
};

// Safe date formatting: returns '—' for empty/invalid dates
export const formatDate = (date) => {
  if (!date) return '—';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return format(d, 'dd MMM yyyy');
};

// Days until a date (negative if in the past)
export const daysUntil = (date) => {
  if (!date) return null;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return Math.ceil((d - new Date()) / (1000 * 60 * 60 * 24));
};
