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
            <div className={`h-20 flex items-center border-b border-white/5 overflow-hidden transition-all duration-300 ${isOpen ? 'justify-start px-6' : 'justify-center'}`}>
                <div className="flex items-center">
                    <div className="relative group flex items-center justify-center">
                        <div className="absolute -inset-3 bg-gradient-to-r from-orange-500/20 to-yellow-500/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition duration-700"></div>
                        <div className="relative w-10 h-10 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
                            <img src="/logo.png" alt="Logo" className="w-full h-full object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]" />
                        </div>
                    </div>

                    <div className={`ml-4 transition-all duration-300 ${isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 hidden'}`}>
                        <div className="flex flex-col">
                            <span className="text-sm font-black text-white tracking-[0.2em] uppercase leading-none">SHOE</span>
                            <span className="text-[10px] font-medium text-orange-500 tracking-[0.3em] uppercase mt-1">WORKSHOP</span>
                        </div>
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
