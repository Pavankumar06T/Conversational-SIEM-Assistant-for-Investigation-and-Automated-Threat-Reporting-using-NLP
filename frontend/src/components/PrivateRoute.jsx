import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
    const { user } = useContext(AuthContext);
    const hasToken = localStorage.getItem('siem-token');

    // If no user is logged in and no token exists, securely redirect to the landing page
    if (!user && !hasToken) {
        return <Navigate to="/login" replace />;
    }

    // Prevent rendering children if the router raced the Context provider's state update
    if (!user && hasToken) {
        return null;
    }

    return children;
};

export default PrivateRoute;
