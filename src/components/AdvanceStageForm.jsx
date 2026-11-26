import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../AppContext';

/** "Next Stage" + "Remarks" form (Speaker's Action / Administrative Action) */
export default function AdvanceStageForm({ billId, options, placeholder, viewPath, listPath }) {
    const { setFlash } = useApp();
    const navigate = useNavigate();
    const entries = Object.entries(options);
    const [nextStage, setNextStage] = useState(entries[0] ? entries[0][0] : '');
    const [remarks, setRemarks] = useState('');

    async function onSubmit(e) {
        e.preventDefault();
        let target = viewPath;
        try {
            const r = await api.post(`/bills/${billId}/advance`, { next_stage: nextStage, remarks });
            setFlash(r.message, 'success');
        } catch (err) {
            if (err.status === 401) { navigate('/login'); return; }
            setFlash(err.message, 'danger');
            if (err.status === 403 || err.status === 404) target = listPath;
        }
        navigate(target, { replace: true });
    }

    return (
        <form method="POST" onSubmit={onSubmit}>
            <label htmlFor="next_stage">Next Stage</label>
            <select name="next_stage" id="next_stage" required value={nextStage} onChange={(e) => setNextStage(e.target.value)}>
                {entries.map(([val, label]) => (
                    <option value={val} key={val}>{label}</option>
                ))}
            </select>
            <label htmlFor="remarks">Remarks</label>
            <textarea name="remarks" id="remarks" required placeholder={placeholder} value={remarks} onChange={(e) => setRemarks(e.target.value)}></textarea>
            <button type="submit" className="btn">Update Bill Stage</button>
        </form>
    );
}
