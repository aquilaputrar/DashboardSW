import { startOfDay, endOfDay, isWithinInterval, startOfWeek, endOfWeek, isSameDay, startOfMonth, startOfYear, endOfMonth, endOfYear, subWeeks, subMonths, eachDayOfInterval, format, parseISO } from 'date-fns';

// ------------------------------------------------------------------
// DATE FORMATTING HELPERS
// ------------------------------------------------------------------

export const formatCurrency = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
};

export const getShortDate = (date) => {
    if (!date) return '';
    return format(new Date(date), 'dd MMM');
};

// ------------------------------------------------------------------
// FILTERING
// ------------------------------------------------------------------

export const filterData = (data, filters) => {
    if (!data || data.length === 0) return [];

    return data.filter(item => {
        // Filter by Date (created_at)
        if (filters.dateRange && (filters.dateRange.start || filters.dateRange.end)) {
            if (!item.created_at) return false; // Must drop records without dates if we are filtering by date

            const { start, end } = filters.dateRange;
            if (start && end) {
                if (!isWithinInterval(item.created_at, {
                    start: startOfDay(new Date(start)),
                    end: endOfDay(new Date(end))
                })) {
                    return false;
                }
            } else if (start) { // Only Start -> specific day
                if (!isSameDay(item.created_at, new Date(start))) {
                    return false;
                }
            } else if (end) { // Only End -> specific day
                if (!isSameDay(item.created_at, new Date(end))) {
                    return false;
                }
            }
        }

        // Filter by Payment Status
        if (filters.paymentStatus && filters.paymentStatus !== 'ALL') {
            if (item.status_pembayaran !== filters.paymentStatus) return false;
        }

        // Filter by SPK Status
        if (filters.spkStatus && filters.spkStatus !== 'ALL') {
            if (item.spk_status !== filters.spkStatus) return false;
        }

        return true;
    });
};

// ------------------------------------------------------------------
// KPI CALCULATIONS
// ------------------------------------------------------------------

export const calculateKPIs = (data) => {
    if (!data || data.length === 0) {
        return {
            totalBilling: 0,
            amountPaid: 0,
            remainingBalance: 0,
            collectionRate: 0,
            totalInvoices: 0
        };
    }

    const result = data.reduce((acc, current) => {
        acc.totalBilling += current.total_bill || 0;
        acc.amountPaid += current.amount_paid || 0;
        acc.remainingBalance += current.remaining_balance || 0;
        acc.totalInvoices += 1;
        return acc;
    }, {
        totalBilling: 0,
        amountPaid: 0,
        remainingBalance: 0,
        totalInvoices: 0
    });

    result.collectionRate = result.totalBilling > 0
        ? (result.amountPaid / result.totalBilling) * 100
        : 0;

    return result;
};

// ------------------------------------------------------------------
// CHART DATA: CASHFLOW TREND (Daily Area Chart)
// ------------------------------------------------------------------

export const getCashflowTrendData = (data) => {
    if (!data || data.length === 0) return { dates: [], totalBill: [], amountPaid: [] };

    // Group by date
    const dailyData = {};

    data.forEach(item => {
        if (!item.created_at) return;
        const dateStr = format(item.created_at, 'yyyy-MM-dd');

        if (!dailyData[dateStr]) {
            dailyData[dateStr] = { bill: 0, paid: 0 };
        }

        dailyData[dateStr].bill += item.total_bill || 0;
        dailyData[dateStr].paid += item.amount_paid || 0;
    });

    // Sort dates
    const sortedDates = Object.keys(dailyData).sort();

    return {
        dates: sortedDates.map(d => getShortDate(parseISO(d))),
        totalBill: sortedDates.map(d => dailyData[d].bill),
        amountPaid: sortedDates.map(d => dailyData[d].paid)
    };
};

// ------------------------------------------------------------------
// CHART DATA: PAYMENT STATUS (Donut)
// ------------------------------------------------------------------

export const getPaymentStatusData = (data) => {
    if (!data || data.length === 0) return [];

    const counts = {
        'L': { name: 'Lunas', value: 0, color: '#2EC4B6' },
        'BL': { name: 'Bayar Sebagian', value: 0, color: '#E8A838' },
        'BB': { name: 'Belum Bayar', value: 0, color: '#FF6B6B' }
    };

    data.forEach(item => {
        const status = item.status_pembayaran || 'BB';
        if (counts[status]) {
            counts[status].value += 1;
        }
    });

    return Object.values(counts);
};

// ------------------------------------------------------------------
// CHART DATA: DAILY VOLUME (Bar)
// ------------------------------------------------------------------

export const getDailyVolumeData = (data) => {
    if (!data || data.length === 0) return { dates: [], counts: [] };

    const dailyCounts = {};

    data.forEach(item => {
        if (!item.created_at) return;
        const dateStr = format(item.created_at, 'yyyy-MM-dd');
        dailyCounts[dateStr] = (dailyCounts[dateStr] || 0) + 1;
    });

    const sortedDates = Object.keys(dailyCounts).sort();

    return {
        dates: sortedDates.map(d => getShortDate(parseISO(d))),
        counts: sortedDates.map(d => dailyCounts[d])
    };
};

// ------------------------------------------------------------------
// CHART DATA: SPK STATUS (Pie)
// ------------------------------------------------------------------

export const getSpkStatusData = (data) => {
    if (!data || data.length === 0) return [];

    const counts = {
        'SELESAI': { name: 'Selesai', value: 0, color: '#2EC4B6' },
        'BELUM SELESAI': { name: 'Belum Selesai', value: 0, color: '#E8A838' }
    };

    data.forEach(item => {
        let status = item.spk_status;
        if (!status || status.toUpperCase() !== 'SELESAI') status = 'BELUM SELESAI';
        counts[status].value += 1;
    });

    return Object.values(counts);
};


// ------------------------------------------------------------------
// PERIOD OVER PERIOD (PoP) BREAKDOWN CHART (Line Overlay)
// ------------------------------------------------------------------
export const getPopBreakdownData = (data, granularity = 'Weekly', anchorDateInput = null) => {
    if (!data || data.length === 0) return { labels: [], current: [], previous: [] };

    let anchorDate = null;
    if (anchorDateInput) {
        anchorDate = new Date(anchorDateInput);
    } else {
        // Fallback to absolute latest date
        let latestDate = new Date(0);
        data.forEach(item => {
            if (item.created_at && item.created_at > latestDate) {
                latestDate = item.created_at;
            }
        });
        if (latestDate.getTime() === 0) latestDate = new Date();
        anchorDate = latestDate;
    }

    let intervalDays = 7;
    let labels = [];

    if (granularity === 'Daily') {
        labels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
        intervalDays = 7;
    } else if (granularity === 'Weekly') {
        labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        intervalDays = 28; // 4 weeks
    } else {
        // Monthly
        labels = ['Month 1', 'Month 2', 'Month 3'];
        intervalDays = 90;
    }

    // Time boundaries
    const period1End = endOfDay(anchorDate);
    const period1Start = startOfDay(new Date(period1End.getTime() - (intervalDays - 1) * 24 * 60 * 60 * 1000));

    const period2End = endOfDay(new Date(period1Start.getTime() - 1 * 24 * 60 * 60 * 1000));
    const period2Start = startOfDay(new Date(period2End.getTime() - (intervalDays - 1) * 24 * 60 * 60 * 1000));

    // Bucket initialization
    const currentBuckets = Array(labels.length).fill(0);
    const previousBuckets = Array(labels.length).fill(0);

    data.forEach(item => {
        if (!item.created_at) return;

        // Check if in period 1
        if (item.created_at >= period1Start && item.created_at <= period1End) {
            // Find bucket index
            const diffDays = Math.floor((item.created_at - period1Start) / (24 * 60 * 60 * 1000));

            let bucketIdx = 0;
            if (granularity === 'Daily') bucketIdx = diffDays;
            else if (granularity === 'Weekly') bucketIdx = Math.floor(diffDays / 7);
            else bucketIdx = Math.floor(diffDays / 30); // Approx

            if (bucketIdx >= 0 && bucketIdx < labels.length) {
                currentBuckets[bucketIdx] += item.amount_paid || 0;
            }
        }

        // Check if in period 2
        if (item.created_at >= period2Start && item.created_at <= period2End) {
            const diffDays = Math.floor((item.created_at - period2Start) / (24 * 60 * 60 * 1000));

            let bucketIdx = 0;
            if (granularity === 'Daily') bucketIdx = diffDays;
            else if (granularity === 'Weekly') bucketIdx = Math.floor(diffDays / 7);
            else bucketIdx = Math.floor(diffDays / 30); // Approx

            if (bucketIdx >= 0 && bucketIdx < labels.length) {
                previousBuckets[bucketIdx] += item.amount_paid || 0;
            }
        }
    });

    const HARI_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    let finalLabels = labels;
    if (granularity === 'Daily') {
        finalLabels = currentBuckets.map((_, i) => {
            const d = new Date(period1Start.getTime() + i * 24 * 60 * 60 * 1000);
            return HARI_ID[d.getDay()];
        });
    }

    return {
        labels: finalLabels,
        current: currentBuckets,
        previous: previousBuckets,
        currentLabel: granularity === 'Daily' ? 'Last 7 Days' : granularity === 'Weekly' ? 'Last 4 Weeks' : 'Last 3 Months',
        previousLabel: granularity === 'Daily' ? 'Previous 7 Days' : granularity === 'Weekly' ? 'Previous 4 Weeks' : 'Previous 3 Months'
    };
};

// ------------------------------------------------------------------
// 1v1 PERIOD COMPARISON CARD
// ------------------------------------------------------------------
export const get1v1ComparisonData = (data, granularity = 'Monthly', anchorDateInput = null) => {
    if (!data || data.length === 0) return { current: 0, previous: 0, deltaPct: 0, deltaAbs: 0, currentLabel: '', previousLabel: '' };

    let anchorDate = null;
    if (anchorDateInput) {
        anchorDate = new Date(anchorDateInput);
    } else {
        let latestDate = new Date(0);
        data.forEach(item => {
            if (item.created_at && item.created_at > latestDate) {
                latestDate = item.created_at;
            }
        });
        if (latestDate.getTime() === 0) latestDate = new Date();
        anchorDate = latestDate;
    }

    let p1Start, p1End, p2Start, p2End, currLabel, prevLabel;

    if (granularity === 'Daily') {
        p1Start = startOfDay(anchorDate);
        p1End = endOfDay(anchorDate);

        const yesterday = new Date(anchorDate.getTime() - 24 * 60 * 60 * 1000);
        p2Start = startOfDay(yesterday);
        p2End = endOfDay(yesterday);

        currLabel = format(anchorDate, 'dd MMM yyyy');
        prevLabel = format(yesterday, 'dd MMM yyyy');
    } else if (granularity === 'Weekly') {
        p1End = endOfDay(anchorDate);
        p1Start = startOfDay(new Date(p1End.getTime() - 6 * 24 * 60 * 60 * 1000));

        p2End = endOfDay(new Date(p1Start.getTime() - 1 * 24 * 60 * 60 * 1000));
        p2Start = startOfDay(new Date(p2End.getTime() - 6 * 24 * 60 * 60 * 1000));

        currLabel = `${format(p1Start, 'dd MMM')} - ${format(p1End, 'dd MMM')}`;
        prevLabel = `${format(p2Start, 'dd MMM')} - ${format(p2End, 'dd MMM')}`;
    } else {
        p1Start = startOfMonth(anchorDate);
        p1End = endOfDay(anchorDate);

        const prevMonth = subMonths(anchorDate, 1);
        p2Start = startOfMonth(prevMonth);
        p2End = endOfMonth(prevMonth);

        currLabel = format(anchorDate, 'MMMM yyyy');
        prevLabel = format(prevMonth, 'MMMM yyyy');
    }

    let currentVal = 0;
    let previousVal = 0;

    data.forEach(item => {
        if (!item.created_at) return;

        if (item.created_at >= p1Start && item.created_at <= p1End) {
            currentVal += item.amount_paid || 0;
        } else if (item.created_at >= p2Start && item.created_at <= p2End) {
            previousVal += item.amount_paid || 0;
        }
    });

    let deltaPct = 0;
    if (previousVal > 0) {
        deltaPct = ((currentVal - previousVal) / previousVal) * 100;
    } else if (currentVal > 0) {
        deltaPct = 100;
    }

    return {
        current: currentVal,
        previous: previousVal,
        deltaAbs: currentVal - previousVal,
        deltaPct: deltaPct,
        currentLabel: currLabel,
        previousLabel: prevLabel
    };
};

// ------------------------------------------------------------------
// CX DASHBOARD FORMATTING & AGGREGATIONS
// ------------------------------------------------------------------

export const parseServices = (text) => {
    if (!text || typeof text !== 'string') return [];

    const lines = text.split(/\n/);
    const services = [];

    lines.forEach(line => {
        const cleanLine = line.trim();
        // Ignore "tanpa tambah jasa" or empty lines
        if (!cleanLine || cleanLine.toLowerCase().includes('tanpa tambah jasa')) return;

        // Try to match standard format: "1. Service Name (Rp 150.000)" or similar.
        const match = cleanLine.match(/^(?:(?:\d+\.)|[-*])?\s*(.*?)\s*\(?Rp\s*([\d\.,]+)\)?(.*)$/i);

        if (match) {
            let serviceName = match[1].trim();
            let nominalStr = match[2];

            // Clean nominal string
            nominalStr = nominalStr.replace(/[^0-9]/g, '');
            const revenue = parseInt(nominalStr, 10);

            if (!isNaN(revenue) && revenue > 0) {
                services.push({ serviceName, revenue });
            }
        } else {
            let serviceName = cleanLine.replace(/^(?:\d+\.|[-*])\s*/, '').trim();
            if (serviceName && serviceName.length > 3) {
                services.push({ serviceName, revenue: 0 });
            }
        }
    });

    return services;
};

export const calculateCxKPIs = (cxData) => {
    if (!cxData || cxData.length === 0) return { totalFailures: 0, upsellRate: 0, totalRevenue: 0, upselledCount: 0, freeCount: 0, openCount: 0 };

    let totalFailures = cxData.length;
    let upselledCount = 0;
    let totalRevenue = 0;
    let openCount = 0;
    let freeCount = 0;

    cxData.forEach(item => {
        const services = parseServices(item.resolution_notes);
        const hasRevenue = services.length > 0 && services.some(s => s.revenue > 0);

        if (hasRevenue) {
            upselledCount++;
            services.forEach(s => {
                totalRevenue += s.revenue;
            });
        } else {
            const status = (item.status || '').trim().toUpperCase();
            if (status === 'OPEN') openCount++;
            else freeCount++;
        }
    });

    const upsellRate = totalFailures > 0 ? (upselledCount / totalFailures) * 100 : 0;

    return {
        totalFailures,
        upsellRate,
        totalRevenue,
        upselledCount,
        freeCount,
        openCount
    };
};

export const getCxRootCauseData = (cxData) => {
    const counts = {};
    cxData.forEach(item => {
        const causes = [];
        if (item.desc_kondisi_bawaan) causes.push(item.desc_kondisi_bawaan.trim());
        if (item.desc_upper) causes.push(item.desc_upper.trim());
        if (item.desc_sol) causes.push(item.desc_sol.trim());

        if (causes.length === 0) causes.push('Tanpa Keterangan');

        // Capitalize first letter to standardize
        causes.forEach(c => {
            const cleanStr = c.charAt(0).toUpperCase() + c.slice(1).toLowerCase();
            counts[cleanStr] = (counts[cleanStr] || 0) + 1;
        });
    });

    // Sort descending by count, take top 8
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    // Reverse for Echarts y-axis category (bottom to top display)
    sorted.reverse();

    return {
        causes: sorted.map(i => i[0].length > 25 ? i[0].substring(0, 25) + '...' : i[0]),
        counts: sorted.map(i => i[1])
    };
};

export const getCxUpsellDonutData = (cxData) => {
    let upsell = 0;
    let noUpsell = 0;
    let openCount = 0;

    cxData.forEach(item => {
        const services = parseServices(item.resolution_notes);
        const hasRevenue = services.length > 0 && services.some(s => s.revenue > 0);

        if (hasRevenue) {
            upsell++;
        } else {
            const status = (item.status || '').trim().toUpperCase();
            if (status === 'OPEN') {
                openCount++;
            } else {
                noUpsell++;
            }
        }
    });

    return [
        { value: upsell, name: 'Tambah Jasa', itemStyle: { color: '#2EC4B6' } },
        { value: noUpsell, name: 'Tanpa Tambah Jasa', itemStyle: { color: '#4b5563' } },
        { value: openCount, name: 'Belum Follow Up', itemStyle: { color: '#E8A838' } }
    ];
};

export const getCxLeaderboardData = (cxData) => {
    const serviceRevenue = {};
    const serviceFreq = {};

    cxData.forEach(item => {
        const services = parseServices(item.resolution_notes);
        services.forEach(s => {
            if (s.revenue > 0) {
                // Capitalize properly
                const cleanName = s.serviceName.charAt(0).toUpperCase() + s.serviceName.slice(1).toLowerCase();

                serviceRevenue[cleanName] = (serviceRevenue[cleanName] || 0) + s.revenue;
                serviceFreq[cleanName] = (serviceFreq[cleanName] || 0) + 1;
            }
        });
    });

    const arr = Object.keys(serviceRevenue).map(key => ({
        name: key,
        freq: serviceFreq[key],
        revenue: serviceRevenue[key]
    }));

    // Sort by revenue descending
    arr.sort((a, b) => b.revenue - a.revenue);

    return arr.slice(0, 10); // top 10
};

export const getCxBrandTypeData = (cxData) => {
    const brandCounts = {};
    const typeCounts = {};
    const brandCauses = {};
    const typeCauses = {};

    cxData.forEach(item => {
        let brand = item.brand ? item.brand.trim() : 'Unknown';
        let type = item.type ? item.type.trim() : 'Unknown';

        if (brand.toLowerCase() === 'n/a' || brand === '') brand = 'Unknown';
        if (type.toLowerCase() === 'n/a' || type === '') type = 'Unknown';

        brand = brand.charAt(0).toUpperCase() + brand.slice(1).toLowerCase();
        type = type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();

        brandCounts[brand] = (brandCounts[brand] || 0) + 1;
        typeCounts[type] = (typeCounts[type] || 0) + 1;

        if (!brandCauses[brand]) brandCauses[brand] = {};
        if (!typeCauses[type]) typeCauses[type] = {};

        const causes = [];
        const processDesc = (desc) => {
            if (desc && desc.trim() !== '' && desc.toLowerCase() !== 'n/a' && desc !== '-') {
                desc.split(',').forEach(c => causes.push(c.trim()));
            }
        };
        processDesc(item.desc_upper);
        processDesc(item.desc_sol);
        processDesc(item.desc_kondisi_bawaan);

        causes.forEach(c => {
            if (!c) return;
            const cleanC = c.charAt(0).toUpperCase() + c.slice(1).toLowerCase();
            brandCauses[brand][cleanC] = (brandCauses[brand][cleanC] || 0) + 1;
            typeCauses[type][cleanC] = (typeCauses[type][cleanC] || 0) + 1;
        });
    });

    const bSorted = Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const tSorted = Object.entries(typeCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Reverse for Echarts y-axis (bottom up)
    bSorted.reverse();
    tSorted.reverse();

    const getTopCausesString = (causeDict) => {
        if (!causeDict || Object.keys(causeDict).length === 0) return '';
        const sorted = Object.entries(causeDict).sort((a, b) => b[1] - a[1]).slice(0, 4);
        return sorted.map(([c, count]) => `• ${c} (${count}x)`).join('<br/>');
    };

    return {
        brands: {
            names: bSorted.map(i => i[0]),
            counts: bSorted.map(i => i[1]),
            tooltips: bSorted.map(i => getTopCausesString(brandCauses[i[0]]))
        },
        types: {
            names: tSorted.map(i => i[0]),
            counts: tSorted.map(i => i[1]),
            tooltips: tSorted.map(i => getTopCausesString(typeCauses[i[0]]))
        }
    };
};

// ------------------------------------------------------------------
// CUSTOMER DEMOGRAPHICS DASHBOARD
// ------------------------------------------------------------------

export const calculateCustomerKPIs = (data) => {
    if (!data || data.length === 0) {
        return {
            totalCustomers: 0,
            activeSegments: 0,
            acquisitionThisMonth: 0,
            addressCompleteRate: 0,
            thisMonthGrowthPct: 0
        };
    }

    const currentMonthStart = startOfMonth(new Date());
    const previousMonthStart = startOfMonth(subMonths(new Date(), 1));
    const previousMonthEnd = endOfMonth(subMonths(new Date(), 1));

    let completeCount = 0;
    let thisMonthCount = 0;
    let lastMonthCount = 0;
    const cities = new Set();

    // Filter out completely empty or invalid rows first
    const validData = data.filter(item => item.id);

    validData.forEach(item => {
        if (item.city && item.city !== '-') cities.add(item.city.toUpperCase());

        // Count as complete if district or postal code is provided
        if ((item.district && item.district.trim() !== '' && item.district !== '-') ||
            (item.postal_code && item.postal_code.trim() !== '' && item.postal_code !== '-')) {
            completeCount++;
        }

        if (item.created_at) {
            if (item.created_at >= currentMonthStart) {
                thisMonthCount++;
            } else if (item.created_at >= previousMonthStart && item.created_at <= previousMonthEnd) {
                lastMonthCount++;
            }
        }
    });

    let growthPct = 0;
    if (lastMonthCount > 0) {
        growthPct = ((thisMonthCount - lastMonthCount) / lastMonthCount) * 100;
    } else if (thisMonthCount > 0) {
        growthPct = 100;
    }

    return {
        totalCustomers: validData.length,
        activeSegments: cities.size,
        acquisitionThisMonth: thisMonthCount,
        addressCompleteRate: validData.length > 0 ? (completeCount / validData.length) * 100 : 0,
        thisMonthGrowthPct: growthPct
    };
};

export const getTop10CitiesData = (data) => {
    if (!data || data.length === 0) return { cities: [], counts: [] };

    const counts = {};
    data.forEach(item => {
        let city = item.city ? item.city.trim() : 'Unknown';
        if (city === '-' || city === '') city = 'Unknown';
        if (city !== 'Unknown') {
            // Title case
            city = city.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
            counts[city] = (counts[city] || 0) + 1;
        }
    });

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
    sorted.reverse(); // For Echarts y-axis (bottom to top)

    return {
        cities: sorted.map(i => i[0].length > 20 ? i[0].substring(0, 20) + '...' : i[0]),
        counts: sorted.map(i => i[1])
    };
};

export const getCustomerTrendData = (data) => {
    if (!data || data.length === 0) return { labels: [], counts: [] };

    const monthCounts = {};
    let minDate = new Date();
    let maxDate = new Date(0);

    data.forEach(item => {
        if (!item.created_at) return;
        const monthStr = format(item.created_at, 'MMM yy'); // e.g., "Jan 23"
        monthCounts[monthStr] = (monthCounts[monthStr] || 0) + 1;

        if (item.created_at < minDate) minDate = item.created_at;
        if (item.created_at > maxDate) maxDate = item.created_at;
    });

    if (maxDate.getTime() === 0) return { labels: [], counts: [] };

    const labels = [];
    const counts = [];

    // Start from the first month we have data, up to the last month
    let curr = startOfMonth(minDate);
    const end = startOfMonth(maxDate);

    // Prevent infinite loops if data is weird
    let safety = 0;
    while (curr <= end && safety < 100) {
        const str = format(curr, 'MMM yy');
        labels.push(str);
        counts.push(monthCounts[str] || 0);
        // Add 1 month
        const nextMonth = new Date(curr);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        curr = nextMonth;
        safety++;
    }

    return { labels, counts };
};

export const getGeoMapData = (data) => {
    if (!data || data.length === 0) return [];

    const counts = {};
    data.forEach(item => {
        let prov = item.province ? item.province.trim() : '';
        if (prov && prov !== '-') {
            // Standardize format
            prov = prov.toUpperCase();
            counts[prov] = (counts[prov] || 0) + 1;
        }
    });

    // Map to Echarts expected format
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
};
