export function formatINR(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatINRCompact(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2).replace(/\.00$/, '')} Lakhs`;
  }
  return formatINR(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const iso = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function buildWhatsAppLink(phone, text = '') {
  const digits = String(phone || '919393042678').replace(/\D/g, '');
  const full = digits.length === 10 ? `91${digits}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${full}${query}`;
}

export function buildTelLink(phone) {
  const cleaned = String(phone || '+919393042678').replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function buildEmbedMapUrl(googleMapsUrl, fallbackLocation) {
  const raw = String(googleMapsUrl || '').trim();
  if (raw) {
    if (raw.includes('output=embed') || raw.includes('/maps/embed')) {
      return raw;
    }
    return `https://maps.google.com/maps?q=${encodeURIComponent(raw)}&output=embed`;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackLocation || 'Hyderabad, Telangana')}&output=embed`;
}

export function buildExternalMapUrl(googleMapsUrl, fallbackLocation) {
  const raw = String(googleMapsUrl || '').trim();
  if (raw.startsWith('http') && !raw.includes('output=embed')) {
    return raw;
  }
  const q = fallbackLocation || 'Hyderabad, Telangana';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
