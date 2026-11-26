import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api';
import { Nl2br, useLoad } from '../../components/shared';
import { formatDate, usePageTitle } from '../../utils';
import { useAdminActions } from './useAdminActions';

export default function AdminComments() {
    usePageTitle('Moderate Comments');
    const location = useLocation();
    const { deleteComment } = useAdminActions();
    const comments = useLoad(() => api.get('/comments'), [location.key]);
    if (!comments) return null;

    return (
        <>
            <h1 className="page-title">Public Comments</h1>
            <p className="page-subtitle">All feedback submitted by members of the public across every bill.</p>

            <div className="card">
                {comments.length === 0 ? (
                    <p className="empty-state">No public comments have been submitted yet.</p>
                ) : comments.map((c) => (
                    <div className="comment-item" key={c.id}>
                        <span className="c-name">{c.commenter_name}</span>{' '}
                        {c.commenter_email ? <><span className="small text-muted"> ({c.commenter_email})</span>{' '}</> : null}
                        <span className="c-date">{formatDate(c.created_at)}</span>
                        <p style={{ margin: '4px 0' }}>on <Link to={`/admin/bill/${c.bill_id}`}><em>{c.bill_title}</em></Link></p>
                        <p style={{ margin: '0 0 6px' }}><Nl2br text={c.comment_text} /></p>
                        <a href="/admin/comments" className="small" style={{ color: '#b02a2a' }} onClick={deleteComment(c.id)}>Delete</a>
                    </div>
                ))}
            </div>
        </>
    );
}
