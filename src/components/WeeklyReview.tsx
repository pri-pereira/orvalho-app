import React, { useState, useEffect } from 'react';
import { getWeeklyLogs } from '../lib/supabase';
import { generateMasterInsight } from '../lib/gemini';
import { LogEntry } from '../lib/types';
import { Sparkles, Brain, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function WeeklyReview() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [masterInsight, setMasterInsight] = useState<string | null>(null);
  const [loadingMaster, setLoadingMaster] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  useEffect(() => {
    getWeeklyLogs().then(setLogs).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleGenerateMasterInsight = async () => {
    setLoadingMaster(true);
    try { setMasterInsight(await generateMasterInsight(logs)); }
    catch { alert('Erro ao gerar Insight Mestre.'); }
    finally { setLoadingMaster(false); }
  };

  if (loading) return (
    <div className="flex justify-center p-12">
      <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
    </div>
  );

  if (logs.length === 0) return (
    <div className="text-center p-12 glass-orvalho rounded-[2rem] text-emerald-300/50 font-medium">
      Você ainda não registrou nada nesta semana. 💧
    </div>
  );

  const groupedLogs = logs.reduce((acc, log) => {
    if (!acc[log.category]) acc[log.category] = [];
    acc[log.category].push(log);
    return acc;
  }, {} as Record<string, LogEntry[]>);

  return (
    <div className="w-full space-y-6">

      {/* Botão Insight Mestre */}
      <div className="flex justify-center">
        <button onClick={handleGenerateMasterInsight} disabled={loadingMaster}
          className="flex items-center gap-3 px-8 py-4 btn-orvalho rounded-3xl text-sm font-bold uppercase tracking-wide disabled:opacity-60">
          {loadingMaster ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
          {loadingMaster ? 'Sintetizando...' : 'Gerar Metáfora Unificadora'}
        </button>
      </div>

      {/* Master Insight */}
      {masterInsight && (
        <div className="card-gota rounded-[2rem] p-8 relative overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none"></div>
          <h3 className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-widest mb-5">
            <Sparkles className="w-4 h-4" /> O Elo das Gotas
          </h3>
          <div className="prose prose-invert prose-emerald prose-p:leading-relaxed prose-p:text-emerald-100 max-w-none text-base">
            <ReactMarkdown>{masterInsight}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Logs por Categoria */}
      {Object.entries(groupedLogs).map(([category, categoryLogs]) => {
        const isExpanded = expandedCategory === category;
        return (
          <div key={category} className="glass-orvalho rounded-3xl overflow-hidden transition-all duration-500">
            <button onClick={() => setExpandedCategory(isExpanded ? null : category)}
              className="w-full p-6 flex items-center justify-between hover:bg-emerald-500/5 transition-colors focus:outline-none">
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm text-[#dcfce7] uppercase tracking-widest">{category}</span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold text-emerald-400"
                  style={{ background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.2)' }}>
                  {categoryLogs.length} gotas
                </span>
              </div>
              {isExpanded
                ? <ChevronUp className="w-5 h-5 text-emerald-400" />
                : <ChevronDown className="w-5 h-5 text-emerald-300/40" />}
            </button>

            <div className={`transition-all duration-500 origin-top ${isExpanded ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
              <div className="p-6 pt-0 space-y-4 border-t border-emerald-500/10">
                {categoryLogs.map(log => (
                  <div key={log.id} className="p-5 rounded-2xl relative"
                    style={{ background: 'rgba(6, 78, 59, 0.2)', border: '1px solid rgba(52, 211, 153, 0.1)' }}>
                    <span className="text-xs font-semibold text-emerald-300/40 block mb-3">
                      {new Date(log.created_at).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
                    </span>
                    <p className="text-[#dcfce7] font-medium leading-relaxed">{log.content}</p>
                    {log.metadata?.ai_insights && (
                      <div className="mt-4 p-4 rounded-xl"
                        style={{ background: 'rgba(2, 44, 34, 0.4)', border: '1px solid rgba(52,211,153,0.1)' }}>
                        <h4 className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-widest mb-3">
                          <Brain className="w-3.5 h-3.5" /> Análise IA
                        </h4>
                        <div className="prose prose-sm prose-invert prose-emerald prose-ul:my-1 max-w-none text-emerald-100/80">
                          <ReactMarkdown>{log.metadata.ai_insights}</ReactMarkdown>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
