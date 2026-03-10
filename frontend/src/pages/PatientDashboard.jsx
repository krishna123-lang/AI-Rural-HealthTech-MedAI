import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
    Heart, Activity, Thermometer, Wind, AlertTriangle,
    Stethoscope, TrendingUp, Clock, ChevronRight
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';

const mockVitalsHistory = [
    { date: 'Mon', heartRate: 72, bp: 120, temp: 36.8, spo2: 98 },
    { date: 'Tue', heartRate: 75, bp: 118, temp: 36.9, spo2: 97 },
    { date: 'Wed', heartRate: 78, bp: 125, temp: 37.1, spo2: 98 },
    { date: 'Thu', heartRate: 71, bp: 122, temp: 36.7, spo2: 99 },
    { date: 'Fri', heartRate: 74, bp: 119, temp: 36.8, spo2: 97 },
    { date: 'Sat', heartRate: 76, bp: 121, temp: 37.0, spo2: 98 },
    { date: 'Sun', heartRate: 73, bp: 120, temp: 36.9, spo2: 98 },
];

export default function PatientDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [recentDiagnosis, setRecentDiagnosis] = useState(null);

    useEffect(() => {
        api.get('/diagnosis/history').then(res => {
            if (res.data.length > 0) setRecentDiagnosis(res.data[0]);
        }).catch(() => { });
    }, []);

    const stats = [
        { label: 'Heart Rate', value: '74', unit: 'BPM', icon: Heart, color: '#EF4444', bg: '#FEE2E2' },
        { label: 'Blood Pressure', value: '120/80', unit: 'mmHg', icon: Activity, color: '#2563EB', bg: '#DBEAFE' },
        { label: 'Temperature', value: '36.9', unit: '°C', icon: Thermometer, color: '#F59E0B', bg: '#FEF3C7' },
        { label: 'SpO2', value: '98', unit: '%', icon: Wind, color: '#14B8A6', bg: '#CCFBF1' },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };
    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
            {/* Welcome Header */}
            <motion.div variants={itemVariants} className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">
                        Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
                    </h1>
                    <p className="text-text-secondary mt-1">Here's your health overview for today</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/symptoms')}
                    className="btn-primary"
                >
                    <Stethoscope size={18} /> Check Symptoms
                </motion.button>
            </motion.div>

            {/* Emergency Button */}
            <motion.div variants={itemVariants}>
                <button
                    onClick={() => navigate('/symptoms')}
                    className="btn-emergency w-full justify-center"
                >
                    <AlertTriangle size={24} />
                    EMERGENCY SOS — Get Immediate Help
                </button>
            </motion.div>

            {/* Stats Grid */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        variants={itemVariants}
                        whileHover={{ y: -4 }}
                        className="stat-card"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: stat.bg }}>
                                <stat.icon size={20} style={{ color: stat.color }} />
                            </div>
                            <span className="text-xs font-medium text-text-light">Today</span>
                        </div>
                        <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
                        <p className="text-sm text-text-secondary">{stat.label} <span className="text-text-light">({stat.unit})</span></p>
                    </motion.div>
                ))}
            </motion.div>

            {/* Charts & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Heart Rate Chart */}
                <motion.div variants={itemVariants} className="lg:col-span-2 stat-card">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-text-primary">Heart Rate Trend</h3>
                        <span className="text-xs text-text-light">Last 7 days</span>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={mockVitalsHistory}>
                            <defs>
                                <linearGradient id="heartGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} />
                            <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} domain={[60, 90]} />
                            <Tooltip
                                contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                            />
                            <Area type="monotone" dataKey="heartRate" stroke="#EF4444" strokeWidth={2.5} fill="url(#heartGrad)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Recent Diagnosis */}
                <motion.div variants={itemVariants} className="stat-card">
                    <h3 className="font-semibold text-text-primary mb-4">Latest Health Check</h3>
                    {recentDiagnosis ? (
                        <div className="space-y-4">
                            <div className="p-3 rounded-xl" style={{
                                background: recentDiagnosis.riskLevel === 'Emergency' ? '#FEE2E2' :
                                    recentDiagnosis.riskLevel === 'Urgent' ? '#FEF3C7' : '#D1FAE5'
                            }}>
                                <p className="text-sm font-medium">{recentDiagnosis.prediction}</p>
                                <p className="text-xs mt-1 opacity-75">Risk: {(recentDiagnosis.riskScore * 100).toFixed(0)}%</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock size={14} className="text-text-light" />
                                <span className="text-xs text-text-secondary">
                                    {new Date(recentDiagnosis.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            <button
                                onClick={() => navigate(`/diagnosis/${recentDiagnosis._id}`)}
                                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-slate-50 text-sm font-medium text-primary hover:bg-primary hover:text-white transition-all"
                            >
                                View Details <ChevronRight size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="text-center py-6">
                            <Stethoscope size={40} className="mx-auto text-slate-300 mb-3" />
                            <p className="text-sm text-text-secondary">No health checks yet</p>
                            <button onClick={() => navigate('/symptoms')}
                                className="mt-3 text-sm text-primary font-medium hover:underline">
                                Start your first check
                            </button>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Health Status */}
            <motion.div variants={itemVariants} className="stat-card">
                <h3 className="font-semibold text-text-primary mb-4">Overall Health Status</h3>
                <div className="flex items-center gap-6">
                    <div className="relative w-24 h-24">
                        <svg className="transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#F1F5F9" strokeWidth="8" />
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#10B981" strokeWidth="8"
                                strokeDasharray={`${2 * Math.PI * 40 * 0.85} ${2 * Math.PI * 40}`}
                                strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xl font-bold text-success">85%</span>
                        </div>
                    </div>
                    <div>
                        <p className="text-lg font-semibold text-text-primary">Good Health</p>
                        <p className="text-sm text-text-secondary">Your vitals are within normal range</p>
                        <div className="flex gap-2 mt-2">
                            <span className="risk-badge risk-routine">Normal</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}
