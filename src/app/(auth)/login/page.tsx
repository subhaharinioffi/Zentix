'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, collegesApi } from '@/services/api';
import { Loader2, AlertCircle, Phone, Mail, User, Building2, ArrowRight, Shield, Sparkles, Lock, ToggleLeft, ToggleRight } from 'lucide-react';
import styles from './login.module.css';

type Step = 'role' | 'credentials' | 'verify' | 'profile';
type Role = 'organizer' | 'participant' | 'college_admin' | null;
type LoginMode = 'phone' | 'email';

export default function LoginPage() {
    const [step, setStep] = useState<Step>('role');
    const [role, setRole] = useState<Role>(null);
    const [loginMode, setLoginMode] = useState<LoginMode>('phone');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [profileEmail, setProfileEmail] = useState('');
    const [regNo, setRegNo] = useState('');
    const [emergencyPhone, setEmergencyPhone] = useState('');
    const [college, setCollege] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const colleges = [
        { id: 1, name: 'IIT Hyderabad', short: 'IITH', color: '#6c5ce7' },
        { id: 2, name: 'NIT Warangal', short: 'NITW', color: '#00cec9' },
        { id: 3, name: 'BITS Pilani', short: 'BITS', color: '#fd79a8' },
        { id: 4, name: 'KG College of A&S', short: 'KCOA', color: '#fdcb6e' },
        { id: 5, name: 'PSG College of A&S', short: 'PCOA', color: '#e17055' },
        { id: 6, name: 'Sri Krishna Adithya', short: 'SKAC', color: '#00b894' },
        { id: 7, name: 'KPR College of A&S', short: 'KPRC', color: '#0984e3' },
        { id: 8, name: 'Rathinam College', short: 'RCOA', color: '#d63031' },
    ];

    const handleRoleSelect = (selectedRole: Role) => {
        setRole(selectedRole);
        setError('');
        // Organizers & College Admins default to email login, participants to phone
        setLoginMode((selectedRole === 'organizer' || selectedRole === 'college_admin') ? 'email' : 'phone');
        setStep('credentials');
    };

    // ─── Email/Password Login (Organizers) ───
    const handleEmailLogin = async () => {
        if (!email) { setError('Enter your email'); return; }
        if (!password) { setError('Enter your password'); return; }
        setLoading(true);
        setError('');
        try {
            const res = await authApi.loginWithEmail(email, password);
            localStorage.setItem('token', res.data.accessToken);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            if (res.data.user.role === 'college_admin') {
                router.push('/admin-dashboard');
            } else {
                router.push('/dashboard');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    // ─── Phone/OTP Login ───
    const handleSendOTP = async () => {
        if (!phone) { setError('Enter your phone number'); return; }
        setLoading(true);
        setError('');
        try {
            await authApi.sendOtp(phone);
            setStep('verify');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        const code = otp.join('');
        if (code.length < 4) { setError('Enter the full OTP'); return; }
        setLoading(true);
        setError('');
        try {
            const res = await authApi.verifyOtp(phone, code, role || 'participant');
            const data = res.data;

            // Store token correctly (backend sends accessToken)
            localStorage.setItem('token', data.accessToken);
            localStorage.setItem('user', JSON.stringify(data.user));

            if (data.user?.name && !data.isNewUser) {
                // Existing user with profile — go straight to their page
                if (data.user.role === 'organizer') {
                    router.push('/dashboard');
                } else {
                    router.push('/feed');
                }
            } else {
                // New user — complete profile
                setStep('profile');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleProfileSetup = async () => {
        if (!name.trim()) { setError('Enter your name'); return; }
        setLoading(true);
        setError('');
        try {
            // Build complete user object and store
            const existingUser = JSON.parse(localStorage.getItem('user') || '{}');
            const user = {
                ...existingUser,
                name: name.trim(),
                email: profileEmail || existingUser.email || null,
                reg_no: regNo || null,
                emergency_contact: emergencyPhone || null,
                role: role || existingUser.role || 'participant',
                college_id: college ? parseInt(college) : existingUser.college_id || null,
            };
            localStorage.setItem('user', JSON.stringify(user));

            if (user.role === 'organizer') {
                router.push('/dashboard');
            } else {
                router.push('/feed');
            }
        } catch {
            setError('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const handleOtpInput = (index: number, value: string) => {
        if (value.length > 1) value = value.slice(-1);
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        if (value && index < 5) {
            const next = document.getElementById(`otp-${index + 1}`);
            next?.focus();
        }
    };

    return (
        <div className={styles.container}>
            {/* Background Orbs */}
            <div className={styles.orb1} />
            <div className={styles.orb2} />
            <div className={styles.orb3} />

            <div className={styles.card}>
                {/* Progress Steps */}
                <div className={styles.progress}>
                    <div className={`${styles.dot} ${step === 'role' ? styles.dotActive : styles.dotDone}`} />
                    <div className={styles.progressLine} />
                    <div className={`${styles.dot} ${step === 'credentials' ? styles.dotActive : (step === 'verify' || step === 'profile') ? styles.dotDone : ''}`} />
                    <div className={styles.progressLine} />
                    <div className={`${styles.dot} ${(step === 'verify' || step === 'profile') ? styles.dotActive : ''}`} />
                </div>

                {/* ─── Step 1: Role Selection ─── */}
                {step === 'role' && (
                    <div className={styles.stepContent}>
                        <div className={styles.logoMark}>ZX</div>
                        <h1 className={styles.title}>Welcome to Zentix</h1>
                        <p className={styles.subtitle}>Choose how you want to use Zentix</p>

                        <div className={styles.roleSelector}>
                            <button
                                className={`${styles.roleCard} ${role === 'organizer' ? styles.roleActive : ''}`}
                                onClick={() => handleRoleSelect('organizer')}
                            >
                                <Shield size={24} />
                                <span className={styles.roleLabel}>Organizer</span>
                                <span className={styles.roleDesc}>Create & manage events</span>
                            </button>
                            <button
                                className={`${styles.roleCard} ${role === 'college_admin' ? styles.roleActive : ''}`}
                                onClick={() => handleRoleSelect('college_admin')}
                            >
                                <Building2 size={24} />
                                <span className={styles.roleLabel}>College Admin</span>
                                <span className={styles.roleDesc}>Manage college & staff</span>
                            </button>
                            <button
                                className={`${styles.roleCard} ${role === 'participant' ? styles.roleActive : ''}`}
                                onClick={() => handleRoleSelect('participant')}
                            >
                                <Sparkles size={24} />
                                <span className={styles.roleLabel}>Participant</span>
                                <span className={styles.roleDesc}>Discover & attend events</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* ─── Step 2: Credentials ─── */}
                {step === 'credentials' && (
                    <div className={styles.stepContent}>
                        <h1 className={styles.title}>
                            {role === 'organizer' ? 'Organizer Login' : role === 'college_admin' ? 'Admin Portal' : 'Sign In'}
                        </h1>
                        <p className={styles.subtitle}>
                            {(role === 'organizer' || role === 'college_admin')
                                ? 'Use your admin credentials or phone'
                                : 'Enter your phone number to continue'}
                        </p>

                        {error && (
                            <div className={styles.error}>
                                <AlertCircle size={14} /> {error}
                            </div>
                        )}

                        {/* Login Mode Toggle (Organizer & Admin only) */}
                        {(role === 'organizer' || role === 'college_admin') && (
                            <div className={styles.modeToggle}>
                                <button
                                    className={`${styles.modeBtn} ${loginMode === 'email' ? styles.modeBtnActive : ''}`}
                                    onClick={() => setLoginMode('email')}
                                >
                                    <Mail size={14} /> Email & Password
                                </button>
                                <button
                                    className={`${styles.modeBtn} ${loginMode === 'phone' ? styles.modeBtnActive : ''}`}
                                    onClick={() => setLoginMode('phone')}
                                >
                                    <Phone size={14} /> Phone OTP
                                </button>
                            </div>
                        )}

                        {/* Email/Password Form */}
                        {loginMode === 'email' && (
                            <>
                                <div className={styles.field}>
                                    <label className={styles.label}><Mail size={14} /> Admin Email</label>
                                    <input
                                        type="email"
                                        placeholder="admin@college.edu"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className={styles.input}
                                        autoFocus
                                    />
                                </div>
                                <div className={styles.field}>
                                    <label className={styles.label}><Lock size={14} /> Password</label>
                                    <input
                                        type="password"
                                        placeholder="Enter password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className={styles.input}
                                        onKeyDown={(e) => e.key === 'Enter' && handleEmailLogin()}
                                    />
                                </div>
                                <button onClick={handleEmailLogin} className={styles.primaryBtn} disabled={loading}>
                                    {loading ? <Loader2 size={18} className={styles.spin} /> : <>Sign In <ArrowRight size={16} /></>}
                                </button>
                            </>
                        )}

                        {/* Phone/OTP Form */}
                        {loginMode === 'phone' && (
                            <>
                                <div className={styles.field}>
                                    <label className={styles.label}><Phone size={14} /> Phone Number</label>
                                    <input
                                        type="tel"
                                        placeholder="+1234567890"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className={styles.input}
                                        autoFocus
                                    />
                                </div>
                                <button onClick={handleSendOTP} className={styles.primaryBtn} disabled={loading}>
                                    {loading ? <Loader2 size={18} className={styles.spin} /> : <>Send OTP <ArrowRight size={16} /></>}
                                </button>
                            </>
                        )}

                        <button onClick={() => { setStep('role'); setError(''); }} className={styles.backBtn}>
                            ← Change role
                        </button>

                        {/* Demo Credentials Hint */}
                        {loginMode === 'email' && (
                            <div className={styles.demoHint}>
                                <strong>Demo credentials:</strong><br />
                                {role === 'college_admin' ? 'admin@iith.edu / campus2026' : 'rahul@iith.edu / organizer123'}
                            </div>
                        )}
                    </div>
                )}

                {/* ─── Step 3: OTP Verify ─── */}
                {step === 'verify' && (
                    <div className={styles.stepContent}>
                        <h1 className={styles.title}>Verify OTP</h1>
                        <p className={styles.subtitle}>Enter the 6-digit code sent to {phone}</p>
                        <p className={styles.demoHint}>Demo OTP: <strong>123456</strong></p>

                        {error && (
                            <div className={styles.error}>
                                <AlertCircle size={14} /> {error}
                            </div>
                        )}

                        <div className={styles.otpRow}>
                            {otp.map((digit, i) => (
                                <input
                                    key={i}
                                    id={`otp-${i}`}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpInput(i, e.target.value)}
                                    className={styles.otpInput}
                                    autoFocus={i === 0}
                                />
                            ))}
                        </div>

                        <button onClick={handleVerifyOTP} className={styles.primaryBtn} disabled={loading}>
                            {loading ? <Loader2 size={18} className={styles.spin} /> : <>Verify <ArrowRight size={16} /></>}
                        </button>

                        <button onClick={() => setStep('credentials')} className={styles.backBtn}>
                            ← Back
                        </button>
                    </div>
                )}

                {/* ─── Step 4: Profile Setup ─── */}
                {step === 'profile' && (
                    <div className={styles.stepContent}>
                        <h1 className={styles.title}>Complete Your Profile</h1>
                        <p className={styles.subtitle}>Set up your Zentix profile</p>

                        {error && (
                            <div className={styles.error}>
                                <AlertCircle size={14} /> {error}
                            </div>
                        )}

                        <div className={styles.field}>
                            <label className={styles.label}><User size={14} /> Full Name</label>
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={styles.input}
                                autoFocus
                            />
                        </div>

                        <div className={styles.field}>
                            <label className={styles.label}><Mail size={14} /> Email</label>
                            <input
                                type="email"
                                placeholder="you@college.edu"
                                value={profileEmail}
                                onChange={(e) => setProfileEmail(e.target.value)}
                                className={styles.input}
                            />
                        </div>

                        {role === 'participant' && (
                            <>
                                <div className={styles.field}>
                                    <label className={styles.label}><User size={14} /> Register Number</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. 21BCS001"
                                        value={regNo}
                                        onChange={(e) => setRegNo(e.target.value)}
                                        className={styles.input}
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.label}><Phone size={14} /> Emergency Contact</label>
                                    <input
                                        type="tel"
                                        placeholder="Parent/Guardian Phone"
                                        value={emergencyPhone}
                                        onChange={(e) => setEmergencyPhone(e.target.value)}
                                        className={styles.input}
                                    />
                                </div>
                            </>
                        )}

                        <div className={styles.field}>
                            <label className={styles.label}><Building2 size={14} /> College</label>
                            <div className={styles.collegeGrid}>
                                {colleges.map((c) => (
                                    <button
                                        key={c.id}
                                        className={`${styles.collegeChip} ${college === String(c.id) ? styles.collegeChipActive : ''}`}
                                        style={{ borderColor: college === String(c.id) ? c.color : undefined }}
                                        onClick={() => setCollege(String(c.id))}
                                    >
                                        <span className={styles.collegeShort} style={{ background: c.color + '25', color: c.color }}>
                                            {c.short}
                                        </span>
                                        {c.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button onClick={handleProfileSetup} className={styles.primaryBtn} disabled={loading}>
                            {loading ? <Loader2 size={18} className={styles.spin} /> : <>Get Started <Sparkles size={16} /></>}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
