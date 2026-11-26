import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../AppContext';

/**
 * The PHP delete_*.php scripts: confirm, call the API, set a flash and
 * redirect. Returns onClick handlers for the delete links.
 */
export function useAdminActions() {
    const { setFlash } = useApp();
    const navigate = useNavigate();

    const run = (message, request, successMsg, failMsg, target) => async (e) => {
        e.preventDefault();
        if (!window.confirm(message)) return;
        try {
            const r = await request();
            setFlash(r.message || successMsg, 'success');
        } catch (err) {
            if (err.status === 401) { navigate('/login'); return; }
            setFlash(err.status === 404 ? err.message : failMsg, 'danger');
        }
        navigate(target, { replace: true });
    };

    return {
        deleteBill: (id, message) => run(message, () => api.del(`/bills/${id}`),
            'Bill deleted successfully.', 'Could not delete the bill.', '/admin/bills'),
        deleteComment: (id, billId) => run('Delete this comment?', () => api.del(`/comments/${id}`),
            'Comment deleted.', 'Could not delete comment.', billId ? `/admin/bill/${billId}` : '/admin/comments'),
        deleteMember: (id) => run('Delete this member? Their sponsored bills will remain but show no sponsor.',
            () => api.del(`/users/${id}`), 'Member deleted successfully.', 'Could not delete the member.', '/admin/members'),
    };
}
