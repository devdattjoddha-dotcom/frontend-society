import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Clock, User, Phone, Mail, Building2, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const InquiryManagement = ({ mode = 'OWNER' }) => { // modes: 'OWNER' or 'CHAIRMAN'
    const { user } = useAuth();
    const [inquiries, setInquiries] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInquiries();
    }, [mode]);

    const fetchInquiries = async () => {
        try {
            const endpoint = mode === 'CHAIRMAN' ? '/admin/listings/applications' : '/member/listings/applications';
            const res = await api.get(endpoint);
            setInquiries(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            if (action === 'delete') {
                if (!window.confirm('Are you sure you want to permanently delete this inquiry?')) return;
                await api.delete(`/admin/listings/applications/${id}/delete`);
                alert('Inquiry deleted successfully!');
                fetchInquiries();
                return;
            }

            let endpoint = '';
            let method = 'put';

            if (action === 'reject') {
                endpoint = `/admin/listings/applications/${id}/reject`;
            } else if (action === 'approve') {
                endpoint = mode === 'CHAIRMAN'
                    ? `/admin/listings/applications/${id}/final-clearance`
                    : `/member/listings/applications/${id}/owner-approve`;
            }

            await api[method](endpoint);
            alert(`Status updated successfully to ${action}!`);
            fetchInquiries();
        } catch (err) {
            alert('Action failed.');
            console.error(err);
        }
    };

    if (loading && mode === 'OWNER') return null;
    if (inquiries.length === 0 && mode === 'OWNER') return null;

    if (loading) return <div className="p-10 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">Loading requests...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                {mode === 'CHAIRMAN' ? 'Society Entry Clearance' : 'Property Inquiries'}
                <span className="bg-indigo-600 text-white text-[10px] px-2 py-0.5 rounded-full">{inquiries.length}</span>
            </h2>

            {inquiries.length === 0 ? (
                <div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-10 text-center">
                    <Clock size={32} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-400 font-bold text-sm tracking-tight uppercase">No pending requests</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {inquiries.map((app, idx) => (
                        <motion.div
                            key={app.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-white border border-slate-100 p-6 rounded-[2rem] hover:shadow-xl hover:shadow-indigo-500/5 transition-all group"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex items-start gap-5">
                                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-indigo-600 font-black">
                                        {app.applicantName.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-bold text-slate-900">{app.applicantName}</h3>
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg ${app.status === 'PENDING' ? 'bg-amber-100 text-amber-600' :
                                                    app.status === 'OWNER_APPROVED' ? 'bg-blue-100 text-blue-600' :
                                                        app.status === 'REJECTED' ? 'bg-red-100 text-red-600' :
                                                            'bg-emerald-100 text-emerald-600'
                                                }`}>
                                                {app.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 mt-1 text-slate-400 font-medium text-xs">
                                            <span className="flex items-center gap-1"><Building2 size={12} /> {app.listingTitle}</span>
                                            <span className="flex items-center gap-1"><Phone size={12} /> {app.applicantPhone}</span>
                                        </div>
                                        {app.message && (
                                            <p className="mt-2 text-sm text-slate-500 italic">"{app.message}"</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    {/* Action Buttons based on state */}
                                    {((mode === 'OWNER' && app.status === 'PENDING') || (mode === 'CHAIRMAN' && app.status === 'OWNER_APPROVED')) && (
                                        <>
                                            <button
                                                onClick={() => handleAction(app.id, 'reject')}
                                                className="bg-red-50 hover:bg-red-100 text-red-600 px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all"
                                            >
                                                Reject
                                            </button>
                                            <button
                                                onClick={() => handleAction(app.id, 'approve')}
                                                className="bg-indigo-600 hover:bg-slate-900 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-indigo-100"
                                            >
                                                {mode === 'CHAIRMAN' ? 'Final Clearance' : 'Accept Request'}
                                            </button>
                                        </>
                                    )}

                                    {/* Display Completed State */}
                                    {app.status === 'CHAIRMAN_APPROVED' && (
                                        <div className="flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase tracking-widest">
                                            <CheckCircle2 size={16} /> Completed
                                        </div>
                                    )}

                                    {/* Display Rejected State */}
                                    {app.status === 'REJECTED' && (
                                        <div className="flex items-center gap-2 text-red-600 font-black text-[10px] uppercase tracking-widest">
                                            <XCircle size={16} /> Rejected
                                        </div>
                                    )}

                                    {/* Delete Button for Admin/Owner if terminal state */}
                                    {(app.status === 'CHAIRMAN_APPROVED' || app.status === 'REJECTED' || (mode === 'CHAIRMAN' && app.status === 'PENDING')) && (
                                        <button
                                            onClick={() => handleAction(app.id, 'delete')}
                                            className="text-slate-400 hover:text-red-500 p-2 rounded-xl hover:bg-red-50 transition-colors ml-2"
                                            title="Delete Inquiry"
                                        >
                                            <XCircle size={20} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default InquiryManagement;
