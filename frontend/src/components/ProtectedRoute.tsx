
import { Navigate, Outlet } from 'react-router-dom';
import { useUserStore } from '../stores/userStore';

interface ProtectedRouteProps {
    allowedRoles?: ('admin' | 'customer')[];
    guestOnly?: boolean;
}

function ProtectedRoute({
    allowedRoles,
    guestOnly = false,
}: ProtectedRouteProps) {
    const user = useUserStore((state) => state.user);
    const initialized = useUserStore((state) => state.initialized);

    if (!initialized) {
        return null;
    }

    // Redirect authenticated users away from guest-only pages
    if (guestOnly && user) {
        return user.role === 'admin'
            ? <Navigate to="/dashboard" replace />
            : <Navigate to="/" replace />;
    }

    // Redirect guests to login
    if (!guestOnly && !user) {
        return <Navigate to="/login" replace />;
    }

    // Check allowed roles
    if (
        !guestOnly &&
        allowedRoles &&
        user &&
        !allowedRoles.includes(user.role)
    ) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
