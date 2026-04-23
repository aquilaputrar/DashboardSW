import React, { useState } from 'react';
import { formatCurrency } from '../utils/dataUtils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const ComparisonCard = ({ data, onGranularityChange }) => {
    const [granularity, setGranularity] = useState('Monthly');

    const handleGranularityChange = (e) => {
        const newVal = e.target.value;
        setGranularity(newVal);
        if (onGranularityChange) {
            onGranularityChange(newVal);
        }
    };

    const { current, previous, deltaAbs, deltaPct, currentLabel, previousLabel } = data;

    const isPositive = deltaAbs > 0;
    const isNegative = deltaAbs < 0;

    return (
        <div className="bg-[#1a1b23] rounded-xl shadow-lg border border-gray-800 border-l-4 border-l-teal-500 h-full flex flex-col relative overflow-hidden group min-h-[160px]">
            {/* Background glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none transition-opacity group-hover:opacity-100 opacity-50"></div>

            {/* Header */}
            <div className="p-3 pb-0 flex justify-between items-center z-10 shrink-0">
                <h2 className="text-white font-semibold text-xs">Perbandingan Periode</h2>
                <select
                    value={granularity}
                    onChange={handleGranularityChange}
                    className="bg-gray-800 border border-gray-700 text-gray-300 text-[10px] rounded py-0.5 px-1 focus:ring-teal-500 outline-none cursor-pointer"
                >
                    <option value="Daily">Harian</option>
                    <option value="Weekly">Mingguan</option>
                    <option value="Monthly">Bulanan</option>
                </select>
            </div>

            {/* Body */}
            <div className="p-3 pt-4 flex-grow flex flex-col justify-between z-10 min-h-0">
                <div className="grid grid-cols-2 gap-2 items-center mb-4 flex-grow">
                    {/* Current Period */}
                    <div className="flex flex-col justify-center h-full">
                        <p className="text-gray-400 text-xs font-medium mb-1">Periode Ini</p>
                        <p className="text-lg lg:text-xl xl:text-2xl font-bold text-white tracking-tight leading-none">{formatCurrency(current)}</p>
                        <p className="text-[10px] text-gray-500 mt-1">{currentLabel}</p>
                    </div>

                    {/* Previous Period */}
                    <div className="pl-3 border-l border-gray-800 flex flex-col justify-center h-full">
                        <p className="text-gray-400 text-xs font-medium mb-1">Periode Sebelumnya</p>
                        <p className="text-base lg:text-lg xl:text-xl font-bold text-gray-300 tracking-tight leading-none">{formatCurrency(previous)}</p>
                        <p className="text-[10px] text-gray-500 mt-1">{previousLabel}</p>
                    </div>
                </div>

                {/* Delta Row */}
                <div className={`mt-auto p-4 rounded-lg flex flex-col items-center justify-center text-center ${isPositive ? 'bg-emerald-500/10 border border-emerald-500/20' :
                        isNegative ? 'bg-rose-500/10 border border-rose-500/20' :
                            'bg-gray-800/50 border border-gray-700'
                    }`}>
                    <div className="flex items-center gap-1.5">
                        {isPositive ? <TrendingUp className="text-emerald-400" size={20} /> :
                            isNegative ? <TrendingDown className="text-rose-400" size={20} /> :
                                <Minus className="text-gray-400" size={20} />}

                        <span className={`text-xl lg:text-2xl font-bold tracking-tight ${isPositive ? 'text-emerald-400' :
                                isNegative ? 'text-rose-400' :
                                    'text-gray-400'
                            }`}>
                            {isPositive ? '+' : ''}{deltaPct.toFixed(1)}%
                        </span>
                    </div>
                    <p className="text-xs mt-1 text-gray-400 font-medium">
                        {isPositive ? '+' : ''}{formatCurrency(deltaAbs)} vs sebelumnya
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ComparisonCard;
