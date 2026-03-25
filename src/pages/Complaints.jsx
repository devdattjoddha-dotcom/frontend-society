import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LifeBuoy,
    Plus,
    Filter,
    Clock,
    CheckCircle2,
    AlertCircle,
    MessageSquare,
    User,
    Trash2,
    CheckCircle
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Complaints = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [newComplaint, setNewComplaint] = useState({ title: '', description: '', category: 'Plumbing' });
    const { user } = useAuth();

    const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_CHAIRMAN';

    useEffect(() => {
        fetchComplaints();
    }, [statusFilter]);

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            const endpoint = isAdmin ? '/admin/complaints' : '/member/complaints/my';
            const response = await api.get(endpoint);

            let filteredData = response.data;
            if (statusFilter !== 'ALL') {
                filteredData = response.data.filter(c => c.status === statusFilter);
            }
            setComplaints(filteredData);
        } catch (error) {
            console.error('Error fetching complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/member/complaints', newComplaint);
            setComplaints((prev) => [res.data, ...prev]);
            setShowModal(false);
            setNewComplaint({ title: '', description: '', category: 'Plumbing' });
        } catch (error) {
            alert('Failed to submit complaint');
        }
    };

    const updateStatus = async (id, status, remarks = '') => {
        try {
            await api.put(`/admin/complaints/${id}/status`, null, {
                params: { status, adminRemarks: remarks }
            });
            fetchComplaints();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const deleteComplaint = async (id) => {
        if (!window.confirm('Delete this complaint?')) return;
        try {
            await api.delete(`/admin/complaints/${id}`);
            setComplaints(complaints.filter(c => c.id !== id));
        } catch (error) {
            alert('Failed to delete');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'OPEN': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'IN_PROGRESS': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
            case 'RESOLVED': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'REJECTED': return 'bg-red-50 text-red-600 border-red-100';
            default: return 'bg-slate-50 text-slate-500 border-slate-100';
        }
    };

    return (
        <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Support Desk</h1>
                    <p className="text-slate-500 font-medium">Resolution hub for society maintenance issues</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                        {['ALL', 'OPEN', 'RESOLVED'].map(f => (
                            <button
                                key={f}
                                onClick={() => setStatusFilter(f)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${statusFilter === f ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95"
                    >
                        <Plus size={18} />
                        New Ticket
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-64 bg-white rounded-[2.5rem] border border-slate-100 animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AnimatePresence>
                        {complaints.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all group"
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(item.status)}`}>
                                        {item.status.replace('_', ' ')}
                                    </div>
                                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">
                                        #{item.id} • {new Date(item.createdAt).toLocaleDateString()}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <span className="text-[10px] font-black uppercase text-indigo-500 mb-1 block tracking-widest">{item.category}</span>
                                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                                        <p className="text-slate-500 text-sm mt-2 line-clamp-3 leading-relaxed">{item.description}</p>
                                    </div>

                                    {item.adminRemarks && (
                                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Admin Response</p>
                                            <p className="text-xs font-semibold text-slate-600 italic">"{item.adminRemarks}"</p>
                                        </div>
                                    )}

                                    <div className="pt-6 flex items-center justify-between border-t border-slate-50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 text-xs font-bold uppercase">
                                                {item.submittedBy?.charAt(0) || 'U'}
                                            </div>
                                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">{item.submittedBy || 'Unknown Resident'}</span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {isAdmin && item.status !== 'RESOLVED' && (
                                                <button
                                                    onClick={() => updateStatus(item.id, 'RESOLVED', 'Issue fixed successfully')}
                                                    className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-600 hover:text-white transition-all"
                                                >
                                                    <CheckCircle size={14} />
                                                    Resolve
                                                </button>
                                            )}
                                            <button
                                                onClick={() => deleteComplaint(item.id)}
                                                className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {complaints.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border border-dashed border-slate-100">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                                <LifeBuoy size={40} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">No tickets found</h3>
                            <p className="text-slate-500 mt-2 font-medium">Everything seems to be working perfectly!</p>
                        </div>
                    )}
                </div>
            )}

            {/* Create Ticket Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl"
                        >
                            <div className="mb-8">
                                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Raise Complaint</h2>
                                <p className="text-slate-500 font-medium text-sm">Please tell us about the issue in detail.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Issue Category</label>
                                    <select
                                        value={newComplaint.category}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, category: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 appearance-none cursor-pointer"
                                    >
                                        <option>Plumbing</option>
                                        <option>Electrical</option>
                                        <option>Lift / Elevator</option>
                                        <option>Cleaning</option>
                                        <option>Security</option>
                                        <option>Other</option>
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Short Title</label>
                                    <input
                                        required
                                        placeholder="Brief summary (e.g. Water leak in 204)"
                                        value={newComplaint.title}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, title: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Details</label>
                                    <textarea
                                        required
                                        rows={4}
                                        placeholder="Describe the problem accurately..."
                                        value={newComplaint.description}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                                    />
                                </div>

                                <div className="flex items-center gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-slate-900 hover:bg-black text-white px-6 py-4 rounded-2xl font-bold shadow-xl shadow-slate-200 transition-all active:scale-95"
                                    >
                                        Submit Ticket
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Complaints;
