import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../AppContext';
import AdvanceStageForm from '../../components/AdvanceStageForm';
import { Nl2br, StatusBadge, Timeline, useLoad } from '../../components/shared';
import { formatDate, formatDay, usePageTitle } from '../../utils';
import { useAdminActions } from './useAdminActions';

export default function AdminBillView() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { setFlash } = useApp();
    const { deleteBill, deleteComment } = useAdminActions();

    const data = useLoad(() => api.get(`/bills/${id}`), [id, location.key], () => {
        setFlash('Bill not found.', 'danger');
        navigate('/admin/bills', { replace: true });
    });
    usePageTitle(data ? data.bill.title : 'E-Legislative System');
    if (!data) return null;

    const { bill, history, comments, tally, next_options: nextOptions } = data;

    return (
        <>
            <Link to="/admin/bills" className="small">&larr; Back to all bills</Link>

            <div className="card" style={{ marginTop: 14 }}>
                <StatusBadge status={bill.status} />
                <h1 className="mt-0" style={{ margin: '10px 0 4px' }}>{bill.title}</h1>
                <p className="bill-meta">
                    {`Bill No: ${bill.bill_number ?? ''} · Sponsored by ${bill.sponsor_name ?? 'Unknown'} · Introduced ${formatDay(bill.created_at)}`}
                </p>
                <p><Nl2br text={bill.description} /></p>
                <a href={`/admin/bill/${bill.id}`} className="btn btn-danger btn-small" onClick={deleteBill(bill.id, 'Delete this bill and all related history, votes and comments?')}>Delete Bill</a>
            </div>

            {Object.keys(nextOptions).length > 0 && (
                <div className="card">
                    <h3>Administrative Action</h3>
                    <p className="text-muted small">As administrator, you may advance this bill on behalf of the House record.</p>
                    <AdvanceStageForm
                        key={location.key}
                        billId={bill.id}
                        options={nextOptions}
                        viewPath={`/admin/bill/${bill.id}`}
                        listPath="/admin/bills"
                    />
                </div>
            )}

            <div className="card">
                <h3>Vote Tally</h3>
                <p>Support: <strong>{tally.support}</strong> &middot; Oppose: <strong>{tally.oppose}</strong></p>
            </div>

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
                        <a href={`/admin/bill/${bill.id}`} className="small" style={{ color: '#b02a2a' }} onClick={deleteComment(c.id, bill.id)}>Delete</a>
                    </div>
                ))}
            </div>
        </>
    );
}
