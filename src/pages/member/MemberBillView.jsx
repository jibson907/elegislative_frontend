import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../AppContext';
import AdvanceStageForm from '../../components/AdvanceStageForm';
import { Nl2br, StatusBadge, Timeline, useLoad } from '../../components/shared';
import { formatDate, formatDay, statusLabel, usePageTitle } from '../../utils';

export default function MemberBillView() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { isSpeaker, setFlash } = useApp();

    const data = useLoad(() => api.get(`/bills/${id}`), [id, location.key], () => {
        setFlash('Bill not found.', 'danger');
        navigate('/member/bills', { replace: true });
    });
    usePageTitle(data ? data.bill.title : 'E-Legislative System');
    if (!data) return null;

    const { bill, history, comments, tally, my_vote: myVote, next_options: nextOptions } = data;
    const hasNext = Object.keys(nextOptions).length > 0;
    const viewPath = `/member/bill/${bill.id}`;

    async function castVote(vote) {
        let target = viewPath;
        try {
            const r = await api.post(`/bills/${bill.id}/vote`, { vote });
            setFlash(r.message, 'success');
        } catch (err) {
            if (err.status === 401) { navigate('/login'); return; }
            setFlash(err.message, err.data.type || 'danger');
            if (err.status === 404) target = '/member/bills';
        }
        navigate(target, { replace: true });
    }

    return (
        <>
            <Link to="/member/bills" className="small">&larr; Back to all bills</Link>

            <div className="card" style={{ marginTop: 14 }}>
                <StatusBadge status={bill.status} />
                <h1 className="mt-0" style={{ margin: '10px 0 4px' }}>{bill.title}</h1>
                <p className="bill-meta">
                    {`Bill No: ${bill.bill_number ?? ''} · Sponsored by ${bill.sponsor_name ?? 'Unknown'} · Introduced ${formatDay(bill.created_at)}`}
                </p>
                <p><Nl2br text={bill.description} /></p>
            </div>

            {isSpeaker && hasNext ? (
                <div className="card">
                    <h3>Speaker&apos;s Action</h3>
                    <p className="text-muted small">As Speaker of the House, advance this bill to its next stage.</p>
                    <AdvanceStageForm
                        key={location.key}
                        billId={bill.id}
                        options={nextOptions}
                        placeholder="e.g. Bill read a second time and debated by members."
                        viewPath={viewPath}
                        listPath="/member/bills"
                    />
                </div>
            ) : isSpeaker ? (
                <div className="alert alert-info">This bill has reached a final decision ({statusLabel(bill.status)}) and requires no further action.</div>
            ) : null}

            {bill.status === 'voting' ? (
                <div className="card">
                    <h3>Members&apos; Vote</h3>
                    <p>Support: <strong>{tally.support}</strong> &middot; Oppose: <strong>{tally.oppose}</strong></p>
                    {myVote ? (
                        <div className="alert alert-info">You have already voted to <strong>{myVote}</strong> this bill.</div>
                    ) : (
                        <form method="POST" onSubmit={(e) => e.preventDefault()}>
                            <div className="actions-row">
                                <button type="submit" name="vote" value="support" className="btn" onClick={() => castVote('support')}>Vote to Support</button>
                                <button type="submit" name="vote" value="oppose" className="btn btn-danger" onClick={() => castVote('oppose')}>Vote to Oppose</button>
                            </div>
                        </form>
                    )}
                </div>
            ) : ['passed', 'rejected'].includes(bill.status) ? (
                <div className="card">
                    <h3>Final Vote Tally</h3>
                    <p>Support: <strong>{tally.support}</strong> &middot; Oppose: <strong>{tally.oppose}</strong></p>
                </div>
            ) : null}

            <div className="card">
                <h3>Legislative Journey</h3>
                <Timeline history={history} />
            </div>

            <div className="card">
                <h3>Public Comments ({comments.length})</h3>
                {comments.length === 0 ? (
                    <p className="empty-state">No public comments yet on this bill.</p>
                ) : comments.map((c) => (
                    <div className="comment-item" key={c.id}>
                        <span className="c-name">{c.commenter_name}</span>{' '}
                        <span className="c-date">{formatDate(c.created_at)}</span>
                        <p style={{ margin: '6px 0 0' }}><Nl2br text={c.comment_text} /></p>
                    </div>
                ))}
            </div>
        </>
    );
}
