/**
 * Booking reference generation and CSV parsing helpers (Vanilla JS).
 */
window.SwynexBooking = (function () {
  function parseCsv(text) {
    const lines = text.replace(/\r\n/g, '\n').split('\n').filter(Boolean);
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map(function (h) { return h.trim(); });
    return lines.slice(1).map(function (line) {
      const cells = line.split(',').map(function (c) { return c.trim(); });
      const row = {};
      headers.forEach(function (h, i) { row[h] = cells[i] || ''; });
      return row;
    });
  }

  function formatPrice(val) {
    const num = Number(val);
    return Number.isNaN(num) ? 'Not specified' : '$' + num.toFixed(2);
  }

  function makeReference() {
    const rand = Math.floor(100000 + Math.random() * 899999);
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    return 'SWX-' + date + '-' + rand;
  }

  return { parseCsv, formatPrice, makeReference };
})();
