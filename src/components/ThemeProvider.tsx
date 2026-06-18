'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type ThemeName =
    | 'modern' | 'tech' | 'pixel' | 'creative'
    | 'culturals' | 'professional' | 'corporate' | 'minimalistic'
    | 'aurora' | 'synthwave' | 'ocean' | 'ember';

export type ColorMode = 'dark' | 'light';

export const THEME_META: Record<ThemeName, { label: string; emoji: string; description: string; colors: [string, string]; tag?: string }> = {
    modern: { label: 'Modern', emoji: '💜', description: 'Clean purple gradients with glassmorphism', colors: ['#6c5ce7', '#a29bfe'] },
    tech: { label: 'Tech', emoji: '🔬', description: 'Neon cyan with circuit patterns & mono fonts', colors: ['#00d2ff', '#0cff6a'] },
    pixel: { label: 'Gamified Pixel', emoji: '🕹️', description: 'Retro 8-bit colors with pixel borders', colors: ['#ff6bcb', '#ffd93d'] },
    creative: { label: 'Creative', emoji: '🎨', description: 'Warm gradients with serif typography', colors: ['#fd79a8', '#fdcb6e'] },
    culturals: { label: 'Culturals', emoji: '🪔', description: 'Gold & maroon with ornate styling', colors: ['#d4a017', '#8b1a1a'] },
    professional: { label: 'Professional', emoji: '💼', description: 'Navy blue with clean sharp lines', colors: ['#2c5282', '#4a90d9'] },
    corporate: { label: 'Corporate', emoji: '🏛️', description: 'Dark gray with gold accents', colors: ['#c9a84c', '#8a6914'] },
    minimalistic: { label: 'Minimalistic', emoji: '◽', description: 'Pure monochrome, maximum clarity', colors: ['#333333', '#666666'] },
    aurora: { label: 'Aurora Borealis', emoji: '🌌', description: 'Northern lights — green gradients with ethereal glow', colors: ['#43e97b', '#38f9d7'], tag: 'NEW' },
    synthwave: { label: 'Synthwave', emoji: '🌆', description: 'Retro-futuristic neon with hot pink scanlines', colors: ['#f72585', '#7209b7'], tag: 'NEW' },
    ocean: { label: 'Ocean Depths', emoji: '🌊', description: 'Deep sea calm — soothing blues with wave patterns', colors: ['#0077b6', '#48cae4'], tag: 'NEW' },
    ember: { label: 'Ember', emoji: '🔥', description: 'Volcanic fire — blazing orange with ember glow', colors: ['#ff4500', '#ff9100'], tag: 'NEW' },
};

interface ThemeContextType {
    theme: ThemeName;
    setTheme: (theme: ThemeName) => void;
    colorMode: ColorMode;
    toggleColorMode: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: 'modern',
    setTheme: () => { },
    colorMode: 'dark',
    toggleColorMode: () => { },
});

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<ThemeName>('professional');
    const [colorMode, setColorMode] = useState<ColorMode>('light');

    useEffect(() => {
        // Load saved theme
        const saved = localStorage.getItem('campussync-theme') as ThemeName | null;
        if (saved && THEME_META[saved]) {
            setThemeState(saved);
            document.documentElement.setAttribute('data-theme', saved);
        } else {
            setThemeState('professional');
            document.documentElement.setAttribute('data-theme', 'professional');
        }

        // Load saved color mode
        const savedMode = localStorage.getItem('campussync-color-mode') as ColorMode | null;
        if (savedMode === 'light' || savedMode === 'dark') {
            setColorMode(savedMode);
            document.documentElement.setAttribute('data-color-mode', savedMode);
        } else {
            setColorMode('light');
            document.documentElement.setAttribute('data-color-mode', 'light');
        }
    }, []);

    const setTheme = (t: ThemeName) => {
        setThemeState(t);
        document.documentElement.setAttribute('data-theme', t);
        localStorage.setItem('campussync-theme', t);
    };

    const toggleColorMode = () => {
        const next: ColorMode = colorMode === 'dark' ? 'light' : 'dark';
        setColorMode(next);
        document.documentElement.setAttribute('data-color-mode', next);
        localStorage.setItem('campussync-color-mode', next);
    };

    return (
        <ThemeContext.Provider value={{ theme, setTheme, colorMode, toggleColorMode }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);
