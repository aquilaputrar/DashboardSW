import React from 'react';
import ReactECharts from 'echarts-for-react';
import { Users, MapPin, TrendingUp, CheckCircle } from 'lucide-react';

// ------------------------------------------------------------------
// KPI CARDS
// ------------------------------------------------------------------
export const CustomerKPICards = ({ kpis }) => {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-4 mb-4 shrink-0">
            {/* Total Customers */}
            <div className="bg-[#1a1b23] rounded-xl p-3 lg:p-4 shadow-lg border border-gray-800 border-l-4 border-l-teal-500 flex flex-col justify-between h-full hover:bg-[#1f212a] transition-colors relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] pointer-events-none">
                    <Users size={100} />
                </div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-gray-400 font-medium text-xs lg:text-sm">Total Pelanggan</h3>
                    <div className="p-1.5 lg:p-2 bg-gray-800/50 rounded-lg text-teal-400"><Users size={16} /></div>
                </div>
                <div>
                    <p className="text-lg lg:text-2xl font-bold text-white tracking-tight">{kpis.totalCustomers.toLocaleString('id-ID')}</p>
                </div>
            </div>

            {/* Active Segments */}
            <div className="bg-[#1a1b23] rounded-xl p-3 lg:p-4 shadow-lg border border-gray-800 border-l-4 border-l-[#E8A838] flex flex-col justify-between h-full hover:bg-[#1f212a] transition-colors relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] pointer-events-none">
                    <MapPin size={100} />
                </div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-gray-400 font-medium text-xs lg:text-sm">Kota Aktif</h3>
                    <div className="p-1.5 lg:p-2 bg-gray-800/50 rounded-lg text-[#E8A838]"><MapPin size={16} /></div>
                </div>
                <div>
                    <p className="text-lg lg:text-2xl font-bold text-white tracking-tight">{kpis.activeSegments.toLocaleString('id-ID')}</p>
                </div>
            </div>

            {/* Acquisition This Month */}
            <div className="bg-[#1a1b23] rounded-xl p-3 lg:p-4 shadow-lg border border-gray-800 border-l-4 border-l-rose-500 flex flex-col justify-between h-full hover:bg-[#1f212a] transition-colors relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] pointer-events-none">
                    <TrendingUp size={100} />
                </div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-gray-400 font-medium text-xs lg:text-sm">Akuisisi (Bulan Ini)</h3>
                    <div className="p-1.5 lg:p-2 bg-gray-800/50 rounded-lg text-rose-400"><TrendingUp size={16} /></div>
                </div>
                <div>
                    <p className="text-lg lg:text-2xl font-bold text-white tracking-tight">{kpis.acquisitionThisMonth.toLocaleString('id-ID')}</p>
                    <div className="mt-1 flex items-center text-[10px]">
                        <span className={`font-medium ${kpis.thisMonthGrowthPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {kpis.thisMonthGrowthPct >= 0 ? '▲' : '▼'} {kpis.thisMonthGrowthPct.toFixed(1)}% vs sebelumnya
                        </span>
                    </div>
                </div>
            </div>

            {/* Address Complete Rate */}
            <div className="bg-[#1a1b23] rounded-xl p-3 lg:p-4 shadow-lg border border-gray-800 border-l-4 border-l-teal-500 flex flex-col justify-between h-full hover:bg-[#1f212a] transition-colors relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] pointer-events-none">
                    <CheckCircle size={100} />
                </div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-gray-400 font-medium text-xs lg:text-sm">Alamat Lengkap</h3>
                    <div className="p-1.5 lg:p-2 bg-gray-800/50 rounded-lg text-teal-400"><CheckCircle size={16} /></div>
                </div>
                <div>
                    <p className="text-lg lg:text-2xl font-bold text-white tracking-tight">{kpis.addressCompleteRate.toFixed(1)}%</p>
                </div>
            </div>
        </div>
    );
};

// ------------------------------------------------------------------
// TOP 10 CITIES (Horizontal Bar)
// ------------------------------------------------------------------
export const TopCitiesChart = ({ data }) => {
    const options = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            backgroundColor: '#1f212a',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 10 }
        },
        grid: { top: '5%', right: '10%', bottom: '5%', left: '3%', containLabel: true },
        xAxis: { type: 'value', splitLine: { show: false }, axisLabel: { show: false } },
        yAxis: {
            type: 'category',
            data: data.cities,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#9ca3af', fontSize: 10, margin: 15 }
        },
        series: [
            {
                type: 'bar',
                data: data.counts,
                barWidth: '40%',
                itemStyle: {
                    borderRadius: [0, 4, 4, 0],
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
                        colorStops: [{ offset: 0, color: '#0d9488' }, { offset: 1, color: '#2EC4B6' }]
                    }
                },
                label: {
                    show: true,
                    position: 'right',
                    color: '#2EC4B6',
                    fontSize: 10,
                    fontWeight: 'bold',
                    formatter: '{c}'
                }
            }
        ]
    };

    return (
        <div className="bg-[#1a1b23] rounded-xl p-4 shadow-lg border border-gray-800 h-full flex flex-col min-h-[300px] relative z-20 group">
            {/* Soft Glow Hover Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-teal-500/0 via-teal-500/10 to-teal-500/0 rounded-xl blur opacity-0 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <h3 className="text-white font-semibold flex items-center gap-2 mb-2 z-10"><MapPin size={16} className="text-teal-500" /> 10 Kota Teratas Berdasarkan Registrasi</h3>
            <div className="flex-grow min-h-0 z-10">
                <ReactECharts option={options} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
            </div>
        </div>
    );
};

// ------------------------------------------------------------------
// CUSTOMER TREND (Area Chart)
// ------------------------------------------------------------------
export const CustomerTrendChart = ({ data }) => {
    const options = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
            trigger: 'axis',
            backgroundColor: '#1f212a',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 10 },
            axisPointer: { type: 'cross', label: { backgroundColor: '#374151' } }
        },
        grid: { top: '15%', right: '5%', bottom: '5%', left: '3%', containLabel: true },
        xAxis: [
            {
                type: 'category',
                boundaryGap: false,
                data: data.labels,
                axisLine: { lineStyle: { color: '#374151' } },
                axisLabel: { color: '#9ca3af', fontSize: 10 }
            }
        ],
        yAxis: [
            {
                type: 'value',
                splitLine: { lineStyle: { color: '#1f2937', type: 'dashed' } },
                axisLabel: { color: '#9ca3af', fontSize: 10 }
            }
        ],
        series: [
            {
                name: 'New Customers',
                type: 'line',
                smooth: true,
                lineStyle: { width: 3, color: '#E8A838' },
                showSymbol: true,
                symbol: 'circle',
                symbolSize: 8,
                itemStyle: { color: '#E8A838', borderColor: '#1a1b23', borderWidth: 2 },
                areaStyle: {
                    opacity: 0.2,
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: '#E8A838' }, { offset: 1, color: 'rgba(232, 168, 56, 0.01)' }]
                    }
                },
                data: data.counts
            }
        ]
    };

    return (
        <div className="bg-[#1a1b23] rounded-xl p-4 shadow-lg border border-gray-800 h-full flex flex-col min-h-[300px] relative z-20 group">
            {/* Soft Glow Hover Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[#E8A838]/0 via-[#E8A838]/10 to-[#E8A838]/0 rounded-xl blur opacity-0 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <h3 className="text-white font-semibold flex items-center gap-2 mb-2 z-10"><TrendingUp size={16} className="text-[#E8A838]" /> Tren Akuisisi Pelanggan</h3>
            <div className="flex-grow min-h-0 z-10">
                <ReactECharts option={options} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
            </div>
        </div>
    );
};

// ------------------------------------------------------------------
// GEOGRAPHIC DIST CHART (Force Graph Hotspots)
// ------------------------------------------------------------------
export const GeoMapChart = ({ data }) => {
    const total = data.reduce((acc, curr) => acc + curr.value, 0);
    const nodes = data.map((item, idx) => ({
        name: item.name,
        value: item.value,
        symbolSize: Math.max(15, Math.min((item.value / total) * 400, 80)),
        itemStyle: {
            color: idx % 3 === 0 ? '#2EC4B6' : (idx % 3 === 1 ? '#E8A838' : '#F43F5E'),
            shadowBlur: 25,
            shadowColor: idx % 3 === 0 ? '#2EC4B6' : (idx % 3 === 1 ? '#E8A838' : '#F43F5E')
        }
    }));

    const options = {
        backgroundColor: 'transparent',
        tooltip: {
            backgroundColor: '#1f212a',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 10 },
            formatter: '{b}: {c} Pelanggan'
        },
        series: [{
            type: 'graph',
            layout: 'force',
            force: { repulsion: 250, edgeLength: 40, gravity: 0.1 },
            roam: true,
            label: {
                show: true,
                position: 'right',
                color: '#e5e7eb',
                fontSize: 10,
                fontWeight: 'bold',
                formatter: (p) => p.data.value > 0 ? p.name : ''
            },
            data: nodes
        }]
    };

    return (
        <div className="bg-[#1a1b23] rounded-xl p-4 shadow-lg border border-gray-800 h-full w-full flex flex-col relative overflow-hidden z-20">
            {/* Background Map Simulation Overlay */}
            <div className="absolute inset-0 bg-[url('https://i.ibb.co/3mb1Lzv/world-map-dark.png')] bg-center bg-no-repeat bg-contain opacity-10 pointer-events-none"></div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-teal-500/5 blur-[100px] rounded-full pointer-events-none"></div>
            <h3 className="text-white font-semibold flex items-center gap-2 mb-2 z-10"><MapPin size={16} className="text-teal-500" /> Sorotan Kepadatan Node Regional</h3>
            <div className="flex-grow w-full z-10 min-h-0">
                <ReactECharts option={options} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
            </div>
            <p className="text-[10px] text-gray-500 absolute bottom-4 right-4 z-10 font-medium">* Globe abstrak klaster (Ukuran & cahaya mewakili kepadatan)</p>
        </div>
    );
};
