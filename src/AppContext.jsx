import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';

/**
 * Holds the logged-in user (replaces the PHP $_SESSION values) and the
 * one-time "flash" message shown on the next page after a redirect.
 */
const AppContext = createContext(null);

export function AppProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [flash, setFlashState] = useState(null);

    useEffect(() => {
        api.get('/auth/me')
            .then((d) => setUser(d.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    /** Always follow setFlash with a navigate() - like PHP's set_flash() + redirect() */
    const setFlash = useCallback((msg, type = 'info') => {
        setFlashState({ msg, type, shownAt: null });
    }, []);

    const value = {
        user,
        setUser,
        loading,
        isLoggedIn: !!user,
        role: user ? user.role : null,
        isSpeaker: !!(user && user.is_speaker),
        flash,
        setFlash,
        setFlashState,
    };
    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
    return useContext(AppContext);
}
