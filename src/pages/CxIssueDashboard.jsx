import React, { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { fetchCxIssueData, fetchQcLolosData, fetchStatusData } from '../services/dataService';
import {
    calculateCxKPIs,
    getCxRootCauseData,
    getCxUpsellDonutData,
    getCxLeaderboardData,
    getCxBrandTypeData,
    formatCurrency
} from '../utils/dataUtils';
import { AlertTriangle, TrendingUp, Menu, Loader2, RefreshCw, BarChart2, PieChart, Focus } from 'lucide-react';

const CxIssueDashboard = ({ onMenuClick }) => {
    const [rawData, setRawData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Stats
    const [kpis, setKpis] = useState({ totalFailures: 0, upsellRate: 0, totalRevenue: 0, upselledCount: 0, freeCount: 0, openCount: 0 });
    const [rootCauseData, setRootCauseData] = useState({ causes: [], counts: [] });
    const [donutData, setDonutData] = useState([]);
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [brandTypeData, setBrandTypeData] = useState({ brands: { names: [], counts: [], tooltips: [] }, types: { names: [], counts: [], tooltips: [] } });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch multiple sheets in parallel
            const [cxDataRaw, qcData, statusData] = await Promise.all([
                fetchCxIssueData(),
                fetchQcLolosData(),
                fetchStatusData()
            ]);

            // Join Status data
            const cxData = cxDataRaw.map(cx => {
                const cxSpk = cx.spk_number ? cx.spk_number.trim() : '';
                const statusRow = statusData.find(s => (s.ticket_number ? s.ticket_number.trim() : '') === cxSpk);
                if (statusRow) {
                    return { ...cx, brand: statusRow.brand, type: statusRow.type, category: statusRow.category };
                }
                return cx;
            });

            setRawData(cxData);

            const kpiResult = calculateCxKPIs(cxData);
            const totalPassed = qcData.length;
            const totalShoes = kpiResult.totalFailures + totalPassed;
            const failureRate = totalShoes > 0 ? (kpiResult.totalFailures / totalShoes) * 100 : 0;

            setKpis({
                ...kpiResult,
                totalPassed,
                totalShoes,
                failureRate
            });

            setRootCauseData(getCxRootCauseData(cxData));
            setDonutData(getCxUpsellDonutData(cxData));
            setLeaderboardData(getCxLeaderboardData(cxData));
            setBrandTypeData(getCxBrandTypeData(cxData));

            setLoading(false);
        } catch (err) {
            console.error(err);
            setError(err.message);
            setLoading(false);
        }
    };

    const getHorizontalBarOption = () => ({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, appendToBody: true },
        grid: { left: '2%', right: '4%', bottom: '0%', top: '5%', containLabel: true },
        xAxis: { type: 'value', splitLine: { lineStyle: { color: '#1f2937', type: 'dashed' } }, axisLabel: { color: '#9ca3af' } },
        yAxis: { type: 'category', data: rootCauseData.causes, axisLabel: { color: '#d1d5db', width: 140, overflow: 'truncate' }, axisLine: { lineStyle: { color: '#374151' } } },
        series: [{
            name: 'Frekuensi',
            type: 'bar',
            data: rootCauseData.counts,
            itemStyle: {
                color: '#2EC4B6',
                borderRadius: [0, 4, 4, 0]
            },
            label: { show: true, position: 'right', color: '#9ca3af', fontWeight: 'bold' }
        }]
    });

    const getBrandColumnOption = () => ({
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            appendToBody: true,
            backgroundColor: '#1f2937',
            borderColor: '#374151',
            textStyle: { color: '#f3f4f6' },
            formatter: (params) => {
                const brandName = params[0].name;
                const count = params[0].value;
                const topCauses = params[0].data.tooltipStr;
                return `<div style="font-family: Inter, sans-serif; min-width: 150px;">
                    <strong style="color: #E8A838; font-size: 14px;">${brandName}</strong><br/>
                    <span style="color:#d1d5db; font-size: 12px;">Total Kasus: <b>${count}</b></span><br/>
                    <hr style="margin:6px 0; border: none; border-top: 1px solid #374151;"/>
                    <span style="font-size:11px; color:#9ca3af; font-weight: bold;">Rincian Masalah:</span><br/>
                    <span style="font-size:11px; color:#e5e7eb; line-height: 1.5;">${topCauses || 'Tidak ada spesifikasi'}</span>
                </div>`;
            }
        },
        grid: { left: '2%', right: '2%', bottom: '5%', top: '15%', containLabel: true },
        xAxis: {
            type: 'category',
            data: brandTypeData.brands.names,
            axisLabel: { color: '#d1d5db', fontSize: 11, interval: 0 },
            axisLine: { lineStyle: { color: '#374151' } }
        },
        yAxis: { type: 'value', show: false },
        series: [{
            name: 'Kasus',
            type: 'bar',
            data: brandTypeData.brands.counts.map((c, i) => ({
                value: c,
                tooltipStr: brandTypeData.brands.tooltips ? brandTypeData.brands.tooltips[i] : ''
            })),
            itemStyle: { color: '#E8A838', borderRadius: [4, 4, 0, 0] },
            label: { show: true, position: 'top', color: '#E8A838', fontWeight: 'bold' }
        }]
    });

    const getTypePieOption = () => {
        const pieData = brandTypeData.types.names.map((name, i) => ({
            name: name,
            value: brandTypeData.types.counts[i],
            tooltipStr: brandTypeData.types.tooltips ? brandTypeData.types.tooltips[i] : ''
        }));

        return {
            tooltip: {
                trigger: 'item',
                appendToBody: true,
                backgroundColor: '#1f2937',
                borderColor: '#374151',
                textStyle: { color: '#f3f4f6' },
                formatter: (params) => {
                    const typeName = params.name;
                    const count = params.value;
                    const topCauses = params.data.tooltipStr;
                    return `<div style="font-family: Inter, sans-serif; min-width: 150px;">
                        <strong style="color: ${params.color}; font-size: 14px;">${typeName}</strong><br/>
                        <span style="color:#d1d5db; font-size: 12px;">Total Kasus: <b>${count}</b></span><br/>
                        <hr style="margin:6px 0; border: none; border-top: 1px solid #374151;"/>
                        <span style="font-size:11px; color:#9ca3af; font-weight: bold;">Rincian Masalah:</span><br/>
                        <span style="font-size:11px; color:#e5e7eb; line-height: 1.5;">${topCauses || 'Tidak ada spesifikasi'}</span>
                    </div>`;
                }
            },
            legend: { bottom: '0%', left: 'center', textStyle: { color: '#9ca3af', fontSize: 10 }, itemWidth: 10, itemHeight: 10, icon: 'circle' },
            series: [{
                name: 'Jenis',
                type: 'pie',
                radius: ['45%', '75%'],
                center: ['50%', '42%'],
                avoidLabelOverlap: false,
                itemStyle: { borderColor: '#1a1b23', borderWidth: 2 },
                label: { show: false },
                emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#fff', formatter: '{b}\n{c}' } },
                data: pieData,
                color: ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']
            }]
        };
    };

    const getDonutOption = () => ({
        tooltip: { trigger: 'item', appendToBody: true },
        legend: { bottom: '0%', left: 'center', textStyle: { color: '#9ca3af', fontSize: 10 }, itemWidth: 10, itemHeight: 10, icon: 'circle' },
        series: [{
            name: 'Status',
            type: 'pie',
            radius: ['45%', '70%'],
            center: ['50%', '45%'],
            avoidLabelOverlap: false,
            itemStyle: { borderColor: '#1a1b23', borderWidth: 2 },
            label: { show: false, position: 'center' },
            emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#fff', formatter: '{c}' } },
            labelLine: { show: false },
            data: donutData
        }]
    });

    if (loading && rawData.length === 0) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center bg-[#0b0c10]">
                <div className="relative mb-6">
                    <div className="absolute inset-x-0 inset-y-2 bg-[#2EC4B6]/20 rounded-full animate-ping blur-md"></div>
                    <div className="p-6 bg-[#1a1b23] rounded-2xl shadow-2xl relative z-10 flex flex-col items-center justify-center border border-gray-800">
                        <Loader2 size={32} className="text-[#2EC4B6] animate-spin" />
                    </div>
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">Memuat Data CX...</h2>
            </div>
        );
    }

    if (error && rawData.length === 0) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center text-rose-500 bg-[#0b0c10]">
                <AlertTriangle size={48} className="mb-4" />
                <h2 className="text-xl font-semibold">Gagal Memuat Data</h2>
                <p className="text-gray-400 mt-2">{error}</p>
                <button onClick={loadData} className="mt-4 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors border border-gray-700">Coba Lagi</button>
            </div>
        );
    }

    return (
        <div className="h-full w-full p-3 md:p-4 lg:px-6 lg:py-4 flex flex-col overflow-hidden animate-fade-in relative text-gray-200">
            {/* HEADER & FILTERS */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-4 gap-3 bg-[#1a1b23] p-3 lg:p-4 rounded-xl border border-gray-800 shadow-lg relative shrink-0">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-400 to-teal-600 rounded-l-xl"></div>

                <div className="flex items-center gap-4 z-10">
                    <button onClick={onMenuClick} className="p-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors">
                        <Menu size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                            <Focus className="text-[#2EC4B6]" size={24} />
                            Quality Control & CX Analytics
                        </h1>
                        <p className="text-gray-400 font-medium text-[11px] uppercase tracking-wide mt-1">
                            Data-Driven Root Cause & Revenue Insights
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 z-10 w-full xl:w-auto mt-2 xl:mt-0">
                    <button
                        onClick={loadData}
                        disabled={loading}
                        className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                        title="Refresh Data"
                    >
                        <RefreshCw size={14} className={loading ? "animate-spin text-teal-400" : ""} />
                        {loading ? 'Sinkronisasi...' : 'Refresh'}
                    </button>
                </div>
            </div>

            {/* KPI ROW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 shrink-0">
                <div className="bg-[#1a1b23] border border-gray-800 px-5 py-4 rounded-xl shadow-lg relative overflow-hidden flex flex-col justify-center h-24">
                    <h3 className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-1">Tingkat Kegagalan/Warning QC</h3>
                    <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold text-[#f43f5e] tracking-tight">{kpis.failureRate?.toFixed(1) || 0}</span>
                        <span className="text-lg text-gray-500 font-medium">%</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 tracking-wide">{kpis.totalFailures} cacat/warning dari {kpis.totalShoes} sepatu</p>
                    <div className="absolute top-0 right-0 p-4 opacity-5 transform translate-x-2 -translate-y-2">
                        <AlertTriangle size={80} className="text-[#f43f5e]" />
                    </div>
                </div>
                <div className="bg-[#1a1b23] border border-gray-800 px-5 py-4 rounded-xl shadow-lg relative overflow-hidden flex flex-col justify-center h-24">
                    <h3 className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-1">Cacat Lolos Penjualan Ekstra Jasa</h3>
                    <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold text-[#E8A838] tracking-tight">{kpis.upsellRate.toFixed(1)}</span>
                        <span className="text-lg text-gray-500 font-medium">%</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 tracking-wide">{kpis.upselledCount} berhasil diubah, {kpis.freeCount} free/retur, {kpis.openCount} belum follow up</p>
                    <div className="absolute top-0 right-0 p-4 opacity-5 transform translate-x-2 -translate-y-2">
                        <TrendingUp size={80} className="text-[#E8A838]" />
                    </div>
                </div>
                <div className="bg-[#1a1b23] border border-gray-800 px-5 py-4 rounded-xl shadow-lg relative overflow-hidden flex flex-col justify-center h-24">
                    <h3 className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-1">Total Pendapatan Ekstra</h3>
                    <div className="text-3xl font-bold text-[#2EC4B6] tracking-tight">{formatCurrency(kpis.totalRevenue)}</div>
                    <div className="absolute top-0 right-0 p-4 opacity-5 transform translate-x-2 -translate-y-2">
                        <span className="text-[80px] font-bold text-[#2EC4B6] leading-none">$</span>
                    </div>
                </div>
            </div>

            {/* CHARTS GRID */}
            {/* removed lg:overflow-hidden here to allow scrolling down if viewport is short */}
            <div className="flex flex-col gap-4 flex-grow overflow-y-auto pb-4 pr-1 custom-scrollbar">

                {/* ROW 1: Root Cause & Penanganan Solusi */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-[280px]">
                    <div className="lg:col-span-2 bg-[#1a1b23] border border-gray-800 rounded-xl shadow-lg p-4 flex flex-col relative overflow-hidden">
                        <div className="flex items-center gap-2 mb-2">
                            <BarChart2 size={16} className="text-[#2EC4B6]" />
                            <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wide">Akar Masalah Kegagalan QC</h3>
                        </div>
                        <div className="flex-grow w-full relative -ml-2">
                            <ReactECharts option={getHorizontalBarOption()} style={{ height: '100%', width: '100%' }} />
                        </div>
                    </div>

                    <div className="lg:col-span-1 bg-[#1a1b23] border border-gray-800 rounded-xl shadow-lg p-4 flex flex-col relative overflow-hidden">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wide flex items-center gap-2">
                                <PieChart size={16} className="text-[#E8A838]" /> Penanganan Solusi Jasa
                            </h3>
                        </div>
                        <div className="flex-grow w-full relative">
                            <ReactECharts option={getDonutOption()} style={{ height: '100%', width: '100%' }} />
                        </div>
                    </div>
                </div>

                {/* ROW 2: Brand, Jenis, & Leaderboard */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 min-h-[280px]">
                    {/* Brand Paling Rawan - Vertical Bar */}
                    <div className="lg:col-span-1 bg-[#1a1b23] border border-gray-800 rounded-xl shadow-lg p-4 flex flex-col relative overflow-hidden">
                        <div className="flex items-center gap-2 mb-1">
                            <Focus size={14} className="text-[#E8A838]" />
                            <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wide">Brand Rawan Cacat</h3>
                        </div>
                        <div className="flex-grow w-full relative -ml-1">
                            <ReactECharts option={getBrandColumnOption()} style={{ height: '100%', width: '100%' }} />
                        </div>
                    </div>

                    {/* Jenis Sepatu - Pie Chart */}
                    <div className="lg:col-span-1 bg-[#1a1b23] border border-gray-800 rounded-xl shadow-lg p-4 flex flex-col relative overflow-hidden">
                        <div className="flex items-center gap-2 mb-2">
                            <AlertTriangle size={14} className="text-[#f43f5e]" />
                            <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wide">Jenis Sepatu Rawan</h3>
                        </div>
                        <div className="flex-grow w-full relative">
                            <ReactECharts option={getTypePieOption()} style={{ height: '100%', width: '100%' }} />
                        </div>
                    </div>

                    {/* Leaderboard Table */}
                    <div className="lg:col-span-2 bg-[#1a1b23] border border-gray-800 rounded-xl shadow-lg overflow-hidden flex flex-col relative">
                        <div className="px-5 py-4 border-b border-gray-800 flex justify-between items-center shrink-0 bg-gray-800/20">
                            <h3 className="text-sm font-bold text-gray-200 flex items-center gap-2"><TrendingUp size={16} className="text-[#2EC4B6]" /> Leaderboard Jasa Ekstra</h3>
                        </div>
                        <div className="flex-grow overflow-auto p-0 z-0">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-[#1a1b23] z-10 border-b border-gray-800">
                                    <tr>
                                        <th className="py-3 px-5 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Layanan</th>
                                        <th className="py-3 px-5 text-[10px] font-bold text-gray-500 uppercase tracking-wider w-24 text-center">Frekuensi</th>
                                        <th className="py-3 px-5 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-right w-1/3">Pendapatan (Rp)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800/50">
                                    {leaderboardData.map((item, index) => {
                                        return (
                                            <tr key={index} className="hover:bg-gray-800/30 transition-colors group">
                                                <td className="py-3 px-5">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-[#E8A838] font-bold w-4 text-xs">#{index + 1}</span>
                                                        <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors truncate max-w-[200px]" title={item.name}>{item.name}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-5 text-center">
                                                    <span className="text-xs font-bold text-gray-400 bg-gray-800 px-2 py-1 rounded">{item.freq}x</span>
                                                </td>
                                                <td className="py-3 px-5 text-right w-full">
                                                    <span className="text-sm font-bold text-[#2EC4B6]">{formatCurrency(item.revenue)}</span>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>

            {/* FULLSCREEN REFRESH OVERLAY */}
            {loading && rawData.length > 0 && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0c10]/80 backdrop-blur-sm animate-fade-in">
                    <div className="relative mb-4">
                        <div className="absolute inset-x-0 inset-y-2 bg-[#2EC4B6]/20 rounded-full animate-ping blur-md"></div>
                        <div className="p-6 bg-[#1a1b23] rounded-2xl shadow-2xl relative z-10 flex flex-col items-center justify-center border border-gray-800">
                            <Loader2 className="animate-spin text-[#2EC4B6]" size={32} />
                        </div>
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tight">Menarik Data Terbaru...</h3>
                </div>
            )}
        </div>
    );
};

export default CxIssueDashboard;
