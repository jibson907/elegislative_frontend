import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../AppContext';
import { usePageTitle } from '../../utils';

export default function CreateBill() {
    usePageTitle('Introduce a Motion');
    const { setFlash } = useApp();
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [errors, setErrors] = useState([]);

    async function onSubmit(e) {
        e.preventDefault();
        const errs = [];
        if (title.trim() === '') errs.push('Bill title is required.');
        if (description.trim() === '') errs.push('Bill description is required.');
        if (errs.length) { setErrors(errs); return; }

        try {
            const r = await api.post('/bills', { title, description });
            setFlash(r.message, 'success');
            navigate(`/member/bill/${r.id}`);
        } catch (err) {
            if (err.status === 401 || err.status === 403) { navigate('/login'); return; }
            setErrors(err.data.errors || ['Could not save the bill. Please try again.']);
        }
    }

    return (
        <>
            <h1 className="page-title">Introduce a New Motion / Bill</h1>
            <p className="page-subtitle">Submitting this form will record your motion and place it at the <strong>First Reading</strong> stage.</p>

            <div className="card" style={{ maxWidth: 700 }}>
                {errors.map((e) => (
                    <div className="alert alert-danger" key={e}>{e}</div>
                ))}

                <form method="POST" onSubmit={onSubmit}>
                    <label htmlFor="title">Bill Title</label>
                    <input type="text" id="title" name="title" required maxLength={255} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Adamawa State Youth Empowerment Bill" />

                    <label htmlFor="description">Bill Description / Explanatory Memorandum</label>
                    <textarea id="description" name="description" required rows={8} placeholder="Explain the purpose and content of the bill..." value={description} onChange={(e) => setDescription(e.target.value)}></textarea>

                    <button type="submit" className="btn">Submit Motion for First Reading</button>
                </form>
            </div>
        </>
    );
}
