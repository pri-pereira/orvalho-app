import React, { useState, useEffect } from 'react';
import { getMonthlyStats } from '../lib/supabase';
import { LogEntry } from '../lib/types';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { Loader2, Waves } from 'lucide-react';

export default function ProgressDashboard() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMonthlyStats().then(setLogs).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="w-full h-80 flex flex-col justify-center items-center glass-orvalho rounded-[2.5rem]">
      <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
      <span className="text-emerald-300/50 text-sm font-medium">Medindo seu oceano...</span>
    </div>
  );

  // Dados por categoria para o Radar
  const catCounts: Record<string, number> = { 'Espiritual': 0, 'IA': 0, 'Projetos': 0, 'Desenvolvimento Pessoal': 0, 'Família': 0 };
  logs.forEach(log => { if (catCounts[log.category] !== undefined) catCounts[log.category]++; });
  const radarData = Object.keys(catCounts).map(k => ({ categoria: k, volume: catCounts[k] }));

  // Dados do Gráfico de Área (últimos 14 dias)
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d.toISOString().split('T')[0];
  });
  const dailyCounts: Record<string, number> = {};
  last14Days.forEach(day => dailyCounts[day] = 0);
  logs.forEach(log => { const day = log.created_at.split('T')[0]; if (dailyCounts[day] !== undefined) dailyCounts[day]++; });

  // Acumulado crescente (para simular nível da água subindo)
  let accumulated = 0;
  const areaData = last14Days.map(day => {
    accumulated += dailyCounts[day];
    return { dia: day.split('-').slice(1).join('/'), interacoes: dailyCounts[day], total: accumulated };
  });

  // Estilo dos tooltips
  const tooltipStyle = {
    contentStyle: { background: 'rgba(2, 44, 34, 0.9)', backdropFilter: 'blur(12px)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: '12px', color: '#dcfce7', fontWeight: 600, fontSize: '13px', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' },
    itemStyle: { color: '#34d399' },
    labelStyle: { color: '#a7f3d0', fontWeight: 700 }
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in zoom-in-95 duration-500">

      {/* Título */}
      <div className="text-center">
        <h2 className="text-3xl font-black text-[#dcfce7] tracking-tight flex items-center justify-center gap-3">
          <Waves className="w-7 h-7 text-emerald-400" />
          Seu Oceano de Sabedoria
        </h2>
        <p className="text-emerald-300/50 text-sm mt-2 font-medium">O nível sobe a cada gota que você adiciona</p>
      </div>

      {/* Gráfico de Área — Nível do Oceano */}
      <div className="glass-orvalho rounded-[2rem] p-6 relative overflow-hidden">
        {/* Luz ambiente */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-emerald-500/5 blur-3xl pointer-events-none"></div>

        <h3 className="text-emerald-300/70 font-bold text-xs uppercase tracking-widest mb-6 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
          Nível do Oceano — Últimos 14 Dias
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                {/* Gradiente azul suave simulando água */}
                <linearGradient id="oceanGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.5}/>
                  <stop offset="40%" stopColor="#0d9488" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#065f46" stopOpacity={0.1}/>
                </linearGradient>
                <linearGradient id="oceanStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#34d399"/>
                  <stop offset="100%" stopColor="#67e8f9"/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(52, 211, 153, 0.08)" vertical={false} />
              <XAxis dataKey="dia" stroke="transparent" tick={{ fill: 'rgba(167,243,208,0.5)', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
              <YAxis stroke="transparent" tick={{ fill: 'rgba(167,243,208,0.5)', fontSize: 11, fontWeight: 600 }} allowDecimals={false} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} formatter={(v: any, name: string) => [v, name === 'total' ? 'Total acumulado' : 'Gotas do dia']} />
              {/* Área do acumulado (nível da água) */}
              <Area type="monotone" dataKey="total" stroke="url(#oceanStroke)" strokeWidth={3}
                fill="url(#oceanGradient)" fillOpacity={1} dot={false} activeDot={{ r: 6, fill: '#34d399', stroke: '#065f46', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Radar — Foco por Categoria */}
      <div className="glass-orvalho rounded-[2rem] p-6 flex flex-col items-center">
        <h3 className="text-emerald-300/70 font-bold text-xs uppercase tracking-widest mb-6 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.8)]"></span>
          Equilíbrio das Gotas — Por Categoria
        </h3>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid stroke="rgba(52, 211, 153, 0.12)" />
              <PolarAngleAxis dataKey="categoria" tick={{ fill: 'rgba(167,243,208,0.6)', fontSize: 11, fontWeight: 600 }} />
              <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
              <defs>
                <linearGradient id="radarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" stopOpacity={0.7}/>
                  <stop offset="100%" stopColor="#065f46" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
              <Radar name="Volume" dataKey="volume" stroke="#34d399" strokeWidth={2.5}
                fill="url(#radarGrad)" fillOpacity={1} />
              <Tooltip {...tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
