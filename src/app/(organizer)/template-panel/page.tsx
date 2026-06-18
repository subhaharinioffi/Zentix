'use client';

import { useTheme, THEME_META, ThemeName } from '@/components/ThemeProvider';
import { Palette, Check, Sparkles, Eye, Zap } from 'lucide-react';
import styles from './template-panel.module.css';

export default function TemplatePanelPage() {
    const { theme, setTheme } = useTheme();
    const themes = Object.entries(THEME_META) as [ThemeName, typeof THEME_META[ThemeName]][];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerIcon}><Palette size={28} /></div>
                <h1 className={styles.title}>Template Panel</h1>
                <p className={styles.subtitle}>
                    Choose a visual theme for your college. All events, pages, and student views will adapt to the selected template.
                </p>
            </div>

            {/* Current Theme */}
            <div className={styles.currentTheme}>
                <span className={styles.currentLabel}>Active Theme</span>
                <span className={styles.currentName}>
                    {THEME_META[theme].emoji} {THEME_META[theme].label}
                </span>
            </div>

            {/* Theme Grid */}
            <div className={styles.grid}>
                {themes.map(([key, meta]) => {
                    const isActive = theme === key;
                    return (
                        <button
                            key={key}
                            className={`${styles.themeCard} ${isActive ? styles.themeCardActive : ''}`}
                            onClick={() => setTheme(key)}
                            style={{ borderColor: isActive ? meta.colors[0] : undefined }}
                        >
                            {/* Preview Banner */}
                            <div
                                className={styles.preview}
                                style={{ background: `linear-gradient(135deg, ${meta.colors[0]}, ${meta.colors[1]})` }}
                            >
                                {isActive && (
                                    <div className={styles.activeBadge}>
                                        <Check size={14} /> Active
                                    </div>
                                )}

                                {meta.tag && (
                                    <div className={styles.newBadge}>
                                        <Zap size={10} /> {meta.tag}
                                    </div>
                                )}

                                {/* Mini UI Preview */}
                                <div className={styles.miniUI}>
                                    <div className={styles.miniNav} style={{ background: meta.colors[0] + '40' }}>
                                        <div className={styles.miniDot} style={{ background: meta.colors[0] }} />
                                        <div className={styles.miniLine} style={{ background: meta.colors[0] + '60' }} />
                                        <div className={styles.miniLine} style={{ background: meta.colors[0] + '40', width: '60%' }} />
                                    </div>
                                    <div className={styles.miniContent}>
                                        <div className={styles.miniCard} style={{ borderColor: meta.colors[0] + '30' }} />
                                        <div className={styles.miniCard} style={{ borderColor: meta.colors[0] + '30' }} />
                                    </div>
                                </div>
                            </div>

                            {/* Info */}
                            <div className={styles.cardInfo}>
                                <div className={styles.cardTitle}>
                                    <span className={styles.cardEmoji}>{meta.emoji}</span>
                                    {meta.label}
                                </div>
                                <p className={styles.cardDesc}>{meta.description}</p>

                                {/* Color Swatches */}
                                <div className={styles.swatches}>
                                    <div className={styles.swatch} style={{ background: meta.colors[0] }} />
                                    <div className={styles.swatch} style={{ background: meta.colors[1] }} />
                                    <div className={styles.swatch} style={{ background: `color-mix(in srgb, ${meta.colors[0]} 50%, black)` }} />
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Info Note */}
            <div className={styles.infoNote}>
                <Sparkles size={16} />
                <span>Theme changes are applied instantly across all pages. Students from your college will see the themed version automatically.</span>
            </div>
        </div>
    );
}
