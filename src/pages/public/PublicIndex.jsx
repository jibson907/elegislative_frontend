import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api';
import { StageFilter, StatusBadge, useLoad, useStatusFilter } from '../../components/shared';
import { formatDay, truncateText, usePageTitle } from '../../utils';

export default function PublicIndex() {
    usePageTitle('Public Portal - Bills');
    const location = useLocation();
    const [status, setStatus, rawStatus] = useStatusFilter();

    const data = useLoad(
        () => Promise.all([
            api.get('/stats'),
            api.get(`/bills?order=created${status ? `&status=${status}` : ''}`),
        ]),
        [location.key, status]
    );
    if (!data) return null;
    const [stats, bills] = data;

    return (
        <>
            <h1 className="page-title">Public Portal</h1>
            <p className="page-subtitle">Browse bills before the Adamawa State House of Assembly and share your views during public hearing.</p>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>{stats.total_bills}</h3>
                    <p>Total Proposed Bills</p>
                </div>
                <div className="stat-card pending">
                    <h3>{stats.pending}</h3>
                    <p>Pending Bills</p>
                </div>
                <div className="stat-card passed">
                    <h3>{stats.passed}</h3>
                    <p>Approved Bills</p>
                </div>
                <div className="stat-card comments">
                    <h3>{stats.comments}</h3>
                    <p>Total Public Comments</p>
                </div>
            </div>

            <div className="card">
                <StageFilter status={status} onChange={setStatus}>
                    {rawStatus && <Link to="/public" className="small">Clear filter</Link>}
                </StageFilter>

                {bills.length === 0 && <p className="empty-state">No bills found for this filter.</p>}

                {bills.map((b) => (
                    <div className="card bill-card" key={b.id}>
                        <StatusBadge status={b.status} />
                        <h3 style={{ margin: '8px 0 4px' }}><Link to={`/public/bill/${b.id}`}>{b.title}</Link></h3>
                        <p className="bill-meta">
                            {`Bill No: ${b.bill_number ?? ''} · Sponsored by ${b.sponsor_name ?? 'Unknown'} · Introduced ${formatDay(b.created_at)} · ${b.comment_count} comment${b.comment_count === 1 ? '' : 's'}`}
                        </p>
                        <p>{truncateText(b.description, 180)}</p>
                        <Link to={`/public/bill/${b.id}`} className="btn btn-small">View Details &amp; Comment</Link>
                    </div>
                ))}
            </div>
        </>
    );
}
