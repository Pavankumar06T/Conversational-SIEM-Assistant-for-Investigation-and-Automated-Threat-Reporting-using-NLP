import { useNavigate } from 'react-router-dom';
import { Shield, Activity, BrainCircuit, FileSearch, ArrowRight, Github } from 'lucide-react';
import { useContext } from 'react';
import ThemeToggle from '../components/ThemeToggle';
import { AuthContext } from '../context/AuthContext';

const Landing = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-base)' }}>
            {/* Nav */}
            <nav style={{ padding: '1.5rem 4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img src="/logo.jpg" alt="SentinelIQ Logo" style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'contain' }} />
                    <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
                        SentinelIQ
                    </h2>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <ThemeToggle />
                    <button className="btn btn-primary" onClick={() => navigate(user ? '/dashboard' : '/login')}>
                        {user ? 'Open Dashboard' : 'Sign In / Sign Up'}
                    </button>
                </div>
            </nav>

            {/* Hero */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6rem 2rem', textAlign: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'radial-gradient(var(--border) 1px, transparent 1px)', backgroundSize: '32px 32px', opacity: 0.2, zIndex: 0 }}></div>
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div className="badge badge-live mb-6" style={{ padding: '0.375rem 1rem' }}>
                        <span className="badge-dot"></span> Next-Gen Access Controlled
                    </div>
                    <h1 style={{ fontSize: '4.5rem', fontWeight: '800', lineHeight: '1.1', maxWidth: '900px', marginBottom: '1.5rem', letterSpacing: '-1.5px', background: 'linear-gradient(to right, var(--text-primary), var(--text-muted))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        SentinelIQ &ndash; <br />AI-Powered Conversational <span style={{ background: 'linear-gradient(to right, var(--accent-blue), #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SIEM Platform</span>
                    </h1>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '2.5rem' }}>
                        <button className="btn btn-primary flex items-center gap-2" style={{ padding: '0.875rem 2.5rem', fontSize: '1.125rem', borderRadius: '8px', boxShadow: '0 0 20px rgba(14, 165, 233, 0.4)' }} onClick={() => navigate(user ? '/dashboard' : '/login')}>
                            {user ? 'Go to Dashboard' : 'Sign In / Sign Up'} <ArrowRight size={20} />
                        </button>
                    </div>
                    <p className="text-xl text-secondary" style={{ maxWidth: '650px', marginBottom: '3.5rem', lineHeight: '1.7' }}>
                        Enterprise Security Operations Center. Real-time telemetry powered by Wazuh, correlated and investigated by advanced LLM AI.
                    </p>

                    {/* Features Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginTop: '7rem', maxWidth: '1100px', width: '100%', textAlign: 'left' }}>
                        <div className="card" style={{ padding: '2rem', transition: 'transform 0.2s', ':hover': { transform: 'translateY(-5px)' } }}>
                            <div style={{ width: '56px', height: '56px', borderRadius: '12px', backgroundColor: 'rgba(14, 165, 233, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--accent-blue)' }}>
                                <Activity size={28} />
                            </div>
                            <h3 className="text-xl font-bold mb-3">Real-Time Telemetry</h3>
                            <p className="text-secondary text-base" style={{ lineHeight: '1.6' }}>Live event fetching and aggregation directly from the Wazuh API with active simulation failovers.</p>
                        </div>
                        <div className="card" style={{ padding: '2rem' }}>
                            <div style={{ width: '56px', height: '56px', borderRadius: '12px', backgroundColor: 'rgba(249, 115, 22, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--accent-orange)' }}>
                                <BrainCircuit size={28} />
                            </div>
                            <h3 className="text-xl font-bold mb-3">AI Correlation Engine</h3>
                            <p className="text-secondary text-base" style={{ lineHeight: '1.6' }}>Gemini-powered natural language processing to detect lateral movement and calculate risk dynamically.</p>
                        </div>
                        <div className="card" style={{ padding: '2rem' }}>
                            <div style={{ width: '56px', height: '56px', borderRadius: '12px', backgroundColor: 'rgba(34, 197, 94, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--accent-green)' }}>
                                <FileSearch size={28} />
                            </div>
                            <h3 className="text-xl font-bold mb-3">Automated Reporting</h3>
                            <p className="text-secondary text-base" style={{ lineHeight: '1.6' }}>Generate professional compliance and investigation PDF reports instantly via chat commands.</p>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer style={{ padding: '2rem', textAlign: 'center', borderTop: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                SentinelIQ &copy; {new Date().getFullYear()}. Powered by React, Node.js, and Wazuh.
            </footer>
        </div>
    );
};

export default Landing;
