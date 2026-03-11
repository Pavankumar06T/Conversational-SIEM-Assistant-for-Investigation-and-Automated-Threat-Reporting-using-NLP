import { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { Settings as SettingsIcon, LogOut, User, Database, Moon } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { AuthContext } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

const Settings = () => {
    const { user, logout } = useContext(AuthContext);
    const [mode, setMode] = useState('live');
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        // Fetch current mode on load
        const fetchMode = async () => {
            try {
                const statsRes = await axios.get('http://localhost:5000/api/dashboard/live-stats');
                setMode(statsRes.data.mode || 'live');
            } catch (e) {
                console.error("Failed to load mode", e);
            }
        };
        fetchMode();
    }, []);

    const toggleDataMode = async (newMode) => {
        if (newMode === mode) return;
        setUpdating(true);
        try {
            await axios.post('http://localhost:5000/api/settings/mode', { mode: newMode });
            setMode(newMode);
            // Optional: Show a success toast here
        } catch (error) {
            console.error("Failed to switch mode", error);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: 'var(--bg-base)', overflow: 'hidden' }}>
            <Sidebar />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Topbar mode={mode} systemStatus={mode ? 'Online' : 'Offline'} />

                <main style={{ flex: 1, padding: '2rem 4rem', overflowY: 'auto' }}>
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                            <SettingsIcon size={24} color="var(--accent-blue)" /> System Settings
                        </h2>
                        <p className="text-sm text-secondary mt-1">Manage global SIEM preferences, active user session, and telemetry modes.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl">

                        {/* Profile Settings Card */}
                        <div className="card" style={{ padding: '2rem' }}>
                            <div className="flex items-center gap-3 mb-6 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(56, 189, 248, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <User size={20} color="var(--accent-blue)" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-primary">Analyst Profile</h3>
                                    <p className="text-xs text-secondary mt-0.5">Active Session Details</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Authenticated ID</label>
                                    <div className="text-primary font-medium">{user?.username || 'GUEST'}</div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-secondary uppercase tracking-wider block mb-1">Access Role</label>
                                    <div className="badge badge-mock mt-1" style={{ display: 'inline-block' }}>{user?.role || 'Restricted'}</div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-border">
                                    <button onClick={logout} className="btn w-full flex items-center justify-center gap-2 text-sm font-semibold" style={{ backgroundColor: 'transparent', border: '1px solid var(--accent-red)', color: 'var(--accent-red)' }}>
                                        <LogOut size={16} /> Terminate Session
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* System Settings Card */}
                        <div className="card" style={{ padding: '2rem' }}>
                            <div className="flex items-center gap-3 mb-6 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(234, 179, 8, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Database size={20} color="var(--accent-yellow)" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-primary">Global Environment</h3>
                                    <p className="text-xs text-secondary mt-0.5">Telemetry & Appearance</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-6">
                                {/* Appearance Toggle */}
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="font-semibold text-primary">UI Theme</div>
                                        <div className="text-xs text-secondary mt-1">Switch between Dark SOC and Light aesthetics.</div>
                                    </div>
                                    <div style={{ transform: 'scale(1.2)', transformOrigin: 'right center' }}>
                                        <ThemeToggle />
                                    </div>
                                </div>

                                {/* Mode Toggle */}
                                <div className="flex items-center justify-between mt-2 pt-6 border-t border-border">
                                    <div className="flex-1">
                                        <div className="font-semibold text-primary">Telemetry Source</div>
                                        <div className="text-xs text-secondary mt-1 max-w-xs">
                                            Simulation Mode isolates the pipeline and generates mock alerts for demonstration. Live Mode connects securely back to the active Wazuh indexer.
                                        </div>
                                    </div>

                                    <div className="flex bg-card-hover rounded-lg p-1 border border-border" style={{ alignSelf: 'flex-start' }}>
                                        <button
                                            onClick={() => toggleDataMode('live')}
                                            disabled={updating}
                                            className="px-4 py-2 rounded-md text-sm font-semibold transition z-10"
                                            style={{
                                                backgroundColor: mode === 'live' ? 'var(--accent-green)' : 'transparent',
                                                color: mode === 'live' ? 'var(--bg-base)' : 'var(--text-secondary)'
                                            }}
                                        >
                                            Live Engine
                                        </button>
                                        <button
                                            onClick={() => toggleDataMode('mock')}
                                            disabled={updating}
                                            className="px-4 py-2 rounded-md text-sm font-semibold transition z-10"
                                            style={{
                                                backgroundColor: mode === 'mock' ? 'var(--accent-blue)' : 'transparent',
                                                color: mode === 'mock' ? 'var(--bg-base)' : 'var(--text-secondary)'
                                            }}
                                        >
                                            Simulation
                                        </button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Settings;
