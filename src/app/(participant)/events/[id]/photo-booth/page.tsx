'use client';

import { useRef, useState, useCallback } from 'react';
import { Camera, Download, RotateCcw, Sparkles, ChevronLeft, Wand2, Frame } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import styles from './photo-booth.module.css';

/* ═══════════════════════════════════════════════════════════
   Frame Definitions — each has a unique canvas render fn
   ═══════════════════════════════════════════════════════════ */
interface FrameType {
    id: string;
    name: string;
    emoji: string;
    colors: [string, string, string]; // primary, secondary, accent
    glow: string;
    render: (ctx: CanvasRenderingContext2D, size: number) => void;
}

/* ═══════════════════════════════════════════════════════════
   Style Filter Definitions — pixel-level image transforms
   ═══════════════════════════════════════════════════════════ */
interface StyleFilter {
    id: string;
    name: string;
    emoji: string;
    colors: [string, string];
    description: string;
    apply: (ctx: CanvasRenderingContext2D, size: number) => void;
}

/* ═══════════════════════════════════════════════════════════
   STYLE FILTERS — True image manipulation (INNOVATIVE)
   ═══════════════════════════════════════════════════════════ */

const STYLE_FILTERS: StyleFilter[] = [
    {
        id: 'halftone',
        name: 'Comic Halftone',
        emoji: '🎨',
        colors: ['#ff6bcb', '#ffd93d'],
        description: 'Ben-Day dot newspaper comic effect',
        apply: (ctx, s) => {
            const imageData = ctx.getImageData(0, 0, s, s);
            const pixels = imageData.data;

            // Convert to grayscale first for dot size calculation
            const gray = new Float32Array(s * s);
            for (let i = 0; i < pixels.length; i += 4) {
                gray[i / 4] = (pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114) / 255;
            }

            // Clear and draw halftone dots
            ctx.fillStyle = '#f5f0e8'; // cream paper
            ctx.fillRect(0, 0, s, s);

            const dotSpacing = 6;
            const maxRadius = dotSpacing * 0.6;

            for (let y = 0; y < s; y += dotSpacing) {
                for (let x = 0; x < s; x += dotSpacing) {
                    const idx = Math.min(y, s - 1) * s + Math.min(x, s - 1);
                    const brightness = gray[idx];
                    const radius = maxRadius * (1 - brightness);

                    if (radius > 0.3) {
                        // Use original color tinted
                        const pi = idx * 4;
                        const r = pixels[pi], g = pixels[pi + 1], b = pixels[pi + 2];

                        // Saturate the color for comic feel
                        const max = Math.max(r, g, b);
                        const min = Math.min(r, g, b);
                        const boost = max > 0 ? 255 / max : 1;
                        ctx.fillStyle = `rgb(${Math.min(255, r * boost * 0.8)},${Math.min(255, g * boost * 0.8)},${Math.min(255, b * boost * 0.8)})`;

                        ctx.beginPath();
                        ctx.arc(x + dotSpacing / 2, y + dotSpacing / 2, radius, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }

            // Add comic-style thick border and "POW" flash
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 8;
            ctx.strokeRect(4, 4, s - 8, s - 8);
            ctx.lineWidth = 3;
            ctx.strokeRect(12, 12, s - 24, s - 24);

            // Speed lines from corners
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            ctx.lineWidth = 1;
            for (let i = 0; i < 12; i++) {
                const angle = (i * Math.PI * 2) / 12;
                ctx.beginPath();
                ctx.moveTo(s / 2 + Math.cos(angle) * s * 0.35, s / 2 + Math.sin(angle) * s * 0.35);
                ctx.lineTo(s / 2 + Math.cos(angle) * s * 0.5, s / 2 + Math.sin(angle) * s * 0.5);
                ctx.stroke();
            }

            drawBrandBar(ctx, s, '#ff6bcb', 'Comic Halftone');
        },
    },
    {
        id: 'glitch-art',
        name: 'Glitch Art',
        emoji: '📺',
        colors: ['#00ff41', '#ff0040'],
        description: 'RGB channel shift + scan corruption',
        apply: (ctx, s) => {
            const imageData = ctx.getImageData(0, 0, s, s);
            const pixels = imageData.data;
            const output = ctx.createImageData(s, s);
            const out = output.data;

            // Copy original
            for (let i = 0; i < pixels.length; i++) out[i] = pixels[i];

            // RGB Channel Shift — shift red left, blue right
            const shiftR = 8;
            const shiftB = -6;
            for (let y = 0; y < s; y++) {
                for (let x = 0; x < s; x++) {
                    const i = (y * s + x) * 4;
                    // Red from shifted position
                    const rx = Math.min(s - 1, Math.max(0, x + shiftR));
                    const ri = (y * s + rx) * 4;
                    out[i] = pixels[ri]; // red channel shifted

                    // Blue from shifted position
                    const bx = Math.min(s - 1, Math.max(0, x + shiftB));
                    const bi = (y * s + bx) * 4;
                    out[i + 2] = pixels[bi + 2]; // blue channel shifted
                }
            }

            // Scanline corruption — random horizontal slices get displaced
            const sliceCount = 8 + Math.floor(Math.random() * 8);
            for (let sl = 0; sl < sliceCount; sl++) {
                const sliceY = Math.floor(Math.random() * s);
                const sliceH = 2 + Math.floor(Math.random() * 12);
                const displacement = Math.floor((Math.random() - 0.5) * 40);

                for (let dy = 0; dy < sliceH && sliceY + dy < s; dy++) {
                    for (let x = 0; x < s; x++) {
                        const srcX = Math.min(s - 1, Math.max(0, x + displacement));
                        const dstI = ((sliceY + dy) * s + x) * 4;
                        const srcI = ((sliceY + dy) * s + srcX) * 4;
                        out[dstI] = pixels[srcI];
                        out[dstI + 1] = pixels[srcI + 1];
                        out[dstI + 2] = pixels[srcI + 2];
                    }
                }
            }

            // Add scan lines
            for (let y = 0; y < s; y += 3) {
                for (let x = 0; x < s; x++) {
                    const i = (y * s + x) * 4;
                    out[i] = Math.max(0, out[i] - 20);
                    out[i + 1] = Math.max(0, out[i + 1] - 20);
                    out[i + 2] = Math.max(0, out[i + 2] - 20);
                }
            }

            ctx.putImageData(output, 0, 0);

            // Neon border
            ctx.shadowColor = '#00ff41';
            ctx.shadowBlur = 15;
            ctx.strokeStyle = '#00ff41';
            ctx.lineWidth = 4;
            ctx.strokeRect(2, 2, s - 4, s - 4);
            ctx.shadowBlur = 0;

            // VHS tracking bar
            const trackY = Math.floor(Math.random() * (s - 80));
            ctx.fillStyle = 'rgba(0,255,65,0.05)';
            ctx.fillRect(0, trackY, s, 40);

            drawBrandBar(ctx, s, '#00ff41', 'Glitch Art');
        },
    },
    {
        id: 'duotone',
        name: 'Duotone Pop',
        emoji: '🎭',
        colors: ['#6c5ce7', '#fd79a8'],
        description: 'Two-tone gradient colorization',
        apply: (ctx, s) => {
            const imageData = ctx.getImageData(0, 0, s, s);
            const pixels = imageData.data;

            // Shadow color (dark) and highlight color (light)
            const shadowR = 108, shadowG = 92, shadowB = 231;   // #6c5ce7
            const highlightR = 253, highlightG = 121, highlightB = 168; // #fd79a8

            for (let i = 0; i < pixels.length; i += 4) {
                const brightness = (pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114) / 255;

                // Boost contrast
                const t = Math.pow(brightness, 0.8);

                pixels[i] = Math.round(shadowR + (highlightR - shadowR) * t);
                pixels[i + 1] = Math.round(shadowG + (highlightG - shadowG) * t);
                pixels[i + 2] = Math.round(shadowB + (highlightB - shadowB) * t);
            }

            ctx.putImageData(imageData, 0, 0);

            // Elegant gradient border
            const bw = 12;
            const g = ctx.createLinearGradient(0, 0, s, s);
            g.addColorStop(0, '#6c5ce7');
            g.addColorStop(1, '#fd79a8');
            ctx.strokeStyle = g;
            ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);

            // Thin inner accent
            ctx.strokeStyle = 'rgba(253,121,168,0.3)';
            ctx.lineWidth = 1;
            ctx.strokeRect(bw + 6, bw + 6, s - bw * 2 - 12, s - bw * 2 - 12);

            drawBrandBar(ctx, s, '#fd79a8', 'Duotone Pop');
        },
    },
    {
        id: 'film-grain',
        name: 'Vintage Film',
        emoji: '🎞️',
        colors: ['#c9a84c', '#8b7355'],
        description: 'Analog film with grain & light leaks',
        apply: (ctx, s) => {
            const imageData = ctx.getImageData(0, 0, s, s);
            const pixels = imageData.data;

            for (let i = 0; i < pixels.length; i += 4) {
                // Warm sepia tone
                const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
                pixels[i] = Math.min(255, r * 1.1 + 20);     // boost red
                pixels[i + 1] = Math.min(255, g * 0.95 + 10); // slight green
                pixels[i + 2] = Math.min(255, b * 0.7);       // reduce blue

                // Add noise grain
                const noise = (Math.random() - 0.5) * 40;
                pixels[i] = Math.max(0, Math.min(255, pixels[i] + noise));
                pixels[i + 1] = Math.max(0, Math.min(255, pixels[i + 1] + noise));
                pixels[i + 2] = Math.max(0, Math.min(255, pixels[i + 2] + noise));

                // Vignette
                const px = (i / 4) % s;
                const py = Math.floor((i / 4) / s);
                const dx = (px - s / 2) / (s / 2);
                const dy = (py - s / 2) / (s / 2);
                const dist = Math.sqrt(dx * dx + dy * dy);
                const vignette = 1 - Math.pow(Math.min(dist, 1.4) * 0.65, 2);
                pixels[i] = Math.round(pixels[i] * vignette);
                pixels[i + 1] = Math.round(pixels[i + 1] * vignette);
                pixels[i + 2] = Math.round(pixels[i + 2] * vignette);
            }

            ctx.putImageData(imageData, 0, 0);

            // Light leak — warm orange glow from top-left
            const leak1 = ctx.createRadialGradient(s * 0.15, s * 0.1, 0, s * 0.15, s * 0.1, s * 0.5);
            leak1.addColorStop(0, 'rgba(255,180,50,0.2)');
            leak1.addColorStop(0.5, 'rgba(255,100,50,0.08)');
            leak1.addColorStop(1, 'transparent');
            ctx.fillStyle = leak1;
            ctx.fillRect(0, 0, s, s);

            // Light leak — pink from bottom-right
            const leak2 = ctx.createRadialGradient(s * 0.85, s * 0.8, 0, s * 0.85, s * 0.8, s * 0.4);
            leak2.addColorStop(0, 'rgba(255,100,150,0.12)');
            leak2.addColorStop(1, 'transparent');
            ctx.fillStyle = leak2;
            ctx.fillRect(0, 0, s, s);

            // Film sprocket holes on sides
            ctx.fillStyle = '#1a1008';
            for (let y = 30; y < s - 80; y += 60) {
                // Left side
                ctx.beginPath();
                ctx.roundRect(3, y, 12, 20, 3);
                ctx.fill();
                // Right side
                ctx.beginPath();
                ctx.roundRect(s - 15, y, 12, 20, 3);
                ctx.fill();
            }

            // Film strip border
            ctx.strokeStyle = '#c9a84c';
            ctx.lineWidth = 3;
            ctx.strokeRect(1, 1, s - 2, s - 2);

            drawBrandBar(ctx, s, '#c9a84c', 'Vintage Film');
        },
    },
];

/* ═══════════════════════════════════════════════════════════
   FRAME OVERLAYS — decorative borders & effects
   ═══════════════════════════════════════════════════════════ */

const FRAMES: FrameType[] = [
    {
        id: 'aurora-glow',
        name: 'Aurora Glow',
        emoji: '🌌',
        colors: ['#43e97b', '#38f9d7', '#0a2018'],
        glow: '0 0 30px rgba(67,233,123,0.4)',
        render: (ctx, s) => {
            const bw = 14;
            const g1 = ctx.createLinearGradient(0, 0, s, s);
            g1.addColorStop(0, '#43e97b');
            g1.addColorStop(0.5, '#38f9d7');
            g1.addColorStop(1, '#43e97b');
            ctx.strokeStyle = g1;
            ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);
            ctx.strokeStyle = 'rgba(67,233,123,0.3)';
            ctx.lineWidth = 1;
            ctx.strokeRect(bw + 6, bw + 6, s - bw * 2 - 12, s - bw * 2 - 12);
            const spots = [[30, 30], [s - 30, 30], [30, s - 80], [s - 30, s - 80]];
            spots.forEach(([x, y]) => {
                const rg = ctx.createRadialGradient(x, y, 0, x, y, 40);
                rg.addColorStop(0, 'rgba(67,233,123,0.3)');
                rg.addColorStop(1, 'transparent');
                ctx.fillStyle = rg;
                ctx.fillRect(x - 40, y - 40, 80, 80);
            });
            drawBrandBar(ctx, s, '#43e97b', 'Aurora Glow');
        },
    },
    {
        id: 'synthwave-grid',
        name: 'Synthwave',
        emoji: '🌆',
        colors: ['#f72585', '#7209b7', '#0a0012'],
        glow: '0 0 30px rgba(247,37,133,0.4)',
        render: (ctx, s) => {
            const bw = 12;
            ctx.shadowColor = '#f72585';
            ctx.shadowBlur = 20;
            ctx.strokeStyle = '#f72585';
            ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#7209b7';
            ctx.lineWidth = 3;
            ctx.strokeRect(bw + 4, bw + 4, s - bw * 2 - 8, s - bw * 2 - 8);
            ctx.fillStyle = 'rgba(247,37,133,0.03)';
            for (let y = 0; y < s; y += 4) ctx.fillRect(0, y, s, 2);
            const horizonY = s - 90;
            ctx.strokeStyle = 'rgba(247,37,133,0.15)';
            ctx.lineWidth = 1;
            for (let i = 0; i < 6; i++) {
                const yy = horizonY + i * 8;
                ctx.beginPath(); ctx.moveTo(bw, yy); ctx.lineTo(s - bw, yy); ctx.stroke();
            }
            for (let i = 0; i < 8; i++) {
                const x = bw + (s - bw * 2) * (i / 7);
                ctx.beginPath(); ctx.moveTo(x, horizonY); ctx.lineTo(s / 2 + (x - s / 2) * 0.3, s - bw); ctx.stroke();
            }
            const sunG = ctx.createRadialGradient(s / 2, bw + 30, 10, s / 2, bw + 30, 60);
            sunG.addColorStop(0, 'rgba(247,37,133,0.4)');
            sunG.addColorStop(1, 'transparent');
            ctx.fillStyle = sunG;
            ctx.beginPath(); ctx.arc(s / 2, bw + 30, 60, 0, Math.PI * 2); ctx.fill();
            drawBrandBar(ctx, s, '#f72585', 'Synthwave');
        },
    },
    {
        id: 'ocean-wave',
        name: 'Ocean Depth',
        emoji: '🌊',
        colors: ['#0077b6', '#48cae4', '#03071e'],
        glow: '0 0 30px rgba(0,119,182,0.4)',
        render: (ctx, s) => {
            const bw = 14;
            const g = ctx.createLinearGradient(0, 0, 0, s);
            g.addColorStop(0, '#48cae4'); g.addColorStop(0.5, '#0077b6'); g.addColorStop(1, '#03045e');
            ctx.strokeStyle = g; ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);
            ctx.strokeStyle = 'rgba(72,202,228,0.15)'; ctx.lineWidth = 2;
            for (let w = 0; w < 3; w++) {
                ctx.beginPath();
                for (let x = bw; x <= s - bw; x += 2) {
                    const y = bw + 20 + w * 12 + Math.sin((x + w * 30) * 0.04) * 8;
                    x === bw ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
            const bubbles = [[40, s - 100, 6], [60, s - 130, 4], [s - 50, s - 110, 5], [s - 35, s - 140, 3], [50, 60, 4], [s - 60, 50, 5]];
            bubbles.forEach(([bx, by, br]) => {
                ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(72,202,228,0.25)'; ctx.lineWidth = 1; ctx.stroke();
                ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.3, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(144,224,239,0.3)'; ctx.fill();
            });
            drawBrandBar(ctx, s, '#48cae4', 'Ocean Depth');
        },
    },
    {
        id: 'ember-flame',
        name: 'Ember Blaze',
        emoji: '🔥',
        colors: ['#ff4500', '#ff9100', '#100800'],
        glow: '0 0 30px rgba(255,69,0,0.4)',
        render: (ctx, s) => {
            const bw = 14;
            const g = ctx.createLinearGradient(0, s, s, 0);
            g.addColorStop(0, '#ff4500'); g.addColorStop(0.4, '#ff9100'); g.addColorStop(0.7, '#ff4500'); g.addColorStop(1, '#ff9100');
            ctx.strokeStyle = g; ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);
            ctx.shadowColor = '#ff4500'; ctx.shadowBlur = 15;
            ctx.strokeStyle = 'rgba(255,69,0,0.3)'; ctx.lineWidth = 2;
            ctx.strokeRect(bw + 5, bw + 5, s - bw * 2 - 10, s - bw * 2 - 10);
            ctx.shadowBlur = 0;
            for (let i = 0; i < 20; i++) {
                const side = Math.floor(Math.random() * 4);
                let px: number, py: number;
                if (side === 0) { px = Math.random() * s; py = bw + Math.random() * 20; }
                else if (side === 1) { px = Math.random() * s; py = s - bw - Math.random() * 20 - 60; }
                else if (side === 2) { px = bw + Math.random() * 20; py = Math.random() * s; }
                else { px = s - bw - Math.random() * 20; py = Math.random() * s; }
                const pr = 1 + Math.random() * 3;
                const eg = ctx.createRadialGradient(px, py, 0, px, py, pr);
                eg.addColorStop(0, 'rgba(255,200,50,0.6)'); eg.addColorStop(1, 'transparent');
                ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(px, py, pr * 2, 0, Math.PI * 2); ctx.fill();
            }
            drawBrandBar(ctx, s, '#ff9100', 'Ember Blaze');
        },
    },
    {
        id: 'neon-campus',
        name: 'Neon Campus',
        emoji: '💜',
        colors: ['#6c5ce7', '#a29bfe', '#0a0a1a'],
        glow: '0 0 30px rgba(108,92,231,0.4)',
        render: (ctx, s) => {
            const bw = 12;
            ctx.shadowColor = '#6c5ce7'; ctx.shadowBlur = 25;
            ctx.strokeStyle = '#6c5ce7'; ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw); ctx.shadowBlur = 0;
            ctx.strokeStyle = '#a29bfe'; ctx.lineWidth = 2;
            ctx.strokeRect(bw + 6, bw + 6, s - bw * 2 - 12, s - bw * 2 - 12);
            drawCornerBrackets(ctx, s, bw, '#a29bfe', 45);
            drawBrandBar(ctx, s, '#6c5ce7', 'Neon Campus');
        },
    },
    {
        id: 'gold-luxe',
        name: 'Gold Luxe',
        emoji: '✨',
        colors: ['#d4a017', '#f0d060', '#120a05'],
        glow: '0 0 30px rgba(212,160,23,0.4)',
        render: (ctx, s) => {
            const bw = 16;
            const g = ctx.createLinearGradient(0, 0, s, s);
            g.addColorStop(0, '#d4a017'); g.addColorStop(0.3, '#f0d060'); g.addColorStop(0.5, '#d4a017');
            g.addColorStop(0.7, '#f0d060'); g.addColorStop(1, '#d4a017');
            ctx.strokeStyle = g; ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);
            ctx.strokeStyle = 'rgba(240,208,96,0.4)'; ctx.lineWidth = 1;
            ctx.strokeRect(bw + 4, bw + 4, s - bw * 2 - 8, s - bw * 2 - 8);
            ctx.strokeRect(bw + 8, bw + 8, s - bw * 2 - 16, s - bw * 2 - 16);
            const cornerOff = bw + 20;
            const diamondSize = 8;
            const corners = [[cornerOff, cornerOff], [s - cornerOff, cornerOff], [cornerOff, s - cornerOff - 50], [s - cornerOff, s - cornerOff - 50]];
            corners.forEach(([cx, cy]) => {
                ctx.fillStyle = '#f0d060';
                ctx.beginPath();
                ctx.moveTo(cx, cy - diamondSize); ctx.lineTo(cx + diamondSize, cy);
                ctx.lineTo(cx, cy + diamondSize); ctx.lineTo(cx - diamondSize, cy);
                ctx.closePath(); ctx.fill();
            });
            const midDots = [[s / 2, bw + 6], [s / 2, s - bw - 56], [bw + 6, s / 2], [s - bw - 6, s / 2]];
            midDots.forEach(([mx, my]) => {
                ctx.beginPath(); ctx.arc(mx, my, 3, 0, Math.PI * 2);
                ctx.fillStyle = '#f0d060'; ctx.fill();
            });
            drawBrandBar(ctx, s, '#d4a017', 'Gold Luxe');
        },
    },
    {
        id: 'pixel-retro',
        name: 'Pixel Party',
        emoji: '🕹️',
        colors: ['#ff6bcb', '#ffd93d', '#1a0a2e'],
        glow: '0 0 20px rgba(255,107,203,0.4)',
        render: (ctx, s) => {
            const bw = 16; const blockSize = 16;
            const colors = ['#ff6bcb', '#ffd93d', '#6c5ce7', '#0cff6a'];
            for (let x = 0; x < s; x += blockSize) { ctx.fillStyle = colors[Math.floor(x / blockSize) % colors.length]; ctx.fillRect(x, 0, blockSize - 1, bw); }
            for (let x = 0; x < s; x += blockSize) { ctx.fillStyle = colors[(Math.floor(x / blockSize) + 2) % colors.length]; ctx.fillRect(x, s - bw, blockSize - 1, bw); }
            for (let y = bw; y < s - bw; y += blockSize) { ctx.fillStyle = colors[Math.floor(y / blockSize) % colors.length]; ctx.fillRect(0, y, bw, blockSize - 1); }
            for (let y = bw; y < s - bw; y += blockSize) { ctx.fillStyle = colors[(Math.floor(y / blockSize) + 1) % colors.length]; ctx.fillRect(s - bw, y, bw, blockSize - 1); }
            const stars = [[30, 30], [s - 30, 30], [30, s - 80], [s - 30, s - 80]];
            stars.forEach(([sx, sy]) => { ctx.fillStyle = '#ffd93d'; ctx.fillRect(sx - 2, sy - 6, 4, 12); ctx.fillRect(sx - 6, sy - 2, 12, 4); });
            drawBrandBar(ctx, s, '#ff6bcb', 'Pixel Party');
        },
    },
    {
        id: 'cosmic-nebula',
        name: 'Cosmic',
        emoji: '🪐',
        colors: ['#e040fb', '#536dfe', '#0d0221'],
        glow: '0 0 30px rgba(224,64,251,0.4)',
        render: (ctx, s) => {
            const bw = 14;
            const g = ctx.createLinearGradient(0, 0, s, s);
            g.addColorStop(0, '#e040fb'); g.addColorStop(0.5, '#536dfe'); g.addColorStop(1, '#e040fb');
            ctx.strokeStyle = g; ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);
            for (let i = 0; i < 30; i++) {
                const sx = bw + Math.random() * (s - bw * 2);
                const sy = bw + Math.random() * (s - bw * 2 - 60);
                ctx.beginPath(); ctx.arc(sx, sy, 0.5 + Math.random() * 1.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255,255,255,${0.1 + Math.random() * 0.2})`; ctx.fill();
            }
            const nebulae = [[s * 0.2, s * 0.2, '#e040fb'], [s * 0.8, s * 0.3, '#536dfe'], [s * 0.5, s * 0.7, '#e040fb'], [s * 0.7, s * 0.8, '#536dfe']] as [number, number, string][];
            nebulae.forEach(([nx, ny, nc]) => {
                const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, 50);
                ng.addColorStop(0, nc.replace(')', ',0.08)').replace('rgb', 'rgba'));
                ng.addColorStop(1, 'transparent');
                ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(nx, ny, 50, 0, Math.PI * 2); ctx.fill();
            });
            drawBrandBar(ctx, s, '#e040fb', 'Cosmic');
        },
    },
    // ═══ NEW FRAMES ═══
    {
        id: 'diamond-lattice',
        name: 'Diamond Lattice',
        emoji: '💎',
        colors: ['#00f5d4', '#00bbf9', '#0b132b'],
        glow: '0 0 30px rgba(0,245,212,0.4)',
        render: (ctx, s) => {
            const bw = 14;
            // Gradient border teal → cyan
            const g = ctx.createLinearGradient(0, 0, s, s);
            g.addColorStop(0, '#00f5d4'); g.addColorStop(0.5, '#00bbf9'); g.addColorStop(1, '#00f5d4');
            ctx.strokeStyle = g; ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);

            // Diamond lattice pattern along edges
            ctx.strokeStyle = 'rgba(0,245,212,0.12)';
            ctx.lineWidth = 1;
            const spacing = 24;
            for (let i = 0; i < s / spacing; i++) {
                const offset = i * spacing;
                // Top edge diamonds
                ctx.beginPath();
                ctx.moveTo(offset, bw + 2); ctx.lineTo(offset + spacing / 2, bw + spacing / 2 + 2);
                ctx.lineTo(offset + spacing, bw + 2); ctx.stroke();
                // Bottom edge diamonds
                ctx.beginPath();
                ctx.moveTo(offset, s - bw - 58); ctx.lineTo(offset + spacing / 2, s - bw - spacing / 2 - 58);
                ctx.lineTo(offset + spacing, s - bw - 58); ctx.stroke();
            }

            // Center crosshair
            ctx.strokeStyle = 'rgba(0,245,212,0.08)';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 8]);
            ctx.beginPath(); ctx.moveTo(s / 2, bw + 20); ctx.lineTo(s / 2, s - bw - 70); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(bw + 20, s / 2 - 30); ctx.lineTo(s - bw - 20, s / 2 - 30); ctx.stroke();
            ctx.setLineDash([]);

            // Corner diamonds
            const cd = 10;
            [[bw + 24, bw + 24], [s - bw - 24, bw + 24], [bw + 24, s - bw - 74], [s - bw - 24, s - bw - 74]].forEach(([cx, cy]) => {
                ctx.fillStyle = 'rgba(0,245,212,0.4)';
                ctx.beginPath();
                ctx.moveTo(cx, cy - cd); ctx.lineTo(cx + cd, cy); ctx.lineTo(cx, cy + cd); ctx.lineTo(cx - cd, cy);
                ctx.closePath(); ctx.fill();
            });

            drawBrandBar(ctx, s, '#00f5d4', 'Diamond Lattice');
        },
    },
    {
        id: 'midnight-bloom',
        name: 'Midnight Bloom',
        emoji: '🌸',
        colors: ['#ff6b9d', '#c44569', '#0d0b1f'],
        glow: '0 0 30px rgba(255,107,157,0.4)',
        render: (ctx, s) => {
            const bw = 14;
            const g = ctx.createLinearGradient(0, 0, s, 0);
            g.addColorStop(0, '#c44569'); g.addColorStop(0.5, '#ff6b9d'); g.addColorStop(1, '#c44569');
            ctx.strokeStyle = g; ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);

            // Flower petals in corners
            const drawFlower = (cx: number, cy: number, petalSize: number, color: string) => {
                const petals = 5;
                for (let i = 0; i < petals; i++) {
                    const angle = (i * Math.PI * 2) / petals - Math.PI / 2;
                    const px = cx + Math.cos(angle) * petalSize;
                    const py = cy + Math.sin(angle) * petalSize;
                    const pg = ctx.createRadialGradient(px, py, 0, px, py, petalSize * 0.8);
                    pg.addColorStop(0, color);
                    pg.addColorStop(1, 'transparent');
                    ctx.fillStyle = pg;
                    ctx.beginPath(); ctx.arc(px, py, petalSize * 0.8, 0, Math.PI * 2); ctx.fill();
                }
                // Center
                ctx.beginPath(); ctx.arc(cx, cy, petalSize * 0.3, 0, Math.PI * 2);
                ctx.fillStyle = '#ffd93d'; ctx.fill();
            };

            drawFlower(40, 40, 16, 'rgba(255,107,157,0.25)');
            drawFlower(s - 40, 40, 12, 'rgba(196,69,105,0.2)');
            drawFlower(40, s - 90, 14, 'rgba(196,69,105,0.2)');
            drawFlower(s - 40, s - 90, 10, 'rgba(255,107,157,0.25)');

            // Scattered petals falling
            for (let i = 0; i < 8; i++) {
                const px = bw + 30 + Math.random() * (s - bw * 2 - 60);
                const py = bw + 30 + Math.random() * (s - bw * 2 - 120);
                ctx.fillStyle = `rgba(255,107,157,${0.05 + Math.random() * 0.08})`;
                ctx.beginPath();
                ctx.ellipse(px, py, 4 + Math.random() * 4, 2 + Math.random() * 2, Math.random() * Math.PI, 0, Math.PI * 2);
                ctx.fill();
            }

            drawBrandBar(ctx, s, '#ff6b9d', 'Midnight Bloom');
        },
    },
    {
        id: 'cyber-circuit',
        name: 'Cyber Circuit',
        emoji: '⚡',
        colors: ['#00ff88', '#0aff99', '#050a15'],
        glow: '0 0 30px rgba(0,255,136,0.4)',
        render: (ctx, s) => {
            const bw = 12;
            ctx.shadowColor = '#00ff88'; ctx.shadowBlur = 18;
            ctx.strokeStyle = '#00ff88'; ctx.lineWidth = bw;
            ctx.strokeRect(bw / 2, bw / 2, s - bw, s - bw);
            ctx.shadowBlur = 0;

            // Circuit traces
            ctx.strokeStyle = 'rgba(0,255,136,0.12)';
            ctx.lineWidth = 2;

            // Horizontal circuit lines with nodes
            const circuitLines = [
                [[bw + 10, 40], [120, 40], [140, 60], [200, 60]],
                [[s - bw - 10, 50], [s - 120, 50], [s - 140, 30], [s - 200, 30]],
                [[bw + 10, s - 100], [100, s - 100], [130, s - 80], [180, s - 80]],
                [[s - bw - 10, s - 90], [s - 80, s - 90], [s - 100, s - 110], [s - 160, s - 110]],
            ];

            circuitLines.forEach(line => {
                ctx.beginPath();
                ctx.moveTo(line[0][0], line[0][1]);
                for (let i = 1; i < line.length; i++) {
                    ctx.lineTo(line[i][0], line[i][1]);
                }
                ctx.stroke();

                // Nodes (small circles at corners)
                line.forEach(([nx, ny], i) => {
                    if (i === 0 || i === line.length - 1) return;
                    ctx.beginPath(); ctx.arc(nx, ny, 3, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(0,255,136,0.3)'; ctx.fill();
                });
            });

            // Glowing corner nodes
            [[bw + 20, bw + 20], [s - bw - 20, bw + 20], [bw + 20, s - bw - 70], [s - bw - 20, s - bw - 70]].forEach(([cx, cy]) => {
                const ng = ctx.createRadialGradient(cx, cy, 0, cx, cy, 12);
                ng.addColorStop(0, 'rgba(0,255,136,0.4)');
                ng.addColorStop(1, 'transparent');
                ctx.fillStyle = ng;
                ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2);
                ctx.fillStyle = '#00ff88'; ctx.fill();
            });

            drawBrandBar(ctx, s, '#00ff88', 'Cyber Circuit');
        },
    },
    {
        id: 'polaroid-classic',
        name: 'Polaroid',
        emoji: '📷',
        colors: ['#ffffff', '#e8e4df', '#2c2c2c'],
        glow: '0 0 20px rgba(255,255,255,0.2)',
        render: (ctx, s) => {
            // White polaroid border (thick at bottom for text)
            const topBorder = 16;
            const sideBorder = 16;
            const bottomBorder = 80;

            // White frame
            ctx.fillStyle = '#f5f2ed';
            ctx.fillRect(0, 0, s, topBorder);
            ctx.fillRect(0, 0, sideBorder, s);
            ctx.fillRect(s - sideBorder, 0, sideBorder, s);
            ctx.fillRect(0, s - bottomBorder, s, bottomBorder);

            // Subtle shadow on inner photo edge
            ctx.shadowColor = 'rgba(0,0,0,0.15)';
            ctx.shadowBlur = 4;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2;
            ctx.strokeStyle = 'rgba(0,0,0,0.08)';
            ctx.lineWidth = 1;
            ctx.strokeRect(sideBorder, topBorder, s - sideBorder * 2, s - topBorder - bottomBorder);
            ctx.shadowBlur = 0;

            // Outer card shadow edge
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            ctx.lineWidth = 1;
            ctx.strokeRect(0.5, 0.5, s - 1, s - 1);

            // Handwritten-style text at bottom
            ctx.font = 'italic 20px Georgia, "Times New Roman", serif';
            ctx.fillStyle = '#555';
            ctx.textAlign = 'center';
            ctx.fillText('campus memories ♡', s / 2, s - 40);

            // CampusSync small branding
            ctx.font = '10px system-ui, sans-serif';
            ctx.fillStyle = '#bbb';
            ctx.fillText(`Zentix • ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`, s / 2, s - 16);
        },
    },
];

/* ═══════════════════════════════════════
   Shared Drawing Helpers
   ═══════════════════════════════════════ */

function drawCornerBrackets(ctx: CanvasRenderingContext2D, s: number, bw: number, color: string, len: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    const o = bw + 5;
    ctx.beginPath(); ctx.moveTo(o, o + len); ctx.lineTo(o, o); ctx.lineTo(o + len, o); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s - o - len, o); ctx.lineTo(s - o, o); ctx.lineTo(s - o, o + len); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o, s - o - len - 50); ctx.lineTo(o, s - o - 50); ctx.lineTo(o + len, s - o - 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s - o - len, s - o - 50); ctx.lineTo(s - o, s - o - 50); ctx.lineTo(s - o, s - o - len - 50); ctx.stroke();
}

function drawBrandBar(ctx: CanvasRenderingContext2D, s: number, color: string, frameName: string) {
    const bw = 14;
    const barH = 56;
    const barY = s - bw - barH;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(bw, barY, s - bw * 2, barH);
    const lg = ctx.createLinearGradient(bw, barY, s - bw, barY);
    lg.addColorStop(0, 'transparent'); lg.addColorStop(0.3, color); lg.addColorStop(0.7, color); lg.addColorStop(1, 'transparent');
    ctx.strokeStyle = lg; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bw, barY); ctx.lineTo(s - bw, barY); ctx.stroke();
    ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = color; ctx.textAlign = 'center';
    ctx.fillText('✦ Zentix', s / 2, barY + 26);
    ctx.font = '11px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText(`${frameName} Frame  •  ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`, s / 2, barY + 44);
}

/* ═══════════════════════════════════════
   Photo Booth Component
   ═══════════════════════════════════════ */

type EditorMode = 'frames' | 'filters';

export default function PhotoBoothPage() {
    const { id } = useParams();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    const [selfie, setSelfie] = useState<string | null>(null);
    const [selectedFrame, setSelectedFrame] = useState(FRAMES[0]);
    const [selectedFilter, setSelectedFilter] = useState(STYLE_FILTERS[0]);
    const [editorMode, setEditorMode] = useState<EditorMode>('frames');
    const [filtered, setFiltered] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => { setSelfie(ev.target?.result as string); setFiltered(null); };
        reader.readAsDataURL(file);
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (!file || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (ev) => { setSelfie(ev.target?.result as string); setFiltered(null); };
        reader.readAsDataURL(file);
    }, []);

    const applyEffect = useCallback(() => {
        if (!selfie || !canvasRef.current) return;
        setIsProcessing(true);
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d')!;
        const img = new Image();

        img.onload = () => {
            const size = 800;
            canvas.width = size;
            canvas.height = size;

            // Fill dark background
            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, size, size);

            // Draw selfie centered/cropped
            const scale = Math.max(size / img.width, size / img.height);
            const w = img.width * scale;
            const h = img.height * scale;
            const x = (size - w) / 2;
            const y = (size - h) / 2;
            ctx.drawImage(img, x, y, w, h);

            // Apply either frame overlay or style filter
            if (editorMode === 'frames') {
                selectedFrame.render(ctx, size);
            } else {
                selectedFilter.apply(ctx, size);
            }

            setFiltered(canvas.toDataURL('image/png'));
            setIsProcessing(false);
        };

        img.src = selfie;
    }, [selfie, selectedFrame, selectedFilter, editorMode]);

    const handleDownload = () => {
        if (!filtered) return;
        const link = document.createElement('a');
        const name = editorMode === 'frames' ? selectedFrame.id : selectedFilter.id;
        link.download = `campussync-${name}-${Date.now()}.png`;
        link.href = filtered;
        link.click();
    };

    const handleReset = () => { setSelfie(null); setFiltered(null); };

    const activeColor = editorMode === 'frames' ? selectedFrame.colors[0] : selectedFilter.colors[0];
    const activeGlow = editorMode === 'frames' ? selectedFrame.glow : `0 0 30px ${selectedFilter.colors[0]}40`;

    return (
        <div className={styles.container}>
            <Link href={`/events/${id}`} className={styles.backLink}>
                <ChevronLeft size={18} /> Back to Event
            </Link>

            <div className={styles.header}>
                <div className={styles.headerIcon}><Camera size={28} /></div>
                <h1 className={styles.title}>📸 Photo Booth</h1>
                <p className={styles.subtitle}>Upload a photo, choose a stunning frame or apply an artistic filter!</p>
            </div>

            {/* Upload Area */}
            {!selfie && (
                <div
                    className={styles.uploadCard}
                    onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                >
                    <div className={styles.uploadRing}><Camera size={40} /></div>
                    <p className={styles.uploadText}>Tap to upload a photo</p>
                    <p className={styles.uploadHint}>or drag & drop an image</p>
                    <input ref={fileRef} type="file" accept="image/*" capture="user" onChange={handleFileSelect} style={{ display: 'none' }} />
                </div>
            )}

            {/* Preview + Selector */}
            {selfie && (
                <div className={styles.editorGrid}>
                    <div className={styles.previewCard}>
                        <canvas ref={canvasRef} style={{ display: 'none' }} />
                        <img
                            src={filtered || selfie}
                            alt="Preview"
                            className={styles.previewImage}
                            style={{
                                boxShadow: filtered ? activeGlow : 'none',
                                border: filtered ? `3px solid ${activeColor}` : '2px solid var(--border)',
                            }}
                        />

                        <div className={styles.previewActions}>
                            {!filtered ? (
                                <button onClick={applyEffect} className={styles.applyBtn} disabled={isProcessing}>
                                    <Sparkles size={16} /> {isProcessing ? 'Rendering...' : editorMode === 'frames' ? 'Apply Frame' : 'Apply Filter'}
                                </button>
                            ) : (
                                <>
                                    <button onClick={handleDownload} className={styles.downloadBtn}>
                                        <Download size={16} /> Download
                                    </button>
                                    <button onClick={() => setFiltered(null)} className={styles.retryBtn}>
                                        <Sparkles size={16} /> Change
                                    </button>
                                    <button onClick={handleReset} className={styles.resetBtn}>
                                        <RotateCcw size={16} /> New
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Side Panel — Mode Toggle + Selector */}
                    <div className={styles.framesCard}>
                        {/* Mode Toggle */}
                        <div className={styles.modeToggle}>
                            <button
                                className={`${styles.modeBtn} ${editorMode === 'frames' ? styles.modeBtnActive : ''}`}
                                onClick={() => { setEditorMode('frames'); setFiltered(null); }}
                            >
                                🖼️ Frames
                            </button>
                            <button
                                className={`${styles.modeBtn} ${editorMode === 'filters' ? styles.modeBtnActive : ''}`}
                                onClick={() => { setEditorMode('filters'); setFiltered(null); }}
                            >
                                <Wand2 size={14} /> Filters
                            </button>
                        </div>

                        {editorMode === 'frames' ? (
                            <>
                                <h3 className={styles.framesTitle}>🎨 Choose Frame ({FRAMES.length})</h3>
                                <div className={styles.framesList}>
                                    {FRAMES.map(frame => (
                                        <button
                                            key={frame.id}
                                            onClick={() => { setSelectedFrame(frame); setFiltered(null); }}
                                            className={`${styles.frameOption} ${selectedFrame.id === frame.id ? styles.frameActive : ''}`}
                                            style={{
                                                borderColor: selectedFrame.id === frame.id ? frame.colors[0] : 'var(--border)',
                                                boxShadow: selectedFrame.id === frame.id ? `0 0 12px ${frame.colors[0]}30` : 'none',
                                            }}
                                        >
                                            <div className={styles.frameSwatchGroup}>
                                                <div className={styles.frameSwatch} style={{ background: frame.colors[0] }} />
                                                <div className={styles.frameSwatch} style={{ background: frame.colors[1], marginLeft: -6 }} />
                                            </div>
                                            <span className={styles.frameEmoji}>{frame.emoji}</span>
                                            <span className={styles.frameName}>{frame.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                <h3 className={styles.framesTitle}>✨ Style Filters ({STYLE_FILTERS.length})</h3>
                                <p className={styles.filterDesc}>Pixel-level artistic transforms</p>
                                <div className={styles.framesList}>
                                    {STYLE_FILTERS.map(filter => (
                                        <button
                                            key={filter.id}
                                            onClick={() => { setSelectedFilter(filter); setFiltered(null); }}
                                            className={`${styles.frameOption} ${selectedFilter.id === filter.id ? styles.frameActive : ''}`}
                                            style={{
                                                borderColor: selectedFilter.id === filter.id ? filter.colors[0] : 'var(--border)',
                                                boxShadow: selectedFilter.id === filter.id ? `0 0 12px ${filter.colors[0]}30` : 'none',
                                            }}
                                        >
                                            <div className={styles.frameSwatchGroup}>
                                                <div className={styles.frameSwatch} style={{ background: filter.colors[0] }} />
                                                <div className={styles.frameSwatch} style={{ background: filter.colors[1], marginLeft: -6 }} />
                                            </div>
                                            <span className={styles.frameEmoji}>{filter.emoji}</span>
                                            <div className={styles.filterInfo}>
                                                <span className={styles.frameName}>{filter.name}</span>
                                                <span className={styles.filterHint}>{filter.description}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
