import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
    format, parseISO, isValid,
    startOfMonth, endOfMonth,
    startOfWeek, endOfWeek,
    eachDayOfInterval,
    isSameDay, isSameMonth, isToday,
    isWithinInterval, startOfDay,
    addMonths, subMonths
} from 'date-fns';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const DateRangePicker = ({ value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [tempStart, setTempStart] = useState(null);
    const [tempEnd, setTempEnd] = useState(null);
    const [hoveredDate, setHoveredDate] = useState(null);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [phase, setPhase] = useState(0); // 0 = idle, 1 = start selected, awaiting end
    const popoverRef = useRef(null);
    const triggerRef = useRef(null);

    const parseSafe = (str) => {
        if (!str) return null;
        const d = parseISO(str);
        return isValid(d) ? d : null;
    };

    const handleOpen = () => {
        const s = parseSafe(value.start);
        const e = parseSafe(value.end);
        setTempStart(s);
        setTempEnd(e);
        setPhase(s && !e ? 1 : 0);
        setCurrentMonth(s || new Date());
        setHoveredDate(null);
        setIsOpen(true);
    };

    useEffect(() => {
        if (!isOpen) return;
        const handleOutside = (e) => {
            if (
                popoverRef.current && !popoverRef.current.contains(e.target) &&
                triggerRef.current && !triggerRef.current.contains(e.target)
            ) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [isOpen]);

    const handleDayClick = (day) => {
        if (phase === 0) {
            setTempStart(day);
            setTempEnd(null);
            setPhase(1);
        } else {
            if (day < tempStart) {
                setTempStart(day);
                setTempEnd(null);
            } else if (isSameDay(day, tempStart)) {
                setTempEnd(null);
                setPhase(0);
            } else {
                setTempEnd(day);
                setPhase(0);
            }
        }
    };

    const handleApply = () => {
        if (!tempStart) return;
        onChange({
            start: format(tempStart, 'yyyy-MM-dd'),
            end: tempEnd ? format(tempEnd, 'yyyy-MM-dd') : ''
        });
        setIsOpen(false);
    };

    const handleClear = (e) => {
        e.stopPropagation();
        onChange({ start: '', end: '' });
        setIsOpen(false);
    };

    // Calendar grid
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calDays = eachDayOfInterval({
        start: startOfWeek(monthStart, { weekStartsOn: 1 }),
        end: endOfWeek(monthEnd, { weekStartsOn: 1 })
    });

    const previewEnd = tempEnd || (phase === 1 ? hoveredDate : null);

    const isInRange = (day) => {
        if (!tempStart || !previewEnd) return false;
        const s = tempStart <= previewEnd ? tempStart : previewEnd;
        const e = tempStart <= previewEnd ? previewEnd : tempStart;
        return isWithinInterval(startOfDay(day), { start: startOfDay(s), end: startOfDay(e) });
    };
    const isStart = (day) => tempStart && isSameDay(day, tempStart);
    const isEnd = (day) => previewEnd && isSameDay(day, previewEnd);

    // Trigger label
    const triggerLabel = () => {
        if (!value.start) return 'Pilih Rentang Tanggal';
        const s = format(parseISO(value.start), 'dd MMM yyyy');
        if (!value.end) return s;
        return `${s} – ${format(parseISO(value.end), 'dd MMM yyyy')}`;
    };

    const hasValue = value.start || value.end;

    return (
        <div className="relative">
            {/* TRIGGER */}
            <button
                ref={triggerRef}
                onClick={() => isOpen ? setIsOpen(false) : handleOpen()}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    hasValue
                        ? 'bg-teal-500/15 border-teal-500/50 text-teal-300'
                        : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
                }`}
            >
                <Calendar size={14} className={hasValue ? 'text-teal-400' : 'text-gray-400'} />
                <span>{triggerLabel()}</span>
                {hasValue && (
                    <span
                        onClick={handleClear}
                        className="ml-1 text-gray-400 hover:text-white leading-none text-sm"
                        title="Hapus filter tanggal"
                    >
                        ×
                    </span>
                )}
            </button>

            {/* POPOVER */}
            {isOpen && (
                <div
                    ref={popoverRef}
                    className="absolute right-0 top-full mt-2 z-50 w-72 rounded-2xl shadow-2xl overflow-hidden"
                    style={{
                        background: 'rgba(18, 20, 28, 0.90)',
                        backdropFilter: 'blur(24px)',
                        WebkitBackdropFilter: 'blur(24px)',
                        border: '1px solid rgba(255,255,255,0.08)',
                    }}
                >
                    {/* Month nav */}
                    <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        <button
                            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <ChevronLeft size={15} />
                        </button>
                        <span className="text-white font-semibold text-sm">
                            {BULAN[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                        </span>
                        <button
                            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <ChevronRight size={15} />
                        </button>
                    </div>

                    {/* Day headers */}
                    <div className="grid grid-cols-7 px-3 pt-3 pb-1">
                        {HARI.map(h => (
                            <div key={h} className="text-center text-[10px] font-semibold text-gray-600">{h}</div>
                        ))}
                    </div>

                    {/* Days grid */}
                    <div className="grid grid-cols-7 px-3 pb-2">
                        {calDays.map((day, i) => {
                            const inCurrent = isSameMonth(day, currentMonth);
                            const dayIsStart = isStart(day);
                            const dayIsEnd = isEnd(day);
                            const dayInRange = isInRange(day);
                            const dayIsToday = isToday(day);

                            // Range background: span across entire cell for days in range
                            let bgSpan = '';
                            if (dayInRange && !dayIsStart && !dayIsEnd && inCurrent) {
                                bgSpan = 'bg-teal-500/15';
                            }

                            let dayCircle = 'w-8 h-8 flex items-center justify-center rounded-full text-xs transition-all cursor-pointer select-none';
                            if (dayIsStart || dayIsEnd) {
                                dayCircle += ' bg-teal-500 text-white font-bold shadow-lg shadow-teal-500/30';
                            } else if (dayInRange && inCurrent) {
                                dayCircle += ' text-teal-200 hover:bg-teal-500/25 rounded-none';
                            } else if (dayIsToday) {
                                dayCircle += ' text-teal-400 font-semibold ring-1 ring-teal-500/40 hover:bg-white/10';
                            } else if (inCurrent) {
                                dayCircle += ' text-gray-200 hover:bg-white/10';
                            } else {
                                dayCircle += ' text-gray-700 hover:bg-white/5';
                            }

                            return (
                                <div
                                    key={i}
                                    className={`relative flex items-center justify-center h-8 ${bgSpan}`}
                                    onClick={() => handleDayClick(day)}
                                    onMouseEnter={() => phase === 1 && setHoveredDate(day)}
                                    onMouseLeave={() => phase === 1 && setHoveredDate(null)}
                                >
                                    <span className={dayCircle}>{format(day, 'd')}</span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div
                        className="flex items-center justify-between px-4 py-3"
                        style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
                    >
                        <span className="text-xs text-gray-500">
                            {tempStart
                                ? tempEnd
                                    ? `${format(tempStart, 'dd MMM')} – ${format(tempEnd, 'dd MMM yyyy')}`
                                    : format(tempStart, 'dd MMM yyyy')
                                : 'Pilih tanggal mulai'}
                        </span>
                        <button
                            onClick={handleApply}
                            disabled={!tempStart}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                tempStart
                                    ? 'bg-teal-500 hover:bg-teal-400 text-white shadow-md shadow-teal-500/20'
                                    : 'bg-gray-700/50 text-gray-600 cursor-not-allowed'
                            }`}
                        >
                            Terapkan
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DateRangePicker;
