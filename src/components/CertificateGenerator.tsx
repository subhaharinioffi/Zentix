'use client';

import { useRef, useCallback } from 'react';
import { Download, Award } from 'lucide-react';

interface CertificateGeneratorProps {
    participantName: string;
    eventTitle: string;
    eventDate: string;
    collegeName?: string;
}

export default function CertificateGenerator({ participantName, eventTitle, eventDate, collegeName }: CertificateGeneratorProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const generate = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d')!;
        const W = 1200, H = 800;
        canvas.width = W;
        canvas.height = H;

        // Background gradient
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#0a0a1a');
        bg.addColorStop(0.5, '#1a1140');
        bg.addColorStop(1, '#0a0a1a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Decorative border
        ctx.strokeStyle = '#6c5ce7';
        ctx.lineWidth = 4;
        ctx.strokeRect(30, 30, W - 60, H - 60);
        ctx.strokeStyle = 'rgba(108,92,231,0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(40, 40, W - 80, H - 80);

        // Corner ornaments
        const cs = 40;
        ctx.strokeStyle = '#6c5ce7';
        ctx.lineWidth = 3;
        [[35, 35, 1, 1], [W - 35, 35, -1, 1], [35, H - 35, 1, -1], [W - 35, H - 35, -1, -1]].forEach(([x, y, dx, dy]) => {
            ctx.beginPath();
            ctx.moveTo(x as number, (y as number) + (dy as number) * cs);
            ctx.lineTo(x as number, y as number);
            ctx.lineTo((x as number) + (dx as number) * cs, y as number);
            ctx.stroke();
        });

        // Certificate title
        ctx.textAlign = 'center';
        ctx.font = '14px system-ui';
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillText('ZENTIX', W / 2, 100);

        ctx.font = 'bold 36px Georgia, serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Certificate of Participation', W / 2, 160);

        // Divider line
        const divGrad = ctx.createLinearGradient(W / 2 - 150, 0, W / 2 + 150, 0);
        divGrad.addColorStop(0, 'transparent');
        divGrad.addColorStop(0.5, '#6c5ce7');
        divGrad.addColorStop(1, 'transparent');
        ctx.strokeStyle = divGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 150, 185);
        ctx.lineTo(W / 2 + 150, 185);
        ctx.stroke();

        // "This is to certify that"
        ctx.font = '16px system-ui';
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText('This is to certify that', W / 2, 240);

        // Participant name
        ctx.font = 'bold 42px Georgia, serif';
        const nameGrad = ctx.createLinearGradient(W / 2 - 200, 280, W / 2 + 200, 280);
        nameGrad.addColorStop(0, '#a29bfe');
        nameGrad.addColorStop(1, '#6c5ce7');
        ctx.fillStyle = nameGrad;
        ctx.fillText(participantName, W / 2, 300);

        // College if present
        if (collegeName) {
            ctx.font = '16px system-ui';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillText(`from ${collegeName}`, W / 2, 340);
        }

        // "has successfully participated in"
        ctx.font = '16px system-ui';
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText('has successfully participated in', W / 2, 395);

        // Event title
        ctx.font = 'bold 30px Georgia, serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(eventTitle, W / 2, 445);

        // Date
        ctx.font = '16px system-ui';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText(`held on ${new Date(eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, W / 2, 490);

        // Certificate ID
        const certId = `ZX-${Date.now().toString(36).toUpperCase()}`;
        ctx.font = '12px monospace';
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillText(`Certificate ID: ${certId}`, W / 2, H - 60);

        // Verification badge
        ctx.font = '12px system-ui';
        ctx.fillStyle = 'rgba(108,92,231,0.6)';
        ctx.fillText('Verified by Zentix Platform ✓', W / 2, H - 40);

        // Download
        const link = document.createElement('a');
        link.download = `certificate-${participantName.replace(/\s+/g, '-').toLowerCase()}-${certId}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }, [participantName, eventTitle, eventDate, collegeName]);

    return (
        <>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <button
                onClick={generate}
                style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.75rem 1.25rem', background: 'var(--gradient-primary)',
                    border: 'none', borderRadius: 'var(--radius)', color: 'white',
                    fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
                    transition: 'opacity 0.2s',
                }}
                onMouseOver={(e) => (e.currentTarget.style.opacity = '0.9')}
                onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
            >
                <Award size={16} /> Download Certificate
            </button>
        </>
    );
}
