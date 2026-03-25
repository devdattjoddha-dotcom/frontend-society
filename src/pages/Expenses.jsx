import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Wallet,
    Plus,
    Search,
    Calendar,
    Tag,
    DollarSign,
    Trash2,
    FileText,
    TrendingDown,
    ArrowUpRight,
    ChevronDown
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Expenses = () => {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [activeCategory, setActiveCategory] = useState('ALL');
    const [newExpense, setNewExpense] = useState({
        title: '',
        description: '',
        category: 'MAINTENANCE',
        amount: '',
        expenseDate: new Date().toISOString().split('T')[0],
        receiptUrl: ''
    });

    const { user } = useAuth();
    const isAdmin = user?.role === 'ROLE_ADMIN';

    const categories = [
        'MAINTENANCE', 'ELECTRICITY', 'WATER', 'SECURITY',
        'CLEANING', 'REPAIRS', 'EVENTS', 'SALARY', 'MISCELLANEOUS'
    ];

    useEffect(() => {
        fetchExpenses();
    }, [activeCategory]);

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const response = await api.get('/member/expenses');
            let data = response.data;
            if (activeCategory !== 'ALL') {
                data = data.filter(e => e.category === activeCategory);
            }
            setExpenses(data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/expenses', newExpense);
            setShowModal(false);
            setNewExpense({
                title: '',
                description: '',
                category: 'MAINTENANCE',
                amount: '',
                expenseDate: new Date().toISOString().split('T')[0],
                receiptUrl: ''
            });
            fetchExpenses();
        } catch (error) {
            alert('Failed to add expense. Ensure amount is a number.');
        }
    };

    const deleteExpense = async (id) => {
        if (!window.confirm('Delete this expense record?')) return;
        try {
            await api.delete(`/admin/expenses/${id}`);
            setExpenses(expenses.filter(e => e.id !== id));
        } catch (error) {
            alert('Delete failed');
        }
    };

    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    return (
        <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Society Expenses</h1>
                    <p className="text-slate-500 font-medium">Tracking transparency & financial health</p>
                </div>

                {isAdmin && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95"
                    >
                        <Plus size={18} />
                        Add Expense
                    </button>
                )}
            </div>

            {/* Financial Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100 flex flex-col justify-between overflow-hidden relative group">
                    <div className="relative z-10">
                        <p className="text-indigo-100 font-bold text-[10px] uppercase tracking-widest mb-2">Total Monthly Expenditure</p>
                        <h2 className="text-4xl font-black">₹ {totalAmount.toLocaleString()}</h2>
                    </div>
                    <div className="mt-8 relative z-10 flex items-center gap-2 text-indigo-100 text-xs font-bold">
                        <ArrowUpRight size={14} className="text-emerald-400" />
                        <span>Increased 12% from last month</span>
                    </div>
                    {/* Abstract Shape */}
                    <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-500" />
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
                        <Tag size={24} />
                    </div>
                    <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-1">Top Category</p>
                    <p className="text-xl font-black text-slate-900">Electricity</p>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-4">
                        <Calendar size={24} />
                    </div>
                    <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-1">Next Settlement</p>
                    <p className="text-xl font-black text-slate-900">01 March</p>
                </div>
            </div>

            {/* Filters Area */}
            <div className="flex bg-white p-2 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto no-scrollbar">
                <button
                    onClick={() => setActiveCategory('ALL')}
                    className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${activeCategory === 'ALL' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-slate-500 hover:text-indigo-600'}`}
                >
                    All Categories
                </button>
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-slate-500 hover:text-indigo-600'}`}
                    >
                        {cat.charAt(0) + cat.slice(1).toLowerCase()}
                    </button>
                ))}
            </div>

            {/* Expense Table */}
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Expense Title</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Category</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Date</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Amount</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {expenses.map((expense) => (
                                <tr key={expense.id} className="group hover:bg-slate-50/50 transition-all duration-300">
                                    <td className="px-10 py-7">
                                        <div>
                                            <span className="font-bold text-slate-900 block">{expense.title}</span>
                                            <span className="text-xs text-slate-400 font-medium">{expense.description || 'No description'}</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-7">
                                        <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                            {expense.category}
                                        </span>
                                    </td>
                                    <td className="px-10 py-7">
                                        <div className="flex items-center gap-2 text-slate-500 font-semibold text-xs whitespace-nowrap">
                                            <Calendar size={14} className="text-slate-300" />
                                            {new Date(expense.expenseDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </div>
                                    </td>
                                    <td className="px-10 py-7 text-lg font-black text-slate-900 tracking-tight">₹ {expense.amount.toLocaleString()}</td>
                                    <td className="px-10 py-7 text-right">
                                        <div className="flex items-center justify-end gap-3 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                                            {expense.receiptUrl && (
                                                <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all" title="View Receipt">
                                                    <FileText size={20} />
                                                </button>
                                            )}
                                            {isAdmin && (
                                                <button
                                                    onClick={() => deleteExpense(expense.id)}
                                                    className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {expenses.length === 0 && !loading && (
                        <div className="py-24 text-center bg-white rounded-[3rem]">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                                <Wallet size={40} />
                            </div>
                            <p className="text-slate-400 font-bold">No expense records found for this category</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Expense Modal */}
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
                            <h2 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Record Expense</h2>

                            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
                                <div className="col-span-2 space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                                    <input
                                        required
                                        placeholder="e.g. Electric Bill Jan 2026"
                                        value={newExpense.title}
                                        onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Amount (₹)</label>
                                    <input
                                        required
                                        type="number"
                                        placeholder="0.00"
                                        value={newExpense.amount}
                                        onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date</label>
                                    <input
                                        required
                                        type="date"
                                        value={newExpense.expenseDate}
                                        onChange={(e) => setNewExpense({ ...newExpense, expenseDate: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    />
                                </div>

                                <div className="col-span-2 space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                                    <select
                                        value={newExpense.category}
                                        onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 appearance-none cursor-pointer"
                                    >
                                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>

                                <div className="col-span-2 flex items-center gap-4 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all font-bold"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-slate-900 hover:bg-black text-white px-6 py-4 rounded-2xl font-bold shadow-xl shadow-slate-200 transition-all active:scale-95 font-bold"
                                    >
                                        Confirm Recipt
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

export default Expenses;
