import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, Plus, Calendar, User, ChevronRight, AlertCircle, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const NoticeBoard = () => {
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newNotice, setNewNotice] = useState({ title: '', content: '', important: false });
    const { user } = useAuth();
    const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_CHAIRMAN';

    useEffect(() => {
        fetchNotices();
    }, []);

    const fetchNotices = async () => {
        try {
            const response = await api.get('/member/notices');
            setNotices(response.data);
        } catch (error) {
            console.error('Error fetching notices:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/admin/notices', newNotice);
            setNotices((prevData) => [res.data, ...prevData]);
            setShowModal(false);
            setNewNotice({ title: '', content: '', important: false });
        } catch (error) {
            alert('Failed to post notice');
        }
    };

    const deleteNotice = async (id) => {
        if (!window.confirm('Delete this notice?')) return;
        try {
            await api.delete(`/admin/notices/${id}`);
            setNotices(notices.filter(n => n.id !== id));
        } catch (error) {
            alert('Failed to delete notice');
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Notice Board</h1>
                    <p className="text-slate-500 font-medium">Stay updated with the latest society announcements</p>
                </div>

                {isAdmin && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95"
                    >
                        <Plus size={20} />
                        Post Notice
                    </button>
                )}
            </div>

            {/* Create Notice Modal */}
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
                            className="relative bg-white w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl"
                        >
                            <h2 className="text-2xl font-black text-slate-900 mb-6">New Announcement</h2>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Notice Title</label>
                                    <input
                                        required
                                        value={newNotice.title}
                                        onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                        placeholder="e.g. Water Tank Cleaning"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Message Content</label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={newNotice.content}
                                        onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                                        placeholder="Explain the announcement details..."
                                    />
                                </div>
                                <label className="flex items-center gap-3 cursor-pointer p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50">
                                    <input
                                        type="checkbox"
                                        checked={newNotice.important}
                                        onChange={(e) => setNewNotice({ ...newNotice, important: e.target.checked })}
                                        className="w-5 h-5 rounded border-orange-200 text-orange-600 focus:ring-orange-500/20"
                                    />
                                    <span className="text-sm font-bold text-orange-700">Mark as High Priority (Important)</span>
                                </label>
                                <div className="flex items-center gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95"
                                    >
                                        Post Announcement
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-48 bg-white rounded-[2rem] border border-slate-100 animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AnimatePresence>
                        {notices.map((notice, index) => (
                            <motion.div
                                key={notice.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className={`group relative bg-white p-8 rounded-[2.5rem] shadow-sm border transition-all hover:shadow-xl hover:shadow-indigo-500/5 ${notice.important ? 'border-orange-100' : 'border-slate-100'}`}
                            >
                                {notice.important && (
                                    <div className="absolute top-8 right-8 bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                        <AlertCircle size={12} />
                                        Important
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                        <Megaphone size={24} />
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1">{notice.title}</h3>
                                        <p className="text-slate-500 text-sm leading-relaxed line-clamp-3">
                                            {notice.content}
                                        </p>
                                    </div>

                                    <div className="pt-4 flex items-center justify-between border-t border-slate-50">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5 text-slate-400">
                                                <Calendar size={14} />
                                                <span className="text-[11px] font-bold uppercase tracking-tight">
                                                    {new Date(notice.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-slate-400">
                                                <User size={14} />
                                                <span className="text-[11px] font-bold uppercase tracking-tight">{notice.createdBy}</span>
                                            </div>
                                        </div>

                                        {isAdmin && (
                                            <button
                                                onClick={() => deleteNotice(notice.id)}
                                                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {notices.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                                <Megaphone size={40} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">No active notices</h3>
                            <p className="text-slate-500">Everything is quiet in the society for now.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NoticeBoard;
