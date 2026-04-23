import React from 'react';
import ReactECharts from 'echarts-for-react';

// ------------------------------------------------------------------
// CASHFLOW TREND (Area Chart)
// ------------------------------------------------------------------
export const CashflowChart = ({ data }) => {
    const options = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
            trigger: 'axis',
            backgroundColor: '#1f212a',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb' },
            axisPointer: { type: 'cross', label: { backgroundColor: '#374151' } }
        },
        legend: {
            data: ['Total Tagihan', 'Total Terbayar'],
            textStyle: { color: '#9ca3af', fontSize: 10 },
            top: 0,
            itemWidth: 10,
            itemHeight: 10,
        },
        grid: {
            left: '2%',
            right: '3%',
            bottom: '0%',
            top: '12%',
            containLabel: true
        },
        xAxis: [
            {
                type: 'category',
                boundaryGap: false,
                data: data.dates,
                axisLine: { lineStyle: { color: '#374151' } },
                axisLabel: { color: '#9ca3af', fontSize: 10 }
            }
        ],
        yAxis: [
            {
                type: 'value',
                splitLine: { lineStyle: { color: '#1f2937', type: 'dashed' } },
                axisLabel: {
                    color: '#9ca3af',
                    fontSize: 10,
                    formatter: (value) => {
                        if (value >= 1000000) return `Rp ${(value / 1000000).toFixed(1)}M`;
                        if (value >= 1000) return `Rp ${(value / 1000).toFixed(0)}K`;
                        return value;
                    }
                }
            }
        ],
        series: [
            {
                name: 'Total Tagihan',
                type: 'line',
                smooth: true,
                lineStyle: { width: 2, color: '#2EC4B6' },
                showSymbol: data.dates.length === 1,
                symbolSize: 6,
                areaStyle: {
                    opacity: 0.3,
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: '#2EC4B6' }, { offset: 1, color: 'rgba(46, 196, 182, 0.01)' }]
                    }
                },
                emphasis: { focus: 'series' },
                data: data.totalBill
            },
            {
                name: 'Total Terbayar',
                type: 'line',
                smooth: true,
                lineStyle: { width: 2, color: '#E8A838' },
                showSymbol: data.dates.length === 1,
                symbolSize: 6,
                areaStyle: {
                    opacity: 0.3,
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: '#E8A838' }, { offset: 1, color: 'rgba(232, 168, 56, 0.01)' }]
                    }
                },
                emphasis: { focus: 'series' },
                data: data.amountPaid
            }
        ]
    };

    return (
        <div className="bg-[#1a1b23] rounded-xl p-3 shadow-lg border border-gray-800 h-full flex flex-col min-h-[160px]">
            <h3 className="text-white font-semibold text-xs mb-1">Tren Arus Kas</h3>
            <div className="flex-grow min-h-0">
                <ReactECharts option={options} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
            </div>
        </div>
    );
};

// ------------------------------------------------------------------
// PAYMENT STATUS (Donut Chart)
// ------------------------------------------------------------------
export const PaymentStatusChart = ({ data }) => {
    const options = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
            trigger: 'item',
            backgroundColor: '#1f212a',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 10 },
            formatter: '{b}: {c} Invoice ({d}%)'
        },
        legend: {
            bottom: '0%',
            left: 'center',
            textStyle: { color: '#9ca3af', fontSize: 10 },
            icon: 'circle',
            padding: 0,
        },
        grid: {
            top: 0, bottom: 0, left: 0, right: 0
        },
        series: [
            {
                name: 'Status Pembayaran',
                type: 'pie',
                radius: ['45%', '70%'],
                center: ['50%', '42%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 4,
                    borderColor: '#1a1b23',
                    borderWidth: 2
                },
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: '12',
                        fontWeight: 'bold',
                        color: '#fff'
                    }
                },
                labelLine: { show: false },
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
            <h3 className="text-white font-semibold text-xs mb-0 z-10">Status Pembayaran</h3>
            <div className="flex-grow flex items-center justify-center -mt-2 min-h-0">
                <ReactECharts option={options} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
            </div>
        </div>
    );
};
