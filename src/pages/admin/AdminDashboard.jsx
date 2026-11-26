import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api';
import RecentBillsTable from '../../components/BillsTable';
import { useLoad } from '../../components/shared';
import { formatDate, truncateText, usePageTitle } from '../../utils';

export default function AdminDashboard() {
    usePageTitle('Admin Dashboard');
    const location = useLocation();
    const data = useLoad(
        () => Promise.all([api.get('/stats'), api.get('/bills?order=updated&limit=5'), api.get('/comments?limit=5')]),
        [location.key]
    );
    if (!data) return null;
    const [stats, recent, recentComments] = data;

    return (
        <>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">System-wide overview of the E-Legislative Management System.</p>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>{stats.total_bills}</h3>
                    <p>Total Proposed Bills</p>
                </div>
                <div className="stat-card pending">
                    <h3>{stats.pending}</h3>
                    <p>Pending Bills (Not Yet Approved)</p>
                </div>
                <div className="stat-card passed">
                    <h3>{stats.passed}</h3>
                    <p>Approved Bills</p>
                </div>
                <div className="stat-card rejected">
                    <h3>{stats.rejected}</h3>
                    <p>Rejected Bills</p>
                </div>
                <div className="stat-card comments">
                    <h3>{stats.comments}</h3>
                    <p>Total Public Comments</p>
                </div>
                <div className="stat-card">
                    <h3>{stats.total_members ?? 0}</h3>
                    <p>Registered House Members</p>
                </div>
            </div>

            <div className="actions-row" style={{ marginBottom: 20 }}>
                <Link to="/admin/members/add" className="btn">+ Add House Member</Link>
                <Link to="/admin/members" className="btn btn-outline">Manage Members</Link>
                <Link to="/admin/bills" className="btn btn-outline">Manage Bills</Link>
                <Link to="/admin/comments" className="btn btn-outline">Moderate Comments</Link>
            </div>

            <div className="card">
                <h3>Recently Updated Bills</h3>
                <RecentBillsTable bills={recent} basePath="/admin" />
            </div>

            <div className="card">
                <h3>Recent Public Comments</h3>
                {recentComments.length === 0 ? (
                    <p className="empty-state">No comments yet.</p>
                ) : recentComments.map((c) => (
                    <div className="comment-item" key={c.id}>
                        <span className="c-name">{c.commenter_name}</span>{' '}
                        <span className="c-date">{formatDate(c.created_at)}</span>
                        <p style={{ margin: '4px 0' }}>on <em>{c.bill_title}</em></p>
                        <p style={{ margin: 0 }}>{truncateText(c.comment_text, 150)}</p>
                    </div>
                ))}
            </div>
        </>
    );
}
