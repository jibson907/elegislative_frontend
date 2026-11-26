import { Fragment, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../AppContext';
import { STAGES, formatDate, statusBadgeClass, statusLabel } from '../utils';

export function StatusBadge({ status }) {
    return <span className={`badge ${statusBadgeClass(status)}`}>{statusLabel(status)}</span>;
}

/** PHP nl2br(h($text)) */
export function Nl2br({ text }) {
    const lines = String(text ?? '').split(/\r\n|\r|\n/);
    return lines.map((line, i) => (
        <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>
    ));
}

/** "Filter by stage" select; the selection lives in the ?status= query string like the PHP GET form */
export function StageFilter({ status, onChange, children }) {
    return (
        <form method="GET" className="filter-bar" onSubmit={(e) => e.preventDefault()}>
            <label className="mb-0" htmlFor="status">Filter by stage:</label>
            <select name="status" id="status" value={status} onChange={(e) => onChange(e.target.value)}>
                <option value="">All Bills</option>
                {STAGES.map((s) => (
                    <option value={s} key={s}>{statusLabel(s)}</option>
                ))}
            </select>
            {children}
        </form>
    );
}

/** Reads/writes the validated ?status= filter */
export function useStatusFilter() {
    const [params, setParams] = useSearchParams();
    const raw = params.get('status') || '';
    const status = STAGES.includes(raw) ? raw : '';
    const setStatus = (s) => setParams(s ? { status: s } : {});
    return [status, setStatus, raw];
}

/** The "Legislative Journey" list used on every bill page */
export function Timeline({ history }) {
    if (history.length === 0) return <p className="text-muted">No history recorded yet.</p>;
    return (
        <ul className="timeline">
            {history.map((h) => (
                <li key={h.id}>
                    <span className="t-stage">{statusLabel(h.stage)}</span>{' '}
                    <span className="t-date">&mdash; {formatDate(h.changed_at)}{h.actor ? ' by ' + h.actor : ''}</span>
                    {h.remarks ? <div className="small text-muted">{h.remarks}</div> : null}
                </li>
            ))}
        </ul>
    );
}

/**
 * Loads data for a page. `deps` should include location.key so that the data
 * reloads after a "redirect" back to the same page (as PHP did).
 * On a 401 the user is sent to the login page; on other errors `onError` runs.
 */
export function useLoad(loader, deps, onError) {
    const [data, setData] = useState(null);
    const navigate = useNavigate();
    const { setUser } = useApp();

    useEffect(() => {
        let active = true;
        loader()
            .then((d) => { if (active) setData(d); })
            .catch((err) => {
                if (!active) return;
                if (err.status === 401) { setUser(null); navigate('/login', { replace: true }); }
                else if (onError) onError(err);
            });
        return () => { active = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);

    return data;
}
