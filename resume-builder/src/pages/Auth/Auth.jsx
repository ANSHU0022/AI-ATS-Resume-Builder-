import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AuthArt from './AuthArt.jsx';
import './Auth.css';

const MotionDiv = motion.div;
const TEXT = {
    login: { title: 'Welcome back', lead: 'Sign in to open your saved resume.', button: 'Sign in' },
    signup: { title: 'Create your account', lead: 'Save your resume and open it anywhere.', button: 'Sign up' },
    reset: { title: 'Reset your password', lead: 'We will email you a reset link.', button: 'Send reset link' },
};

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();
    const reduce = useReducedMotion();
    const mode = isForgotPassword ? 'reset' : isLogin ? 'login' : 'signup';

    const handleAuth = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);

        try {
            if (isForgotPassword) {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: window.location.origin,
                });
                if (error) throw error;
                setErrorMsg('Success! Check your email for a password reset link.');
            } else if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                navigate('/');
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName,
                        }
                    }
                });
                if (error) throw error;
                setIsLogin(true);
                setPassword('');
                setErrorMsg('Success! Your account has been created. Please log in.');
            }
        } catch (error) {
            setErrorMsg(error.message || 'An error occurred during authentication.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="au-page">
            <section className="au-side">
                <Link className="au-logo" to="/" aria-label="ATSForge home"><img src="/atsforge-logo.svg" alt="ATSForge" /></Link>

                <MotionDiv key={mode} className="au-box" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                    <h1>{TEXT[mode].title}</h1>
                    <p className="au-lead">{TEXT[mode].lead}</p>

                    {errorMsg && <div className={`au-note${errorMsg.startsWith('Success') ? ' is-good' : ''}`} role="alert">{errorMsg}</div>}

                    <form className="au-form" onSubmit={handleAuth}>
                        {mode === 'signup' && (
                            <label className="au-field">
                                <span>Full name</span>
                                <input type="text" name="name" autoComplete="name" placeholder="Enter your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                            </label>
                        )}

                        <label className="au-field">
                            <span>Email</span>
                            <input type="email" name="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </label>

                        {mode !== 'reset' && (
                            <div className="au-field">
                                <div className="au-field-head">
                                    <label htmlFor="au-password">Password</label>
                                    {mode === 'login' && <button type="button" className="au-link" onClick={() => { setIsForgotPassword(true); setErrorMsg(''); }}>Forgot password?</button>}
                                </div>
                                <div className="au-password">
                                    <input id="au-password" type={showPassword ? 'text' : 'password'} name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                                        placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                                {showPassword ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" /></svg>
                            ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                            )}
                                    </button>
                                </div>
                            </div>
                        )}

                        <button type="submit" className="au-submit" disabled={loading}>{loading ? 'Working...' : TEXT[mode].button}</button>
                    </form>

                    <p className="au-switch">
                        {mode === 'reset' ? (
                            <button type="button" className="au-link" onClick={() => { setIsForgotPassword(false); setErrorMsg(''); }}>Back to log in</button>
                        ) : (
                            <>
                                {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                                <button type="button" className="au-link" onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); }}>{isLogin ? 'Sign up' : 'Log in'}</button>
                            </>
                        )}
                    </p>
                </MotionDiv>
            </section>

            <AuthArt />
        </main>
    );
}
