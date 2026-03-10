import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, Stethoscope, Activity, AlertTriangle,
    TrendingUp, Heart, Building2, LogOut, User, Menu, X, Cpu,
    Wifi, WifiOff, Volume2, Eye, Phone, Globe
} from 'lucide-react';
import { useState } from 'react';
import { useAccessibility } from './AccessibilityProvider';

const patientLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/symptoms', icon: Stethoscope, label: 'Symptom Check' },
    { to: '/health-trends', icon: TrendingUp, label: 'Health Trends' },
    { to: '/visualization', icon: Heart, label: '3D Health View' },
];

const adminLinks = [
    { to: '/admin', icon: Building2, label: 'Hospital Dashboard' },
];

const doctorLinks = [
    { to: '/doctor', icon: Activity, label: 'Doctor Panel' },
];

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { settings, updateSetting, isOnline, t } = useAccessibility();

    // Translated nav links
    const patientLinksT = [
        { to: '/dashboard', icon: LayoutDashboard, label: t('dashboard') },
        { to: '/symptoms', icon: Stethoscope, label: t('symptomCheck') },
        { to: '/health-trends', icon: TrendingUp, label: t('healthTrends') },
        { to: '/visualization', icon: Heart, label: t('healthView') },
    ];
    const adminLinksT = [{ to: '/admin', icon: Building2, label: t('dashboard') }];
    const doctorLinksT = [{ to: '/doctor', icon: Activity, label: t('dashboard') }];

    const links = user?.role === 'admin' ? adminLinksT : user?.role === 'doctor' ? doctorLinksT : patientLinksT;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex min-h-screen">
            {/* Sidebar */}
            <motion.aside
                initial={{ x: -280 }}
                animate={{ x: sidebarOpen ? 0 : -280 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed top-0 left-0 h-full w-[280px] z-40"
                style={{
                    background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)',
                    borderRight: '1px solid rgba(255,255,255,0.05)'
                }}
            >
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #2563EB, #14B8A6)' }}>
                            <Cpu size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-white font-bold text-lg">MedAI</h1>
                            <p className="text-slate-400 text-xs">Rural HealthTech</p>
                        </div>
                    </div>

                    <nav className="flex flex-col gap-1">
                        {links.map(({ to, icon: Icon, label }) => (
                            <NavLink
                                key={to}
                                to={to}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? 'active' : ''}`
                                }
                            >
                                <Icon size={20} />
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-700/50">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                            style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)' }}>
                            {user?.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div>
                            <p className="text-white text-sm font-medium">{user?.name}</p>
                            <p className="text-slate-400 text-xs capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout}
                        className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
                        <LogOut size={18} /> Sign Out
                    </button>

                    {/* Accessibility Controls */}
                    <div className="mt-4 pt-3 border-t border-slate-700/50">
                        <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-2">Accessibility</p>
                        <div className="space-y-1.5">
                            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                                <span className="flex items-center gap-1.5"><Eye size={12} /> Low Bandwidth</span>
                                <input type="checkbox" checked={settings.lowBandwidth}
                                    onChange={e => updateSetting('lowBandwidth', e.target.checked)}
                                    className="accent-teal-400 w-3.5 h-3.5" />
                            </label>
                            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                                <span className="flex items-center gap-1.5"><Volume2 size={12} /> Voice Guide</span>
                                <input type="checkbox" checked={settings.voiceGuidance}
                                    onChange={e => updateSetting('voiceGuidance', e.target.checked)}
                                    className="accent-teal-400 w-3.5 h-3.5" />
                            </label>
                            <div className="flex items-center justify-between text-xs text-slate-300">
                                <span className="flex items-center gap-1.5"><Globe size={12} /> Language</span>
                                <select value={settings.language}
                                    onChange={e => updateSetting('language', e.target.value)}
                                    className="bg-slate-700 text-white text-[10px] rounded px-1 py-0.5 border-0">
                                    <option value="en">English</option>
                                    <option value="hi">Hindi</option>
                                    <option value="te">Telugu</option>
                                </select>
                            </div>
                        </div>
                        <a href="tel:108" className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors">
                            <Phone size={12} /> Emergency 108
                        </a>
                    </div>
                </div>
            </motion.aside>

            {/* Main Content */}
            <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-[280px]' : 'ml-0'}`}>
                {/* Top Bar */}
                <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/70 border-b border-slate-200/50">
                    <div className="flex items-center justify-between px-6 py-3">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <div className="flex items-center gap-4">
                            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${isOnline ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                                <span className={`text-xs font-medium ${isOnline ? 'text-green-700' : 'text-red-700'}`}>
                                    {isOnline ? 'Online' : 'Offline'}
                                </span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
}
