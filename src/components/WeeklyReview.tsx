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
    async function loadData() {
      try {
        const data = await getWeeklyLogs();
        setLogs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleGenerateMasterInsight = async () => {
    setLoadingMaster(true);
    try {
      const insight = await generateMasterInsight(logs);
      setMasterInsight(insight);
    } catch (err) {
      console.error(err);
      alert('Erro ao gerar Insight Mestre. Tente novamente.');
    } finally {
      setLoadingMaster(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-purple-500" /></div>;
  }

  if (logs.length === 0) {
    return (
      <div className="text-center p-12 glass-panel rounded-[2rem] text-zinc-500 font-medium">
        Você ainda não registrou nada nesta semana.
      </div>
    );
  }

  // Agrupa os logs por categoria
  const groupedLogs = logs.reduce((acc, log) => {
    if (!acc[log.category]) acc[log.category] = [];
    acc[log.category].push(log);
    return acc;
  }, {} as Record<string, LogEntry[]>);

  const toggleCategory = (category: string) => {
    setExpandedCategory(prev => prev === category ? null : category);
  };

  return (
    <div className="w-full space-y-8">
      
      {/* Botão de Geração de Master Insight */}
      <div className="flex justify-center">
        <button
          onClick={handleGenerateMasterInsight}
          disabled={loadingMaster}
          className="flex items-center gap-3 px-8 py-4 text-base tracking-wide uppercase glass-button-purple rounded-3xl disabled:opacity-70 disabled:cursor-wait"
        >
          {loadingMaster ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
          {loadingMaster ? 'Sintetizando Conhecimento...' : 'Gerar Metáfora Unificadora'}
        </button>
      </div>

      {/* Master Insight Display */}
      {masterInsight && (
        <div className="p-8 glass-panel rounded-[2.5rem] border-purple-200/50 shadow-[0_12px_40px_rgba(168,85,247,0.1)] relative overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-300/30 rounded-full blur-3xl pointer-events-none"></div>
          
          <h3 className="flex items-center gap-2 text-purple-600 font-extrabold text-sm uppercase tracking-widest mb-6">
            <Sparkles className="w-5 h-5 text-purple-500" /> O Elo Oculto
          </h3>
          <div className="prose prose-zinc prose-p:leading-relaxed prose-p:text-zinc-700 max-w-none text-base">
            <ReactMarkdown>{masterInsight}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Lista de Logs por Categoria */}
      <div className="space-y-6">
        {Object.entries(groupedLogs).map(([category, categoryLogs]) => {
          const isExpanded = expandedCategory === category;

          return (
            <div key={category} className="glass-panel rounded-3xl overflow-hidden transition-all duration-500">
              <button 
                onClick={() => toggleCategory(category)}
                className="w-full p-6 flex items-center justify-between hover:bg-white/30 transition-colors focus:outline-none"
              >
                <div className="flex items-center gap-4">
                  <span className="font-extrabold text-sm tracking-widest text-zinc-800 uppercase">{category}</span>
                  <span className="bg-white/60 text-zinc-600 font-bold px-3 py-1 rounded-full text-xs shadow-sm border border-white/80">
                    {categoryLogs.length} logs
                  </span>
                </div>
                <div className={`p-2 rounded-full transition-colors ${isExpanded ? 'bg-purple-200/50' : 'bg-white/50'}`}>
                   {isExpanded ? <ChevronUp className="w-5 h-5 text-purple-600" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
                </div>
              </button>

              {/* Corpo Expansível */}
              <div 
                className={`transition-all duration-500 ease-in-out origin-top ${
                  isExpanded ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
                }`}
              >
                <div className="p-6 pt-0 space-y-5 border-t border-white/40">
                  {categoryLogs.map(log => (
                    <div key={log.id} className="p-5 bg-white/40 rounded-2xl border border-white/60 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                      <div className="text-sm font-semibold text-zinc-400 mb-3 block">
                        {new Date(log.created_at).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
                      </div>
                      <p className="text-zinc-800 leading-relaxed font-medium mb-4">{log.content}</p>
                      
                      {/* Área do AI Insights */}
                      {log.metadata?.ai_insights && (
                        <div className="mt-4 p-5 bg-[#f0eee9]/60 backdrop-blur-sm rounded-xl border border-white/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)]">
                          <h4 className="flex items-center gap-2 text-teal-600 font-bold text-xs uppercase tracking-widest mb-3">
                            <Brain className="w-4 h-4" /> Análise IA
                          </h4>
                          <div className="prose prose-sm prose-zinc prose-ul:my-1 prose-li:my-0.5 text-zinc-700 max-w-none">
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
    </div>
  );
}
