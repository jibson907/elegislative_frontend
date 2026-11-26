import { useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext';

function Header() {
    const { user, role, isSpeaker } = useApp();
    return (
        <header className="site-header">
            <div className="container header-inner">
                <Link className="brand" to="/">
                    {/* <span class="brand-badge">Aisha Salihu Yusuf- C00024632</span> */}
                    <span className="brand-text">
                        <strong>E-Legislative System</strong>
                        <small>Adamawa State House of Assembly</small>
                    </span>
                </Link>
                <nav className="main-nav">
                    <Link to="/public">Public Portal</Link>
                    {user && role === 'member' ? (
                        <>
                            <Link to="/member/dashboard">Dashboard</Link>
                            <Link to="/member/bills">Bills</Link>
                            <Link to="/member/create-bill">Introduce Motion</Link>
                            <span className="nav-user">Hi, {(user.full_name || '').split(' ')[0]}{isSpeaker ? ' (Speaker)' : ''}</span>
                            <Link to="/logout" className="btn-link">Logout</Link>
                        </>
                    ) : user && role === 'admin' ? (
                        <>
                            <Link to="/admin/dashboard">Dashboard</Link>
                            <Link to="/admin/bills">Bills</Link>
                            <Link to="/admin/members">Members</Link>
                            <Link to="/admin/comments">Comments</Link>
                            <span className="nav-user">Hi, Admin</span>
                            <Link to="/logout" className="btn-link">Logout</Link>
                        </>
                    ) : (
                        <Link to="/login" className="btn-link">Member / Admin Login</Link>
                    )}
                </nav>
            </div>
        </header>
    );
}

function Footer() {
    return (
        <footer className="site-footer">
            <div className="container">
                <p>&copy; {new Date().getFullYear()} Adamawa State House of Assembly &mdash; E-Legislative Public Hearing &amp; Bills Passing Management System</p>
                <p className="small">By: Aisha Salihu Yusuf - A00024632 and Aisha Amra Ahmed A00024538 </p>
            </div>
        </footer>
    );
}

export default function Layout() {
    const { flash, setFlashState, loading } = useApp();
    const location = useLocation();

    // Flash messages live for exactly one page view (like the PHP session flash)
    useEffect(() => {
        if (!flash) return;
        if (flash.shownAt === null) setFlashState({ ...flash, shownAt: location.key });
        else if (flash.shownAt !== location.key) setFlashState(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.key]);

    // A new page starts at the top, as a full page load did
    useEffect(() => {
        if (!location.hash) window.scrollTo(0, 0);
    }, [location.key, location.hash]);

    return (
        <>
            <Header />
            <main className="container page-content">
                {flash && (
                    <div className={`alert alert-${flash.type}`}>{flash.msg}</div>
                )}
                {!loading && <Outlet />}
            </main>
            <Footer />
        </>
    );
}

/** Equivalent of PHP require_role(): send anyone else to the login page */
export function RequireRole({ role, children }) {
    const { user, loading } = useApp();
    if (loading) return null;
    if (!user || user.role !== role) return <Navigate to="/login" replace />;
    return children;
}
