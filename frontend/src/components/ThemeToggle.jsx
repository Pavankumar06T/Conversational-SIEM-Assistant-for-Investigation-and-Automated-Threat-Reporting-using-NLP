import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

const ThemeToggle = () => {
    // Determine initial theme logic
    const [theme, setTheme] = useState(() => {
        const storedTheme = localStorage.getItem('siem-theme');
        if (storedTheme) return storedTheme;
        return 'dark'; // Default to dark (SOC mode)
    });

    useEffect(() => {
        // Apply the class to the root HTML element globally
        const root = document.documentElement;
        if (theme === 'light') {
            root.classList.add('light');
            root.classList.remove('dark');
        } else {
            root.classList.add('dark');
            root.classList.remove('light');
        }
        // Save to cache
        localStorage.setItem('siem-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    return (
        <button
            onClick={toggleTheme}
            className="icon-btn"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
    );
};

export default ThemeToggle;
