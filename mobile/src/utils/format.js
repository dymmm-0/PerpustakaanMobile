const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const pad = (value) => String(value).padStart(2, '0');

export const STATUS_LABEL = {
  menunggu: 'MENUNGGU',
  disetujui: 'DISETUJUI',
  ditolak: 'DITOLAK',
  dikembalikan: 'DIKEMBALIKAN',
};

export const ROLE_LABEL = {
  admin: 'Admin perpustakaan',
  user: 'Anggota',
};

export function greetingNow(date = new Date()) {
  return `${DAYS[date.getDay()].toUpperCase()} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function parseDate(value) {
  if (!value) return null;
  const parts = String(value).slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatDate(value) {
  const date = parseDate(value);
  if (!date) return '—';
  return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateLong(value) {
  const date = parseDate(value);
  if (!date) return '—';
  const full = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ][date.getMonth()];
  return `${date.getDate()} ${full} ${date.getFullYear()}`;
}

export function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDaysIso(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function daysUntil(value) {
  const due = parseDate(value);
  if (!due) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - today.getTime()) / 86400000);
}

export function loanProgress(borrowDate, dueDate) {
  const start = parseDate(borrowDate);
  const end = parseDate(dueDate);
  if (!start || !end || end <= start) return 0;
  const now = Date.now();
  const pct = ((now - start.getTime()) / (end.getTime() - start.getTime())) * 100;
  return Math.min(100, Math.max(0, pct));
}

export function borrowingProgressLabel(item) {
  if (!item) return '';
  if (item.status === 'menunggu') {
    return `Diajukan ${formatDate(item.borrow_date)} · menunggu admin`;
  }
  if (item.status === 'disetujui') {
    const rest = daysUntil(item.due_date);
    const due = `Jatuh tempo ${formatDate(item.due_date)}`;
    if (rest === null) return due;
    if (rest < 0) return `${due} · terlambat ${Math.abs(rest)} hari`;
    if (rest === 0) return `${due} · hari ini`;
    return `${due} · sisa ${rest} hari`;
  }
  if (item.status === 'dikembalikan') {
    return `Dikembalikan ${formatDate(item.return_date)}`;
  }
  return `Diajukan ${formatDate(item.borrow_date)} · ditolak`;
}

export function borrowingMeta(item) {
  if (item.status === 'menunggu') {
    return `MENUNGGU · DIAJUKAN ${formatDate(item.borrow_date)}`;
  }
  if (item.status === 'disetujui') {
    return `DISETUJUI · TENGGAT ${formatDate(item.due_date)}`;
  }
  if (item.status === 'dikembalikan') {
    return `DIKEMBALIKAN · ${formatDate(item.return_date)}`;
  }
  return `DITOLAK · DIAJUKAN ${formatDate(item.borrow_date)}`;
}

export function authorInitials(author) {
  const parts = String(author || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].toUpperCase();
  const last = parts.pop();
  return `${parts.map((part) => `${part[0]}.`).join(' ')} ${last}`.toUpperCase();
}

export function titleParts(title) {
  const words = String(title || '').trim().split(/\s+/);
  if (words.length <= 1) return { first: words[0] || '', rest: '' };
  return { first: words.shift(), rest: words.join(' ') };
}

export function clampText(value, max = 80) {
  const textValue = String(value || '');
  return textValue.length > max ? `${textValue.slice(0, max - 1)}…` : textValue;
}