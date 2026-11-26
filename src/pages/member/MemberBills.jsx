import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api';
import { StageFilter, StatusBadge, useLoad, useStatusFilter } from '../../components/shared';
import { usePageTitle } from '../../utils';

export default function MemberBills() {
    usePageTitle('All Bills');
    const location = useLocation();
    const [status, setStatus] = useStatusFilter();
    const bills = useLoad(
        () => api.get(`/bills?order=updated${status ? `&status=${status}` : ''}`),
        [location.key, status]
    );
    if (!bills) return null;

    return (
        <>
            <h1 className="page-title">All Bills</h1>
            <p className="page-subtitle">Track every bill through its legislative journey.</p>

            <div className="card">
                <StageFilter status={status} onChange={setStatus}>
                    <Link to="/member/create-bill" className="btn btn-small" style={{ marginLeft: 'auto' }}>+ Introduce Motion</Link>
                </StageFilter>

                <div className="table-wrap">
                    <table>
                        <thead><tr><th>Bill No.</th><th>Title</th><th>Sponsor</th><th>Status</th><th>Comments</th><th>Votes</th><th></th></tr></thead>
                        <tbody>
                            {bills.length === 0 && (
                                <tr><td colSpan={7} className="empty-state">No bills found.</td></tr>
                            )}
                            {bills.map((b) => (
                                <tr key={b.id}>
                                    <td>{b.bill_number}</td>
                                    <td>{b.title}</td>
                                    <td>{b.sponsor_name ?? 'Unknown'}</td>
                                    <td><StatusBadge status={b.status} /></td>
                                    <td>{b.comment_count}</td>
                                    <td>{b.vote_count}</td>
                                    <td><Link to={`/member/bill/${b.id}`}>View</Link></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
