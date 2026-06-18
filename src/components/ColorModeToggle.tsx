'use client';

import { useTheme } from './ThemeProvider';
import { Sun, Moon } from 'lucide-react';

export default function ColorModeToggle() {
    const { colorMode, toggleColorMode } = useTheme();

    return (
        <button
            onClick={toggleColorMode}
            aria-label={`Switch to ${colorMode === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${colorMode === 'dark' ? 'light' : 'dark'} mode`}
            style={{
                position: 'fixed',
                bottom: '1.5rem',
                right: '1.5rem',
                zIndex: 9999,
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: colorMode === 'dark'
                    ? 'linear-gradient(135deg, #1a1625 0%, #2d2640 100%)'
                    : 'linear-gradient(135deg, #ffffff 0%, #f0eef6 100%)',
                color: colorMode === 'dark' ? '#f0eef6' : '#1a1625',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: colorMode === 'dark'
                    ? '0 4px 20px rgba(108, 92, 231, 0.3), 0 0 40px rgba(108, 92, 231, 0.1)'
                    : '0 4px 20px rgba(0, 0, 0, 0.15), 0 0 40px rgba(108, 92, 231, 0.08)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                backdropFilter: 'blur(12px)',
            }}
            onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.1)';
            }}
            onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
            }}
        >
            {colorMode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
    );
}
