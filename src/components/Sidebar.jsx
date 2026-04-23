import React from 'react';
import { LayoutDashboard, AlertOctagon, Users } from 'lucide-react';

export const Sidebar = ({ activePage, setActivePage, isOpen }) => {
    const navItems = [
        { id: 'invoice', label: 'Keuangan & Faktur', icon: LayoutDashboard },
        { id: 'cxissue', label: 'Masalah QC & CX', icon: AlertOctagon },
        { id: 'customer', label: 'Demografi Pelanggan', icon: Users },
    ];

    return (
        <div
            className={`bg-[#1a1b23] border-r border-gray-800 flex flex-col transition-all duration-300 ease-in-out z-40 shrink-0
                fixed lg:static inset-y-0 left-0
                ${isOpen ? 'w-64' : 'w-0 lg:w-[72px] overflow-hidden'}`}
        >
            {/* Logo Area */}
            <div className="h-16 flex items-center justify-center lg:justify-start lg:px-5 border-b border-gray-800 overflow-hidden">
                <div className="flex items-center min-w-max">
                    <div className="p-2 bg-gray-800 rounded-lg shrink-0">
                        <div className="flex flex-col gap-1 items-start">
                            <div className="w-5 h-2 bg-[#E8A838] rounded-full transform skew-x-12 relative left-1"></div>
                            <div className="w-5 h-2 bg-[#2EC4B6] rounded-full transform skew-x-12"></div>
                        </div>
                    </div>

                    <div className={`ml-3 transition-opacity duration-300 ${isOpen ? 'opacity-100 flex' : 'opacity-0 hidden'}`}>
                        <h1 className="text-sm font-bold text-white tracking-tight leading-tight">Shoe<br />Workshop</h1>
                    </div>
                </div>
            </div>

            {/* Navigation Menu */}
            <div className="flex-grow py-6 flex flex-col gap-3 px-3">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActivePage(item.id)}
                            title={!isOpen ? item.label : undefined}
                            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all outline-none ${isActive
                                ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20 shadow-[0_0_15px_rgba(46,196,182,0.1)]'
                                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50 border border-transparent'
                                } ${!isOpen ? 'justify-center' : 'justify-start'}`}
                        >
                            <div className="shrink-0 flex items-center justify-center">
                                <Icon size={20} className={isActive ? 'text-teal-400' : ''} />
                            </div>
                            {isOpen && (
                                <span className="text-sm font-medium whitespace-nowrap opacity-100 animate-fade-in">{item.label}</span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
