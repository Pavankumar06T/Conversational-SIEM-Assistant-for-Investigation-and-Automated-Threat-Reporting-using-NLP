import { Download } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const Topbar = ({ mode, systemStatus }) => {

    const getStatusColor = () => {
        if (systemStatus === "Online") return "var(--accent-green)";
        if (systemStatus === "Connecting..." || systemStatus === "Simulation Mode") return "var(--accent-yellow)";
        return "var(--accent-red)";
    };

    const getStatusClass = () => {
        if (systemStatus === "Online") return "online";
        if (systemStatus === "Connecting...") return "connecting";
        if (systemStatus === "Simulation Mode") return "connecting";
        return "offline";
    };

    const handleExportPDF = () => {
        window.open('http://localhost:5000/api/report/export', '_blank');
    };

    return (
        <header style={{
            height: '70px',
            backgroundColor: 'var(--bg-base)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 2rem',
            position: 'sticky',
            top: 0,
            zIndex: 10
        }}>
            {/* Left side: Breadcrumb / Title Context */}
            <div className="flex items-center gap-4">
                <div className="text-lg font-semibold text-primary">SentinelIQ</div>
                {mode && (
                    <span className={`badge ${mode === 'live' ? 'badge-live' : 'badge-mock'}`}>
                        <span className="badge-dot"></span>
                        {mode === 'live' ? 'Live Data Mode' : 'Simulation Mode'}
                    </span>
                )}
            </div>

            {/* Right side: Status and Actions */}
            <div className="flex items-center gap-6">
                <ThemeToggle />

                <div className="flex items-center gap-2 text-sm text-secondary bg-card" style={{ padding: '0.4rem 0.75rem', borderRadius: '0.375rem', border: '1px solid var(--border)' }}>
                    <div className={`pulsing-dot ${getStatusClass()}`}></div>
                    <span>Wazuh Engine:</span>
                    <span style={{ color: getStatusColor(), fontWeight: '600' }}>{systemStatus}</span>
                </div>

                <button className="btn btn-secondary flex items-center gap-2" onClick={handleExportPDF}>
                    <Download size={16} /> Export Report
                </button>
            </div>
        </header>
    );
};

export default Topbar;
