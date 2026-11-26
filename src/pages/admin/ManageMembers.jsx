import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api';
import { useLoad } from '../../components/shared';
import { ucfirst, usePageTitle } from '../../utils';
import { useAdminActions } from './useAdminActions';

export default function ManageMembers() {
    usePageTitle('Manage Members');
    const location = useLocation();
    const { deleteMember } = useAdminActions();
    const data = useLoad(() => api.get('/users'), [location.key]);
    if (!data) return null;
    const { members, admins } = data;

    return (
        <>
            <h1 className="page-title">Manage House Members</h1>
            <p className="page-subtitle">Add, edit, or remove House of Assembly members, and designate the Speaker.</p>

            <div className="actions-row" style={{ marginBottom: 20 }}>
                <Link to="/admin/members/add" className="btn">+ Add New Member</Link>
            </div>

            <div className="card">
                <h3>House Members</h3>
                <div className="table-wrap">
                    <table>
                        <thead><tr><th>Name</th><th>Email</th><th>Constituency</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {members.length === 0 && (
                                <tr><td colSpan={6} className="empty-state">No members added yet.</td></tr>
                            )}
                            {members.map((m) => (
                                <tr key={m.id}>
                                    <td>{m.full_name}</td>
                                    <td>{m.email}</td>
                                    <td>{m.constituency ?? '-'}</td>
                                    <td>{m.is_speaker ? <span className="badge badge-green">Speaker</span> : <span className="badge badge-gray">Member</span>}</td>
                                    <td><span className={`badge ${m.status === 'active' ? 'badge-green' : 'badge-red'}`}>{ucfirst(m.status)}</span></td>
                                    <td>
                                        <Link to={`/admin/members/${m.id}/edit`} className="small">Edit</Link> &middot;{' '}
                                        <a href="/admin/members" className="small" style={{ color: '#b02a2a' }} onClick={deleteMember(m.id)}>Delete</a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card">
                <h3>Administrators</h3>
                <div className="table-wrap">
                    <table>
                        <thead><tr><th>Name</th><th>Email</th><th>Status</th></tr></thead>
                        <tbody>
                            {admins.map((a) => (
                                <tr key={a.id}>
                                    <td>{a.full_name}</td>
                                    <td>{a.email}</td>
                                    <td><span className="badge badge-green">{ucfirst(a.status)}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
