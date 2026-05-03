import React, { useState, useEffect } from 'react';
import { getMonthlyStats } from '../lib/supabase';
import { LogEntry } from '../lib/types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Loader2 } from 'lucide-react';

export default function ProgressDashboard() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getMonthlyStats();
        setLogs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-80 flex flex-col justify-center items-center glass-panel rounded-[2.5rem]">
         <Loader2 className="w-8 h-8 animate-spin text-purple-500 mb-2" />
         <span className="text-zinc-500 font-medium text-sm">Carregando métricas...</span>
      </div>
    );
  }

  const categoryCounts: Record<string, number> = {
    'Espiritual': 0, 'IA': 0, 'Projetos': 0, 'Desenvolvimento Pessoal': 0, 'Família': 0
  };
  
  logs.forEach(log => {
    if (categoryCounts[log.category] !== undefined) {
      categoryCounts[log.category]++;
    }
  });

  const radarData = Object.keys(categoryCounts).map(key => ({
    categoria: key,
    volume: categoryCounts[key],
    fullMark: Math.max(...Object.values(categoryCounts), 5)
  }));

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const dailyCounts: Record<string, number> = {};
  last7Days.forEach(day => dailyCounts[day] = 0);

  logs.forEach(log => {
    const day = log.created_at.split('T')[0];
    if (dailyCounts[day] !== undefined) {
      dailyCounts[day]++;
    }
  });

  const barData = last7Days.map(day => ({
    dia: day.split('-').slice(1).join('/'),
    interacoes: dailyCounts[day]
  }));

  return (
    <div className="w-full space-y-8 glass-panel p-8 rounded-[2.5rem] animate-in fade-in zoom-in-95 duration-500 relative overflow-hidden">
      
      {/* Luz difusa interna do painel para dar mais efeito 3D holográfico */}
      <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-teal-300/30 rounded-full blur-[80px] pointer-events-none -z-10 mix-blend-multiply"></div>

      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-zinc-800 tracking-tight drop-shadow-sm">
          Métricas de Conhecimento
        </h2>
        <p className="text-zinc-500 font-medium text-sm mt-2">Análise volumétrica dos últimos 30 dias</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Radar Chart Container */}
        <div className="bg-white/40 backdrop-blur-md rounded-3xl p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_8px_20px_rgba(0,0,0,0.03)] border border-white/60 flex flex-col items-center hover:shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_12px_25px_rgba(168,85,247,0.1)] transition-all duration-500">
          <h3 className="text-zinc-700 font-extrabold mb-6 text-xs tracking-widest uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]"></span> Foco por Categoria
          </h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#e4e4e7" strokeDasharray="3 3" />
                <PolarAngleAxis dataKey="categoria" tick={{ fill: '#71717a', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                <Radar name="Volume" dataKey="volume" stroke="#a855f7" strokeWidth={3} fill="url(#colorUv)" fillOpacity={1} />
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)', borderColor: '#e4e4e7', color: '#3f3f46', borderRadius: '12px', fontWeight: 600, boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }} 
                  itemStyle={{ color: '#a855f7', fontWeight: 800 }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart Container */}
        <div className="bg-white/40 backdrop-blur-md rounded-3xl p-6 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_8px_20px_rgba(0,0,0,0.03)] border border-white/60 flex flex-col items-center hover:shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),_0_12px_25px_rgba(45,212,191,0.1)] transition-all duration-500">
          <h3 className="text-zinc-700 font-extrabold mb-6 text-xs tracking-widest uppercase flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.6)]"></span> Ritmo Semanal
          </h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.9}/>
                    <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis dataKey="dia" stroke="#a1a1aa" tick={{ fill: '#71717a', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#a1a1aa" tick={{ fill: '#71717a', fontSize: 11, fontWeight: 600 }} allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)', borderColor: '#e4e4e7', color: '#3f3f46', borderRadius: '12px', fontWeight: 600, boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }} 
                  itemStyle={{ color: '#0d9488', fontWeight: 800 }}
                />
                <Bar dataKey="interacoes" fill="url(#colorTeal)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
