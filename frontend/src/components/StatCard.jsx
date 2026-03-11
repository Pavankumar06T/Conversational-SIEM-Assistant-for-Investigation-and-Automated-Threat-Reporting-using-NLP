const StatCard = ({ title, value, icon: Icon, colorClass, highlightColor }) => {
    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="flex justify-between items-center w-full">
                <p className="text-sm font-semibold text-secondary uppercase tracking-wide">{title}</p>
                <div style={{
                    padding: '0.5rem',
                    borderRadius: '0.5rem',
                    backgroundColor: colorClass,
                    color: highlightColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Icon size={20} />
                </div>
            </div>
            <h3 className="text-3xl font-bold" style={{ color: title === 'System Status' ? highlightColor : 'var(--text-primary)' }}>
                {value}
            </h3>
        </div>
    );
};

export default StatCard;
