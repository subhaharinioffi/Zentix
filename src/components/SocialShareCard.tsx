'use client';

import { useRef, useCallback } from 'react';
import { Share2 } from 'lucide-react';

interface SocialShareCardProps {
    participantName: string;
    eventTitle: string;
    achievement?: string; // e.g. "Attended", "1st Place", "Photo Booth Star"
    collegeName?: string;
}

export default function SocialShareCard({ participantName, eventTitle, achievement = 'Attended', collegeName }: SocialShareCardProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const generate = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d')!;
        // Instagram story dimensions
        const W = 1080, H = 1920;
        canvas.width = W;
        canvas.height = H;

        // Background gradient
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#0a0a1a');
        bg.addColorStop(0.3, '#1a1040');
        bg.addColorStop(0.6, '#0d0d2b');
        bg.addColorStop(1, '#0a0a1a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Decorative circles
        ctx.globalAlpha = 0.1;
        ctx.beginPath(); ctx.arc(200, 400, 300, 0, Math.PI * 2); ctx.fillStyle = '#6c5ce7'; ctx.fill();
        ctx.beginPath(); ctx.arc(880, 1200, 250, 0, Math.PI * 2); ctx.fillStyle = '#fd79a8'; ctx.fill();
        ctx.beginPath(); ctx.arc(540, 1600, 200, 0, Math.PI * 2); ctx.fillStyle = '#00cec9'; ctx.fill();
        ctx.globalAlpha = 1;

        // CampusSync logo
        ctx.textAlign = 'center';
        ctx.font = '24px system-ui';
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillText('ZENTIX', W / 2, 200);

        // Event title
        ctx.font = 'bold 56px Georgia, serif';
        ctx.fillStyle = '#ffffff';
        const words = eventTitle.split(' ');
        let lines: string[] = [];
        let line = '';
        words.forEach(w => {
            if ((line + ' ' + w).length > 20) { lines.push(line.trim()); line = w; }
            else { line += ' ' + w; }
        });
        if (line) lines.push(line.trim());
        lines.forEach((l, i) => ctx.fillText(l, W / 2, 700 + i * 70));

        // Achievement badge
        const badgeY = 700 + lines.length * 70 + 80;
        ctx.font = 'bold 28px system-ui';
        const badgeGrad = ctx.createLinearGradient(W / 2 - 100, badgeY, W / 2 + 100, badgeY);
        badgeGrad.addColorStop(0, '#a29bfe');
        badgeGrad.addColorStop(1, '#6c5ce7');
        ctx.fillStyle = badgeGrad;
        ctx.fillText(`✨ ${achievement} ✨`, W / 2, badgeY);

        // Participant name
        ctx.font = 'bold 44px Georgia, serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(participantName, W / 2, badgeY + 100);

        // College
        if (collegeName) {
            ctx.font = '24px system-ui';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillText(collegeName, W / 2, badgeY + 150);
        }

        // Bottom bar
        ctx.fillStyle = 'rgba(108,92,231,0.2)';
        ctx.fillRect(0, H - 120, W, 120);
        ctx.font = '20px system-ui';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText('zentix.app', W / 2, H - 55);

        // Download
        const link = document.createElement('a');
        link.download = `zentix-share-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }, [participantName, eventTitle, achievement, collegeName]);

    return (
        <>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <button
                onClick={generate}
                style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.625rem 1rem', background: 'var(--muted)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                    color: 'var(--foreground)', fontWeight: 600, fontSize: '0.8125rem',
                    cursor: 'pointer', transition: 'all 0.2s',
                }}
            >
                <Share2 size={14} /> Share Card
            </button>
        </>
    );
}
