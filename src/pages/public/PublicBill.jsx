import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../AppContext';
import { Nl2br, StatusBadge, Timeline, useLoad } from '../../components/shared';
import { formatDate, formatDay, usePageTitle } from '../../utils';

export default function PublicBill() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { setFlash } = useApp();
    const [form, setForm] = useState({ commenter_name: '', commenter_email: '', comment_text: '' });

    const data = useLoad(() => api.get(`/bills/${id}`), [id, location.key], () => {
        setFlash('Bill not found.', 'danger');
        navigate('/public', { replace: true });
    });
    usePageTitle(data ? data.bill.title : 'E-Legislative System');

    // Jump to #comments after submitting, like the PHP redirect did
    useEffect(() => {
        if (data && location.hash) {
            const el = document.getElementById(location.hash.slice(1));
            if (el) el.scrollIntoView();
        }
    }, [data, location.hash]);

    if (!data) return null;
    const { bill, history, comments } = data;

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    async function onSubmit(e) {
        e.preventDefault();
        try {
            const r = await api.post(`/bills/${bill.id}/comments`, form);
            setForm({ commenter_name: '', commenter_email: '', comment_text: '' });
            setFlash(r.message, 'success');
        } catch (err) {
            setFlash(err.message, 'danger');
            if (err.status === 404) { navigate('/public'); return; }
        }
        navigate(`/public/bill/${bill.id}#comments`, { replace: true });
    }

    return (
        <>
            <Link to="/public" className="small">&larr; Back to all bills</Link>

            <div className="card" style={{ marginTop: 14 }}>
                <StatusBadge status={bill.status} />
                <h1 className="mt-0" style={{ margin: '10px 0 4px' }}>{bill.title}</h1>
                <p className="bill-meta">
                    {`Bill No: ${bill.bill_number ?? ''} · Sponsored by ${bill.sponsor_name ?? 'Unknown'} · Introduced ${formatDay(bill.created_at)}`}
                </p>
                <p><Nl2br text={bill.description} /></p>

                {bill.status === 'public_hearing' && (
                    <div className="alert alert-warning">This bill is currently open for <strong>Public Hearing</strong>. Your feedback below matters!</div>
                )}
            </div>

            <div className="card">
                <h3>Legislative Journey</h3>
                <Timeline history={history} />
            </div>

            <div className="card" id="comments">
                <h3>Public Comments ({comments.length})</h3>

                {comments.length === 0 ? (
                    <p className="empty-state">No comments yet. Be the first to share your view.</p>
                ) : comments.map((c) => (
                    <div className="comment-item" key={c.id}>
                        <span className="c-name">{c.commenter_name}</span>{' '}
                        <span className="c-date">{formatDate(c.created_at)}</span>
                        <p style={{ margin: '6px 0 0' }}><Nl2br text={c.comment_text} /></p>
                    </div>
                ))}
            </div>

            <div className="card">
                <h3>Leave a Comment</h3>
                <p className="text-muted small">You do not need an account to comment. Your feedback will be visible to the public and to members of the House.</p>
                <form method="POST" onSubmit={onSubmit}>
                    <div className="form-row">
                        <div>
                            <label htmlFor="commenter_name">Your Name</label>
                            <input type="text" id="commenter_name" name="commenter_name" required maxLength={150} value={form.commenter_name} onChange={set('commenter_name')} />
                        </div>
                        <div>
                            <label htmlFor="commenter_email">Email (optional)</label>
                            <input type="email" id="commenter_email" name="commenter_email" maxLength={150} value={form.commenter_email} onChange={set('commenter_email')} />
                        </div>
                    </div>
                    <label htmlFor="comment_text">Your Comment</label>
                    <textarea id="comment_text" name="comment_text" required maxLength={2000} placeholder="Share your thoughts on this bill..." value={form.comment_text} onChange={set('comment_text')}></textarea>
                    <button type="submit" className="btn">Submit Comment</button>
                </form>
            </div>
        </>
    );
}
