'use client';

import styles from './SkeletonCard.module.css';

interface SkeletonCardProps {
    variant?: 'event' | 'stat' | 'row';
    count?: number;
}

export default function SkeletonCard({ variant = 'event', count = 1 }: SkeletonCardProps) {
    return (
        <>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className={`${styles.skeleton} ${styles[variant]}`}>
                    {variant === 'event' && (
                        <>
                            <div className={`${styles.shimmer} ${styles.banner}`} />
                            <div className={styles.body}>
                                <div className={`${styles.shimmer} ${styles.titleLine}`} />
                                <div className={`${styles.shimmer} ${styles.metaLine}`} />
                                <div className={`${styles.shimmer} ${styles.metaLineShort}`} />
                            </div>
                        </>
                    )}
                    {variant === 'stat' && (
                        <>
                            <div className={`${styles.shimmer} ${styles.statIcon}`} />
                            <div className={`${styles.shimmer} ${styles.statValue}`} />
                            <div className={`${styles.shimmer} ${styles.statLabel}`} />
                        </>
                    )}
                    {variant === 'row' && (
                        <div className={styles.rowInner}>
                            <div className={`${styles.shimmer} ${styles.rowAvatar}`} />
                            <div style={{ flex: 1 }}>
                                <div className={`${styles.shimmer} ${styles.titleLine}`} />
                                <div className={`${styles.shimmer} ${styles.metaLineShort}`} />
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </>
    );
}
