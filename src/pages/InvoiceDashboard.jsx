import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fetchInvoiceData } from '../services/dataService';
import {
    filterData,
    calculateKPIs,
    getCashflowTrendData,
    getPaymentStatusData,
    getDailyVolumeData,
    getSpkStatusData,
    getPopBreakdownData,
    get1v1ComparisonData
} from '../utils/dataUtils';

import { KPICards } from '../components/KPICards';
import { ComparisonCard } from '../components/ComparisonCard';
import { CashflowChart, PaymentStatusChart } from '../components/ChartGroup1';
import { DailyVolumeChart, PopBreakdownChart, SpkStatusChart } from '../components/ChartGroup2';
import { Loader2, AlertCircle, RefreshCw, Calendar, LayoutDashboard, Menu, Wifi } from 'lucide-react';

const REFRESH_INTERVAL_MS = 60 * 1000; // 60 seconds

const InvoiceDashboard = ({ onMenuClick }) => {
    const [rawData, setRawData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [isLive, setIsLive] = useState(true);
    const intervalRef = useRef(null);

    // Filters State
    const [filters, setFilters] = useState({
        dateRange: { start: '', end: '' },
        paymentStatus: 'ALL',
        spkStatus: 'ALL'
    });

    // Granularity State for PoP Charts
    const [popBreakdownGranularity, setPopBreakdownGranularity] = useState('Weekly');
    const [comparisonCardGranularity, setComparisonCardGranularity] = useState('Monthly');

    // Fetch Data
    const loadData = useCallback(async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            setError(null);
            const data = await fetchInvoiceData();
            setRawData(data);
            setLastUpdated(new Date());
        } catch (err) {
            setError(err.message || 'Failed to load data');
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    // Initial load + auto-refresh every 60s
    useEffect(() => {
        loadData(false);

        if (isLive) {
            intervalRef.current = setInterval(() => {
                loadData(true); // silent background refresh
            }, REFRESH_INTERVAL_MS);
        }

        return () => clearInterval(intervalRef.current);
    }, [loadData, isLive]);

    // Toggle live mode
    const toggleLive = () => {
        setIsLive(prev => {
            if (!prev) {
                // Turning on: restart interval
                intervalRef.current = setInterval(() => loadData(true), REFRESH_INTERVAL_MS);
            } else {
                clearInterval(intervalRef.current);
            }
            return !prev;
        });
    };

    const formatLastUpdated = (date) => {
        if (!date) return '';
        return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };

    // Process Data based on filters
    const filteredData = filterData(rawData, filters);

    const kpis = calculateKPIs(filteredData);
    const cashflowData = getCashflowTrendData(filteredData);
    const paymentStatusData = getPaymentStatusData(filteredData);
    const dailyVolumeData = getDailyVolumeData(filteredData);
    const spkStatusData = getSpkStatusData(filteredData);

    const dataForPop = filterData(rawData, { ...filters, dateRange: { start: '', end: '' } });
    const anchorDateStr = filters.dateRange.end || filters.dateRange.start || null;
    const popBreakdownData = getPopBreakdownData(dataForPop, popBreakdownGranularity, anchorDateStr);
    const comparisonData = get1v1ComparisonData(dataForPop, comparisonCardGranularity, anchorDateStr);

    const clearDateFilter = () => {
        setFilters({ ...filters, dateRange: { start: '', end: '' } });
    };

    if (loading && rawData.length === 0) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center bg-[#0b0c10]">
                <div className="relative mb-6">
                    <div className="absolute inset-x-0 inset-y-2 bg-teal-500/20 rounded-full animate-ping blur-md"></div>
                    <div className="p-6 bg-[#1a1b23] rounded-2xl shadow-2xl relative z-10 flex flex-col items-center justify-center border border-gray-800">
                        <div className="flex flex-col gap-1.5 items-center mb-4">
                            <div className="w-8 h-2.5 bg-[#E8A838] rounded-full transform skew-x-12 relative left-2"></div>
                            <div className="w-8 h-2.5 bg-[#2EC4B6] rounded-full transform skew-x-12"></div>
                        </div>
                        <Loader2 className="animate-spin text-teal-500" size={32} />
                    </div>
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">Menghubungkan ke Database...</h2>
                <p className="text-gray-400 mt-2 text-sm tracking-wide animate-pulse">Mengambil data terbaru dari Google Sheets</p>
            </div>
        );
    }

    if (error && rawData.length === 0) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center text-rose-500">
                <AlertCircle size={64} className="mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Error Loading Data</h2>
                <p className="text-gray-400 mb-6 max-w-md text-center">{error}</p>
                <button
                    onClick={loadData}
                    className="px-6 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg transition-colors font-medium flex items-center gap-2"
                >
                    <RefreshCw size={18} /> Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="h-full w-full p-3 md:p-4 lg:px-6 lg:py-4 flex flex-col overflow-hidden animate-fade-in relative">

            {/* HEADER & FILTERS */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-4 gap-3 bg-[#1a1b23] p-3 lg:p-4 rounded-xl border border-gray-800 shadow-lg relative shrink-0">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-400 to-teal-600 rounded-l-xl"></div>

                <div className="flex items-center gap-4 z-10">
                    <button
                        onClick={onMenuClick}
                        className="p-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Open Menu"
                    >
                        <Menu size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                            <LayoutDashboard className="text-teal-500" size={24} />
                            Finance & Invoice
                        </h1>
                        <div className="flex items-center gap-3 mt-1">
                            <p className="text-gray-400 font-medium text-xs">Ringkasan Penjualan, SPK & Tagihan</p>
                            {/* LIVE INDICATOR */}
                            <button
                                onClick={toggleLive}
                                title={isLive ? 'Live ON — klik untuk pause' : 'Live OFF — klik untuk aktifkan'}
                                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold transition-all border ${
                                    isLive
                                        ? 'bg-teal-500/10 border-teal-500/40 text-teal-400 hover:bg-teal-500/20'
                                        : 'bg-gray-700/50 border-gray-600 text-gray-500 hover:bg-gray-700'
                                }`}
                            >
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                    isLive ? 'bg-teal-400 animate-pulse' : 'bg-gray-500'
                                }`}></span>
                                {isLive ? 'LIVE' : 'PAUSED'}
                            </button>
                            {lastUpdated && (
                                <span className="text-gray-600 text-[10px]">
                                    Update: {formatLastUpdated(lastUpdated)}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 z-10 w-full xl:w-auto mt-2 xl:mt-0">
                    {/* Date Picker Filters */}
                    <div className="flex flex-col sm:flex-row items-center gap-2 bg-gray-800 border border-gray-700 rounded-lg p-1 mr-2 relative">
                        <div className="flex items-center gap-1">
                            <Calendar size={14} className="text-gray-400 ml-2" />
                            <input
                                type="date"
                                title="Start Date (Atau Tanggal Spesifik)"
                                className="bg-transparent text-gray-300 text-xs px-1 py-1 outline-none cursor-pointer [color-scheme:dark]"
                                value={filters.dateRange.start}
                                onChange={(e) => setFilters({ ...filters, dateRange: { ...filters.dateRange, start: e.target.value } })}
                            />
                        </div>
                        <span className="text-gray-500 text-xs px-1 hidden sm:inline">-</span>
                        <div className="flex items-center gap-1">
                            <input
                                type="date"
                                title="End Date (Kosongkan jika hanya 1 hari)"
                                className="bg-transparent text-gray-300 text-xs px-1 py-1 outline-none cursor-pointer [color-scheme:dark]"
                                value={filters.dateRange.end}
                                onChange={(e) => setFilters({ ...filters, dateRange: { ...filters.dateRange, end: e.target.value } })}
                            />
                            {(filters.dateRange.start || filters.dateRange.end) && (
                                <button
                                    onClick={clearDateFilter}
                                    className="text-gray-400 hover:text-white mr-1 px-1 rounded hover:bg-gray-700"
                                    title="Clear Date Filter"
                                >
                                    &times;
                                </button>
                            )}
                        </div>
                    </div>

                    <select
                        className="bg-gray-800 border border-gray-700 text-gray-300 rounded-lg py-1.5 px-3 focus:ring-teal-500 outline-none text-xs font-medium cursor-pointer"
                        value={filters.paymentStatus}
                        onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value })}
                    >
                        <option value="ALL">All Payment Status</option>
                        <option value="L">Lunas (L)</option>
                        <option value="BL">Bayar Sebagian (BL)</option>
                        <option value="BB">Belum Bayar (BB)</option>
                    </select>

                    <select
                        className="bg-gray-800 border border-gray-700 text-gray-300 rounded-lg py-1.5 px-3 focus:ring-teal-500 outline-none text-xs font-medium cursor-pointer"
                        value={filters.spkStatus}
                        onChange={(e) => setFilters({ ...filters, spkStatus: e.target.value })}
                    >
                        <option value="ALL">All SPK Status</option>
                        <option value="SELESAI">Selesai</option>
                        <option value="BELUM SELESAI">Belum Selesai</option>
                    </select>

                    <button
                        onClick={() => loadData(false)}
                        disabled={loading}
                        className={`p-1.5 bg-gray-800 border border-gray-700 hover:bg-gray-700 rounded-lg transition-colors text-gray-300 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title="Refresh Data Sekarang"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* KPI ROW */}
            <KPICards kpis={kpis} />

            {/* CHARTS GRID */}
            <div className="flex flex-col gap-4 flex-grow min-h-0 overflow-y-auto lg:overflow-hidden pb-2 pr-1 custom-scrollbar">

                {/* ROW 1: 3/4 & 1/4 */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:h-[48%] min-h-[240px]">
                    <div className="lg:col-span-3 h-full">
                        <CashflowChart data={cashflowData} />
                    </div>
                    <div className="lg:col-span-1 h-full">
                        <PaymentStatusChart data={paymentStatusData} />
                    </div>
                </div>

                {/* ROW 2: 4 columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:h-[48%] min-h-[220px]">
                    <div className="lg:col-span-1 h-full">
                        <DailyVolumeChart data={dailyVolumeData} />
                    </div>
                    <div className="lg:col-span-1 h-full">
                        <PopBreakdownChart
                            data={popBreakdownData}
                            onGranularityChange={setPopBreakdownGranularity}
                        />
                    </div>
                    <div className="lg:col-span-1 h-full">
                        <ComparisonCard
                            data={comparisonData}
                            onGranularityChange={setComparisonCardGranularity}
                        />
                    </div>
                    <div className="lg:col-span-1 h-full">
                        <SpkStatusChart data={spkStatusData} />
                    </div>
                </div>

            </div>

            {/* FULLSCREEN REFRESH OVERLAY */}
            {loading && rawData.length > 0 && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0c10]/80 backdrop-blur-sm animate-fade-in">
                    <div className="relative mb-4">
                        <div className="absolute inset-0 bg-teal-500/20 rounded-full animate-ping blur-sm"></div>
                        <div className="px-6 py-5 bg-[#1a1b23] rounded-2xl shadow-2xl relative z-10 flex flex-col items-center justify-center border border-gray-800">
                            <div className="flex flex-col gap-1.5 items-center mb-4">
                                <div className="w-6 h-2 bg-[#E8A838] rounded-full transform skew-x-12 relative left-1.5"></div>
                                <div className="w-6 h-2 bg-[#2EC4B6] rounded-full transform skew-x-12"></div>
                            </div>
                            <Loader2 className="animate-spin text-teal-400" size={24} />
                        </div>
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tight">Memperbarui Data...</h3>
                    <p className="text-teal-400 mt-1.5 text-[10px] animate-pulse font-medium tracking-widest uppercase">SINKRONISASI GOOGLE SHEETS</p>
                </div>
            )}
        </div>
    );
};

export default InvoiceDashboard;
