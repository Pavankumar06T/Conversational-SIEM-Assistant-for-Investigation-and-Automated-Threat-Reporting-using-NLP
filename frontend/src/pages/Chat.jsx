import { useState, useRef, useEffect, useContext } from 'react';
import axios from 'axios';
import { Terminal, Search, User, Zap, MessageSquare, AlertTriangle, ShieldAlert, Bot, Send } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { AuthContext } from '../context/AuthContext';

const Chat = () => {
    const { user } = useContext(AuthContext);
    const [input, setInput] = useState('');
    const [chatLog, setChatLog] = useState([]);
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);
    const [mode, setMode] = useState(null);

    // Keep session consistent across renders
    const [sessionId] = useState(`session_full_${Date.now()}`);

    useEffect(() => {
        const fetchMode = async () => {
            try {
                const statsRes = await axios.get('http://localhost:5000/api/dashboard/live-stats');
                setMode(statsRes.data.mode);
            } catch (e) {
                // Ignore, handled by Topbar visual gracefully
            }
        };
        fetchMode();
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatLog]);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const analystName = user?.username || "Analyst";
        const newChat = [...chatLog, { user: analystName, text: input, isUser: true }];
        setChatLog(newChat);
        setLoading(true);
        setInput('');

        try {
            const response = await axios.post('http://localhost:5000/api/chat',
                { message: input, sessionId }
            );
            setChatLog([...newChat, {
                user: "SIEM Copilot",
                text: response.data.reply,
                isUser: false,
                intent: response.data.intentData?.intent,
                action: response.data.actionData
            }]);
        } catch (error) {
            setChatLog([...newChat, { user: "System", text: "Error connecting to backend API.", isUser: false }]);
        }
        setLoading(false);
    };

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: 'var(--bg-base)', overflow: 'hidden' }}>
            <Sidebar />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Topbar mode={mode} systemStatus={mode ? 'Online' : 'Offline'} />

                <main style={{ flex: 1, padding: '2rem 4rem', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

                    {/* Chat History Area */}
                    <div style={{ flex: 1, overflowY: 'auto', paddingRight: '1rem', display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '2rem' }}>
                        {chatLog.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center" style={{ marginTop: '10vh' }}>
                                <div style={{ width: '64px', height: '64px', borderRadius: '16px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="var(--accent-blue)" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 2.5C12 7.5 7.5 12 2.5 12C7.5 12 12 16.5 12 21.5C12 16.5 16.5 12 21.5 12C16.5 12 12 7.5 12 2.5Z" />
                                        <path d="M19 4C19 5.5 17.5 7 16 7C17.5 7 19 8.5 19 10C19 8.5 20.5 7 22 7C20.5 7 19 5.5 19 4Z" />
                                        <circle cx="6.5" cy="17.5" r="1.5" />
                                    </svg>
                                </div>
                                <h2 className="text-2xl font-bold text-primary mb-2">How can I assist you today?</h2>
                                <p className="text-secondary max-w-md">I am an AI security assistant powered by Gemini. I can query alerts, correlate threats, and run deep incident investigations.</p>

                                <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-2xl">
                                    <button className="card text-left transition hover:border-accent-blue" style={{ cursor: 'pointer', padding: '1rem' }} onClick={() => { setInput("Summarize the top 3 critical threats right now."); sendMessage(); }}>
                                        <p className="text-sm font-semibold text-primary m-0">Summarize Threats</p>
                                        <p className="text-xs text-secondary mt-1 m-0">What are the top 3 critical issues?</p>
                                    </button>
                                    <button className="card text-left transition hover:border-accent-blue" style={{ cursor: 'pointer', padding: '1rem' }} onClick={() => { setInput("Is IP 192.168.1.100 malicious?"); sendMessage(); }}>
                                        <p className="text-sm font-semibold text-primary m-0">Threat Hunting</p>
                                        <p className="text-xs text-secondary mt-1 m-0">Check if IP 192.168.1.100 is malicious.</p>
                                    </button>
                                    <button className="card text-left transition hover:border-accent-blue" style={{ cursor: 'pointer', padding: '1rem' }} onClick={() => { setInput("Can you generate a PDF report of recent activities?"); sendMessage(); }}>
                                        <p className="text-sm font-semibold text-primary m-0">Export Report</p>
                                        <p className="text-xs text-secondary mt-1 m-0">Generate a PDF of recent activity.</p>
                                    </button>
                                    <button className="card text-left transition hover:border-accent-blue" style={{ cursor: 'pointer', padding: '1rem' }} onClick={() => { setInput("Correlate the latest auth failures with known botnets"); sendMessage(); }}>
                                        <p className="text-sm font-semibold text-primary m-0">Correlation Engine</p>
                                        <p className="text-xs text-secondary mt-1 m-0">Link auth failures to known botnets.</p>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            chatLog.map((msg, index) => (
                                <div key={index} className="flex gap-4 animate-fade-in" style={{ alignSelf: msg.isUser ? 'flex-end' : 'flex-start', maxWidth: '80%', flexDirection: msg.isUser ? 'row-reverse' : 'row' }}>
                                    {!msg.isUser && (
                                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(56, 189, 248, 0.1)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                                            <Bot size={20} color="var(--accent-blue)" />
                                        </div>
                                    )}

                                    <div style={{
                                        backgroundColor: msg.isUser ? 'var(--accent-blue)' : 'var(--bg-card)',
                                        border: msg.isUser ? 'none' : '1px solid var(--border)',
                                        padding: '1rem 1.25rem',
                                        borderRadius: '0.75rem',
                                        borderTopRightRadius: msg.isUser ? '2px' : '0.75rem',
                                        borderTopLeftRadius: !msg.isUser ? '2px' : '0.75rem',
                                        color: msg.isUser ? 'var(--bg-base)' : 'var(--text-primary)',
                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                    }}>
                                        <div className="flex items-center gap-2 mb-1" style={{ justifyContent: msg.isUser ? 'flex-end' : 'flex-start' }}>
                                            <strong className="text-sm" style={{ color: msg.isUser ? 'var(--bg-base)' : 'var(--text-primary)' }}>{msg.user}</strong>
                                            {msg.intent && (
                                                <span className="badge" style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: 'var(--accent-blue)', border: 'none', fontSize: '10px' }}>
                                                    {msg.intent}
                                                </span>
                                            )}
                                        </div>

                                        <div className="text-sm" style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap', color: msg.isUser ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)' }}>
                                            {msg.text.split('**').map((part, i) => i % 2 === 1 ? <strong key={i} style={{ color: msg.isUser ? 'white' : 'var(--text-primary)' }}>{part}</strong> : part)}
                                        </div>

                                        {msg.action && msg.action.risk && (
                                            <div className="mt-4 p-4 rounded-lg bg-card border flex items-center justify-between" style={{ borderColor: msg.isUser ? 'rgba(255,255,255,0.2)' : 'var(--border)' }}>
                                                <div>
                                                    <div className="text-xs uppercase font-bold tracking-wider mb-1" style={{ color: msg.isUser ? 'rgba(255,255,255,0.6)' : 'var(--text-secondary)' }}>Risk Assessment</div>
                                                    <div className="text-lg font-bold" style={{ color: msg.isUser ? 'white' : 'var(--text-primary)' }}>{msg.action.risk.severity_label} Level Threat</div>
                                                </div>
                                                <div className="text-2xl font-black" style={{ color: msg.action.risk.severity_label === 'High' ? 'var(--accent-red)' : 'var(--accent-yellow)' }}>
                                                    {msg.action.risk.risk_score}/100
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {msg.isUser && (
                                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--accent-blue)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <User size={20} color="var(--bg-base)" />
                                        </div>
                                    )}
                                </div>
                            ))
                        )}

                        {loading && (
                            <div className="flex gap-4 animate-fade-in" style={{ alignSelf: 'flex-start' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(56, 189, 248, 0.1)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                                    <Bot size={20} color="var(--accent-blue)" />
                                </div>
                                <div style={{ padding: '0 1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)', animation: 'pulse 1s infinite' }}></div>
                                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)', animation: 'pulse 1s infinite 0.2s' }}></div>
                                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)', animation: 'pulse 1s infinite 0.4s' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Chat Input */}
                    <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                        <div style={{
                            display: 'flex',
                            gap: '0.75rem',
                            backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border)',
                            borderRadius: '1rem',
                            padding: '0.5rem 0.5rem 0.5rem 1.5rem',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                        }}>
                            <input
                                style={{
                                    flex: 1,
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-primary)',
                                    fontSize: '1rem',
                                    outline: 'none',
                                }}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Message SIEM Copilot..."
                                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                            />
                            <button
                                className="btn btn-primary flex justify-center items-center"
                                style={{ width: '44px', height: '44px', borderRadius: '0.75rem', padding: 0 }}
                                onClick={sendMessage}
                                disabled={loading || !input.trim()}
                            >
                                <Send size={20} style={{ marginLeft: '-2px' }} />
                            </button>
                        </div>
                        <p className="text-center text-xs text-muted mt-3">SIEM Copilot can process logs, query Wazuh, and hallucinate under uncertainty.</p>
                    </div>

                </main>
            </div>
        </div>
    );
};

export default Chat;
