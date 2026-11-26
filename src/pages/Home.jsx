import { Link, useLocation } from 'react-router-dom';
import { api } from '../api';
import { StatusBadge, useLoad } from '../components/shared';
import { usePageTitle } from '../utils';

export default function Home() {
    usePageTitle('Home');
    const location = useLocation();
    const data = useLoad(
        () => Promise.all([api.get('/stats'), api.get('/bills?order=created&limit=3')]),
        [location.key]
    );
    if (!data) return null;
    const [stats, recent] = data;

    return (
        <>
            <section className="hero">
                <h1>E-Legislative Public Hearing &amp; Bills Passing Management System</h1>
                <p>A digital platform for the Adamawa State House of Assembly to manage the full lifecycle of bills
                    {' '}&mdash; from first reading to passage &mdash; and to give citizens a direct voice through public hearing feedback.</p>
                <div className="actions-row">
                    <Link className="btn" to="/public">View Bills &amp; Give Feedback</Link>
                    <Link className="btn btn-outline" to="/login">Member / Admin Login</Link>
                </div>
            </section>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>{stats.total_bills}</h3>
                    <p>Total Bills Proposed</p>
                </div>
                <div className="stat-card pending">
                    <h3>{stats.pending}</h3>
                    <p>Pending / Not Yet Approved</p>
                </div>
                <div className="stat-card passed">
                    <h3>{stats.passed}</h3>
                    <p>Approved Bills (Passed)</p>
                </div>
                <div className="stat-card comments">
                    <h3>{stats.comments}</h3>
                    <p>Public Comments Received</p>
                </div>
            </div>

            <div className="card">
                <h2>How the Legislative Process Works</h2>
                <ol>
                    <li><strong>Motion &amp; First Reading</strong> &mdash; A member introduces a motion, which is read for the first time.</li>
                    <li><strong>Second Reading</strong> &mdash; The bill is read again and debated by members, who indicate support or opposition.</li>
                    <li><strong>Public Hearing</strong> &mdash; Members of the public are invited to share their views on the bill.</li>
                    <li><strong>Voting &amp; Decision</strong> &mdash; Members vote, and the Speaker finalizes the bill as Passed or Rejected.</li>
                </ol>
            </div>

            <div className="card">
                <h2>Recently Introduced Bills</h2>
                {recent.length === 0 ? (
                    <p className="empty-state">No bills have been introduced yet.</p>
                ) : recent.map((b) => (
                    <div className="card bill-card" style={{ marginBottom: 12 }} key={b.id}>
                        <StatusBadge status={b.status} />
                        <h3 style={{ margin: '8px 0 4px' }}><Link to={`/public/bill/${b.id}`}>{b.title}</Link></h3>
                        <p className="bill-meta">Bill No: {b.bill_number} &middot; Sponsored by {b.sponsor_name ?? 'Unknown'}</p>
                    </div>
                ))}
            </div>
        </>
    );
}
