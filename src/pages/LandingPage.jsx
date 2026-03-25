import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Shield,
    Leaf,
    MapPin,
    Music,
    Heart,
    Users,
    Sparkles,
    ArrowRight,
    ChevronRight,
    Sun,
    Camera,
    Home
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

// Image paths from our generation tool
const images = {
    hero: '/society_exterior_modern_india_1772184180843.png',
    navratri: '/navratri_celebration_society_1772184229539.png',
    diwali: '/diwali_celebration_society_1772184245046.png'
};

const LandingPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const facilities = [
        { title: '24/7 Security', desc: 'State-of-the-art surveillance and trained staff', icon: Shield, color: 'text-blue-500' },
        { title: 'Lush Gardens', desc: '1-acre landscaped green zone for relaxation', icon: Leaf, color: 'text-emerald-500' },
        { title: 'Prime Location', desc: 'Located in the heart of Heritage Gujarat', icon: MapPin, color: 'text-orange-500' },
        { title: 'Clubhouse', desc: 'Fully equipped gym and community hall', icon: Users, color: 'text-indigo-500' },
    ];

    const events = [
        { name: 'Navratri Mahotsav', date: 'Oct 2025', img: images.navratri, tagline: 'Gujarati Garba Nights' },
        { name: 'Diwali Celebration', date: 'Nov 2025', img: images.diwali, tagline: 'Festival of Lights' },
    ];

    const [publicListings, setPublicListings] = React.useState([]);

    React.useEffect(() => {
        const fetchListings = async () => {
            try {
                const res = await api.get('/public/listings');
                setPublicListings(res.data.slice(0, 3)); // Only show top 3 on landing page
            } catch (err) {
                console.error("Failed to fetch listings", err);
            }
        };
        fetchListings();
    }, []);

    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
                            <Heart className="text-white w-6 h-6 fill-white/20" />
                        </div>
                        <span className="font-black text-2xl text-slate-900 tracking-tight">Varniraj Residencies.</span>
                    </div>

                    <div className="hidden md:flex items-center gap-10 text-sm font-bold text-slate-500">
                        <a href="#about" className="hover:text-indigo-600 transition-colors">The Society</a>
                        <a href="#facilities" className="hover:text-indigo-600 transition-colors">Life at VR</a>
                        <a href="#events" className="hover:text-indigo-600 transition-colors">Cultural Heritage</a>
                    </div>

                    <button
                        onClick={() => navigate(user ? (user.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/member/dashboard') : '/login')}
                        className="bg-slate-900 hover:bg-black text-white px-8 py-3.5 rounded-2xl font-black text-sm tracking-tight shadow-xl shadow-slate-200 transition-all active:scale-95"
                    >
                        {user ? 'My Portal' : 'Member Login'}
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-6 overflow-hidden">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="relative z-10"
                    >
                        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8">
                            <Sparkles size={12} />
                            Gujarat's Premium Heritage Living
                        </div>
                        <h1 className="text-6xl lg:text-8xl font-black text-slate-900 tracking-tight leading-[0.9] mb-8">
                            Your Home, <br />
                            <span className="text-indigo-600">Your Heritage.</span>
                        </h1>
                        <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-xl mb-12">
                            Welcome to Varniraj Residencies—where modern luxury meets the timeless traditions of Gujarat. A community built on trust, culture, and premium comfort.
                        </p>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                            <button
                                onClick={() => navigate('/register')}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-5 rounded-[2rem] font-black text-lg shadow-2xl shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-3 group"
                            >
                                Join Our Community
                                <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                            </button>
                            <button className="bg-slate-50 border border-slate-100 px-10 py-5 rounded-[2rem] font-bold text-slate-600 hover:bg-white hover:shadow-xl transition-all flex items-center justify-center gap-2">
                                Learn More
                            </button>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        className="relative"
                    >
                        <div className="aspect-[4/3] rounded-[4rem] overflow-hidden shadow-2xl shadow-indigo-100 ring-8 ring-indigo-50/50">
                            <img src={images.hero} alt="Society Exterior" className="w-full h-full object-cover" />
                        </div>
                        {/* Floating Badge */}
                        <div className="absolute -bottom-10 -left-10 bg-white p-8 rounded-[3rem] shadow-2xl border border-slate-50 flex items-center gap-6">
                            <div className="w-16 h-16 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-600">
                                <Sun size={32} />
                            </div>
                            <div>
                                <p className="text-xs font-black uppercase text-slate-400 tracking-widest">Residents Love</p>
                                <p className="text-xl font-bold text-slate-900">100% Green Power</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Facilities Grid */}
            <section id="facilities" className="py-32 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4 text-center">World-Class Facilities</h2>
                        <p className="text-slate-500 font-medium text-center">Designed for a life of serenity and ease</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {facilities.map((fac, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -10 }}
                                className="bg-white p-10 rounded-[3rem] border border-white shadow-sm hover:shadow-2xl hover:shadow-indigo-500/5 transition-all group"
                            >
                                <div className={`w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-indigo-600 group-hover:text-white transition-colors`}>
                                    <fac.icon size={24} className={fac.color + " group-hover:text-white transition-colors"} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2 truncate">{fac.title}</h3>
                                <p className="text-slate-400 font-medium leading-relaxed text-sm">{fac.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Cultural Events Section */}
            <section id="events" className="py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
                        <div>
                            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4">Cultural Legacy</h2>
                            <p className="text-slate-500 font-medium">Experience the vibrant soul of Gujarat at your doorstep</p>
                        </div>
                        <button className="flex items-center gap-2 text-indigo-600 font-black text-sm uppercase tracking-widest hover:gap-4 transition-all">
                            Event Gallery <ChevronRight size={16} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {events.map((event, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                className="relative group cursor-pointer overflow-hidden rounded-[4rem] aspect-[16/10] shadow-2xl"
                            >
                                <img src={event.img} alt={event.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-12 flex flex-col justify-end">
                                    <div className="text-white/60 text-xs font-black uppercase tracking-widest mb-2">{event.tagline}</div>
                                    <h3 className="text-4xl font-black text-white tracking-tight">{event.name}</h3>
                                    <div className="mt-6 flex items-center gap-4 text-white opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                                        <Camera size={18} />
                                        <span className="font-bold">View Gallery</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Real Estate Marketplace Section */}
            <section id="marketplace" className="py-32 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
                        <div>
                            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4 text-center md:text-left">Live Marketplace</h2>
                            <p className="text-slate-500 font-medium text-center md:text-left">Find your dream home in our secure community</p>
                        </div>
                        <button
                            onClick={() => navigate('/login')}
                            className="flex items-center gap-2 text-indigo-600 font-black text-sm uppercase tracking-widest hover:gap-4 transition-all mx-auto md:mx-0"
                        >
                            View Full Marketplace <ChevronRight size={16} />
                        </button>
                    </div>

                    {publicListings.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {publicListings.map((item, idx) => (
                                <motion.div
                                    key={item.id}
                                    whileHover={{ y: -10 }}
                                    className="bg-white rounded-[3rem] overflow-hidden border border-white shadow-sm hover:shadow-2xl hover:shadow-indigo-500/5 transition-all group"
                                >
                                    <div className="aspect-[4/3] relative overflow-hidden">
                                        <img
                                            src={item.imageUrl || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80'}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute top-6 left-6">
                                            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md border ${item.type === 'FOR_RENT' ? 'bg-emerald-500/80 text-white border-emerald-400/30' : 'bg-orange-500/80 text-white border-orange-400/30'}`}>
                                                {item.type.replace('_', ' ')}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-8">
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{item.title}</h3>
                                            <span className="text-indigo-600 font-black">₹{item.price.toLocaleString()}</span>
                                        </div>
                                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">
                                            {item.bhk} • {item.areaSqFt} Sq.Ft
                                        </p>
                                        <button
                                            onClick={() => navigate('/property/' + item.id)}
                                            className="w-full py-4 rounded-2xl bg-slate-50 text-slate-900 font-black text-xs uppercase tracking-widest group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm"
                                        >
                                            Inquire to Join
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-white rounded-[4rem] border border-dashed border-slate-200">
                            <Home size={64} className="mx-auto mb-6 text-slate-100" />
                            <h3 className="text-xl font-bold text-slate-900 text-center">No active listings currently</h3>
                            <p className="text-slate-400 mt-2 text-center">Check back soon for new opportunities in Varniraj Residencies.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-indigo-600 rounded-[4rem] p-20 text-center text-white relative overflow-hidden">
                        <div className="relative z-10">
                            <h2 className="text-5xl font-black tracking-tight mb-8">Ready to step into <br /> your new life?</h2>
                            <button
                                onClick={() => navigate('/register')}
                                className="bg-white text-indigo-600 px-12 py-5 rounded-[2.5rem] font-black text-xl hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-black/20"
                            >
                                Apply for Membership
                            </button>
                        </div>
                        {/* Abstract background elements */}
                        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
                        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/30 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl" />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 border-t border-slate-100 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                            <Heart size={16} className="text-white fill-white/20" />
                        </div>
                        <span className="font-black text-lg text-slate-900 tracking-tight">Varniraj Residencies.</span>
                    </div>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest text-center">
                        © 2026 Crafted for Heritage Gujarat Societies. All Rights Reserved.
                    </p>
                    <div className="flex items-center gap-6 text-slate-400">
                        <Shield size={20} className="hover:text-indigo-600 cursor-pointer transition-colors" />
                        <MapPin size={20} className="hover:text-indigo-600 cursor-pointer transition-colors" />
                        <Music size={20} className="hover:text-indigo-600 cursor-pointer transition-colors" />
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
