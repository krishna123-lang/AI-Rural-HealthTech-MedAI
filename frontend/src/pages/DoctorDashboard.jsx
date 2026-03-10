import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Stethoscope, Users, AlertTriangle, Clock, CheckCircle,
    ChevronRight, Activity, FileText, Bell, Siren, X, MapPin
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../utils/api';
import { getSocket } from '../utils/socket';

const weeklyStats = [
    { day: 'Mon', emergency: 4, urgent: 6, routine: 12 },
    { day: 'Tue', emergency: 3, urgent: 8, routine: 15 },
    { day: 'Wed', emergency: 6, urgent: 5, routine: 10 },
    { day: 'Thu', emergency: 2, urgent: 7, routine: 14 },
    { day: 'Fri', emergency: 5, urgent: 9, routine: 11 },
    { day: 'Sat', emergency: 7, urgent: 4, routine: 8 },
    { day: 'Sun', emergency: 3, urgent: 6, routine: 9 },
];

export default function DoctorDashboard() {
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [emergencies, setEmergencies] = useState([]);
    const [newAlert, setNewAlert] = useState(null);
    const [showAlert, setShowAlert] = useState(false);

    // Load emergencies from API
    const fetchEmergencies = async () => {
        try {
            const res = await api.get('/emergency/active');
            setEmergencies(res.data);
        } catch (err) {
            console.error('Failed to fetch emergencies:', err);
        }
    };

    useEffect(() => {
        fetchEmergencies();

        // Socket.IO: listen for real-time emergency events
        const socket = getSocket();

        socket.on('emergency:new', (emergency) => {
            console.log('🚨 Doctor Panel — New Emergency:', emergency);
            // Add to top of list
            setEmergencies(prev => [emergency, ...prev]);
            // Show alert banner
            setNewAlert(emergency);
            setShowAlert(true);
            setTimeout(() => setShowAlert(false), 15000);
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

    // Fix doctor name — avoid double "Dr." prefix
    const formatDoctorName = (name) => {
        if (!name) return 'Pending';
        return name.startsWith('Dr.') ? name : `Dr. ${name}`;
    };

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
    const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

    const emergencyCount = emergencies.filter(e => e.diagnosis?.riskLevel === 'Emergency').length;
    const urgentCount = emergencies.filter(e => e.diagnosis?.riskLevel === 'Urgent').length;

    const stats = [
        { label: 'Active Cases', value: emergencies.length, icon: Users, color: '#2563EB', bg: '#DBEAFE' },
        { label: 'Emergency Cases', value: emergencyCount, icon: AlertTriangle, color: '#EF4444', bg: '#FEE2E2' },
        { label: 'Urgent Cases', value: urgentCount, icon: Clock, color: '#F59E0B', bg: '#FEF3C7' },
        { label: 'Resolved Today', value: Math.max(0, 12 - emergencies.length), icon: CheckCircle, color: '#10B981', bg: '#D1FAE5' },
    ];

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
                                        <p className="font-bold text-lg">🚨 New Emergency Patient!</p>
                                        <p className="text-red-100">
                                            <span className="font-semibold text-white">{newAlert.patientName}</span> —{' '}
                                            {newAlert.diagnosis?.prediction} (Risk: {Math.round((newAlert.diagnosis?.riskScore || 0) * 100)}%)
                                        </p>
                                        <p className="text-red-200 text-sm mt-1">
                                            Assigned: {formatDoctorName(newAlert.assignedDoctorName)} • {newAlert.bedType} Bed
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
                        <Stethoscope className="text-teal" size={24} /> Doctor Panel
                    </h1>
                    <p className="text-text-secondary mt-1">Manage your patients and emergency cases</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-text-light">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Live Updates Active
                </div>
            </motion.div>

            {/* Stats */}
            <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <motion.div key={stat.label} variants={itemVariants} whileHover={{ y: -4 }} className="stat-card">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: stat.bg }}>
                            <stat.icon size={20} style={{ color: stat.color }} />
                        </div>
                        <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
                        <p className="text-sm text-text-secondary">{stat.label}</p>
                    </motion.div>
                ))}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Patient Queue — Real emergencies from API */}
                <motion.div variants={itemVariants} className="lg:col-span-2 stat-card">
                    <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <Users size={18} className="text-primary" /> Patient Queue (Live)
                        {emergencies.length > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-primary text-xs font-bold">{emergencies.length}</span>
                        )}
                    </h3>

                    {emergencies.length === 0 ? (
                        <div className="text-center py-10 text-text-secondary">
                            <Bell size={40} className="mx-auto text-slate-300 mb-3" />
                            <p className="font-medium">No active patients</p>
                            <p className="text-sm text-text-light mt-1">New emergencies will appear here in real-time</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {emergencies.map((patient, idx) => (
                                <motion.div
                                    key={patient._id || idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    whileHover={{ x: 4 }}
                                    onClick={() => setSelectedPatient(selectedPatient?._id === patient._id ? null : patient)}
                                    className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedPatient?._id === patient._id ? 'border-primary bg-blue-50/50' : 'border-slate-100 hover:border-primary/20'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                                                style={{
                                                    background: patient.diagnosis?.riskLevel === 'Emergency' ? 'linear-gradient(135deg, #EF4444, #DC2626)' :
                                                        patient.diagnosis?.riskLevel === 'Urgent' ? 'linear-gradient(135deg, #F59E0B, #D97706)' :
                                                            'linear-gradient(135deg, #10B981, #059669)'
                                                }}>
                                                {(patient.patientName || 'P')[0]}
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{patient.patientName || 'Patient'}</p>
                                                <p className="text-xs text-text-secondary">{patient.diagnosis?.prediction || 'Pending'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`risk-badge ${patient.diagnosis?.riskLevel === 'Emergency' ? 'risk-emergency' :
                                                    patient.diagnosis?.riskLevel === 'Urgent' ? 'risk-urgent' : 'risk-routine'
                                                }`}>
                                                {patient.diagnosis?.riskLevel || 'Unknown'}
                                            </span>
                                            <span className="text-xs text-text-light">
                                                {patient.createdAt ? new Date(patient.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                            </span>
                                            <ChevronRight size={16} className="text-text-light" />
                                        </div>
                                    </div>

                                    {/* Expanded Details */}
                                    <AnimatePresence>
                                        {selectedPatient?._id === patient._id && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="mt-4 pt-4 border-t border-slate-100"
                                            >
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                                                    <div className="text-center p-2.5 bg-slate-50 rounded-lg">
                                                        <p className="text-xs text-text-light">Risk Score</p>
                                                        <p className="font-bold text-sm text-emergency">{Math.round((patient.diagnosis?.riskScore || 0) * 100)}%</p>
                                                    </div>
                                                    <div className="text-center p-2.5 bg-slate-50 rounded-lg">
                                                        <p className="text-xs text-text-light">Bed Type</p>
                                                        <p className="font-bold text-sm">{patient.bedType || 'N/A'}</p>
                                                    </div>
                                                    <div className="text-center p-2.5 bg-slate-50 rounded-lg">
                                                        <p className="text-xs text-text-light">🚑 Ambulance</p>
                                                        <p className="font-bold text-sm">{patient.ambulanceVehicle || 'N/A'}</p>
                                                    </div>
                                                    <div className="text-center p-2.5 bg-slate-50 rounded-lg">
                                                        <p className="text-xs text-text-light">ETA</p>
                                                        <p className="font-bold text-sm">{patient.estimatedArrival || '—'} min</p>
                                                    </div>
                                                </div>
                                                <div className="text-xs text-text-secondary mb-3">
                                                    <p><MapPin size={10} className="inline" /> Hospital: <span className="font-medium">{patient.assignedHospitalName}</span></p>
                                                    <p>👨‍⚕️ Doctor: <span className="font-medium">{formatDoctorName(patient.assignedDoctorName)}</span></p>
                                                    <p>🚑 Status: <span className="font-medium capitalize">{patient.ambulanceStatus}</span></p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            api.put(`/emergency/${patient._id}/status`, { status: 'in-progress' })
                                                                .then(() => fetchEmergencies())
                                                                .catch(err => console.error(err));
                                                        }}
                                                        className="btn-primary text-xs py-2 px-3"
                                                    >
                                                        <CheckCircle size={14} /> Accept Case
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            api.put(`/emergency/${patient._id}/status`, { status: 'resolved', ambulanceStatus: 'arrived' })
                                                                .then(() => fetchEmergencies())
                                                                .catch(err => console.error(err));
                                                        }}
                                                        className="px-3 py-2 rounded-lg bg-green-50 text-xs font-medium text-green-700 hover:bg-green-100 transition-colors flex items-center gap-1"
                                                    >
                                                        <CheckCircle size={14} /> Mark Resolved
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </motion.div>

                {/* Weekly Case Distribution Chart */}
                <motion.div variants={itemVariants} className="stat-card">
                    <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <Activity size={18} className="text-teal" /> Weekly Cases
                    </h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={weeklyStats}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                            <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} />
                            <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} />
                            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }} />
                            <Legend />
                            <Bar dataKey="emergency" stackId="a" fill="#EF4444" name="Emergency" />
                            <Bar dataKey="urgent" stackId="a" fill="#F59E0B" name="Urgent" />
                            <Bar dataKey="routine" stackId="a" fill="#10B981" name="Routine" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>

            {/* Emergency Alerts Section */}
            {emergencyCount > 0 && (
                <motion.div variants={itemVariants} className="stat-card border-2 border-red-100">
                    <h3 className="font-semibold text-emergency mb-4 flex items-center gap-2">
                        <AlertTriangle size={18} /> Critical Emergency Alerts
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">{emergencyCount}</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {emergencies.filter(p => p.diagnosis?.riskLevel === 'Emergency').map((p, i) => (
                            <div key={p._id || i} className="p-4 rounded-xl bg-red-50 border border-red-100">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-red-800">{p.patientName}</p>
                                        <p className="text-sm text-red-600">{p.diagnosis?.prediction} — Risk: {Math.round((p.diagnosis?.riskScore || 0) * 100)}%</p>
                                        <p className="text-xs text-red-400 mt-1">{p.assignedHospitalName} • {formatDoctorName(p.assignedDoctorName)}</p>
                                    </div>
                                    <button
                                        onClick={() => api.put(`/emergency/${p._id}/status`, { status: 'in-progress' }).then(() => fetchEmergencies())}
                                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors"
                                    >
                                        Respond
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
