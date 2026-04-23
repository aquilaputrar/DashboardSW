import React, { useState, useEffect, useMemo } from 'react';
import { fetchCustomerData } from '../services/dataService';
import { calculateCustomerKPIs, getTop10CitiesData, getCustomerTrendData, getGeoMapData } from '../utils/dataUtils';
import { CustomerKPICards, TopCitiesChart, CustomerTrendChart, GeoMapChart } from '../components/CustomerComponents';
import { Loader2, AlertCircle, RefreshCw, Users, Menu, Calendar } from 'lucide-react';

const CustomerDashboard = ({ onMenuClick }) => {
    const [rawData, setRawData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filters State
    const [filters, setFilters] = useState({
        dateRange: { start: '', end: '' }
    });

    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await fetchCustomerData();
            setRawData(data);
        } catch (err) {
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Filter Logic
    const filteredData = useMemo(() => {
        if (!rawData || rawData.length === 0) return [];
        return rawData.filter(item => {
            if (filters.dateRange.start || filters.dateRange.end) {
                if (!item.created_at) return false;
                const itemDate = new Date(item.created_at).getTime();
                if (filters.dateRange.start && itemDate < new Date(filters.dateRange.start).getTime()) return false;
                if (filters.dateRange.end && itemDate > new Date(filters.dateRange.end).getTime() + 86400000) return false; // +1 day for inclusive end date
            }
            return true;
        });
    }, [rawData, filters]);

    // Data Aggregation
    const kpis = useMemo(() => calculateCustomerKPIs(filteredData), [filteredData]);
    const topCitiesData = useMemo(() => getTop10CitiesData(filteredData), [filteredData]);
    const trendData = useMemo(() => getCustomerTrendData(filteredData), [filteredData]);
    const geoData = useMemo(() => getGeoMapData(filteredData), [filteredData]);

    const clearDateFilter = () => setFilters({ ...filters, dateRange: { start: '', end: '' } });

    if (loading && rawData.length === 0) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center bg-[#0b0c10]">
                <div className="relative mb-6">
                    <div className="absolute inset-x-0 inset-y-2 bg-teal-500/20 rounded-full animate-ping blur-md"></div>
                    <div className="p-6 bg-[#1a1b23] rounded-2xl shadow-2xl relative z-10 flex flex-col items-center justify-center border border-gray-800">
                        <Loader2 className="animate-spin text-teal-500" size={32} />
                    </div>
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">Memuat Data Demografi...</h2>
                <p className="text-gray-400 mt-2 text-sm tracking-wide animate-pulse">Mengambil data terbaru dari Google Sheets</p>
            </div>
        );
    }

    if (error && rawData.length === 0) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center text-rose-500 bg-[#0b0c10]">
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
        <div className="h-full w-full p-3 md:p-4 lg:px-6 lg:py-4 flex flex-col overflow-hidden animate-fade-in relative bg-[#0b0c10] text-gray-200">
            {/* HEADER */}
            <div className="flex justify-between items-center mb-4 bg-[#1a1b23] p-3 lg:p-4 rounded-xl border border-gray-800 shadow-[0_4px_20px_rgba(0,0,0,0.5)] relative shrink-0">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-400 to-teal-600 rounded-l-xl"></div>
                <div className="flex items-center gap-4 z-10">
                    <button onClick={onMenuClick} className="p-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <Menu size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                            <Users className="text-teal-500" size={24} />
                            Demografi Pelanggan
                        </h1>
                        <p className="text-gray-400 font-medium text-xs mt-1">Pertumbuhan, Distribusi & Wawasan</p>
                    </div>
                </div>
                <div className="z-10 flex items-center gap-2">
                    <button onClick={loadData} disabled={loading} className={`p-1.5 bg-gray-800 border border-gray-700 hover:bg-gray-700 rounded-lg transition-colors text-gray-300 ${loading ? 'opacity-50' : ''}`} title="Refresh Data">
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* DASHBOARD CONTENT SHELL */}
            <div className="flex flex-col gap-4 flex-grow overflow-y-auto pr-1 pb-4 custom-scrollbar">
                {/* Top Row KPI */}
                <CustomerKPICards kpis={kpis} />

                {/* Middle Row Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[350px] min-h-[350px] shrink-0">
                    <TopCitiesChart data={topCitiesData} />
                    <CustomerTrendChart data={trendData} />
                </div>

                {/* Bottom Row Map */}
                <div className="h-[400px] min-h-[400px] w-full shrink-0">
                    <GeoMapChart data={geoData} />
                </div>
            </div>

            {/* FULLSCREEN REFRESH OVERLAY */}
            {loading && rawData.length > 0 && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0c10]/80 backdrop-blur-sm animate-fade-in">
                    <div className="relative mb-4">
                        <div className="absolute inset-0 bg-teal-500/20 rounded-full animate-ping blur-sm"></div>
                        <div className="px-6 py-5 bg-[#1a1b23] rounded-2xl shadow-2xl relative z-10 flex flex-col items-center justify-center border border-gray-800">
                            <Loader2 className="animate-spin text-teal-400" size={24} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerDashboard;
