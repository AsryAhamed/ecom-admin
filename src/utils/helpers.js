export const fmt = {
  currency(amount, currency = 'USD') {
    const symbols = { USD: '$', LKR: 'Rs.', EUR: '€' };
    const sym = symbols[currency] || '$';
    return `${sym}${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  },
  date(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },
  dateInput(d) {
    return new Date(d).toISOString().split('T')[0];
  }
};

export function uid() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

export function exportCSV(data, filename) {
  if (!data.length) return;
  const keys = Object.keys(data[0]);
  const rows = [keys.join(','), ...data.map(r => keys.map(k => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))];
  const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
