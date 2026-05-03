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

  useEffect(() => {
    loadRecentLogs();
  }, []);

  async function loadRecentLogs() {
    setLoading(true);
    try {
      const data = await getMonthlyStats();
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) {
      return loadRecentLogs();
    }
    setLoading(true);
    try {
      const data = await searchLogs(searchQuery);
      setLogs(data);
      setActiveLogId(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenLog = async (log: LogEntry) => {
    if (activeLogId === log.id) {
      setActiveLogId(null);
      return;
    }
    
    setActiveLogId(log.id);
    setReflectionQuestion(null);
    setLoadingReflection(true);
    
    try {
      const question = await generateReflectionQuestion(log.content);
      setReflectionQuestion(question);
    } catch (err) {
      console.warn('Erro ao gerar reflexão:', err);
      setReflectionQuestion('Como você aplicou ou revisou este conceito desde então?');
    } finally {
      setLoadingReflection(false);
    }
  };

  return (
    <div className="w-full space-y-6 mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700 relative">
      
      {/* Glow para dar profundidade ao vidro */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-white/40 blur-[100px] pointer-events-none -z-10"></div>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-zinc-800 tracking-tight drop-shadow-sm">Repositório & Reflexão</h2>
        <p className="text-zinc-500 font-medium mt-2">Busque aprendizados antigos e desafie sua memória.</p>
      </div>

      {/* Barra de Busca em Vidro */}
      <form onSubmit={handleSearch} className="relative w-full group">
        <input 
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar aprendizados antigos por palavra-chave..."
          className="w-full pl-14 pr-4 py-4 glass-input rounded-2xl text-zinc-800 font-medium transition-all shadow-sm"
        />
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-purple-500 transition-colors w-5 h-5 drop-shadow-sm" />
        <button type="submit" className="hidden" />
      </form>

      {/* Lista de Feed/Recap */}
      <div className="space-y-4 pb-20">
        {loading ? (
           <div className="flex flex-col items-center justify-center p-12 text-zinc-500">
             <Loader2 className="w-8 h-8 animate-spin mb-3 text-purple-500 drop-shadow-sm" />
             <span className="font-medium text-sm">Buscando na sua base de dados...</span>
           </div>
        ) : logs.length === 0 ? (
           <div className="text-center p-12 text-zinc-500 font-medium bg-white/30 backdrop-blur-md rounded-3xl border border-white/60 shadow-sm">
             Nenhum insight encontrado.
           </div>
        ) : (
           logs.map(log => {
             const isActive = activeLogId === log.id;
             return (
               <div key={log.id} className={`bg-white/40 backdrop-blur-xl border transition-all duration-500 rounded-3xl overflow-hidden ${isActive ? 'border-purple-300/60 shadow-[0_15px_35px_rgba(168,85,247,0.15)] scale-[1.01]' : 'border-white/60 shadow-[0_4px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.04)] hover:border-white/80'}`}>
                 <button 
                   onClick={() => handleOpenLog(log)}
                   className="w-full text-left p-6 flex items-start justify-between focus:outline-none"
                 >
                   <div className="pr-4">
                     <div className="flex items-center gap-3 mb-3">
                       <span className="text-[10px] font-extrabold tracking-widest text-teal-700 uppercase bg-teal-100/50 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-teal-200/50 shadow-sm">
                         {log.category}
                       </span>
                       <span className="text-xs font-semibold text-zinc-400">
                         {new Date(log.created_at).toLocaleDateString('pt-BR')}
                       </span>
                     </div>
                     <p className={`text-zinc-700 font-medium text-base transition-all ${isActive ? '' : 'line-clamp-2'}`}>
                       {log.content}
                     </p>
                   </div>
                   <div className={`p-2 rounded-xl transition-all shadow-sm border ${isActive ? 'bg-purple-100/50 border-purple-200/50 text-purple-600' : 'bg-white/60 border-white/80 text-zinc-400'}`}>
                     <ChevronRight className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'rotate-90' : ''}`} />
                   </div>
                 </button>
                 
                 {/* Expansão com a Pergunta de Reflexão da IA */}
                 {isActive && (
                   <div className="p-6 pt-0 border-t border-white/50 animate-in slide-in-from-top-2">
                     
                     <div className="mt-4 p-6 bg-gradient-to-br from-purple-50/50 via-white/40 to-blue-50/50 rounded-2xl border border-white/80 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_8px_16px_rgba(0,0,0,0.03)] relative overflow-hidden">
                       {/* Linha colorida na lateral esquerda */}
                       <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-purple-400 to-teal-400 opacity-80"></div>
                       
                       <h4 className="flex items-center gap-2 text-purple-700 font-extrabold text-xs uppercase tracking-widest mb-3 drop-shadow-sm">
                         <BrainCircuit className="w-5 h-5 text-purple-500" /> Desafio Socrático
                       </h4>
                       
                       {loadingReflection ? (
                         <div className="flex items-center gap-3 text-zinc-500 font-medium text-sm py-2">
                           <Loader2 className="w-4 h-4 animate-spin text-purple-500" /> 
                           <span className="animate-pulse">A IA está elaborando uma pergunta para você...</span>
                         </div>
                       ) : (
                         <p className="text-zinc-800 text-base font-semibold italic leading-relaxed">
                           "{reflectionQuestion}"
                         </p>
                       )}
                     </div>
                   </div>
                 )}
               </div>
             )
           })
        )}
      </div>
    </div>
  );
}
