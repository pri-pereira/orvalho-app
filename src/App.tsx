import { useState } from 'react'
import LogInput from './components/LogInput'
import WeeklyReview from './components/WeeklyReview'
import ProgressDashboard from './components/ProgressDashboard'
import MonthlyRecap from './components/MonthlyRecap'
import { PenLine, CalendarDays, Activity, BookOpen } from 'lucide-react'

type Tab = 'log' | 'review' | 'dashboard' | 'recap'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('log')

  return (
    <div className="min-h-screen relative flex flex-col font-sans transition-colors overflow-x-hidden">
      
      {/* Background Blobs (Efeito Holográfico) */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-300/40 blur-[120px] pointer-events-none -z-10 mix-blend-multiply"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-300/40 blur-[120px] pointer-events-none -z-10 mix-blend-multiply"></div>
      <div className="fixed top-[40%] left-[30%] w-[30%] h-[30%] rounded-full bg-blue-200/40 blur-[100px] pointer-events-none -z-10 mix-blend-multiply"></div>

      {/* Navegação Superior (Tabs em Painel de Vidro) */}
      <header className="sticky top-0 z-20 glass-panel border-x-0 border-t-0 rounded-none shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-start md:justify-center gap-3 md:gap-6 overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setActiveTab('log')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-medium transition-all whitespace-nowrap ${
              activeTab === 'log'
                ? 'glass-button-purple'
                : 'text-zinc-500 hover:text-zinc-700 hover:bg-white/40'
            }`}
          >
            <PenLine className="w-4 h-4" /> Registrar
          </button>
          
          <button
            onClick={() => setActiveTab('review')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-medium transition-all whitespace-nowrap ${
              activeTab === 'review'
                ? 'glass-button-teal'
                : 'text-zinc-500 hover:text-zinc-700 hover:bg-white/40'
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Semana
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-medium transition-all whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'glass-button-purple'
                : 'text-zinc-500 hover:text-zinc-700 hover:bg-white/40'
            }`}
          >
            <Activity className="w-4 h-4" /> Progresso
          </button>

          <button
            onClick={() => setActiveTab('recap')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-medium transition-all whitespace-nowrap ${
              activeTab === 'recap'
                ? 'glass-button-teal'
                : 'text-zinc-500 hover:text-zinc-700 hover:bg-white/40'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Recapitulação
          </button>
        </div>
      </header>

      {/* Conteúdo da Aba Ativa */}
      <main className="flex-1 w-full max-w-4xl mx-auto p-4 pt-8 md:p-8 relative z-10">
        {activeTab === 'log' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-extrabold text-zinc-800 tracking-tight drop-shadow-sm">O que você aprendeu hoje?</h1>
              <p className="text-zinc-500 mt-2 font-medium">Guarde seus insights, a IA organiza para você.</p>
            </div>
            <LogInput />
          </div>
        )}

        {activeTab === 'review' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="text-center mb-8">
              <h1 className="text-3xl font-extrabold text-zinc-800 tracking-tight drop-shadow-sm">Síntese da Semana</h1>
              <p className="text-zinc-500 mt-2 font-medium">Revise seus registros e conecte os pontos.</p>
            </div>
            <WeeklyReview />
          </div>
        )}

        {activeTab === 'dashboard' && (
          <ProgressDashboard />
        )}

        {activeTab === 'recap' && (
          <MonthlyRecap />
        )}
      </main>
      
    </div>
  )
}

export default App
