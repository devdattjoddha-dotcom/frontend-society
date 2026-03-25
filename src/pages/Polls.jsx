import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Vote,
    Plus,
    Clock,
    Trash2,
    X
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Polls = () => {
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newPoll, setNewPoll] = useState({
        question: '',
        options: ['', ''],
        expiresAt: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 16)
    });

    const { user } = useAuth();
    const isAdmin = user?.role === 'ROLE_ADMIN';

    useEffect(() => {
        fetchPolls();
    }, []);

    const fetchPolls = async () => {
        setLoading(true);
        try {
            const response = await api.get('/member/polls');
            setPolls(response.data);
        } catch (error) {
            console.error('Error fetching polls:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleVote = async (pollId, option) => {
        try {
            await api.post(`/member/polls/${pollId}/vote`, null, {
                params: { selectedOption: option }
            });
            fetchPolls();
        } catch (error) {
            alert(error.response?.data?.message || 'Vote failed');
        }
    };

    const handleCreatePoll = async (e) => {
        e.preventDefault();

        const filteredOptions = newPoll.options.filter(o => o.trim() !== '');

        if (filteredOptions.length < 2) {
            alert('Minimum 2 options required');
            return;
        }

        try {
            await api.post('/admin/polls', {
                ...newPoll,
                options: filteredOptions
            });

            setShowModal(false);
            setNewPoll({
                question: '',
                options: ['', ''],
                expiresAt: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 16)
            });

            fetchPolls();
        } catch {
            alert('Poll creation failed');
        }
    };

    const deletePoll = async (id) => {
        if (!window.confirm('Delete poll?')) return;

        try {
            await api.delete(`/admin/polls/${id}`);
            setPolls(polls.filter(p => p.id !== id));
        } catch {
            alert('Delete failed');
        }
    };

    const isExpired = (date) => new Date(date) < new Date();

    return (
        <div className="space-y-10">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">
                        Society Polls
                    </h1>
                    <p className="text-slate-500">
                        Vote on important community decisions
                    </p>
                </div>

                {isAdmin && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow"
                    >
                        <Plus size={18} />
                        Create Poll
                    </button>
                )}
            </div>

            {/* Poll List */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1,2,3].map(i=>(
                        <div key={i} className="h-56 bg-gray-100 animate-pulse rounded-2xl"/>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <AnimatePresence>

                        {polls.map((poll, index) => {

                            const totalVotes = Object.values(poll.results || {})
                                .reduce((a, b) => a + b, 0);

                            return (
                                <motion.div
                                    key={poll.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="bg-white p-8 rounded-3xl border border-gray-100 shadow hover:shadow-lg transition"
                                >

                                    {/* Status */}
                                    <div className="flex justify-between mb-6">

                                        <div className={`px-3 py-1 rounded-full text-xs font-bold
                                            ${isExpired(poll.expiresAt)
                                                ? 'bg-gray-100 text-gray-400'
                                                : 'bg-green-100 text-green-600'
                                            }`}>
                                            {isExpired(poll.expiresAt) ? 'Closed' : 'Active'}
                                        </div>

                                        <div className="text-xs text-gray-400 flex items-center gap-1">
                                            <Clock size={14}/>
                                            {new Date(poll.expiresAt).toLocaleDateString()}
                                        </div>

                                    </div>

                                    {/* Question */}
                                    <h3 className="text-xl font-bold text-gray-900 mb-6">
                                        {poll.question}
                                    </h3>

                                    {/* Options */}
                                    <div className="space-y-4">

                                        {(poll.options || []).map(opt => {

                                            const votes = poll.results?.[opt] || 0;
                                            const percent =
                                                totalVotes === 0 ? 0 : (votes / totalVotes) * 100;

                                            return (
                                                <motion.button
                                                    key={opt}
                                                    whileHover={{ scale: isExpired(poll.expiresAt) ? 1 : 1.02 }}
                                                    whileTap={{ scale: 0.97 }}
                                                    disabled={isExpired(poll.expiresAt)}
                                                    onClick={() => handleVote(poll.id, opt)}
                                                    className={`w-full relative overflow-hidden rounded-xl border p-4 text-left
                                                    ${isExpired(poll.expiresAt)
                                                        ? 'bg-gray-50 border-gray-100'
                                                        : 'bg-white border-gray-200 hover:border-indigo-400'}
                                                    `}
                                                >

                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${percent}%` }}
                                                        className="absolute left-0 top-0 bottom-0 bg-indigo-50"
                                                    />

                                                    <div className="relative flex justify-between items-center">

                                                        <span className="font-semibold text-gray-800">
                                                            {opt}
                                                        </span>

                                                        <div className="flex gap-3 items-center">
                                                            <span className="font-bold text-indigo-600">
                                                                {Math.round(percent)}%
                                                            </span>
                                                            <span className="text-xs text-gray-400">
                                                                {votes} votes
                                                            </span>
                                                        </div>

                                                    </div>

                                                </motion.button>
                                            );
                                        })}

                                    </div>

                                    {/* Footer */}
                                    <div className="mt-6 pt-4 border-t flex justify-between text-sm text-gray-500">

                                        <span>
                                            {totalVotes} total votes
                                        </span>

                                        {isAdmin && (
                                            <button
                                                onClick={() => deletePoll(poll.id)}
                                                className="text-red-400 hover:text-red-600"
                                            >
                                                <Trash2 size={16}/>
                                            </button>
                                        )}

                                    </div>

                                </motion.div>
                            );

                        })}

                    </AnimatePresence>

                    {polls.length === 0 && (
                        <div className="col-span-full text-center py-20 bg-white border border-dashed rounded-3xl">
                            <Vote size={40} className="mx-auto text-gray-300 mb-4"/>
                            <p className="text-gray-500 font-medium">
                                No polls available
                            </p>
                        </div>
                    )}

                </div>
            )}

            {/* Create Poll Modal */}

            <AnimatePresence>
                {showModal && (

                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-black/40"
                        />

                        <motion.div
                            initial={{ scale: .9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: .9, opacity: 0 }}
                            className="relative bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl"
                        >

                            <h2 className="text-xl font-bold mb-6">
                                Create Poll
                            </h2>

                            <form onSubmit={handleCreatePoll} className="space-y-4">

                                <input
                                    required
                                    placeholder="Poll question"
                                    value={newPoll.question}
                                    onChange={(e)=>setNewPoll({...newPoll,question:e.target.value})}
                                    className="w-full border rounded-xl p-3"
                                />

                                {newPoll.options.map((opt,i)=>(
                                    <input
                                        key={i}
                                        required
                                        placeholder={`Option ${i+1}`}
                                        value={opt}
                                        onChange={(e)=>{
                                            const arr=[...newPoll.options];
                                            arr[i]=e.target.value;
                                            setNewPoll({...newPoll,options:arr});
                                        }}
                                        className="w-full border rounded-xl p-3"
                                    />
                                ))}

                                <button
                                    type="button"
                                    onClick={()=>setNewPoll({...newPoll,options:[...newPoll.options,'']})}
                                    className="text-indigo-600 text-sm font-semibold"
                                >
                                    + Add Option
                                </button>

                                <input
                                    type="datetime-local"
                                    value={newPoll.expiresAt}
                                    onChange={(e)=>setNewPoll({...newPoll,expiresAt:e.target.value})}
                                    className="w-full border rounded-xl p-3"
                                />

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={()=>setShowModal(false)}
                                        className="flex-1 border rounded-xl p-3"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="flex-1 bg-indigo-600 text-white rounded-xl p-3 font-bold"
                                    >
                                        Create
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

export default Polls;