import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api';
import { StageFilter, StatusBadge, useLoad, useStatusFilter } from '../../components/shared';
import { usePageTitle } from '../../utils';
import { useAdminActions } from './useAdminActions';

export default function ManageBills() {
    usePageTitle('Manage Bills');
    const location = useLocation();
    const [status, setStatus] = useStatusFilter();
    const { deleteBill } = useAdminActions();
    const bills = useLoad(
        () => api.get(`/bills?order=updated${status ? `&status=${status}` : ''}`),
        [location.key, status]
    );
    if (!bills) return null;

    return (
        <>
            <h1 className="page-title">Manage Bills</h1>
            <p className="page-subtitle">Full oversight of every bill&apos;s legislative record.</p>

            <div className="card">
                <StageFilter status={status} onChange={setStatus} />

                <div className="table-wrap">
                    <table>
                        <thead><tr><th>Bill No.</th><th>Title</th><th>Sponsor</th><th>Status</th><th>Comments</th><th>Actions</th></tr></thead>
                        <tbody>
                            {bills.length === 0 && (
                                <tr><td colSpan={6} className="empty-state">No bills found.</td></tr>
                            )}
                            {bills.map((b) => (
                                <tr key={b.id}>
                                    <td>{b.bill_number}</td>
                                    <td>{b.title}</td>
                                    <td>{b.sponsor_name ?? 'Unknown'}</td>
                                    <td><StatusBadge status={b.status} /></td>
                                    <td>{b.comment_count}</td>
                                    <td>
                                        <Link to={`/admin/bill/${b.id}`} className="small">View</Link> &middot;{' '}
                                        <a href={`/admin/bill/${b.id}`} className="small" style={{ color: '#b02a2a' }} onClick={deleteBill(b.id, 'Delete this bill and all its history, votes and comments?')}>Delete</a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
