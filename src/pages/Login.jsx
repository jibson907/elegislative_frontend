import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../AppContext';
import { usePageTitle } from '../utils';

const dashboardFor = (role) => (role === 'admin' ? '/admin/dashboard' : '/member/dashboard');

export default function Login() {
    usePageTitle('Login');
    const { user, setUser, setFlash } = useApp();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (user && !busy) return <Navigate to={dashboardFor(user.role)} replace />;

    async function onSubmit(e) {
        e.preventDefault();
        setError('');
        if (email.trim() === '' || password === '') {
            setError('Please enter both email and password.');
            return;
        }
        setBusy(true);
        try {
            const d = await api.post('/auth/login', { email, password });
            setUser(d.user);
            setFlash(`Welcome back, ${d.user.full_name}!`, 'success');
            navigate(dashboardFor(d.user.role));
        } catch (err) {
            setError(err.message);
            setPassword('');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="login-wrap">
            <h1>Member &amp; Admin Login</h1>
            <p className="text-muted small" style={{ textAlign: 'center' }}>Members of the public do not need to log in &mdash;
                {' '}visit the <Link to="/public">Public Portal</Link> to view bills and leave comments.</p>

            {error && <div className="alert alert-danger">{error}</div>}

            <form method="POST" onSubmit={onSubmit}>
                <label htmlFor="email">Email Address</label>
                <input type="email" id="email" name="email" required value={email} onChange={(e) => setEmail(e.target.value)} />

                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" required value={password} onChange={(e) => setPassword(e.target.value)} />

                <button type="submit" className="btn" style={{ width: '100%' }} disabled={busy}>Login</button>
            </form>

        </div>
    );
}
