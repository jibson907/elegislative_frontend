import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../AppContext';

export default function Logout() {
    const { setUser, setFlash } = useApp();
    const navigate = useNavigate();

    useEffect(() => {
        api.post('/auth/logout').catch(() => {}).finally(() => {
            setUser(null);
            setFlash('You have been logged out successfully.', 'info');
            navigate('/login', { replace: true });
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return null;
}
