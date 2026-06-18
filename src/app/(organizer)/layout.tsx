'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard, CalendarPlus, BarChart3, LogOut, Zap,
    Palette, Star, Camera, Trophy, QrCode, ScanLine, Users,
    Upload, UserPlus, Bus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme, THEME_META } from '@/components/ThemeProvider';
import styles from './organizer.module.css';
import { useEffect, useState } from 'react';

export default function OrganizerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { theme } = useTheme();
    const [userName, setUserName] = useState('Organizer');
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const u = localStorage.getItem('user');
        if (u) {
            const parsed = JSON.parse(u);
            // Only organizer and college_admin can access organizer pages
            if (parsed.role !== 'organizer' && parsed.role !== 'college_admin') {
                alert('Access Denied: You do not have organizer privileges. Redirecting...');
                router.push(parsed.role === 'participant' ? '/feed' : '/login');
                return;
            }
            if (parsed.name) setUserName(parsed.name);
            setAuthorized(true);
        } else {
            router.push('/login');
        }
    }, []);

    if (!authorized) {
        return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--muted-foreground)' }}>Verifying access...</div>;
    }

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    const navSections = [
        {
            title: 'Overview',
            items: [
                { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { href: '/analytics', label: 'Analytics', icon: BarChart3 },
            ]
        },
        {
            title: 'Events',
            items: [
                { href: '/events/new', label: 'Create Event', icon: CalendarPlus },
                { href: '/rescheduler', label: 'Rescheduler', icon: Zap },
                { href: '/manage-volunteers', label: 'Volunteers', icon: Users },
                { href: '/campus-navigation', label: 'Navigation', icon: Bus },
            ]
        },
        {
            title: 'Customize',
            items: [
                { href: '/template-panel', label: 'Templates', icon: Palette },
            ]
        },
        {
            title: 'Settings',
            items: [
                { href: '/team', label: 'Team Access', icon: UserPlus },
            ]
        },
    ];

    return (
        <div className={styles.layout}>
            {/* Sidebar */}
            <aside className={styles.sidebar}>
                {/* Brand + Theme indicator */}
                <div className={styles.sidebarHeader}>
                    <div className={styles.brandRow}>
                        <div className={styles.brandLogo}>ZX</div>
                        <div>
                            <h1 className={styles.brand}>Zentix</h1>
                            <span className={styles.themeBadge}>
                                {THEME_META[theme].emoji} {THEME_META[theme].label}
                            </span>
                        </div>
                    </div>
                </div>

                <nav className={styles.nav}>
                    {navSections.map((section) => (
                        <div key={section.title} className={styles.navSection}>
                            <span className={styles.navSectionTitle}>{section.title}</span>
                            {section.items.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            styles.navItem,
                                            isActive && styles.navItemActive
                                        )}
                                    >
                                        <Icon className={styles.navIcon} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* User + Logout */}
                <div className={styles.sidebarFooter}>
                    <div className={styles.userInfo}>
                        <div className={styles.userAvatar}>{userName.charAt(0).toUpperCase()}</div>
                        <div>
                            <div className={styles.userNameLabel}>{userName}</div>
                            <div className={styles.userRole}>Organizer</div>
                        </div>
                    </div>
                    <button onClick={handleLogout} className={styles.logoutButton}>
                        <LogOut size={18} />
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={styles.main}>
                <div className={styles.content}>
                    {children}
                </div>
            </main>
        </div>
    );
}
