import React, { useState, useEffect, useRef } from 'react';
import Groq from 'groq-sdk';
import { MessageSquare, X, Send, Bot, User, Loader2, Trash2, AlertCircle, Database } from 'lucide-react';

const AIAnalyst = ({ data = [] }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState(null);
    const groqRef = useRef(null);
    const conversationRef = useRef([]);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        const apiKey = import.meta.env.VITE_GROQ_API_KEY;
        if (!apiKey) {
            setApiError('API Key Groq tidak ditemukan.');
            return;
        }
        groqRef.current = new Groq({ apiKey, dangerouslyAllowBrowser: true });
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSend = async (overrideText) => {
        const userText = (overrideText ?? input).trim();
        if (!userText || isLoading) return;
        if (!groqRef.current) return;

        setMessages(prev => [...prev, { role: 'user', text: userText }]);
        setInput('');
        setIsLoading(true);

        try {
            // FORMAT DATA UTUH KE FORMAT SUPER KOMPRES (Hemat Token)
            // Format: [Tgl, Customer, Total, Status]
            const fullDataset = (data || []).map(i => [
                new Date(i.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }),
                i.customer_name?.substring(0, 15),
                Math.round(i.total_bill || 0),
                i.status_pembayaran
            ]);

            const SYSTEM_PROMPT = `Kamu adalah Senior Data Analyst.
BERIKUT ADALAH SELURUH DATABASE INVOICE (${data.length} baris):
Format: [Tanggal, NamaCustomer, TotalBill, Status]
Dataset: ${JSON.stringify(fullDataset)}

INSTRUKSI:
1. Kamu memegang SELURUH data di atas. Jangan meringkas atau menebak.
2. Jawab pertanyaan user dengan melakukan scanning manual ke dataset di atas.
3. Berikan jawaban yang SANGAT DETAIL dan AKURAT (sebutkan angka rupiah dan nama customer).
4. Jika ditanya tanggal tertentu, hitung HANYA yang ada di tanggal tersebut.
5. Gunakan Bahasa Indonesia yang sangat profesional.`;

            const chatCompletion = await groqRef.current.chat.completions.create({
                messages: [
                    { role: "system", content: SYSTEM_PROMPT },
                    ...conversationRef.current.slice(-4).map(m => ({
                        role: m.role === 'user' ? 'user' : 'assistant',
                        content: m.text
                    })),
                    { role: "user", content: userText }
                ],
                model: "llama-3.1-8b-instant",
                temperature: 0.1,
            });

            const responseText = chatCompletion.choices[0]?.message?.content || "";
            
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
                            <h3 className="text-white font-bold text-sm">Full Context Analyst</h3>
                            <p className="text-[10px] text-gray-500">Groq Llama 3.1 • Reading {data.length} rows directly</p>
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
