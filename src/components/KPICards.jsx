import React from 'react';
import { formatCurrency } from '../utils/dataUtils';
import { Receipt, Wallet, AlertCircle, TrendingUp, Layers } from 'lucide-react';

const KPICard = ({ title, value, icon: Icon, subtitle, type = 'default' }) => {
    const borderColors = {
        default: 'border-l-teal-500',
        warning: 'border-l-amber-500',
        danger: 'border-l-rose-500',
        success: 'border-l-emerald-500'
    };

    const getPercentageColor = (text) => {
        if (!text) return '';
        if (text.includes('+') || text.includes('▲')) return 'text-emerald-400';
        if (text.includes('-') || text.includes('▼')) return 'text-rose-400';
        return 'text-gray-400';
    };

    return (
        <div className={`bg-[#1a1b23] rounded-xl p-3 lg:p-4 shadow-lg border border-gray-800 border-l-4 ${borderColors[type]} flex flex-col justify-between h-full hover:bg-[#1f212a] transition-colors relative overflow-hidden`}>
            {/* Background Icon Watermark */}
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] pointer-events-none">
                <Icon size={100} />
            </div>

            <div className="flex justify-between items-start mb-2">
                <h3 className="text-gray-400 font-medium text-xs lg:text-sm">{title}</h3>
                <div className="p-1.5 lg:p-2 bg-gray-800/50 rounded-lg text-gray-300">
                    <Icon size={16} />
                </div>
            </div>

            <div>
                <p className="text-lg lg:text-xl font-bold text-white tracking-tight">{value}</p>

                {subtitle && (
                    <div className="mt-1 flex items-center text-[10px]">
                        <span className={`font-medium ${getPercentageColor(subtitle)}`}>
                            {subtitle}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

const CollectionRateRing = ({ rate }) => {
    const safeRate = Math.min(Math.max(rate || 0, 0), 100);
    const radius = 24;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (safeRate / 100) * circumference;

    const color = safeRate >= 80 ? '#10B981' : safeRate >= 60 ? '#2EC4B6' : safeRate >= 40 ? '#E8A838' : '#F43F5E';

    return (
        <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 lg:w-16 lg:h-16 shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx="50%"
                        cy="50%"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-gray-800"
                    />
                    <circle
                        cx="50%"
                        cy="50%"
                        r={radius}
                        stroke={color}
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[10px] lg:text-[11px] font-bold text-white tracking-widest">{safeRate.toFixed(1)}%</span>
                </div>
            </div>
            <div>
                <h3 className="text-gray-400 font-medium text-xs lg:text-sm">Collection Rate</h3>
                <p className="text-[10px] text-gray-500">Selesai Dibayar</p>
            </div>
        </div>
    );
};

export const KPICards = ({ kpis }) => {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4 mb-4 shrink-0">
            <KPICard
                title="Total Billing"
                value={formatCurrency(kpis.totalBilling)}
                icon={Receipt}
                type="default"
            />
            <KPICard
                title="Amount Paid"
                value={formatCurrency(kpis.amountPaid)}
                icon={Wallet}
                type="success"
            />
            <KPICard
                title="Remaining Balance"
                value={formatCurrency(kpis.remainingBalance)}
                icon={AlertCircle}
                type={kpis.remainingBalance > 0 ? "warning" : "default"}
            />

            {/* Special Card for Collection Rate */}
            <div className="col-span-1 md:col-span-2 lg:col-span-1 bg-[#1a1b23] rounded-xl p-3 lg:p-4 shadow-lg border border-gray-800 border-l-4 border-l-teal-500 flex items-center h-full hover:bg-[#1f212a] transition-colors relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] pointer-events-none">
                    <TrendingUp size={100} />
                </div>
                <CollectionRateRing rate={kpis.collectionRate} />
            </div>

            <KPICard
                title="Total Invoices"
                value={kpis.totalInvoices.toLocaleString('id-ID')}
                icon={Layers}
                type="default"
            />
        </div>
    );
};

export default KPICards;
