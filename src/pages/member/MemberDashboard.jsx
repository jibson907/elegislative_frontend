import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../AppContext';
import RecentBillsTable from '../../components/BillsTable';
import { useLoad } from '../../components/shared';
import { usePageTitle } from '../../utils';

export default function MemberDashboard() {
    usePageTitle('Member Dashboard');
    const { user, isSpeaker } = useApp();
    const location = useLocation();
    const data = useLoad(
        () => Promise.all([api.get('/stats'), api.get('/bills?order=updated&limit=5')]),
        [location.key]
    );
    if (!data) return null;
    const [stats, recent] = data;

    return (
        <>
            <h1 className="page-title">Welcome, {user.full_name}{isSpeaker ? ' (Speaker of the House)' : ''}</h1>
            <p className="page-subtitle">Overview of legislative activity in the House of Assembly.</p>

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
                    <h3>{stats.my_bills ?? 0}</h3>
                    <p>Bills I Have Introduced</p>
                </div>
            </div>

            <div className="actions-row" style={{ marginBottom: 20 }}>
                <Link to="/member/create-bill" className="btn">+ Introduce a New Motion / Bill</Link>
                <Link to="/member/bills" className="btn btn-outline">View All Bills</Link>
            </div>

            {isSpeaker && (
                <div className="alert alert-info">As Speaker of the House, you are responsible for advancing bills through each reading stage and finalizing decisions after voting.</div>
            )}

            <div className="card">
                <h3>Recently Updated Bills</h3>
                <RecentBillsTable bills={recent} basePath="/member" />
            </div>
        </>
    );
}
