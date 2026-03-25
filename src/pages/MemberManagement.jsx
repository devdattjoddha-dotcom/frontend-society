import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, Phone, Mail, Home, ShieldCheck, UserCheck, UserX } from 'lucide-react';
import api from '../services/api';

const MemberManagement = () => {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('ALL');
    const [filterStatus, setFilterStatus] = useState('ALL');

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            const res = await api.get('/admin/members');
            setMembers(res.data);
        } catch (error) {
            console.error('Error fetching members:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleActive = async (memberId, currentStatus) => {
        const action = currentStatus ? 'deactivate' : 'activate';
        if (!window.confirm(`Are you sure you want to ${action} this member?`)) return;
        try {
            await api.put(`/admin/members/${memberId}/${action}`);
            fetchMembers();
        } catch (error) {
            console.error('Error updating member status:', error);
            alert('Failed to update member status.');
        }
    };

    const handleApprove = async (memberId) => {
        if (!window.confirm('Are you sure you want to approve this member?')) return;
        try {
            await api.put(`/admin/members/${memberId}/approve`);
            fetchMembers();
        } catch (error) {
            console.error('Error approving member:', error);
            alert('Failed to approve member.');
        }
    };

    const filteredMembers = members.filter(member => {
        const matchesSearch =
            member.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.flatNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.wingName?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRole = filterRole === 'ALL' || member.role === filterRole;

        const matchesStatus =
            filterStatus === 'ALL' ||
            (filterStatus === 'ACTIVE' && member.isActive) ||
            (filterStatus === 'INACTIVE' && !member.isActive) ||
            (filterStatus === 'APPROVED' && member.isApproved) ||
            (filterStatus === 'PENDING' && !member.isApproved);

        return matchesSearch && matchesRole && matchesStatus;
    });

    const totalActive = members.filter(m => m.isActive).length;
    const totalPending = members.filter(m => !m.isApproved).length;

    const stats = [
        { title: 'Total Residents', value: members.length, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { title: 'Active Members', value: totalActive, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { title: 'Pending Approval', value: totalPending, icon: ShieldCheck, color: 'text-orange-600', bg: 'bg-orange-50' },
    ];

    const getRoleBadge = (role) => {
        switch (role) {
            case 'ROLE_CHAIRMAN':
                return <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-purple-50 text-purple-600 rounded-full">Chairman</span>;
            case 'ROLE_ADMIN':
                return <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-600 rounded-full">Admin</span>;
            default:
                return <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-600 rounded-full">Member</span>;
        }
    };

    return (
        <div className="space-y-10">
            <header>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Residents Directory 🏘️</h1>
                <p className="text-slate-500 font-medium">Manage and view all society members.</p>
            </header>

            {/* Stats */}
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
                        <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">{stat.title}</p>
                        <p className="text-2xl font-black text-slate-900 mt-1">{loading ? '...' : stat.value}</p>
                    </motion.div>
                ))}
            </div>

            {/* Filters & Search */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    {/* Search */}
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 flex-1 w-full focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                        <Search className="text-slate-400 mr-3" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, email, flat, or wing..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none focus:ring-0 text-sm w-full placeholder:text-slate-400 text-slate-700 outline-none"
                        />
                    </div>

                    {/* Role filter */}
                    <select
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer"
                    >
                        <option value="ALL">All Roles</option>
                        <option value="ROLE_MEMBER">Members</option>
                        <option value="ROLE_ADMIN">Admins</option>
                        <option value="ROLE_CHAIRMAN">Chairman</option>
                    </select>

                    {/* Status filter */}
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer"
                    >
                        <option value="ALL">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="APPROVED">Approved</option>
                        <option value="PENDING">Pending Approval</option>
                    </select>
                </div>

                <p className="text-xs font-bold text-slate-400 mt-4 uppercase tracking-widest">
                    Showing {filteredMembers.length} of {members.length} residents
                </p>
            </div>

            {/* Members List */}
            {loading ? (
                <div className="text-center py-20">
                    <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Loading residents...</p>
                </div>
            ) : filteredMembers.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100 shadow-sm">
                    <Users className="mx-auto text-slate-300 mb-4" size={48} />
                    <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No residents found</p>
                    <p className="text-slate-400 text-xs mt-1">Try adjusting your search or filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredMembers.map((member, index) => (
                        <motion.div
                            key={member.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.03 }}
                            className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 hover:shadow-md transition-all group"
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black uppercase shrink-0 ${member.isActive ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                                        {member.fullName?.charAt(0) || 'U'}
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{member.fullName}</h3>
                                        {getRoleBadge(member.role)}
                                    </div>
                                </div>
                            </div>

                            {/* Info */}
                            <div className="space-y-3 mb-6">
                                <div className="flex items-center gap-3 text-sm text-slate-500">
                                    <Mail size={14} className="text-slate-400 shrink-0" />
                                    <span className="truncate">{member.email}</span>
                                </div>
                                {member.phoneNumber && (
                                    <div className="flex items-center gap-3 text-sm text-slate-500">
                                        <Phone size={14} className="text-slate-400 shrink-0" />
                                        <span>{member.phoneNumber}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-3 text-sm text-slate-500">
                                    <Home size={14} className="text-slate-400 shrink-0" />
                                    <span>{member.wingName ? `${member.wingName} - ` : ''}{member.flatNumber || 'Not assigned'}</span>
                                </div>
                            </div>

                            {/* Status Badges */}
                            <div className="flex items-center gap-2 mb-6">
                                <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ${member.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                                    {member.isActive ? 'Active' : 'Inactive'}
                                </span>
                                <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ${member.isApproved ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                                    {member.isApproved ? 'Approved' : 'Pending'}
                                </span>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-4 border-t border-slate-100">
                                <button
                                    onClick={() => handleToggleActive(member.id, member.isActive)}
                                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold transition-all active:scale-95 ${member.isActive
                                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                        : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                        }`}
                                >
                                    {member.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                                    {member.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                                {!member.isApproved && (
                                    <button
                                        onClick={() => handleApprove(member.id)}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold transition-all active:scale-95 bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                                    >
                                        <ShieldCheck size={14} />
                                        Approve
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MemberManagement;