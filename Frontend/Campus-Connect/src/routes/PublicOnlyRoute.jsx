import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { ROUTES } from "../constants/routes";
import Spinner from "../components/common/Spinner";

function PublicOnlyRoute({ children }) {
    const { isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <Spinner fullScreen label="Checking session..." />;
    }

    if (isAuthenticated) {
        const redirectTo = location.state?.from?.pathname || ROUTES.HOME;
        return <Navigate to={redirectTo} replace />;
    }

    return children || <Outlet />;
}

export default PublicOnlyRoute;