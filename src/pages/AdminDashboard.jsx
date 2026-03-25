import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Receipt, AlertCircle, TrendingUp, TrendingDown, DollarSign, Building2 } from 'lucide-react';
import InquiryManagement from '../components/InquiryManagement';
import ListingApproval from '../components/ListingApproval';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [statsData, setStatsData] = useState({
        members: 0,
        collection: 0,
        issues: 0,
        pending: 0
    });
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [hoveredBar, setHoveredBar] = useState(null);
    const [chartData, setChartData] = useState(
        [10, 10, 10, 10, 10, 10, 10].map((h, i) => ({
            label: ['M','T','W','T','F','S','S'][i], 
            height: h, 
            value: 0 
        }))
    );

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [membersRes, billsRes, complaintsRes] = await Promise.all([
                api.get('/admin/members'),
                api.get('/admin/bills'),
                api.get('/admin/complaints')
            ]);

            const totalMembers = membersRes.data.length;
            const openIssues = complaintsRes.data.filter(c => c.status === 'OPEN').length;
            const paidBills = billsRes.data.filter(b => b.status === 'PAID');
            const totalCollection = paidBills.reduce((sum, b) => sum + b.totalAmount, 0);
            const pendingBills = billsRes.data.filter(b => b.status === 'UNPAID').length;

            // Compute dynamic chart data for the last 7 months collections based on dueDate
            const monthMap = {};
            paidBills.forEach(b => {
                if (b.dueDate) {
                    // Extract exactly month index
                    const monthIdx = new Date(b.dueDate).getMonth();
                    if (!monthMap[monthIdx]) monthMap[monthIdx] = 0;
                    monthMap[monthIdx] += b.totalAmount;
                }
            });

            const newChartData = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                const mIdx = d.getMonth();
                const label = d.toLocaleString('default', { month: 'short' }).charAt(0); // e.g. 'J' for Jan
                const fullLabel = d.toLocaleString('default', { month: 'long', year: 'numeric' }); // e.g. "January 2026"
                const val = monthMap[mIdx] || 0;
                newChartData.push({ label, fullLabel, value: val });
            }

            const maxCollection = Math.max(...newChartData.map(c => c.value), 100);
            const finalChartData = newChartData.map(c => ({
                label: c.label,
                fullLabel: c.fullLabel,
                height: (c.value / maxCollection) * 100, // percent
                value: c.value
            }));
            
            setChartData(finalChartData);

            setStatsData({
                members: totalMembers,
                collection: totalCollection,
                issues: openIssues,
                pending: pendingBills
            });
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateAllBills = async () => {
        if (!window.confirm('Do you want to generate maintenance bills for ALL active members for the current month?')) return;

        setGenerating(true);
        try {
            await api.post('/admin/bills/generate-all');
            alert('Monthly bills generated successfully for all members!');
            fetchDashboardData();
        } catch (error) {
            alert('Failed to generate bills. They may have already been generated for this month.');
        } finally {
            setGenerating(false);
        }
    };

    const stats = [
        { title: 'Total Members', value: statsData.members, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50', trend: 'Live', trendUp: true },
        { title: 'Total Collection', value: `₹ ${statsData.collection.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: 'Actual', trendUp: true },
        { title: 'Open Issues', value: statsData.issues, icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-50', trend: 'Needs Action', trendUp: false },
        { title: 'Pending Bills', value: statsData.pending, icon: Receipt, color: 'text-blue-600', bg: 'bg-blue-50', trend: 'Unpaid', trendUp: false },
    ];

    const isChairman = user?.role === 'ROLE_CHAIRMAN';

    return (
        <div className="space-y-10">
            <header>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                    {isChairman ? "Chairman's Oversight 🏛️" : "System Administration 🛠️"}
                </h1>
                <p className="text-slate-500 font-medium">
                    {isChairman ? "Governing society operations & resident welfare." : "Managing system infrastructure & global settings."}
                </p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.title}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden"
                    >
                        <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
                            <stat.icon size={24} />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">{stat.title}</p>
                                <p className="text-2xl font-black text-slate-900 mt-1">
                                    {loading ? '...' : stat.value}
                                </p>
                            </div>
                            <div className={`flex items-center gap-1 ${stat.trendUp ? 'text-emerald-600' : 'text-orange-600'} text-[10px] font-black bg-slate-50/50 px-2 py-1 rounded-lg`}>
                                {stat.trend}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Premium Collection Chart */}
                <div className="lg:col-span-2 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm min-h-[400px] relative">
                    <div className="flex items-center justify-between mb-16 relative z-10">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">Collections Overview</h2>
                            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Last 7 Months</p>
                        </div>
                        <div className="flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100">
                            <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-pulse" />
                            <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Maintenance</span>
                        </div>
                    </div>

                    <div className="relative h-64 mt-4 w-full">
                        {/* Background subtle Grid Lines */}
                        <div className="absolute inset-0 flex flex-col justify-between pt-4 pb-0 pointer-events-none">
                            {[0, 1, 2, 3].map(i => (
                                <div key={i} className="w-full border-t border-dashed border-slate-100" style={{ height: '33.33%' }} />
                            ))}
                        </div>

                        {/* Interactive Bars */}
                        <div className="absolute inset-0 flex items-end justify-between gap-2 sm:gap-6 px-2 z-10">
                            {chartData.map((data, i) => (
                                <div 
                                    key={i} 
                                    className="flex-1 relative flex flex-col justify-end h-full group outline-none"
                                    onMouseEnter={() => setHoveredBar(i)}
                                    onMouseLeave={() => setHoveredBar(null)}
                                >
                                    {/* Interactive Tooltip via Framer Motion */}
                                    <AnimatePresence>
                                        {hoveredBar === i && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 15, scale: 0.9 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                                                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                                className="absolute -top-24 left-1/2 -translate-x-1/2 bg-slate-900 rounded-2xl shadow-2xl flex flex-col items-center pointer-events-none z-20 min-w-[130px] p-3 border border-slate-800"
                                            >
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 text-center w-full">{data.fullLabel}</span>
                                                <span className="text-sm font-black text-white tracking-tight">₹ {data.value.toLocaleString()}</span>
                                                {/* Tooltip Arrow */}
                                                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 border-b border-r border-slate-800 rotate-45" />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* The Bar */}
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${Math.max(data.height, 3)}%` }} // At least 3% so it's visible
                                        transition={{ type: 'spring', stiffness: 100, damping: 20, delay: i * 0.05 }}
                                        className={`w-full rounded-2xl transition-all duration-300 relative overflow-hidden flex-shrink-0 ${hoveredBar === i || (hoveredBar === null && data.height > 80) ? 'bg-gradient-to-t from-indigo-600 to-indigo-400 shadow-[0_8px_30px_rgb(79,70,229,0.3)]' : 'bg-slate-100'}`}
                                    >
                                        {/* Shimmer effect inside the bar on hover */}
                                        {hoveredBar === i && (
                                            <motion.div
                                                initial={{ y: '100%' }}
                                                animate={{ y: '-100%' }}
                                                transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                                                className="absolute inset-0 bg-gradient-to-t from-transparent via-white/30 to-transparent w-full"
                                            />
                                        )}
                                    </motion.div>

                                    {/* X-Axis Label */}
                                    <div className={`absolute -bottom-8 left-1/2 -translate-x-1/2 text-[11px] font-black uppercase transition-all duration-300 ${hoveredBar === i ? 'text-indigo-600 scale-125' : 'text-slate-400'}`}>
                                        {data.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick Actions Panel */}
                <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-slate-200">
                    <h2 className="text-xl font-bold mb-8">Quick Actions</h2>
                    <div className="grid grid-cols-1 gap-4">
                        <button
                            disabled={generating}
                            onClick={handleGenerateAllBills}
                            className="flex items-center gap-4 p-5 rounded-3xl transition-all active:scale-95 text-left border border-white/5 bg-white/10 hover:bg-white/20 disabled:opacity-50"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                <Receipt size={20} />
                            </div>
                            <span className="font-bold text-sm tracking-tight">
                                {generating ? 'Generating...' : 'Generate Monthly Bills'}
                            </span>
                        </button>

                        <button
                            onClick={() => navigate('/expenses')}
                            className="flex items-center gap-4 p-5 rounded-3xl transition-all active:scale-95 text-left border border-white/5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                <DollarSign size={20} />
                            </div>
                            <span className="font-bold text-sm tracking-tight">Add Society Expense</span>
                        </button>

                        <button
                            onClick={() => navigate('/notices')}
                            className="flex items-center gap-4 p-5 rounded-3xl transition-all active:scale-95 text-left border border-white/5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                <AlertCircle size={20} />
                            </div>
                            <span className="font-bold text-sm tracking-tight">Send General Notice</span>
                        </button>

                        <button
                            onClick={() => navigate('/admin/members')}
                            className="flex items-center gap-4 p-5 rounded-3xl transition-all active:scale-95 text-left border border-white/5 bg-white/5 hover:bg-white/10"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                <Users size={20} />
                            </div>
                            <span className="font-bold text-sm tracking-tight">View All Members</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 mt-12">
                <InquiryManagement mode="CHAIRMAN" />
                <ListingApproval />
            </div>
        </div>
    );
};

export default AdminDashboard;
