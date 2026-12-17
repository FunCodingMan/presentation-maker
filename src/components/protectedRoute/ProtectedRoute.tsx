import { Navigate, useLocation } from 'react-router-dom'
import { isAuthenticated } from '../../services/auth.js'

type ProtectedRouteProps = {
    children: React.ReactNode
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
    const location = useLocation()

    if (!isAuthenticated()) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    return <>{children}</>
}

export { ProtectedRoute }