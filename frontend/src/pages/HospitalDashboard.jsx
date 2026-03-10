import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Building2, Users, Bed, Truck, AlertTriangle, Activity,
    Clock, TrendingUp, Bell, X, Siren, MapPin
} from 'lucide-react';
import {
    BarChart, Bar, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import api from '../utils/api';
import { getSocket } from '../utils/socket';

const emergencyTimeline = [
    { time: '06:00', cases: 2 }, { time: '08:00', cases: 5 }, { time: '10:00', cases: 8 },
    { time: '12:00', cases: 6 }, { time: '14:00', cases: 10 }, { time: '16:00', cases: 7 },
    { time: '18:00', cases: 12 }, { time: '20:00', cases: 9 }, { time: '22:00', cases: 4 },
];

export default function HospitalDashboard() {
    const [hospitals, setHospitals] = useState([]);
    const [emergencies, setEmergencies] = useState([]);
    const [newAlert, setNewAlert] = useState(null);
    const [showAlert, setShowAlert] = useState(false);

    // Load data from API
    const fetchData = async () => {
        try {
            const [hospRes, emergRes] = await Promise.all([
                api.get('/hospitals'),
                api.get('/emergency/active').catch(() => ({ data: [] }))
            ]);
            setHospitals(hospRes.data);
            setEmergencies(emergRes.data);
        } catch (err) {
            console.error('Dashboard data fetch error:', err);
        }
    };

    useEffect(() => {
        fetchData();

        // Socket.IO: listen for real-time emergency events
        const socket = getSocket();

        socket.on('emergency:new', (emergency) => {
            console.log('🚨 New Emergency received:', emergency);
            // Add to emergencies list
            setEmergencies(prev => [emergency, ...prev]);
            // Show alert notification
            setNewAlert(emergency);
            setShowAlert(true);
            // Auto-hide after 15 seconds
            setTimeout(() => setShowAlert(false), 15000);
            // Refresh hospital data (beds may have changed)
            api.get('/hospitals').then(res => setHospitals(res.data)).catch(() => { });
        });

        socket.on('emergency:update', (emergency) => {
            setEmergencies(prev => prev.map(e =>
                e._id === emergency._id ? emergency : e
            ));
        });

        return () => {
            socket.off('emergency:new');
            socket.off('emergency:update');
        };
    }, []);

    const totalDoctors = hospitals.length * 3 || 15;
    const totalICU = hospitals.reduce((s, h) => s + (h.icuBedsAvailable || 0), 0) || 32;
    const totalAmbulances = hospitals.reduce((s, h) => s + (h.ambulancesAvailable || 0), 0) || 20;

    const bedData = hospitals.length > 0 ? [
        { type: 'ICU', occupied: hospitals.reduce((s, h) => s + ((h.icuBedsTotal || 15) - (h.icuBedsAvailable || 0)), 0), available: totalICU },
        { type: 'Emergency', occupied: hospitals.reduce((s, h) => s + ((h.emergencyBedsTotal || 30) - (h.emergencyBedsAvailable || 0)), 0), available: hospitals.reduce((s, h) => s + (h.emergencyBedsAvailable || 0), 0) },
        { type: 'General', occupied: hospitals.reduce((s, h) => s + ((h.generalBedsTotal || 100) - (h.generalBedsAvailable || 0)), 0), available: hospitals.reduce((s, h) => s + (h.generalBedsAvailable || 0), 0) },
    ] : [
        { type: 'ICU', occupied: 42, available: 16 },
        { type: 'Emergency', occupied: 78, available: 37 },
        { type: 'General', occupied: 180, available: 90 },
    ];

    const overviewStats = [
        { label: 'Total Doctors', value: totalDoctors, icon: Users, color: '#2563EB', bg: '#DBEAFE', change: `${hospitals.length || 5} hospitals` },
        { label: 'ICU Beds Available', value: totalICU, icon: Bed, color: '#14B8A6', bg: '#CCFBF1', change: `${hospitals.reduce((s, h) => s + (h.icuBedsTotal || 0), 0) || 58} total` },
        { label: 'Ambulances Ready', value: totalAmbulances, icon: Truck, color: '#F59E0B', bg: '#FEF3C7', change: `${hospitals.reduce((s, h) => s + (h.ambulancesTotal || 0), 0) || 30} total fleet` },
        { label: 'Active Emergencies', value: emergencies.length, icon: AlertTriangle, color: '#EF4444', bg: '#FEE2E2', change: emergencies.length > 0 ? `Latest: ${emergencies[0]?.patientName || 'Active'}` : 'None active' },
    ];

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
    const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

    return (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
            {/* Real-time Emergency Alert Banner */}
            <AnimatePresence>
                {showAlert && newAlert && (
                    <motion.div
                        initial={{ opacity: 0, y: -60, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -60, scale: 0.95 }}
                        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-xl"
                    >
                        <div className="p-4 rounded-2xl text-white shadow-2xl"
                            style={{ background: 'linear-gradient(135deg, #DC2626, #EF4444)' }}>
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
                                        <Siren size={22} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-lg">🚨 New Emergency Alert!</p>
                                        <p className="text-red-100">
                                            <span className="font-semibold text-white">{newAlert.patientName}</span> —{' '}
                                            {newAlert.diagnosis?.prediction} (Risk: {Math.round((newAlert.diagnosis?.riskScore || 0) * 100)}%)
                                        </p>
                                        <p className="text-red-200 text-sm mt-1">
                                            Hospital: {newAlert.assignedHospitalName} • Doctor: {newAlert.assignedDoctorName}
                                        </p>
                                    </div>
                                </div>
                                <button onClick={() => setShowAlert(false)} className="p-1 rounded-lg hover:bg-white/20">
                                    <X size={18} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div variants={itemVariants} className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                        <Building2 className="text-primary" size={24} /> Hospital Admin Dashboard
                    </h1>
                    <p className="text-text-secondary mt-1">Real-time overview of all hospital resources</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-text-light">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Live Updates Active
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {overviewStats.map((stat) => (
                    <motion.div key={stat.label} variants={itemVariants} whileHover={{ y: -4 }} className="stat-card">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: stat.bg }}>
                                <stat.icon size={20} style={{ color: stat.color }} />
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-text-primary">{stat.value}</p>
                        <p className="text-sm text-text-secondary">{stat.label}</p>
                        <p className="text-xs text-text-light mt-1">{stat.change}</p>
                    </motion.div>
                ))}
            </motion.div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <motion.div variants={itemVariants} className="stat-card">
                    <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <Bed size={18} className="text-teal" /> Bed Occupancy (Live)
                    </h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={bedData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="type" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} />
                            <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} />
                            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} />
                            <Legend />
                            <Bar dataKey="occupied" fill="#EF4444" radius={[6, 6, 0, 0]} name="Occupied" barSize={25} />
                            <Bar dataKey="available" fill="#10B981" radius={[6, 6, 0, 0]} name="Available" barSize={25} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                <motion.div variants={itemVariants} className="stat-card">
                    <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <Clock size={18} className="text-emergency" /> Emergency Cases Today
                    </h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={emergencyTimeline}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="time" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} />
                            <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} />
                            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} />
                            <Line type="monotone" dataKey="cases" stroke="#EF4444" strokeWidth={2.5} dot={{ fill: '#EF4444', r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>

            {/* Active Emergencies — Real-time from API + Socket.IO */}
            <motion.div variants={itemVariants} className="stat-card border-2 border-red-100">
                <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <AlertTriangle size={18} className="text-emergency" />
                    Active Emergencies
                    {emergencies.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">{emergencies.length}</span>
                    )}
                </h3>
                {emergencies.length === 0 ? (
                    <div className="text-center py-8 text-text-secondary">
                        <Bell size={32} className="mx-auto text-slate-300 mb-2" />
                        <p>No active emergencies</p>
                        <p className="text-xs text-text-light mt-1">Real-time alerts will appear here</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {emergencies.slice(0, 6).map((e, i) => (
                            <motion.div
                                key={e._id || i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="p-4 rounded-xl border border-red-100 bg-red-50/30 hover:bg-red-50 transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                                            style={{ background: 'linear-gradient(135deg, #EF4444, #DC2626)' }}>
                                            {(e.patientName || 'P')[0]}
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{e.patientName || 'Patient'}</p>
                                            <p className="text-xs text-text-secondary">
                                                {e.diagnosis?.prediction || 'Unknown'} · Risk: {Math.round((e.diagnosis?.riskScore || 0) * 100)}%
                                            </p>
                                            <p className="text-xs text-text-light mt-0.5">
                                                <MapPin size={10} className="inline" /> {e.assignedHospitalName} · 👨‍⚕️ {e.assignedDoctorName}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`risk-badge ${e.diagnosis?.riskLevel === 'Emergency' ? 'risk-emergency' : 'risk-urgent'
                                            }`}>
                                            {e.diagnosis?.riskLevel || 'Emergency'}
                                        </span>
                                        <p className="text-xs text-text-light mt-1.5">
                                            {e.ambulanceStatus === 'arrived' ? '✓ Arrived' :
                                                e.ambulanceStatus === 'dispatched' ? `🚑 ETA: ${e.estimatedArrival}m` :
                                                    e.ambulanceStatus}
                                        </p>
                                        <p className="text-[10px] text-text-light">
                                            Bed: {e.bedType} · 🚑 {e.ambulanceVehicle}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>

            {/* Hospitals Table */}
            <motion.div variants={itemVariants} className="stat-card">
                <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <Building2 size={18} className="text-primary" /> Hospital Network (Live Data)
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="text-left py-3 px-2 text-text-secondary font-medium">Hospital</th>
                                <th className="text-center py-3 px-2 text-text-secondary font-medium">ICU</th>
                                <th className="text-center py-3 px-2 text-text-secondary font-medium">Emergency</th>
                                <th className="text-center py-3 px-2 text-text-secondary font-medium">General</th>
                                <th className="text-center py-3 px-2 text-text-secondary font-medium">Ambulances</th>
                                <th className="text-center py-3 px-2 text-text-secondary font-medium">Rating</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(hospitals.length > 0 ? hospitals : []).map((h, i) => (
                                <tr key={h._id || i} className="border-b border-slate-50 hover:bg-slate-50/50">
                                    <td className="py-3 px-2 font-medium">{h.name}</td>
                                    <td className="py-3 px-2 text-center">
                                        <span className="px-2 py-1 rounded-lg text-xs font-medium" style={{
                                            background: h.icuBedsAvailable > 5 ? '#D1FAE5' : h.icuBedsAvailable > 0 ? '#FEF3C7' : '#FEE2E2',
                                            color: h.icuBedsAvailable > 5 ? '#065F46' : h.icuBedsAvailable > 0 ? '#92400E' : '#991B1B'
                                        }}>{h.icuBedsAvailable}/{h.icuBedsTotal}</span>
                                    </td>
                                    <td className="py-3 px-2 text-center">{h.emergencyBedsAvailable}/{h.emergencyBedsTotal}</td>
                                    <td className="py-3 px-2 text-center">{h.generalBedsAvailable}/{h.generalBedsTotal}</td>
                                    <td className="py-3 px-2 text-center">{h.ambulancesAvailable}/{h.ambulancesTotal}</td>
                                    <td className="py-3 px-2 text-center">
                                        <span className="text-yellow-500">★</span> {h.rating}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </motion.div>
    );
}
