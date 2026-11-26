import { useEffect } from 'react';

export const STAGES = ['first_reading', 'second_reading', 'public_hearing', 'voting', 'passed', 'rejected'];

const LABELS = {
    first_reading: 'First Reading',
    second_reading: 'Second Reading',
    public_hearing: 'Public Hearing',
    voting: 'Voting',
    passed: 'Passed',
    rejected: 'Rejected',
};

const BADGES = {
    first_reading: 'badge-blue',
    second_reading: 'badge-blue',
    public_hearing: 'badge-amber',
    voting: 'badge-amber',
    passed: 'badge-green',
    rejected: 'badge-red',
};

export const ucfirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
export const statusLabel = (s) => LABELS[s] || ucfirst(s);
export const statusBadgeClass = (s) => BADGES[s] || 'badge-gray';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');

/** PHP date('d M Y', ...) */
export function formatDay(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** PHP date('d M Y, g:i a', ...) */
export function formatDate(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const h = d.getHours() % 12 || 12;
    return `${formatDay(d)}, ${h}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'am' : 'pm'}`;
}

/** PHP mb_strimwidth($text, 0, $length, '...') */
export function truncateText(text, length = 150) {
    const chars = Array.from(text || '');
    if (chars.length <= length) return text || '';
    return chars.slice(0, length - 3).join('') + '...';
}

/** Sets the browser tab title like the PHP header did */
export function usePageTitle(title) {
    useEffect(() => {
        document.title = `${title || 'E-Legislative System'} | Adamawa State House of Assembly`;
    }, [title]);
}
