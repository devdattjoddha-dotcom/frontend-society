import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Home,
    Tag,
    Maximize2,
    Plus,
    Search,
    CheckCircle2,
    Clock,
    User,
    Phone,
    Image as ImageIcon,
    LayoutGrid,
    ChevronRight,
    Building2,
    DollarSign,
    Filter
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Marketplace = () => {
    const { user } = useAuth();
    const [listings, setListings] = useState([]);
    const [myListings, setMyListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('all'); // 'all' or 'my'
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState('ALL'); // 'ALL', 'FOR_SALE', 'FOR_RENT'

    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [inquiryData, setInquiryData] = useState({
        applicantName: '',
        applicantEmail: '',
        applicantPhone: '',
        message: ''
    });

    const handleInquiry = async (e) => {
        e.preventDefault();
        try {
            await api.post('/public/listings/apply', {
                ...inquiryData,
                listingId: selectedProperty.id
            });
            setShowInquiryModal(false);
            alert('Your application has been submitted to the Owner and Chairman for approval!');
            setInquiryData({ applicantName: '', applicantEmail: '', applicantPhone: '', message: '' });
        } catch (err) {
            alert('Failed to submit inquiry.');
        }
    };

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'FOR_RENT',
        price: '',
        bhk: '',
        areaSqFt: '',
        imageUrl: ''
    });

    useEffect(() => {
        fetchPublicListings();
        if (user) fetchMyListings();
    }, [user]);

    const fetchPublicListings = async () => {
        try {
            const res = await api.get('/public/listings');
            setListings(res.data);
        } catch (error) {
            console.error('Error fetching listings:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMyListings = async () => {
        try {
            const res = await api.get('/member/listings/my');
            setMyListings(res.data);
        } catch (error) {
            console.error('Error fetching my listings:', error);
        }
    };

    const handleCreateListing = async (e) => {
        e.preventDefault();
        try {
            await api.post('/member/listings', formData);
            setFormData({ title: '', description: '', type: 'FOR_RENT', price: '', bhk: '', areaSqFt: '', imageUrl: '' });
            setShowModal(false);
            setView('my'); // Switch to My Listings to show the pending item
            fetchMyListings();
            alert('Property listed successfully! It will appear in the public marketplace once the Chairman provides approval. You can track its status in the "My Listings" tab.');
        } catch (error) {
            alert('Failed to list property.');
        }
    };

    const filteredListings = (view === 'all' ? listings : myListings).filter(item =>
        filter === 'ALL' ? true : item.type === filter
    );

    const StatCard = ({ label, value, icon: Icon, color }) => (
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5">
            <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center text-white`}>
                <Icon size={20} />
            </div>
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
                <p className="text-xl font-bold text-slate-900">{value}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Society Marketplace 🏡</h1>
                    <p className="text-slate-500 font-medium mt-1">Discover homes or list your property for rent/sale.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setView(view === 'all' ? 'my' : 'all')}
                        className={`px-6 py-3 rounded-2xl font-bold text-sm transition-all border ${view === 'my' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-100 hover:border-slate-200'}`}
                    >
                        {view === 'all' ? 'My Listings' : 'View Marketplace'}
                    </button>
                    {user && (
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-xl shadow-indigo-100 flex items-center gap-2 transition-all active:scale-95"
                        >
                            <Plus size={18} />
                            List Property
                        </button>
                    )}
                </div>
            </div>

            {/* Filters & Stats */}
            <div className="flex flex-wrap items-center gap-4">
                {['ALL', 'FOR_RENT', 'FOR_SALE'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                    >
                        {f.replace('_', ' ')}
                    </button>
                ))}
            </div>

            {/* Main Listing Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="aspect-[4/5] bg-slate-50 rounded-[3rem] animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
                    <AnimatePresence mode='popLayout'>
                        {filteredListings.map((item, idx) => (
                            <motion.div
                                layout
                                key={item.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: idx * 0.05 }}
                                className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all group"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden">
                                    <img
                                        src={item.imageUrl || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80'}
                                        alt={item.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                    <div className="absolute top-6 left-6 flex flex-col gap-2">
                                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md border ${item.type === 'FOR_RENT' ? 'bg-emerald-500/80 text-white border-emerald-400/30' : 'bg-orange-500/80 text-white border-orange-400/30'}`}>
                                            {item.type.replace('_', ' ')}
                                        </div>
                                    </div>
                                    {item.status === 'PENDING_APPROVAL' && (
                                        <div className="absolute top-6 right-6 bg-amber-500 text-white px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-lg">
                                            <Clock size={12} className="animate-spin" />
                                            <span className="text-[10px] font-black uppercase">Pending</span>
                                        </div>
                                    )}
                                </div>

                                <div className="p-8">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{item.title}</h3>
                                            <p className="text-slate-400 text-xs font-medium mt-1 uppercase tracking-widest">{item.bhk} • {item.areaSqFt} Sq.Ft</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-black text-indigo-600">₹{item.price.toLocaleString()}</p>
                                            <p className="text-[10px] font-black text-slate-300 uppercase">{item.type === 'FOR_RENT' ? 'per month' : 'Fixed Price'}</p>
                                        </div>
                                    </div>

                                    <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 mb-6 font-medium">
                                        {item.description}
                                    </p>

                                    <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase">
                                                {item.ownerName.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Listed by</p>
                                                <p className="text-xs font-bold text-slate-700">{item.ownerName}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setSelectedProperty(item);
                                                setShowInquiryModal(true);
                                            }}
                                            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all flex items-center gap-2"
                                        >
                                            Inquire
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Inquiry Modal */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-2xl">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-2xl relative"
                    >
                        <button onClick={() => setShowInquiryModal(false)} className="absolute top-8 right-8 text-slate-400">
                            <Plus className="rotate-45" size={24} />
                        </button>

                        <div className="mb-8 text-center">
                            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Tag size={28} />
                            </div>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Purchase Inquiry</h2>
                            <p className="text-slate-400 text-sm font-medium uppercase tracking-widest mt-1">{selectedProperty?.title}</p>
                        </div>

                        <form onSubmit={handleInquiry} className="space-y-4">
                            <input
                                required
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700"
                                placeholder="Full Name"
                                value={inquiryData.applicantName}
                                onChange={e => setInquiryData({ ...inquiryData, applicantName: e.target.value })}
                            />
                            <input
                                required
                                type="email"
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700"
                                placeholder="Email Address"
                                value={inquiryData.applicantEmail}
                                onChange={e => setInquiryData({ ...inquiryData, applicantEmail: e.target.value })}
                            />
                            <input
                                required
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700"
                                placeholder="Phone Number"
                                value={inquiryData.applicantPhone}
                                onChange={e => setInquiryData({ ...inquiryData, applicantPhone: e.target.value })}
                            />
                            <textarea
                                rows={3}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700"
                                placeholder="Message to Owner"
                                value={inquiryData.message}
                                onChange={e => setInquiryData({ ...inquiryData, message: e.target.value })}
                            />
                            <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-100 mt-4 active:scale-95 transition-all">
                                Send Inquiry
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Modal for Listing */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white w-full max-w-2xl rounded-[3rem] p-10 shadow-2xl relative max-h-[90vh] overflow-y-auto"
                    >
                        <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-600">
                            <Plus className="rotate-45" size={24} />
                        </button>

                        <div className="mb-10 text-center">
                            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-100">
                                <Building2 size={32} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">List Your Property</h2>
                            <p className="text-slate-400 font-medium">Your listing will be public after Chairman's approval.</p>
                        </div>

                        <form onSubmit={handleCreateListing} className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Title</label>
                                    <input
                                        required
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-600 transition-all"
                                        placeholder="e.g., Luxury 3BHK Corner Flat"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Price (₹)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-600 transition-all"
                                        placeholder="Enter amount"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Type</label>
                                    <select
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="FOR_RENT">For Rent</option>
                                        <option value="FOR_SALE">For Sale</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">BHK</label>
                                    <input
                                        required
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700"
                                        placeholder="2BHK, 3BHK..."
                                        value={formData.bhk}
                                        onChange={e => setFormData({ ...formData, bhk: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Area (Sq.Ft)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700"
                                        placeholder="Total Area"
                                        value={formData.areaSqFt}
                                        onChange={e => setFormData({ ...formData, areaSqFt: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Description</label>
                                <textarea
                                    required
                                    rows={3}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 font-bold text-slate-700"
                                    placeholder="Tell us about the features (Semi-furnished, Garden view, etc.)"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-slate-900 text-white py-5 rounded-[2rem] font-black text-lg shadow-2xl shadow-slate-200 transition-all active:scale-95 mt-4"
                            >
                                Submit for Approval
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Marketplace;
