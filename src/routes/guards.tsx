import { Navigate, useLocation } from 'react-router';
import type { ReactNode } from 'react';
import { Loading } from '../components/ui/Data';
import { homeFor, useAuth } from '../hooks/useAuth';

const AUTH_PATHS = new Set(['/login', '/register', '/forgot-password', '/reset-password', '/verify-otp']);

function isAuthPath(path: string) {
    return AUTH_PATHS.has(path) || path.endsWith('/login');
}

export function RequireAuth({ children, anyOf }: { children: ReactNode; anyOf?: string[] }) {
    const { user, status, can } = useAuth();
    const location = useLocation();
    if (status === 'loading') return <Loading />;
    if (!user) {
        if (isAuthPath(location.pathname)) return null;
        const here = location.pathname + location.search;
        return <Navigate to={`/login?next=${encodeURIComponent(here)}`} replace />;
    }
    if (anyOf?.length && !can(...anyOf)) {
        const home = homeFor(user);
        const area = home.split('/').filter(Boolean)[0];
        const here = location.pathname.split('/').filter(Boolean)[0];
        if (!home || home === '/' || isAuthPath(home) || home === location.pathname || (area && area === here)) return children;
        return <Navigate to={home} replace />;
    }
    return children;
}

export function GuestOnly({ children }: { children: ReactNode }) {
    const { user, status } = useAuth();
    const location = useLocation();
    if (status === 'loading') return <Loading />;
    if (user) {
        const home = homeFor(user);
        if (!home || home === '/' || home === location.pathname || isAuthPath(home)) return children;
        return <Navigate to={home} replace />;
    }
    return children;
}
