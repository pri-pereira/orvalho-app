import React, { useState, useEffect } from 'react';
import { getMonthlyStats, searchLogs } from '../lib/supabase';
import { generateReflectionQuestion } from '../lib/gemini';
import { LogEntry } from '../lib/types';
import { Search, BrainCircuit, Loader2, ChevronRight } from 'lucide-react';

export default function MonthlyRecap() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLogId, setActiveLogId] = useState<string | null>(null);
  const [reflectionQuestion, setReflectionQuestion] = useState<string | null>(null);
  const [loadingReflection, setLoadingReflection] = useState(false);

  useEffect(() => { loadRecentLogs(); }, []);

  async function loadRecentLogs() {
    setLoading(true);
    try { setLogs(await getMonthlyStats()); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return loadRecentLogs();
    setLoading(true);
    try { setLogs(await searchLogs(searchQuery)); setActiveLogId(null); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  const handleOpenLog = async (log: LogEntry) => {
    if (activeLogId === log.id) { setActiveLogId(null); return; }
    setActiveLogId(log.id); setReflectionQuestion(null); setLoadingReflection(true);
    try { setReflectionQuestion(await generateReflectionQuestion(log.content)); }
    catch { setReflectionQuestion('Como você aplicou ou revisou este conceito desde então?'); }
    finally { setLoadingReflection(false); }
  };

  return (
    <div className="w-full space-y-6 mt-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black text-[#dcfce7] tracking-tight">Memória Profunda</h2>
        <p className="text-emerald-300/50 mt-2 font-medium">Mergulhe nos seus aprendizados passados</p>
      </div>

      {/* Barra de Busca */}
      <form onSubmit={handleSearch} className="relative w-full group">
        <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          placeholder="Buscar aprendizados por palavra-chave..."
          className="w-full pl-14 pr-4 py-4 glass-input-orvalho rounded-2xl font-medium transition-all" />
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400/40 group-focus-within:text-emerald-400 transition-colors" />
      </form>

      {/* Lista */}
      <div className="space-y-3 pb-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-emerald-300/40">
            <Loader2 className="w-6 h-6 animate-spin mb-3 text-emerald-400" />
            <span className="font-medium text-sm">Mergulhando na base de dados...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center p-12 text-emerald-300/40 font-medium glass-orvalho rounded-3xl">
            Nenhuma gota encontrada.
          </div>
        ) : logs.map(log => {
          const isActive = activeLogId === log.id;
          return (
            <div key={log.id}
              className={`glass-orvalho rounded-3xl overflow-hidden transition-all duration-500 ${isActive ? 'border-emerald-500/30 shadow-[0_0_30px_rgba(52,211,153,0.08)]' : 'hover:border-emerald-500/15'}`}>
              <button onClick={() => handleOpenLog(log)}
                className="w-full text-left p-5 flex items-start justify-between focus:outline-none">
                <div className="pr-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase px-2.5 py-1 rounded-lg"
                      style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)' }}>
                      {log.category}
                    </span>
                    <span className="text-xs font-semibold text-emerald-300/30">
                      {new Date(log.created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <p className={`text-[#dcfce7]/80 font-medium text-sm leading-relaxed ${isActive ? '' : 'line-clamp-2'}`}>
                    {log.content}
                  </p>
                </div>
                <div className={`p-2 rounded-xl transition-all shrink-0 ${isActive ? 'bg-emerald-500/15 border border-emerald-500/25' : 'bg-white/5 border border-white/5'}`}>
                  <ChevronRight className={`w-4 h-4 transition-transform duration-300 text-emerald-400/60 ${isActive ? 'rotate-90' : ''}`} />
                </div>
              </button>

              {isActive && (
                <div className="p-5 pt-0 border-t border-emerald-500/10 animate-in slide-in-from-top-2">
                  <div className="mt-4 p-5 rounded-2xl relative overflow-hidden"
                    style={{ background: 'rgba(2, 44, 34, 0.5)', border: '1px solid rgba(52,211,153,0.15)' }}>
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-emerald-400 to-teal-600 opacity-70"></div>
                    <h4 className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-widest mb-3">
                      <BrainCircuit className="w-4 h-4" /> Desafio Socrático
                    </h4>
                    {loadingReflection ? (
                      <div className="flex items-center gap-3 text-emerald-300/50 text-sm py-1">
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                        <span className="animate-pulse">O mentor está formulando uma pergunta...</span>
                      </div>
                    ) : (
                      <p className="text-[#dcfce7] text-sm font-semibold italic leading-relaxed">
                        "{reflectionQuestion}"
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
