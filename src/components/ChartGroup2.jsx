import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { formatCurrency } from '../utils/dataUtils';

// ------------------------------------------------------------------
// DAILY VOLUME CHART (Bar)
// ------------------------------------------------------------------
export const DailyVolumeChart = ({ data }) => {
    const options = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
            trigger: 'axis',
            backgroundColor: '#1f212a',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 10 },
            axisPointer: { type: 'shadow' }
        },
        grid: {
            left: '2%',
            right: '2%',
            bottom: '0%',
            top: '5%',
            containLabel: true
        },
        xAxis: [
            {
                type: 'category',
                data: data.dates,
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
                name: 'Invoice',
                type: 'bar',
                barWidth: '70%',
                itemStyle: {
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: '#2EC4B6' }, { offset: 1, color: '#1a756d' }]
                    },
                    borderRadius: [2, 2, 0, 0]
                },
                data: data.counts
            }
        ]
    };

    return (
        <div className="bg-[#1a1b23] rounded-xl p-3 shadow-lg border border-gray-800 h-full flex flex-col min-h-[160px]">
            <h3 className="text-white font-semibold text-xs mb-1">Volume Invoice Harian</h3>
            <div className="flex-grow min-h-0">
                <ReactECharts option={options} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
            </div>
        </div>
    );
};

// ------------------------------------------------------------------
// PERIOD OVER PERIOD BREAKDOWN (Line Overlay)
// ------------------------------------------------------------------
export const PopBreakdownChart = ({ data, onGranularityChange }) => {
    const [granularity, setGranularity] = useState('Daily');

    const handleDropdown = (e) => {
        const val = e.target.value;
        setGranularity(val);
        if (onGranularityChange) onGranularityChange(val);
    };

    const options = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
            trigger: 'axis',
            backgroundColor: '#1f212a',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 10 },
            formatter: function (params) {
                let res = `<div class="font-bold mb-1 text-[10px]">${params[0].axisValue}</div>`;
                let currVal = null;
                let prevVal = null;

                params.forEach(p => {
                    res += `<div class="text-[10px]">${p.marker} ${p.seriesName}: <b>Rp ${(p.data / 1000).toLocaleString('id-ID')}K</b></div>`;
                    if (p.seriesIndex === 0) currVal = p.data;
                    else if (p.seriesIndex === 1) prevVal = p.data;
                });

                if (currVal !== null && prevVal !== null && prevVal > 0) {
                    const delta = ((currVal - prevVal) / prevVal) * 100;
                    const color = delta > 0 ? '#10B981' : delta < 0 ? '#F43F5E' : '#9CA3AF';
                    const sign = delta > 0 ? '+' : '';
                    res += `<div class="mt-1 pt-1 border-t border-gray-700 text-[10px]" style="color:${color}">Δ ${sign}${delta.toFixed(1)}%</div>`;
                }
                return res;
            }
        },
        legend: {
            data: [data.currentLabel, data.previousLabel],
            textStyle: { color: '#9ca3af', fontSize: 9 },
            bottom: 0,
            icon: 'circle',
            padding: 0,
            itemWidth: 8,
            itemHeight: 8,
        },
        grid: {
            left: '2%',
            right: '2%',
            bottom: '12%',
            top: '5%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: data.labels,
            axisLine: { lineStyle: { color: '#374151' } },
            axisLabel: { color: '#9ca3af', fontSize: 10 }
        },
        yAxis: {
            type: 'value',
            splitLine: { lineStyle: { color: '#1f2937', type: 'dashed' } },
            axisLabel: {
                color: '#9ca3af',
                fontSize: 10,
                formatter: (value) => value >= 1000000 ? `Rp ${(value / 1000000).toFixed(1)}M` : value
            }
        },
        series: [
            {
                name: data.currentLabel,
                type: 'line',
                data: data.current,
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                itemStyle: { color: '#2EC4B6' },
                lineStyle: { width: 2, shadowColor: 'rgba(46, 196, 182, 0.3)', shadowBlur: 10, shadowOffsetY: 3 }
            },
            {
                name: data.previousLabel,
                type: 'line',
                data: data.previous,
                smooth: true,
                symbol: 'circle',
                symbolSize: 4,
                itemStyle: { color: '#E8A838' },
                lineStyle: { width: 1.5, type: 'dashed', opacity: 0.8 }
            }
        ]
    };

    return (
        <div className="bg-[#1a1b23] rounded-xl p-3 shadow-lg border border-gray-800 h-full relative flex flex-col min-h-[160px]">
            <div className="flex justify-between items-center mb-1 z-10 shrink-0">
                <h3 className="text-white font-semibold text-xs">Tren Perbandingan Periode</h3>
                <select
                    value={granularity}
                    onChange={handleDropdown}
                    className="bg-gray-800 border border-gray-700 text-gray-300 text-[10px] rounded py-0.5 px-1 focus:ring-teal-500 outline-none"
                >
                    <option value="Daily">Harian</option>
                    <option value="Weekly">Mingguan</option>
                    <option value="Monthly">Bulanan</option>
                </select>
            </div>
            <div className="flex-grow flex items-center justify-center min-h-0">
                <ReactECharts option={options} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
            </div>
        </div>
    );
};

// ------------------------------------------------------------------
// SPK STATUS (Pie Chart)
// ------------------------------------------------------------------
export const SpkStatusChart = ({ data }) => {
    const options = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
            trigger: 'item',
            backgroundColor: '#1f212a',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 10 },
            formatter: '{b}: {c} ({d}%)'
        },
        legend: {
            bottom: '0%',
            left: 'center',
            textStyle: { color: '#9ca3af', fontSize: 10 },
            icon: 'circle',
            padding: 0
        },
        grid: {
            top: 0, bottom: 0, left: 0, right: 0
        },
        series: [
            {
                name: 'Status SPK',
                type: 'pie',
                radius: '60%',
                center: ['50%', '42%'],
                itemStyle: {
                    borderRadius: 4,
                    borderColor: '#1a1b23',
                    borderWidth: 2
                },
                label: {
                    color: '#e5e7eb',
                    fontSize: 10,
                    formatter: '{b}\n{d}%'
                },
                data: data.map(item => ({
                    value: item.value,
                    name: item.name,
                    itemStyle: { color: item.color }
                }))
            }
        ]
    };

    return (
        <div className="bg-[#1a1b23] rounded-xl p-3 shadow-lg border border-gray-800 h-full flex flex-col min-h-[160px]">
            <h3 className="text-white font-semibold text-xs mb-0 z-10">Status SPK</h3>
            <div className="flex-grow flex items-center justify-center -mt-2 min-h-0">
                <ReactECharts option={options} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
            </div>
        </div>
    );
};
