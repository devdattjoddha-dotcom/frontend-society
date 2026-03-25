import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Receipt, Download, CreditCard, Clock, CheckCircle, Search, Filter, Wallet } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext'; // Assuming useAuth is in AuthContext

const Billing = () => {
    const { user } = useAuth();
    const role = user?.role;
    const isManagement = role === 'ROLE_ADMIN' || role === 'ROLE_CHAIRMAN';

    const [bills, setBills] = useState([]); // This will hold personal bills
    const [allBills, setAllBills] = useState([]); // For management view
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('personal'); // 'personal' or 'society'
    const [payingId, setPayingId] = useState(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [totalDue, setTotalDue] = useState(0);
    const [lastPayment, setLastPayment] = useState(null);
    const [nextDueDate, setNextDueDate] = useState(null);

    useEffect(() => {
        if (isManagement && viewMode === 'society') {
            fetchAllBills();
        } else {
            fetchPersonalBills();
        }
    }, [viewMode, isManagement]); // Added isManagement to dependency array

    useEffect(() => {
        // Calculate total due from pending bills based on view mode
        const sourceBills = viewMode === 'society' ? allBills : bills;

        const unpaid = sourceBills.filter(b => b.status === 'UNPAID');
        const due = unpaid.reduce((sum, b) => sum + b.totalAmount, 0);
        setTotalDue(due);

        // Find last payment
        const paid = sourceBills.filter(b => b.status === 'PAID');
        if (paid.length > 0) {
            const latestPaid = [...paid].sort((a, b) => b.id - a.id)[0];
            setLastPayment(latestPaid);
        } else {
            setLastPayment(null);
        }

        // Find next due date
        if (unpaid.length > 0) {
            const nextDue = [...unpaid].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
            setNextDueDate(nextDue);
        } else {
            setNextDueDate(null);
        }
    }, [bills, allBills, viewMode]);

    const fetchPersonalBills = async () => {
        setLoading(true);
        try {
            const response = await api.get('/member/bills');
            setBills(response.data);
        } catch (error) {
            console.error('Error fetching bills:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllBills = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/bills');
            setAllBills(response.data);
        } catch (error) {
            console.error('Error fetching society bills:', error);
        } finally {
            setLoading(false);
        }
    };

    const simulatePayment = async (id) => {
        setPayingId(id);
        try {
            await api.put(`/member/bills/${id}/simulate-pay`);
            // Update local state to show as paid
            setBills(bills.map(b => b.id === id ? { ...b, status: 'PAID' } : b));
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 5000); // Hide after 5 sec
        } catch (error) {
            alert('Failed to simulate payment');
        } finally {
            setPayingId(null);
        }
    };

    const downloadInvoice = (bill) => {
        const invoiceContent = `
            -------------------------------------------
            VARNIRAJ RESIDENCIES - MAINTENANCE RECEIPT
            -------------------------------------------
            Bill ID: ${bill.id}
            Member: ${bill.memberName || 'Resident'}
            Period: ${bill.billMonth}
            Amount: ₹ ${bill.totalAmount}
            Status: ${bill.status}
            Date: ${new Date().toLocaleDateString()}
            -------------------------------------------
            Thank you for your timely payment!
        `;
        const blob = new Blob([invoiceContent], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Invoice_${bill.billMonth}.txt`;
        a.click();
    };

    return (
        <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Maintenance Bills</h1>
                    <p className="text-slate-500 font-medium">Manage and pay your society dues</p>
                </div>

                <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                    <button
                        onClick={() => setViewMode('personal')}
                        className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${viewMode === 'personal' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-900'}`}
                    >
                        My Bills
                    </button>
                    {isManagement && (
                        <button
                            onClick={() => setViewMode('society')}
                            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${viewMode === 'society' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-900'}`}
                        >
                            Society Collections
                        </button>
                    )}
                </div>
            </div>

            {/* Success Notification - Fixed Toast */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: -100, x: '-50%' }}
                        animate={{ opacity: 1, y: 20, x: '-50%' }}
                        exit={{ opacity: 0, y: -100, x: '-50%' }}
                        className="fixed top-0 left-1/2 z-[1000] w-full max-w-md"
                    >
                        <div className="bg-emerald-500 text-white p-6 rounded-[2rem] shadow-2xl flex items-center gap-4 border border-emerald-400">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
                                <CheckCircle size={28} />
                            </div>
                            <div>
                                <p className="font-black text-sm uppercase tracking-widest leading-none">Payment Complete!</p>
                                <p className="text-xs font-bold opacity-90 mt-1.5">Society maintenance successfully updated.</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm col-span-1 md:col-span-2 flex items-center gap-6">
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center">
                        <Wallet size={32} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Current Balance Due</p>
                        <p className="text-4xl font-black text-slate-900 leading-none">₹ {totalDue.toLocaleString()}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-center">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Last Payment</p>
                    <p className="text-xl font-bold text-slate-900">
                        {lastPayment ? `₹ ${lastPayment.totalAmount.toLocaleString()}` : '—'}
                    </p>
                    <p className="text-[10px] font-bold text-emerald-500 uppercase mt-1">
                        {lastPayment ? lastPayment.billMonth : 'No prior payments'}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-center">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Due Date</p>
                    <p className={`text-xl font-bold tracking-tight ${nextDueDate ? 'text-red-500' : 'text-slate-400'}`}>
                        {nextDueDate ? nextDueDate.dueDate : '—'}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">
                        {nextDueDate ? `For ${nextDueDate.billMonth}` : 'No pending bills'}
                    </p>
                </div>
            </div>

            {/* Bills Table Card */}
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <h2 className="text-xl font-bold text-slate-900">Payment History</h2>
                    <div className="relative group w-full sm:w-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search by month..."
                            className="bg-slate-50 border border-slate-100 rounded-xl py-3 pl-12 pr-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 md:w-64 w-full"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Bill Period</th>
                                {viewMode === 'society' && <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Resident</th>}
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Total Amount</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Due Date</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {(viewMode === 'personal' ? bills : allBills).map((bill) => (
                                <tr key={bill.id} className="group hover:bg-slate-50/50 transition-all duration-300">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-all flex items-center justify-center shadow-sm">
                                                <Receipt size={18} />
                                            </div>
                                            <span className="font-bold text-slate-900">{bill.billMonth}</span>
                                        </div>
                                    </td>
                                    {viewMode === 'society' && (
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-black uppercase">
                                                    {bill.memberName ? bill.memberName.charAt(0) : 'U'}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-slate-900">{bill.memberName || 'Unknown Resident'}</span>
                                                    <span className="text-[10px] font-bold text-slate-400">FLAT: {bill.flatNumber || 'N/A'}</span>
                                                </div>
                                            </div>
                                        </td>
                                    )}
                                    <td className="px-8 py-6 font-black text-slate-900 tracking-tight">₹ {bill.totalAmount.toLocaleString()}</td>
                                    <td className="px-8 py-6 font-semibold text-slate-500 text-sm whitespace-nowrap">{bill.dueDate}</td>
                                    <td className="px-8 py-6">
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${bill.status === 'PAID' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                                            }`}>
                                            {bill.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-3 transition-all duration-300">
                                            <button
                                                onClick={() => downloadInvoice(bill)}
                                                className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                                                title="Download Invoice"
                                            >
                                                <Download size={20} />
                                            </button>
                                            {viewMode === 'personal' && bill.status === 'UNPAID' && (
                                                <button
                                                    onClick={() => simulatePayment(bill.id)}
                                                    disabled={payingId === bill.id}
                                                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50"
                                                >
                                                    {payingId === bill.id ? <Clock size={16} className="animate-spin" /> : <CreditCard size={16} />}
                                                    <span className="text-xs">Quick Pay</span>
                                                </button>
                                            )}
                                            {bill.status === 'PAID' && (
                                                <div className="text-emerald-500 bg-emerald-100 p-2.5 rounded-xl">
                                                    <CheckCircle size={20} />
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {(viewMode === 'personal' ? bills : allBills).length === 0 && !loading && (
                        <div className="py-20 text-center text-slate-400">
                            <Receipt size={60} className="mx-auto mb-4 opacity-10" />
                            <p className="font-bold">No bills found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Billing;
