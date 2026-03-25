import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, Building2, User, DollarSign, Tag, Maximize2 } from 'lucide-react';
import api from '../services/api';

const ListingApproval = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPendingListings();
    }, []);

    const fetchPendingListings = async () => {
        try {
            const res = await api.get('/admin/listings/pending');
            setListings(res.data);
        } catch (err) {
            console.error('Error fetching pending listings:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await api.put(`/admin/listings/${id}/approve`);
            alert('Property listing is now live!');
            fetchPendingListings();
        } catch (err) {
            alert('Approval failed.');
        }
    };

    if (loading) return null;

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    Pending Marketplace Listings
                    <span className="bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full">{listings.length}</span>
                </h2>
            </div>

            {listings.length === 0 ? (
                <div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-10 text-center">
                    <p className="text-slate-400 font-bold text-sm uppercase tracking-widest leading-none">All listings processed</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {listings.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white border border-slate-100 p-6 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
                        >
                            <div className="flex items-start gap-4 mb-4">
                                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
                                    <Building2 size={24} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-slate-900 leading-tight">{item.title}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${item.type === 'FOR_SALE' ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                            {item.type.replace('_', ' ')}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                            <Tag size={10} /> {item.bhk}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-black text-indigo-600 leading-none">₹{item.price.toLocaleString()}</p>
                                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-1">Asking Price</p>
                                </div>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4 mb-6">
                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                    <User size={12} /> Owner Details
                                </div>
                                <p className="text-xs font-bold text-slate-700">{item.ownerName}</p>
                                <p className="text-[10px] font-medium text-slate-500 mt-1">{item.ownerContact}</p>
                            </div>

                            <button
                                onClick={() => handleApprove(item.id)}
                                className="w-full bg-slate-900 text-white py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-lg active:scale-95"
                            >
                                Approve Listing
                            </button>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ListingApproval;
