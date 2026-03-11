import { useState, useContext } from 'react';
import { Shield, Eye, EyeOff, User, Mail, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
    const [credentials, setCredentials] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (credentials.password !== credentials.confirmPassword) {
            return setError('Passwords do not match');
        }

        setLoading(true);
        try {
            const { data } = await axios.post('http://localhost:5000/api/auth/register', {
                name: credentials.name,
                email: credentials.email,
                password: credentials.password
            });

            // Automatically log them in with the returned token
            login({
                username: data.name,
                email: data.email,
                role: data.role === 'admin' ? 'Super Analyst' : 'SOC Analyst'
            }, data.token);

        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Check specifications.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ height: '100vh', display: 'flex', backgroundColor: 'var(--bg-base)', overflow: 'hidden' }}>
            {/* Left Box - Branding Info */}
            <div className="auth-left" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '4rem',
                backgroundColor: 'var(--bg-card)',
                backgroundImage: 'radial-gradient(var(--border) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
                clipPath: 'polygon(0 0, 100% 0, 85% 100%, 0 100%)',
                minWidth: '400px'
            }}>
                <div style={{ maxWidth: '400px', margin: '0 auto' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '16px', backgroundColor: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem' }}>
                        <img src="/logo.jpg" alt="SentinelIQ Logo" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'contain' }} />
                    </div>
                    <h1 style={{ fontSize: '3.5rem', fontWeight: '800', lineHeight: '1.1', color: 'var(--text-primary)', marginBottom: '1rem', letterSpacing: '-1px' }}>
                        Join SentinelIQ
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                        AI-Powered Security Operations Platform
                    </p>
                </div>
            </div>

            {/* Right Box - Auth Form */}
            <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem'
            }}>
                <div style={{
                    width: '100%',
                    maxWidth: '440px',
                    padding: '3rem 2.5rem',
                    backgroundColor: 'var(--glass-panel)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '24px',
                    boxShadow: '0 25px 50px -12px var(--glass-shadow)'
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2.5rem' }}>
                        <h2 className="text-2xl font-bold text-primary mb-2">New Analyst Enrollment</h2>
                        <p className="text-secondary text-sm">Register for SOC Access</p>
                    </div>

                    {error && (
                        <div style={{ padding: '0.875rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '0.5rem', color: 'var(--accent-red)', fontSize: '0.875rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                            <label className="text-sm font-medium text-secondary" style={{ display: 'block', marginBottom: '0.5rem' }}>Full Name / ID</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                                    <User size={18} />
                                </div>
                                <input
                                    type="text"
                                    name="name"
                                    value={credentials.name}
                                    onChange={handleChange}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '0.875rem 1rem 0.875rem 2.75rem',
                                        borderRadius: '0.75rem',
                                        border: '1px solid var(--border)',
                                        backgroundColor: 'var(--glass-input)',
                                        color: 'var(--text-primary)',
                                        outline: 'none',
                                        transition: 'border-color 0.2s',
                                        fontSize: '0.95rem'
                                    }}
                                    placeholder="John Doe"
                                    onFocus={(e) => e.target.style.borderColor = 'var(--accent-green)'}
                                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-secondary" style={{ display: 'block', marginBottom: '0.5rem' }}>Corporate Email</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    name="email"
                                    value={credentials.email}
                                    onChange={handleChange}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '0.875rem 1rem 0.875rem 2.75rem',
                                        borderRadius: '0.75rem',
                                        border: '1px solid var(--border)',
                                        backgroundColor: 'var(--glass-input)',
                                        color: 'var(--text-primary)',
                                        outline: 'none',
                                        transition: 'border-color 0.2s',
                                        fontSize: '0.95rem'
                                    }}
                                    placeholder="analyst@soc.com"
                                    onFocus={(e) => e.target.style.borderColor = 'var(--accent-green)'}
                                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-secondary" style={{ display: 'block', marginBottom: '0.5rem' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={credentials.password}
                                    onChange={handleChange}
                                    required
                                    minLength={6}
                                    style={{
                                        width: '100%',
                                        padding: '0.875rem 2.75rem 0.875rem 2.75rem',
                                        borderRadius: '0.75rem',
                                        border: '1px solid var(--border)',
                                        backgroundColor: 'var(--glass-input)',
                                        color: 'var(--text-primary)',
                                        outline: 'none',
                                        transition: 'border-color 0.2s',
                                        fontSize: '0.95rem'
                                    }}
                                    placeholder="••••••••"
                                    onFocus={(e) => e.target.style.borderColor = 'var(--accent-green)'}
                                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                                    tabIndex="-1"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-secondary" style={{ display: 'block', marginBottom: '0.5rem' }}>Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    value={credentials.confirmPassword}
                                    onChange={handleChange}
                                    required
                                    minLength={6}
                                    style={{
                                        width: '100%',
                                        padding: '0.875rem 2.75rem 0.875rem 2.75rem',
                                        borderRadius: '0.75rem',
                                        border: '1px solid var(--border)',
                                        backgroundColor: 'var(--glass-input)',
                                        color: 'var(--text-primary)',
                                        outline: 'none',
                                        transition: 'border-color 0.2s',
                                        fontSize: '0.95rem'
                                    }}
                                    placeholder="••••••••"
                                    onFocus={(e) => e.target.style.borderColor = 'var(--accent-green)'}
                                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                                />
                            </div>
                        </div>

                        <button type="submit" disabled={loading} style={{
                            width: '100%',
                            padding: '1rem',
                            marginTop: '1rem',
                            fontSize: '1rem',
                            fontWeight: '600',
                            borderRadius: '0.75rem',
                            border: 'none',
                            color: 'white',
                            background: 'linear-gradient(135deg, var(--accent-green), #4ade80)',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.7 : 1,
                            transition: 'opacity 0.2s, transform 0.1s',
                            boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
                        }}
                            onMouseOver={(e) => { if (!loading) e.currentTarget.style.opacity = '0.9'; }}
                            onMouseOut={(e) => { if (!loading) e.currentTarget.style.opacity = '1'; }}
                            onMouseDown={(e) => { if (!loading) e.currentTarget.style.transform = 'scale(0.98)'; }}
                            onMouseUp={(e) => { if (!loading) e.currentTarget.style.transform = 'scale(1)'; }}
                        >
                            {loading ? 'Registering...' : 'Enroll Identity'}
                        </button>

                        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
                            <span className="text-secondary">Already have access? </span>
                            <span onClick={() => navigate('/login')} style={{ color: 'var(--accent-green)', cursor: 'pointer', fontWeight: '500' }}>Login</span>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;
