'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard, Users, LogOut, ShieldCheck, Building2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme, THEME_META } from '@/components/ThemeProvider';
import styles from '../(organizer)/organizer.module.css'; // Reuse organizer styles
import { useEffect, useState } from 'react';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { theme } = useTheme();
    const [userName, setUserName] = useState('Admin');

    useEffect(() => {
        const u = localStorage.getItem('user');
        if (u) {
            const parsed = JSON.parse(u);
            if (parsed.role !== 'college_admin') {
                router.push('/dashboard'); // Redirect non-admins
                return;
            }
            if (parsed.name) setUserName(parsed.name);
        } else {
            router.push('/login');
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    const navSections = [
        {
            title: 'College Admin',
            items: [
                { href: '/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { href: '/organizers', label: 'Manage Organizers', icon: Users },
            ]
        }
    ];

    return (
        <div className={styles.layout}>
            {/* Sidebar */}
            <aside className={styles.sidebar} style={{ borderRight: '1px solid var(--primary)', background: 'rgba(var(--primary-rgb), 0.05)' }}>
                {/* Brand + Theme indicator */}
                <div className={styles.sidebarHeader}>
                    <div className={styles.brandRow}>
                        <div className={styles.brandLogo} style={{ background: 'var(--primary)', color: 'white' }}>ADM</div>
                        <div>
                            <h1 className={styles.brand}>Zentix Admin</h1>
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
                        <div className={styles.userAvatar} style={{ background: 'var(--destructive)', color: 'white' }}>
                            <ShieldCheck size={16} />
                        </div>
                        <div>
                            <div className={styles.userNameLabel}>{userName}</div>
                            <div className={styles.userRole}>College Admin</div>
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
