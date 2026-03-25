import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, Camera, Shield, Save, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Profile = () => {
    const { user } = useAuth();
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({
        fullName: user?.fullName || '',
        phoneNumber: user?.phoneNumber || '',
        profilePicture: ''
    });
    const [passwords, setPasswords] = useState({ old: '', new: '' });
    const [msg, setMsg] = useState({ type: '', text: '' });

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put('/member/profile', null, { params: formData });
            setMsg({ type: 'success', text: 'Profile updated successfully!' });
            setEditing(false);
        } catch (error) {
            setMsg({ type: 'error', text: 'Update failed' });
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        try {
            await api.put('/member/change-password', null, {
                params: { oldPassword: passwords.old, newPassword: passwords.new }
            });
            setMsg({ type: 'success', text: 'Password changed successfully!' });
            setPasswords({ old: '', new: '' });
        } catch (error) {
            setMsg({ type: 'error', text: error.response?.data || 'Password change failed' });
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10 pb-20">
            <header>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Account Settings</h1>
                <p className="text-slate-500 font-medium">Manage your personal information and security</p>
            </header>

            {msg.text && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-2xl flex items-center gap-3 font-bold text-sm ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-500 border border-red-100'}`}
                >
                    <CheckCircle2 size={18} />
                    {msg.text}
                </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left Column: Avatar & Basic Info */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm text-center relative overflow-hidden">
                        <div className="relative inline-block mb-6">
                            <div className="w-32 h-32 rounded-[2.5rem] bg-indigo-50 flex items-center justify-center text-4xl font-black text-indigo-600">
                                {user?.fullName?.charAt(0)}
                            </div>
                            <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg border-4 border-white hover:scale-110 transition-transform">
                                <Camera size={18} />
                            </button>
                        </div>
                        <h2 className="text-xl font-black text-slate-900 leading-tight">{user?.fullName}</h2>
                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mt-1">{user?.role?.replace('ROLE_', '')}</p>

                        <div className="mt-8 pt-8 border-t border-slate-50 space-y-4 text-left">
                            <div className="flex items-center gap-3 text-slate-500">
                                <Mail size={16} className="text-slate-300 shrink-0" />
                                <span className="text-xs font-semibold truncate">{user?.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-500">
                                <Phone size={16} className="text-slate-300 shrink-0" />
                                <span className="text-xs font-semibold">{user?.phoneNumber || 'No phone set'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Forms */}
                <div className="lg:col-span-2 space-y-10">
                    {/* General Settings */}
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-lg font-bold text-slate-900">Personal Details</h3>
                            <button onClick={() => setEditing(!editing)} className="text-xs font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700">
                                {editing ? 'Cancel' : 'Edit Profile'}
                            </button>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <input
                                        disabled={!editing}
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                                    <input
                                        disabled={!editing}
                                        value={formData.phoneNumber}
                                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                                    />
                                </div>
                            </div>

                            {editing && (
                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    type="submit"
                                    className="bg-indigo-600 text-white font-black px-8 py-4 rounded-2xl shadow-lg shadow-indigo-100 flex items-center gap-2 active:scale-95 transition-all"
                                >
                                    <Save size={18} />
                                    Save Changes
                                </motion.button>
                            )}
                        </form>
                    </div>

                    {/* Security Settings */}
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-900 mb-8">Security & Password</h3>
                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input
                                            required
                                            type="password"
                                            value={passwords.old}
                                            onChange={(e) => setPasswords({ ...passwords, old: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                                    <div className="relative">
                                        <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input
                                            required
                                            type="password"
                                            value={passwords.new}
                                            onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                            placeholder="New choice"
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="bg-slate-900 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-slate-100 active:scale-95 transition-all"
                            >
                                Update Security
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
