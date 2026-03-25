import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Megaphone,
    Receipt,
    LifeBuoy,
    Wallet,
    Vote,
    Users,
    X,
    Building2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const { user } = useAuth();
    const role = user?.role;

    const menuItems = [
        {
            name:
                role === 'ROLE_MEMBER'
                    ? 'Dashboard'
                    : role === 'ROLE_CHAIRMAN'
                    ? 'Society Dashboard'
                    : 'Control Panel',
            icon: LayoutDashboard,
            path:
                role === 'ROLE_ADMIN'
                    ? '/admin/dashboard'
                    : role === 'ROLE_CHAIRMAN'
                    ? '/chairman/dashboard'
                    : '/member/dashboard'
        },

        { name: 'Notice Board', icon: Megaphone, path: '/notices' },

        // Polls visible to everyone
        { name: 'Society Polls', icon: Vote, path: '/polls' },

        { name: 'Manage Bills', icon: Receipt, path: '/bills' },

        { name: 'Complaints', icon: LifeBuoy, path: '/complaints' },

        { name: 'Marketplace', icon: Building2, path: '/marketplace' }
    ];

    // Admin & Chairman only
    if (role === 'ROLE_ADMIN' || role === 'ROLE_CHAIRMAN') {
        menuItems.push({ name: 'Expenses', icon: Wallet, path: '/expenses' });
        menuItems.push({ name: 'Residents', icon: Users, path: '/admin/members' });
    }

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
                    onClick={toggleSidebar}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 z-50 transform transition-transform duration-300 lg:translate-x-0 lg:static ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="h-full flex flex-col p-6">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
                                <LayoutDashboard className="text-white w-6 h-6" />
                            </div>
                            <span className="font-extrabold text-xl text-slate-900 tracking-tight">
                                Society.
                            </span>
                        </div>

                        <button
                            onClick={toggleSidebar}
                            className="lg:hidden text-slate-500 hover:text-slate-900"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <nav className="flex-1 space-y-1">
                        {menuItems.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                className={({ isActive }) => `
                                    flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all group
                                    ${
                                        isActive
                                            ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                                    }
                                `}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.name}</span>
                            </NavLink>
                        ))}
                    </nav>

                    <div className="mt-auto pt-6 border-t border-slate-100">
                        <NavLink
                            to="/profile"
                            className={({ isActive }) => `
                                bg-slate-50 p-4 rounded-2xl flex items-center gap-3 transition-all hover:bg-indigo-50 group
                                ${isActive ? 'ring-2 ring-indigo-500 ring-offset-2' : ''}
                            `}
                        >
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold uppercase group-hover:bg-indigo-600 group-hover:text-white transition-colors shrink-0">
                                {user?.fullName?.charAt(0) || 'U'}
                            </div>

                            <div className="overflow-hidden">
                                <p className="text-sm font-bold text-slate-900 truncate">
                                    {user?.fullName}
                                </p>

                                <div className="flex flex-col">
                                    <p className="text-[10px] uppercase font-black text-indigo-600 tracking-widest leading-none mt-1">
                                        {role === 'ROLE_CHAIRMAN'
                                            ? 'Society Chairman'
                                            : role === 'ROLE_ADMIN'
                                            ? 'System Admin'
                                            : 'Society Member'}
                                    </p>

                                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5 tracking-tighter">
                                        {role === 'ROLE_CHAIRMAN'
                                            ? 'Governance & Approvals'
                                            : role === 'ROLE_ADMIN'
                                            ? 'Full System Access'
                                            : 'Verified Resident'}
                                    </p>
                                </div>
                            </div>
                        </NavLink>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;