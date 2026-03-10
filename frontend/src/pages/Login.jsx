import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Heart, Mail, Lock, ArrowRight, Cpu } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const user = await login(email, password);
            switch (user.role) {
                case 'admin': navigate('/admin'); break;
                case 'doctor': navigate('/doctor'); break;
                default: navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const demoLogin = async (role) => {
        const creds = {
            patient: { email: 'patient@demo.com', password: 'password123' },
            doctor: { email: 'doctor@demo.com', password: 'password123' },
            admin: { email: 'admin@demo.com', password: 'password123' }
        };
        setEmail(creds[role].email);
        setPassword(creds[role].password);
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4"
            style={{ background: 'linear-gradient(135deg, #EEF2FF 0%, #F0F7FF 30%, #F0FDFA 70%, #EEF2FF 100%)' }}>

            {/* Decorative Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-20"
                    style={{ background: 'radial-gradient(circle, #2563EB, transparent)' }}></div>
                <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-15"
                    style={{ background: 'radial-gradient(circle, #14B8A6, transparent)' }}></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-md relative"
            >
                {/* Logo */}
                <div className="text-center mb-8">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                        className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4"
                        style={{ background: 'linear-gradient(135deg, #2563EB, #14B8A6)' }}
                    >
                        <Cpu size={32} className="text-white" />
                    </motion.div>
                    <h1 className="text-3xl font-bold gradient-text">MedAI Platform</h1>
                    <p className="text-text-secondary mt-2">AI-Powered Rural HealthTech</p>
                </div>

                {/* Card */}
                <div className="glass-card p-8">
                    <h2 className="text-xl font-semibold mb-6 text-center">Sign in to your account</h2>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
                        >
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Email</label>
                            <div className="relative">
                                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="input-field pl-10"
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Password</label>
                            <div className="relative">
                                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input-field pl-10"
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full justify-center"
                        >
                            {loading ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                            ) : (
                                <>Sign In <ArrowRight size={18} /></>
                            )}
                        </button>
                    </form>

                    {/* Demo Accounts */}
                    <div className="mt-6 pt-6 border-t border-slate-100">
                        <p className="text-xs text-text-secondary text-center mb-3">Quick Demo Access</p>
                        <div className="grid grid-cols-3 gap-2">
                            {['patient', 'doctor', 'admin'].map((role) => (
                                <button
                                    key={role}
                                    onClick={() => demoLogin(role)}
                                    className="px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all hover:scale-105"
                                    style={{
                                        background: role === 'patient' ? '#EEF2FF' : role === 'doctor' ? '#F0FDFA' : '#FEF3C7',
                                        color: role === 'patient' ? '#2563EB' : role === 'doctor' ? '#0D9488' : '#92400E'
                                    }}
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                    </div>

                    <p className="text-center text-sm text-text-secondary mt-6">
                        Don&apos;t have an account?{' '}
                        <Link to="/register" className="text-primary font-medium hover:underline">Sign up</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
