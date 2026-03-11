import { NavLink, useLocation } from 'react-router-dom';
import { Shield, BarChart2, Search, FileText, Settings, MessageSquare } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    const navItems = [
        { name: 'Dashboard', icon: BarChart2, path: '/dashboard' },
        { name: 'Alerts', icon: Search, path: '/alerts' },
        { name: 'Investigation', icon: FileText, path: '/investigation' },
        { name: 'Chat Assistant', icon: MessageSquare, path: '/chat' },
        { name: 'Settings', icon: Settings, path: '/settings' }
    ];

    return (
        <aside style={{
            width: '260px',
            backgroundColor: 'var(--bg-card)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            zIndex: 10
        }}>
            {/* Logo Area */}
            <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                <img src="/logo.jpg" alt="SentinelIQ Logo" style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'contain' }} />
                <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
                    SentinelIQ
                </h2>
            </div>

            {/* Navigation */}
            <nav style={{ padding: '1rem 0', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            padding: '0.875rem 1.5rem',
                            fontSize: '0.875rem',
                            fontWeight: isActive ? '600' : '500',
                            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                            backgroundColor: isActive ? 'rgba(56, 189, 248, 0.05)' : 'transparent',
                            borderLeft: isActive ? '3px solid var(--accent-blue)' : '3px solid transparent',
                            transition: 'all 0.2s',
                            textDecoration: 'none'
                        })}
                    >
                        <item.icon size={20} color={location.pathname.includes(item.path) ? 'var(--accent-blue)' : 'var(--text-muted)'} />
                        {item.name}
                    </NavLink>
                ))}
            </nav>

            {/* User Meta Area */}
            {user && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--bg-base)' }}>
                            {user.username ? user.username.charAt(0).toUpperCase() : 'A'}
                        </div>
                        <div>
                            <div className="text-sm font-semibold text-primary">{user.username}</div>
                            <div className="text-xs text-secondary">{user.role}</div>
                        </div>
                    </div>
                </div>
            )}
        </aside>
    );
};

export default Sidebar;
