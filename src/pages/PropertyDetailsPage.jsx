import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, MapPin, CheckCircle, Send, Phone, Mail, User, Shield, Sparkles } from 'lucide-react';
import api from '../services/api';

const PropertyDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
    const [submitStatus, setSubmitStatus] = useState(null);

    useEffect(() => {
        const fetchListing = async () => {
            try {
                const res = await api.get('/public/listings');
                // Backend ID could be a string or number, so using == instead of === or parseInt
                const found = res.data.find(p => p.id.toString() === id);
                if (found) {
                    setProperty(found);
                } else {
                    console.error("Property not found");
                }
            } catch (err) {
                console.error("Failed to fetch property details", err);
            } finally {
                setLoading(false);
            }
        };
        fetchListing();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/public/listings/apply', {
                ...formData,
                listingId: property.id,
                applicantName: formData.name,       // Mapping frontend fields to backend expected fields
                applicantEmail: formData.email,
                applicantPhone: formData.phone
            });
            setSubmitStatus('success');
            setTimeout(() => {
                setSubmitStatus(null);
                setFormData({ name: '', email: '', phone: '', message: '' });
            }, 4000);
        } catch (err) {
            console.error("Inquiry failed", err);
            alert("Failed to send inquiry. Please try again.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-slate-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                    <Sparkles className="animate-spin" size={16} /> Loading Property Details
                </div>
            </div>
        );
    }

    if (!property) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
                <Home size={64} className="text-slate-200 mb-6" />
                <h2 className="text-2xl font-black text-slate-800 mb-2">Property Not Found</h2>
                <p className="text-slate-500 mb-8 text-center max-w-sm">The property you are looking for does not exist or has been removed.</p>
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-black text-sm tracking-tight shadow-xl shadow-indigo-200 transition-all active:scale-95"
                >
                    <ArrowLeft size={16} /> Back to Homepage
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Minimal Nav */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold text-sm tracking-tight transition-colors"
                    >
                        <ArrowLeft size={16} /> Back
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-100">
                            <Home className="text-white w-4 h-4" />
                        </div>
                        <span className="font-black text-xl text-slate-900 tracking-tight">Varniraj Residencies.</span>
                    </div>
                </div>
            </nav>

            <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
                <div className="grid lg:grid-cols-2 gap-16">
                    {/* Left Side - Image & Details */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-8"
                    >
                        <div className="aspect-[4/3] rounded-[3rem] overflow-hidden shadow-2xl relative">
                            <img
                                src={property.imageUrl || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'}
                                alt={property.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute top-6 left-6">
                                <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest backdrop-blur-md border ${property.type === 'FOR_RENT' ? 'bg-emerald-500/90 text-white border-emerald-400/50' : 'bg-orange-500/90 text-white border-orange-400/50'}`}>
                                    {property.type.replace('_', ' ')}
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-end mb-4">
                                <div>
                                    <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">{property.title}</h1>
                                    <div className="flex items-center gap-2 text-slate-500 mt-2 font-medium">
                                        <MapPin size={16} className="text-indigo-600" />
                                        Varniraj Residencies, Heritage Gujarat
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Asking Price</div>
                                    <div className="text-4xl font-black text-indigo-600">₹{property.price.toLocaleString()}</div>
                                </div>
                            </div>

                            <hr className="my-8 border-slate-100" />

                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-slate-50 p-6 rounded-3xl">
                                    <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Configuration</div>
                                    <div className="text-2xl font-black text-slate-900">{property.bhk}</div>
                                </div>
                                <div className="bg-slate-50 p-6 rounded-3xl">
                                    <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Carpet Area</div>
                                    <div className="text-2xl font-black text-slate-900">{property.areaSqFt} <span className="text-lg">Sq.Ft</span></div>
                                </div>
                            </div>

                            <div className="mt-8 bg-indigo-50/50 p-8 rounded-3xl border border-indigo-50">
                                <h3 className="font-bold text-indigo-900 mb-4 flex items-center gap-2">
                                    <Shield size={18} className="text-indigo-600" /> Premium Society Benefits
                                </h3>
                                <ul className="space-y-3">
                                    {['24/7 Multi-tier Security', 'Power Backup in Apparent Areas', 'Access to Clubhouse & Pool', 'Dedicated Parking Space'].map((benefit, i) => (
                                        <li key={i} className="flex items-start gap-3 text-slate-600">
                                            <CheckCircle size={16} className="text-indigo-500 mt-0.5 shrink-0" />
                                            <span className="font-medium text-sm leading-relaxed">{benefit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Side - Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-slate-900 rounded-[3rem] p-10 lg:p-14 text-white self-start sticky top-32 shadow-2xl"
                    >
                        <h2 className="text-3xl font-black tracking-tight mb-2">Inquire to Join</h2>
                        <p className="text-slate-400 font-medium mb-10">Register your interest for <span className="text-indigo-400">{property.title}</span>. Our team will get back to you within 24 hours.</p>

                        {submitStatus === 'success' ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-emerald-500/10 border border-emerald-500/20 p-8 rounded-3xl text-center"
                            >
                                <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/20">
                                    <CheckCircle size={32} className="text-white" />
                                </div>
                                <h3 className="text-xl font-black text-white mb-2">Inquiry Submitted!</h3>
                                <p className="text-emerald-200/80 text-sm font-medium">Thank you for your interest. We will contact you shortly using your provided details.</p>
                            </motion.div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Full Name</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                                            <User size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Email Address</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                                                <Mail size={18} />
                                            </div>
                                            <input
                                                type="email"
                                                required
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Phone Number</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                                                <Phone size={18} />
                                            </div>
                                            <input
                                                type="tel"
                                                required
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                                                placeholder="+91 98765 43210"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Message (Optional)</label>
                                    <textarea
                                        rows="4"
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="w-full bg-slate-800 border-none rounded-2xl p-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 transition-all font-medium resize-none"
                                        placeholder="I am interested in this flat. When can I schedule a tour?"
                                    ></textarea>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 group mt-4"
                                >
                                    Send Inquiry <Send size={16} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </form>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default PropertyDetailsPage;
