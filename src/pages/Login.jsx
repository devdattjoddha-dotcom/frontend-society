import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, LogIn, Loader2, Home, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Flow states: 'login' | 'forgot' | 'reset'
    const [view, setView] = useState('login');

    // Forgot / Reset Password states
    const [forgotEmail, setForgotEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [forgotLoading, setForgotLoading] = useState(false);
    const [forgotError, setForgotError] = useState('');

    const { login, user } = useAuth();
    const navigate = useNavigate();

    React.useEffect(() => {
        if (user) {
            if (user.role === 'ROLE_ADMIN') navigate('/admin/dashboard');
            else if (user.role === 'ROLE_CHAIRMAN') navigate('/chairman/dashboard');
            else navigate('/member/dashboard');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMessage('');

        try {
            const data = await login(email, password);
            const role = data.role;
            if (role === 'ROLE_ADMIN') navigate('/admin/dashboard');
            else if (role === 'ROLE_CHAIRMAN') navigate('/chairman/dashboard');
            else navigate('/member/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyEmail = async (e) => {
        e.preventDefault();
        setForgotLoading(true);
        setForgotError('');

        try {
            const res = await api.post('/auth/verify-email', { email: forgotEmail });
            if (res.data.exists) {
                // Email exists, proceed to reset password view
                setView('reset');
                setForgotError('');
            } else {
                setForgotError('Email address not found in our records.');
            }
        } catch (err) {
            setForgotError('Failed to verify email. Please try again.');
        } finally {
            setForgotLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setForgotLoading(true);
        setForgotError('');

        if (newPassword.length < 6) {
            setForgotError('Password must be at least 6 characters long.');
            setForgotLoading(false);
            return;
        }

        if (newPassword !== confirmPassword) {
            setForgotError('Passwords do not match.');
            setForgotLoading(false);
            return;
        }

        try {
            const res = await api.post('/auth/reset-password', {
                email: forgotEmail,
                newPassword: newPassword
            });
            // Go back to login and show success
            setView('login');
            setEmail(forgotEmail);
            setPassword('');
            setSuccessMessage(res.data || 'Password updated successfully. Please log in.');
            setForgotEmail('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setForgotError(err.response?.data?.message || 'Failed to reset password. Please try again.');
        } finally {
            setForgotLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            {/* Soft Background Accents */}
            <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-indigo-100/50 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-blue-50 rounded-full blur-[120px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-sm relative"
            >
                <div className="bg-white p-8 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white relative overflow-hidden">

                    <AnimatePresence mode="wait">
                        {view === 'login' && (
                            /* ===== LOGIN FORM ===== */
                            <motion.div
                                key="login"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.2 }}
                            >
                                <div className="text-center mb-10">
                                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 mb-6 shadow-xl shadow-indigo-200">
                                        <Home className="text-white w-7 h-7" />
                                    </div>
                                    <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Society Portal</h1>
                                    <p className="text-slate-500 text-sm">Welcome back! Please sign in.</p>
                                </div>

                                {successMessage && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="mb-6 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs text-center font-medium"
                                    >
                                        {successMessage}
                                    </motion.div>
                                )}

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="mb-6 p-3 rounded-xl bg-red-50 border border-red-100 text-red-500 text-xs text-center font-medium"
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Email</label>
                                        <div className="relative group">
                                            <input
                                                type="email"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="name@email.com"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="flex justify-between items-center px-1">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Password</label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setView('forgot');
                                                    setForgotEmail(email);
                                                    setForgotError('');
                                                    setSuccessMessage('');
                                                }}
                                                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                                            >
                                                Forgot?
                                            </button>
                                        </div>
                                        <div className="relative group">
                                            <input
                                                type="password"
                                                required
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        disabled={loading}
                                        type="submit"
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                Continue
                                                <LogIn className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="mt-8 text-center">
                                    <p className="text-slate-500 text-sm">
                                        New here?{' '}
                                        <button
                                            onClick={() => navigate('/register')}
                                            className="text-indigo-600 hover:text-indigo-700 font-bold"
                                        >
                                            Create Account
                                        </button>
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {view === 'forgot' && (
                            /* ===== FORGOT PASSWORD (VERIFY EMAIL) FORM ===== */
                            <motion.div
                                key="forgot"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                            >
                                <div className="text-center mb-10">
                                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-orange-500 mb-6 shadow-xl shadow-orange-200">
                                        <Mail className="text-white w-7 h-7" />
                                    </div>
                                    <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Find Account</h1>
                                    <p className="text-slate-500 text-sm">Enter your email to verify your account.</p>
                                </div>

                                {forgotError && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="mb-6 p-3 rounded-xl bg-red-50 border border-red-100 text-red-500 text-xs text-center font-medium"
                                    >
                                        {forgotError}
                                    </motion.div>
                                )}

                                <form onSubmit={handleVerifyEmail} className="space-y-6">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Email Address</label>
                                        <div className="relative group">
                                            <input
                                                type="email"
                                                required
                                                value={forgotEmail}
                                                onChange={(e) => setForgotEmail(e.target.value)}
                                                placeholder="name@email.com"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        disabled={forgotLoading}
                                        type="submit"
                                        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-200 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
                                    >
                                        {forgotLoading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                Verify Email
                                                <Send className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="mt-8 text-center">
                                    <button
                                        onClick={() => {
                                            setView('login');
                                            setForgotError('');
                                        }}
                                        className="text-indigo-600 hover:text-indigo-700 font-bold text-sm inline-flex items-center gap-1"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Back to Login
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {view === 'reset' && (
                            /* ===== RESET PASSWORD FORM ===== */
                            <motion.div
                                key="reset"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                            >
                                <div className="text-center mb-10">
                                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500 mb-6 shadow-xl shadow-indigo-200">
                                        <Lock className="text-white w-7 h-7" />
                                    </div>
                                    <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Update Password</h1>
                                    <p className="text-slate-500 text-sm">Enter your new password below.</p>
                                </div>

                                {forgotError && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="mb-6 p-3 rounded-xl bg-red-50 border border-red-100 text-red-500 text-xs text-center font-medium"
                                    >
                                        {forgotError}
                                    </motion.div>
                                )}

                                <form onSubmit={handleResetPassword} className="space-y-6">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">New Password</label>
                                        <div className="relative group">
                                            <input
                                                type="password"
                                                required
                                                minLength={6}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Confirm Password</label>
                                        <div className="relative group">
                                            <input
                                                type="password"
                                                required
                                                minLength={6}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        disabled={forgotLoading}
                                        type="submit"
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
                                    >
                                        {forgotLoading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                Update Password
                                                <CheckCircle className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="mt-8 text-center">
                                    <button
                                        onClick={() => {
                                            setView('login');
                                            setForgotError('');
                                        }}
                                        className="text-indigo-600 hover:text-indigo-700 font-bold text-sm inline-flex items-center gap-1"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Cancel & Back to Login
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
