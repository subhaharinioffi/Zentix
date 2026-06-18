'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
    value?: number;
    onChange?: (rating: number) => void;
    readonly?: boolean;
    size?: number;
}

export default function StarRating({ value = 0, onChange, readonly = false, size = 20 }: StarRatingProps) {
    const [hovered, setHovered] = useState(0);
    const display = hovered || value;

    return (
        <div style={{ display: 'flex', gap: '2px', cursor: readonly ? 'default' : 'pointer' }}>
            {[1, 2, 3, 4, 5].map(star => (
                <Star
                    key={star}
                    size={size}
                    fill={star <= display ? '#ffd700' : 'transparent'}
                    stroke={star <= display ? '#ffd700' : 'var(--muted-foreground)'}
                    style={{ transition: 'all 0.15s' }}
                    onMouseEnter={() => !readonly && setHovered(star)}
                    onMouseLeave={() => !readonly && setHovered(0)}
                    onClick={() => !readonly && onChange?.(star)}
                />
            ))}
        </div>
    );
}
