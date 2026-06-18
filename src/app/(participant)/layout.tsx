'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, User, Ticket, Users, Hand } from 'lucide-react';
import { cn } from '@/lib/utils';
import styles from './participant.module.css';

export default function ParticipantLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    const navItems = [
        { href: '/feed', label: 'Home', icon: Home },
        { href: '/matchmaker', label: 'Friends', icon: Users },
        { href: '/volunteers', label: 'Volunteer', icon: Hand },
        { href: '/profile', label: 'My Tickets', icon: Ticket },
    ];

    return (
        <div className={styles.layout}>
            <main className={styles.main}>
                {children}
            </main>

            <nav className={styles.bottomNav}>
                <div className={styles.navItems}>
                    {navItems.map((item) => {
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
                                <Icon size={24} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Desktop warning for participant view */}
            <div className={styles.desktopWarning}>
                Mobile View Preview
            </div>
        </div>
    );
}
