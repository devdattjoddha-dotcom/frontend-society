import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Megaphone, CheckCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import InquiryManagement from '../components/InquiryManagement';
import api from '../services/api';

const MemberDashboard = () => {
    const navigate = useNavigate();
    const [totalDue, setTotalDue] = useState(0);
    const [totalPaid, setTotalPaid] = useState(0);
    const [activeNoticesCount, setActiveNoticesCount] = useState(0);
    const [recentActivity, setRecentActivity] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const billsRes = await api.get('/member/bills');
                const bills = billsRes.data || [];
                
                const due = bills
                    .filter(b => b.status === 'UNPAID')
                    .reduce((sum, b) => sum + b.totalAmount, 0);
                setTotalDue(due);

                const paid = bills
                    .filter(b => b.status === 'PAID')
                    .reduce((sum, b) => sum + b.totalAmount, 0);
                setTotalPaid(paid);

                let activities = [];

                bills.filter(b => b.status === 'PAID').forEach(b => {
                    activities.push({
                        type: 'Payment',
                        msg: `Maintenance paid for ${b.billMonth}`,
                        icon: Wallet,
                        color: 'bg-emerald-50 text-emerald-600',
                        sortDate: new Date(b.dueDate).getTime() || Date.now()
                    });
                });

                try {
                    const noticesRes = await api.get('/member/notices');
                    const notices = noticesRes.data || [];
                    setActiveNoticesCount(notices.length);
                    
                    notices.forEach(n => {
                        activities.push({
                            type: 'Notice',
                            msg: n.title,
                            icon: Megaphone,
                            color: 'bg-orange-50 text-orange-600',
                            sortDate: new Date(n.createdAt || Date.now()).getTime()
                        });
                    });
                } catch (e) {
                    console.error('Failed to fetch notices', e);
                }

                try {
                    const complaintsRes = await api.get('/member/complaints/my');
                    const complaints = complaintsRes.data || [];
                    
                    complaints.forEach(c => {
                        activities.push({
                            type: 'Support',
                            msg: `${c.title} - ${c.status}`,
                            icon: Clock,
                            color: 'bg-blue-50 text-blue-600',
                            sortDate: new Date(c.createdAt || Date.now()).getTime()
                        });
                    });
                } catch (e) {
                    console.error('Failed to fetch complaints', e);
                }

                activities.sort((a, b) => b.sortDate - a.sortDate);

                const formatTime = (timeValue) => {
                    const diffDays = Math.floor(Math.max(0, Date.now() - timeValue) / (1000 * 60 * 60 * 24));
                    if (diffDays === 0) return 'Today';
                    if (diffDays === 1) return 'Yesterday';
                    if (diffDays < 30) return `${diffDays} days ago`;
                    return new Date(timeValue).toLocaleDateString();
                };

                const formattedActivities = activities.slice(0, 4).map((a, idx) => ({
                    ...a,
                    keyId: `activity-${idx}`,
                    time: formatTime(a.sortDate)
                }));

                setRecentActivity(formattedActivities);
            } catch (err) {
                console.error('Dashboard data error', err);
            }
        };
        fetchDashboardData();
    }, []);

    const stats = [
        { title: 'Balance Due', value: `₹ ${totalDue.toLocaleString()}`, icon: Wallet, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { title: 'New Notices', value: `${activeNoticesCount} Active`, icon: Megaphone, color: 'text-orange-600', bg: 'bg-orange-50' },
        { title: 'Total Paid', value: `₹ ${totalPaid.toLocaleString()}`, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    ];

    return (
        <div className="space-y-10">
            <header>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Welcome back! 👋</h1>
                <p className="text-slate-500 font-medium">Here is what is happening in your society today.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
                    >
                        <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
                            <stat.icon size={24} />
                        </div>
                        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">{stat.title}</p>
                        <p className="text-3xl font-black text-slate-900 mt-1">{stat.value}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Quick Payment Card */}
                <div className="bg-indigo-600 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
                    <div className="relative z-10 flex flex-col h-full">
                        <h2 className="text-2xl font-bold mb-2">Maintenance Bill</h2>
                        <p className="text-indigo-100 mb-8 opacity-80">Your bill for February 2026 is ready.</p>

                        <div className="mt-auto flex items-end justify-between">
                            <div>
                                <p className="text-sm font-bold uppercase tracking-widest text-indigo-200 mb-1">Total Amount</p>
                                <p className="text-4xl font-black">₹ {totalDue.toLocaleString()}</p>
                            </div>
                            <button
                                onClick={() => navigate('/bills')}
                                className="bg-white text-indigo-600 px-8 py-4 rounded-2xl font-bold shadow-xl shadow-indigo-900/20 hover:scale-105 active:scale-95 transition-all"
                            >
                                Pay Now
                            </button>
                        </div>
                    </div>
                    {/* Abstract Circle */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl shadow-white/5" />
                </div>

                {/* Recent Activity Mini List */}
                <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-bold text-slate-900">Recent Activity</h2>
                        <button className="text-indigo-600 font-bold text-sm">View All</button>
                    </div>

                    <div className="space-y-6">
                        {recentActivity.length > 0 ? recentActivity.map((item) => (
                            <div key={item.keyId} className="flex items-center gap-5 group cursor-default">
                                <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center`}>
                                    <item.icon size={20} />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{item.type}</p>
                                    <p className="text-xs font-medium text-slate-500 truncate">{item.msg}</p>
                                </div>
                                <span className="text-[10px] font-bold text-slate-300 uppercase whitespace-nowrap">{item.time}</span>
                            </div>
                        )) : (
                            <div className="text-center text-slate-400 py-4 text-sm font-bold">No recent activities</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Inquiry Management - Only conditionally show if there are inquiries */}
            <div className="mt-12">
                <InquiryManagement mode="OWNER" />
            </div>
        </div>
    );
};

export default MemberDashboard;
