import React, { useState, useEffect, useRef } from 'react';
import Groq from 'groq-sdk';
import { MessageSquare, X, Send, Bot, User, Loader2, Trash2, AlertCircle, Database } from 'lucide-react';

const AIAnalyst = ({ data = [] }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState(null);
    const conversationRef = useRef([]);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        const apiKey = import.meta.env.VITE_GROQ_API_KEY;
        if (!apiKey) {
            setApiError('API Key Groq tidak ditemukan di .env (VITE_GROQ_API_KEY)');
        }
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    // PRE-CALCULATE DETAILED STATS + MONTHLY TRENDS
    const getDetailedStats = () => {
        if (!data || data.length === 0) return "No data available.";
        
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        // 1. GLOBAL TOTALS
        const totalRevenue = data.reduce((sum, item) => sum + (Number(item.total_bill) || 0), 0);
        const paidRevenue = data.filter(i => i.status_pembayaran === 'Selesai').reduce((sum, i) => sum + (Number(i.total_bill) || 0), 0);
        const unpaidCount = data.filter(i => i.status_pembayaran !== 'Selesai').length;
        const unpaidTotal = totalRevenue - paidRevenue;

        // 2. MONTHLY BREAKDOWN (Last 12 Months)
        const monthlyStats = {};
        const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
        
        data.forEach(i => {
            const d = new Date(i.created_at);
            const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
            if (!monthlyStats[key]) monthlyStats[key] = { total: 0, count: 0 };
            monthlyStats[key].total += (Number(i.total_bill) || 0);
            monthlyStats[key].count += 1;
        });

        const monthlyTrendText = Object.entries(monthlyStats)
            .sort((a, b) => {
                const [mA, yA] = a[0].split(' ');
                const [mB, yB] = b[0].split(' ');
                return new Date(`${mA} 1, ${yA}`) - new Date(`${mB} 1, ${yB}`);
            })
            .map(([month, val]) => `- ${month}: Rp ${val.total.toLocaleString('id-ID')} (${val.count} invoice)`)
            .join('\n');

        // 3. TOP CUSTOMERS (Value)
        const customerStats = {};
        data.forEach(i => {
            customerStats[i.customer_name] = (customerStats[i.customer_name] || 0) + (Number(i.total_bill) || 0);
        });
        const topCustomers = Object.entries(customerStats)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, total]) => `${name} (Rp ${total.toLocaleString('id-ID')})`)
            .join(', ');

        return {
            totalRevenue: totalRevenue.toLocaleString('id-ID'),
            thisMonthRevenue: monthlyStats[`${monthNames[currentMonth]} ${currentYear}`]?.total.toLocaleString('id-ID') || "0",
            invoiceCount: data.length,
            thisMonthCount: monthlyStats[`${monthNames[currentMonth]} ${currentYear}`]?.count || 0,
            paidPercent: ((paidRevenue / totalRevenue) * 100).toFixed(1),
            unpaidTotal: unpaidTotal.toLocaleString('id-ID'),
            unpaidCount,
            topCustomers,
            monthlyTrendText,
            avgInvoice: (totalRevenue / data.length).toLocaleString('id-ID')
        };
    };

    const handleSend = async (overrideText) => {
        const userText = (overrideText ?? input).trim();
        if (!userText || isLoading) return;
        
        const apiKey = import.meta.env.VITE_GROQ_API_KEY;
        if (!apiKey) {
            setMessages(prev => [...prev, { role: 'error', text: 'VITE_GROQ_API_KEY belum diset.' }]);
            return;
        }

        setMessages(prev => [...prev, { role: 'user', text: userText }]);
        setInput('');
        setIsLoading(true);

        try {
            const stats = getDetailedStats();
            
            // Format dataset ringkas (Dikurangi ke 70 baris agar tidak kena HTTP 413 Payload Too Large)
            const datasetMini = (data || []).slice(0, 70).map(i => {
                const dateStr = i.created_at ? (typeof i.created_at === 'string' ? i.created_at : new Date(i.created_at).toISOString()) : '';
                return {
                    tgl: dateStr.split('T')[0],
                    cust: i.customer_name?.substring(0, 15),
                    total: Math.round(i.total_bill || 0),
                    status: i.status_pembayaran
                };
            });

            const SYSTEM_PROMPT = `Anda adalah Senior Data Analyst ShoeWorkshop.
INFORMASI RAHASIA (BISIKAN): Anda memegang rekap SELURUH database meskipun hanya melihat 70 baris raw data.
1. GLOBAL PERFORMANCE:
   - Total Revenue: Rp ${stats.totalRevenue}
   - Rata-rata Nilai Invoice: Rp ${stats.avgInvoice}
   - Rasio Pelunasan: ${stats.paidPercent}%
   - Total Piutang: Rp ${stats.unpaidTotal} (${stats.unpaidCount} invoice belum lunas)

2. TREN BULANAN (PENTING):
${stats.monthlyTrendText}

3. TOP CUSTOMERS (LOYALTY):
   - ${stats.topCustomers}

DATASET TERBARU (Hanya untuk detail transaksi):
${JSON.stringify(datasetMini)}

INSTRUKSI KHUSUS:
- Jika user tanya soal bulan tertentu (misal: April), gunakan data dari "TREN BULANAN".
- Jika user tanya soal Piutang/Hutang, gunakan data "GLOBAL PERFORMANCE".
- Jangan pernah bilang "Saya tidak punya data bulan itu" jika data bulan tersebut ada di TREN BULANAN.
- Jawab dengan gaya Senior Analyst yang tajam dan solutif.`;

            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "llama-3.1-8b-instant",
                    messages: [
                        { role: "system", content: SYSTEM_PROMPT },
                        ...conversationRef.current.slice(-4).map(m => ({
                            role: m.role === 'user' ? 'user' : 'assistant',
                            content: m.text
                        })),
                        { role: "user", content: userText }
                    ],
                    temperature: 0.1
                })
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            const result = await response.json();
            const responseText = result.choices[0]?.message?.content || "";
            
            conversationRef.current = [
                ...conversationRef.current,
                { role: 'user', text: userText },
                { role: 'assistant', text: responseText }
            ];

            setMessages(prev => [...prev, { role: 'model', text: responseText }]);
        } catch (err) {
            setMessages(prev => [...prev, { role: 'error', text: `Gagal: ${err.message}` }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = () => {
        setMessages([]);
        conversationRef.current = [];
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(prev => !prev)}
                className={`fixed bottom-6 right-6 z-50 p-3.5 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 ${
                    isOpen ? 'bg-gray-800' : 'bg-orange-600 hover:scale-110 shadow-orange-600/40'
                }`}
            >
                {isOpen ? <X size={20} className="text-white" /> : <MessageSquare size={20} className="text-white" />}
            </button>

            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-[380px] md:w-[480px] h-[650px] rounded-2xl flex flex-col overflow-hidden shadow-2xl border border-white/10"
                     style={{ background: 'rgba(15, 17, 23, 0.98)', backdropFilter: 'blur(20px)' }}>
                    
                    <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-600/20 flex items-center justify-center">
                            <Database size={22} className="text-orange-500" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-white font-bold text-sm">Deep Data Analyst</h3>
                            <p className="text-[10px] text-gray-500">Groq Llama 3.1 • Deep Context Mode</p>
                        </div>
                        <button onClick={handleClear} className="p-2 text-gray-500 hover:text-white transition-colors">
                            <Trash2 size={16} />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                        {messages.length === 0 && !isLoading && (
                            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                                <div className="w-16 h-16 rounded-full bg-orange-600/10 flex items-center justify-center">
                                    <Database size={32} className="text-orange-500" />
                                </div>
                                <div className="space-y-1 px-6">
                                    <p className="text-white font-medium">Database Mode Aktif</p>
                                    <p className="text-[11px] text-gray-500">
                                        Saya memegang data utuh **{data.length} baris** faktur Anda. 
                                        Tanya apa saja (paling detail sekalipun), saya akan scan langsung dari database.
                                    </p>
                                </div>
                            </div>
                        )}

                        {messages.map((msg, i) => (
                            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role !== 'user' && (
                                    <div className="w-8 h-8 rounded-lg bg-orange-600/10 flex items-center justify-center shrink-0 mt-1">
                                        <Bot size={16} className="text-orange-500" />
                                    </div>
                                )}
                                <div className={`max-w-[85%] p-3.5 rounded-2xl text-[12px] leading-relaxed ${
                                    msg.role === 'user' ? 'bg-orange-600 text-white rounded-tr-none' : 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-none'
                                }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex gap-3 items-center text-gray-500 text-[10px]">
                                <Loader2 size={14} className="animate-spin text-orange-500" />
                                <span>Scanning {data.length} rows of database...</span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 border-t border-white/10">
                        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2">
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Tanya detail database..."
                                className="flex-1 bg-transparent text-gray-200 text-xs outline-none py-2"
                            />
                            <button onClick={() => handleSend()} disabled={!input.trim() || isLoading}
                                    className="p-2 text-orange-500 hover:text-orange-400 disabled:text-gray-600">
                                <Send size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AIAnalyst;
