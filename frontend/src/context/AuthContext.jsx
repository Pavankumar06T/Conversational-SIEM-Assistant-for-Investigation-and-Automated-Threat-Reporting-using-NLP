import { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('siem-user');
        const token = localStorage.getItem('siem-token');

        if (storedUser && token) {
            try {
                // Manually parse JWT payload to check expiration
                const payload = JSON.parse(atob(token.split('.')[1]));
                if (payload.exp && payload.exp * 1000 < Date.now()) {
                    throw new Error('Token expired');
                }

                setUser(JSON.parse(storedUser));
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            } catch (error) {
                // If token is expired or invalid, clear everything immediately
                setUser(null);
                localStorage.removeItem('siem-user');
                localStorage.removeItem('siem-token');
                delete axios.defaults.headers.common['Authorization'];
            }
        }
        setLoading(false);

        // Intercept 401 responses to automatically log out when token expires
        const interceptor = axios.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response && error.response.status === 401) {
                    setUser(null);
                    localStorage.removeItem('siem-user');
                    localStorage.removeItem('siem-token');
                    delete axios.defaults.headers.common['Authorization'];
                    navigate('/login');
                }
                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.response.eject(interceptor);
        };
    }, [navigate]);

    const login = (userData, token) => {
        setUser(userData);
        localStorage.setItem('siem-user', JSON.stringify(userData));
        localStorage.setItem('siem-token', token);

        // Ensure new active Axios sessions use this
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        navigate('/dashboard');
    };

    const logout = () => {
        navigate('/');
        // Use a small timeout to let the router transition to '/' (public route)
        // before clearing state, preventing PrivateRoute from intercepting and redirecting to /login
        setTimeout(() => {
            setUser(null);
            localStorage.removeItem('siem-user');
            localStorage.removeItem('siem-token');
            delete axios.defaults.headers.common['Authorization'];
        }, 10);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
