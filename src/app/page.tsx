'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Zap, Shield, Trophy, Camera, Award, Palette } from 'lucide-react';
import { motion } from 'framer-motion';
import styles from './landing.module.css';

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const { clientX, clientY } = e;
      const x = clientX - containerRef.current.offsetLeft;
      const y = clientY - containerRef.current.offsetTop;
      containerRef.current.style.setProperty('--mouse-x', `${x}px`);
      containerRef.current.style.setProperty('--mouse-y', `${y}px`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const colleges = [
    { name: 'IIT Bombay', emoji: '🏛️' }, { name: 'BITS Pilani', emoji: '🎓' },
    { name: 'NIT Trichy', emoji: '⚙️' }, { name: 'VIT Vellore', emoji: '🚀' },
    { name: 'SRM University', emoji: '📚' }, { name: 'Anna University', emoji: '🦁' },
    { name: 'Delhi Univ', emoji: '🏰' }, { name: 'Amrita', emoji: '🕊️' },
  ];

  const themes = [
    { name: 'Modern', color: '#6c5ce7' }, { name: 'Tech', color: '#00d2ff' },
    { name: 'Pixel', color: '#ff6bcb' }, { name: 'Creative', color: '#fd79a8' },
    { name: 'Culturals', color: '#d4a017' }, { name: 'Professional', color: '#2c5282' },
    { name: 'Corporate', color: '#c9a84c' }, { name: 'Minimal', color: '#333333' },
    { name: 'Aurora', color: '#43e97b' }, { name: 'Synthwave', color: '#f72585' },
    { name: 'Ocean', color: '#0077b6' }, { name: 'Ember', color: '#ff4500' },
  ];

  return (
    <div className={styles.container} ref={containerRef}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.orb3} />

        <div className={styles.heroContent}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.badge}>
              <span className={styles.badgeDot} />
              Smart Campus Events Platform
            </div>

            <h1 className={styles.title}>
              The Future of <br /> Campus Events.
            </h1>

            <p className={styles.subtitle}>
              Experience the next generation of event management. Real-time tracking, AI-powered scheduling, and verified digital certificates.
            </p>

            <div className={styles.ctaGroup}>
              <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Link href="/login" className={styles.ctaPrimary}>
                  Get Started
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Link href="/feed" className={styles.ctaSecondary}>
                  Explore Events
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Logo Marquee */}
      <section className={styles.marqueeSection}>
        <div className={styles.marqueeTitle}>Trusted by Top Campuses</div>
        <div className={styles.marqueeContainer}>
          {[...colleges, ...colleges].map((c, i) => (
            <div key={i} className={styles.logoCard}>
              <span className={styles.logoSymbol}>{c.emoji}</span>
              <span className={styles.logoName}>{c.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className={styles.statsSection}>
        <motion.div 
          className={styles.statsGrid}
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <StatCard number={500} suffix="+" label="Events Hosted" />
          <StatCard number={12} suffix="" label="College Themes" />
          <StatCard number={10} suffix="K+" label="Participants" />
          <StatCard number={98} suffix="%" label="Satisfaction" />
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className={styles.featuresSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Everything You Need</h2>
          <p className={styles.sectionDesc}>
            Powerful tools for organizers, seamless experience for participants.
            Built for the modern campus.
          </p>
        </div>

        <motion.div 
          className={styles.featuresGrid}
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          <FeatureCard
            icon={<Zap />}
            title="Smart Rescheduler"
            desc="AI-powered conflict resolution for event delays. Automatically suggests optimal schedule adjustments to keep your fest on track."
          />
          <FeatureCard
            icon={<Shield />}
            title="Secure Check-In"
            desc="Rotating QR codes prevent proxy attendance. 100% verified physical presence tracking for accurate records."
          />
          <FeatureCard
            icon={<Trophy />}
            title="Gamified Leaderboards"
            desc="Real-time rankings for colleges and participants. Watch the competition heat up on big screens across the venue."
          />
          <FeatureCard
            icon={<Camera />}
            title="AI Photo Booth"
            desc="Branded selfie frames for every event. Instant social sharing with automated tagging and gallery generation."
          />
          <FeatureCard
            icon={<Award />}
            title="Verifiable Certificates"
            desc="Generate and distribute blockchain-backed e-certificates to all attendees instantly after the event."
          />
          <FeatureCard
            icon={<Palette />}
            title="Theme Engine"
            desc="Customizable college themes. Make your event page match your campus identity with a single click."
          />
        </motion.div>
      </section>

      {/* Template Showcase */}
      <section className={styles.templateSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Your Campus, Your Style</h2>
          <p className={styles.sectionDesc}>
            Choose from premium themes to brand your campus portal.
          </p>
        </div>

        <motion.div 
          className={styles.templateGrid}
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.05
              }
            }
          }}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {themes.map((t, i) => (
            <motion.div
              key={i}
              className={styles.templateCard}
              style={{ background: `linear-gradient(135deg, ${t.color}20, ${t.color}10)` }}
              variants={{
                hidden: { opacity: 0, scale: 0.9 },
                show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 120 } }
              }}
              whileHover={{ scale: 1.05, y: -4, rotate: 1 }}
            >
              <div className={styles.templatePreview} style={{ color: t.color }}>{t.name}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerBrand}>
            <h2>Zentix.</h2>
            <p className={styles.footerText}>
              Empowering student communities with next-gen event technology.
              Built for students, by students.
            </p>
          </div>

          <div className={styles.footerLinkGroup}>
            <h3>Product</h3>
            <Link href="/feed" className={styles.footerLink}>Events Feed</Link>
            <Link href="/login" className={styles.footerLink}>Organizer Portal</Link>
            <Link href="/login" className={styles.footerLink}>Student Login</Link>
          </div>

          <div className={styles.footerLinkGroup}>
            <h3>Resources</h3>
            <Link href="#" className={styles.footerLink}>Documentation</Link>
            <Link href="#" className={styles.footerLink}>API Reference</Link>
            <Link href="#" className={styles.footerLink}>System Status</Link>
          </div>

          <div className={styles.footerLinkGroup}>
            <h3>Legal</h3>
            <Link href="#" className={styles.footerLink}>Privacy Policy</Link>
            <Link href="#" className={styles.footerLink}>Terms of Service</Link>
            <Link href="#" className={styles.footerLink}>Cookie Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <motion.div 
      className={styles.featureCard}
      variants={{
        hidden: { opacity: 0, y: 30 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
      }}
      whileHover={{ y: -6, boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}
    >
      <div className={styles.featureIcon}>{icon}</div>
      <h3 className={styles.featureTitle}>{title}</h3>
      <p className={styles.featureText}>{desc}</p>
    </motion.div>
  );
}

function StatCard({ number, suffix, label }: { number: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const duration = 1200;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setCount(Math.floor(eased * number));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [visible, number]);

  return (
    <div className={styles.statCard} ref={ref}>
      <span className={styles.statNumber}>{count}{suffix}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}
