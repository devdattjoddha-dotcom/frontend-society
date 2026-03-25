import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { Menu, Bell, LogOut, Search } from 'lucide-react';

const DashboardLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, logout } = useAuth();

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Top Header */}
                <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-30">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-xl"
                        >
                            <Menu size={24} />
                        </button>

                        <div className="hidden sm:flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2 w-72 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                            <Search className="text-slate-400 mr-2" size={18} />
                            <input
                                type="text"
                                placeholder="Search anything..."
                                className="bg-transparent border-none focus:ring-0 text-sm w-full placeholder:text-slate-400 text-slate-700"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-4">
                        <button className="p-2.5 text-slate-500 hover:bg-slate-50 rounded-2xl relative transition-colors">
                            <Bell size={20} />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>

                        <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block"></div>

                        <div className="flex items-center gap-3 pl-2">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-bold text-slate-900">{user?.fullName}</p>
                                <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest leading-none mt-1">
                                    {user?.role?.replace('ROLE_', '')}
                                </p>
                            </div>
                            <button
                                onClick={logout}
                                className="p-2.5 text-red-500 hover:bg-red-50 rounded-2xl transition-colors title='Logout'"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Main Content Scrollable Area */}
                <main className="flex-1 overflow-y-auto p-6 sm:p-10">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
