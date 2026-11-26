import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../AppContext';
import { usePageTitle } from '../../utils';

const EMPTY = { full_name: '', email: '', password: '', constituency: '', phone: '', status: 'active', is_speaker: false };

/** Add Member (no :id) and Edit Member (:id) - the PHP add_member.php / edit_member.php forms */
export default function MemberForm() {
    const { id } = useParams();
    const isEdit = id !== undefined;
    usePageTitle(isEdit ? 'Edit Member' : 'Add Member');
    const { setFlash } = useApp();
    const navigate = useNavigate();
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState([]);
    const [ready, setReady] = useState(!isEdit);

    useEffect(() => {
        if (!isEdit) return;
        api.get(`/users/${id}`)
            .then((m) => {
                setForm({
                    full_name: m.full_name || '',
                    email: m.email || '',
                    password: '',
                    constituency: m.constituency || '',
                    phone: m.phone || '',
                    status: m.status,
                    is_speaker: !!m.is_speaker,
                });
                setReady(true);
            })
            .catch((err) => {
                if (err.status === 401 || err.status === 403) { navigate('/login', { replace: true }); return; }
                setFlash('Member not found.', 'danger');
                navigate('/admin/members', { replace: true });
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!ready) return null;

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    async function onSubmit(e) {
        e.preventDefault();
        try {
            const r = isEdit ? await api.put(`/users/${id}`, form) : await api.post('/users', form);
            setFlash(r.message, 'success');
            navigate('/admin/members');
        } catch (err) {
            if (err.status === 401 || err.status === 403) { navigate('/login'); return; }
            if (err.status === 404) { setFlash('Member not found.', 'danger'); navigate('/admin/members'); return; }
            setErrors(err.data.errors || [isEdit ? 'Could not update the member. Please try again.' : 'Could not save the member. Please try again.']);
            setForm((f) => ({ ...f, password: '' }));
        }
    }

    return (
        <>
            <h1 className="page-title">{isEdit ? 'Edit Member' : 'Add New House Member'}</h1>

            <div className="card" style={{ maxWidth: 600 }}>
                {errors.map((e) => (
                    <div className="alert alert-danger" key={e}>{e}</div>
                ))}

                <form method="POST" onSubmit={onSubmit}>
                    <label htmlFor="full_name">Full Name</label>
                    <input type="text" id="full_name" name="full_name" required value={form.full_name} onChange={set('full_name')} />

                    <label htmlFor="email">Email Address</label>
                    <input type="email" id="email" name="email" required value={form.email} onChange={set('email')} />

                    {isEdit ? (
                        <>
                            <label htmlFor="password">New Password (leave blank to keep current)</label>
                            <input type="password" id="password" name="password" minLength={6} value={form.password} onChange={set('password')} />
                        </>
                    ) : (
                        <>
                            <label htmlFor="password">Password</label>
                            <input type="password" id="password" name="password" required minLength={6} value={form.password} onChange={set('password')} />
                        </>
                    )}

                    <div className="form-row">
                        <div>
                            <label htmlFor="constituency">Constituency</label>
                            <input type="text" id="constituency" name="constituency" value={form.constituency} onChange={set('constituency')} />
                        </div>
                        <div>
                            <label htmlFor="phone">Phone Number</label>
                            <input type="tel" id="phone" name="phone" value={form.phone} onChange={set('phone')} />
                        </div>
                    </div>

                    {isEdit && (
                        <>
                            <label htmlFor="status">Account Status</label>
                            <select name="status" id="status" value={form.status} onChange={set('status')}>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </>
                    )}

                    <div className="checkbox-row">
                        <input type="checkbox" id="is_speaker" name="is_speaker" value="1" checked={form.is_speaker} onChange={set('is_speaker')} />
                        <label className="mb-0" htmlFor="is_speaker">Designate as Speaker of the House</label>
                    </div>
                    {!isEdit && (
                        <p className="small text-muted" style={{ marginTop: -10 }}>Note: only one member can hold the Speaker role at a time; checking this will remove the role from any current Speaker.</p>
                    )}

                    <button type="submit" className="btn">{isEdit ? 'Update Member' : 'Save Member'}</button>{' '}
                    <Link to="/admin/members" className="btn btn-secondary">Cancel</Link>
                </form>
            </div>
        </>
    );
}
