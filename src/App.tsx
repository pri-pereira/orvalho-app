import { useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import LogInput from './components/LogInput'
import WeeklyReview from './components/WeeklyReview'
import ProgressDashboard from './components/ProgressDashboard'
import MonthlyRecap from './components/MonthlyRecap'
import { PenLine, CalendarDays, Activity, BookOpen, LogOut, Loader2, Plus } from 'lucide-react'

type Tab = 'log' | 'review' | 'dashboard' | 'recap'
type AuthScreen = 'login' | 'signup'

// Ícone de Gota SVG
const DropIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 40 48" fill="none">
    <path d="M20 2C20 2 4 18 4 30C4 39 11 46 20 46C29 46 36 39 36 30C36 18 20 2 20 2Z"
      fill="url(#appDropGrad)" stroke="rgba(52,211,153,0.7)" strokeWidth="1.5"/>
    <defs>
      <linearGradient id="appDropGrad" x1="20" y1="2" x2="20" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34d399" stopOpacity="0.9"/>
        <stop offset="100%" stopColor="#065f46" stopOpacity="1"/>
      </linearGradient>
    </defs>
  </svg>
)

// Saudação por hora do dia
function getGreeting(name: string) {
  const hour = new Date().getHours()
  if (hour < 12) return `Bom dia, ${name} ☀️`
  if (hour < 18) return `Boa tarde, ${name} 🌿`
  return `Boa noite, ${name} 🌙`
}

function AppContent() {
  const { user, profile, loading, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>('log')
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login')
  const [signingOut, setSigningOut] = useState(false)
  const [showFAB, setShowFAB] = useState(true)

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="drop-blob w-96 h-96 bg-emerald-700/25 top-[-10%] right-[-5%]" />
      <div className="drop-blob w-80 h-80 bg-teal-900/30 bottom-[-10%] left-[-5%]" />
      <div className="glass-orvalho rounded-3xl p-8 flex flex-col items-center gap-4 animate-in fade-in duration-500 relative z-10">
        <div className="relative"><DropIcon size={32} /><div className="absolute inset-0 bg-emerald-400/20 rounded-full blur-xl"></div></div>
        <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
        <span className="text-emerald-300/70 font-medium text-sm">Carregando Orvalho...</span>
      </div>
    </div>
  )

  if (!user) {
    if (authScreen === 'signup') return <SignUpPage onGoToLogin={() => setAuthScreen('login')} />
    return <LoginPage onGoToSignUp={() => setAuthScreen('signup')} />
  }

  const firstName = profile?.full_name?.split(' ')[0] ?? user.email?.split('@')[0] ?? 'Explorador'

  const handleSignOut = async () => {
    setSigningOut(true)
    try { await signOut() } catch { } finally { setSigningOut(false) }
  }

  const navItems: { key: Tab; icon: typeof PenLine; label: string }[] = [
    { key: 'log', icon: PenLine, label: 'Registrar' },
    { key: 'review', icon: CalendarDays, label: 'Semana' },
    { key: 'dashboard', icon: Activity, label: 'Progresso' },
    { key: 'recap', icon: BookOpen, label: 'Memória' },
  ]

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Background blobs */}
      <div className="drop-blob w-[500px] h-[500px] bg-emerald-800/20 top-[-15%] right-[-10%]" />
      <div className="drop-blob w-[400px] h-[400px] bg-teal-900/25 bottom-[-10%] left-[-10%]" />
      <div className="drop-blob w-72 h-72 bg-emerald-600/10 top-[45%] left-[30%]" />

      {/* Header */}
      <header className="sticky top-0 z-20" style={{ background: 'rgba(2, 44, 34, 0.6)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(52, 211, 153, 0.1)' }}>
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center gap-3">

          {/* Logo */}
          <div className="flex items-center gap-2 shrink-0 mr-2">
            <DropIcon size={18} />
            <span className="font-black text-[#dcfce7] tracking-tight hidden sm:block">Orvalho</span>
          </div>

          {/* Tabs */}
          <nav className="flex items-center gap-1 flex-1 overflow-x-auto hide-scrollbar">
            {navItems.map(({ key, icon: Icon, label }) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                  activeTab === key
                    ? 'bg-emerald-500/20 border border-emerald-500/30 text-[#dcfce7] shadow-[0_0_12px_rgba(52,211,153,0.1)]'
                    : 'text-emerald-300/50 hover:text-emerald-300/80 hover:bg-emerald-500/10'
                }`}>
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{label}</span>
              </button>
            ))}
          </nav>

          {/* User / Sign Out */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden lg:block text-sm font-semibold text-emerald-300/70 truncate max-w-[140px]">
              {getGreeting(firstName)}
            </span>
            <button onClick={handleSignOut} disabled={signingOut} title="Sair"
              className="btn-orvalho-ghost flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all">
              {signingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
              <span className="hidden sm:inline">{signingOut ? '' : 'Sair'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Saudação Mobile */}
      {activeTab === 'log' && (
        <div className="max-w-4xl mx-auto w-full px-5 pt-7 lg:hidden">
          <h2 className="text-2xl font-black text-[#dcfce7]">{getGreeting(firstName)}</h2>
          <p className="text-emerald-300/50 text-sm mt-1">O que você aprendeu hoje?</p>
        </div>
      )}

      {/* Main */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-6 pb-28 md:px-8 relative z-10">
        {activeTab === 'log' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="hidden lg:block text-center mb-10">
              <h1 className="text-4xl font-black text-[#dcfce7] tracking-tight">{getGreeting(firstName)}</h1>
              <p className="text-emerald-300/50 mt-2">Registre sua gota de sabedoria de hoje</p>
            </div>
            <LogInput />
          </div>
        )}
        {activeTab === 'review' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-black text-[#dcfce7] tracking-tight">Síntese da Semana</h1>
              <p className="text-emerald-300/50 mt-2">Revise e conecte seus aprendizados</p>
            </div>
            <WeeklyReview />
          </div>
        )}
        {activeTab === 'dashboard' && <ProgressDashboard />}
        {activeTab === 'recap' && <MonthlyRecap />}
      </main>

      {/* FAB — Botão Flutuante em forma de Gota */}
      {activeTab !== 'log' && (
        <button
          onClick={() => setActiveTab('log')}
          title="Adicionar novo aprendizado"
          className="fab-drop fixed bottom-8 right-6 z-30 w-16 h-16 rounded-full flex items-center justify-center animate-in fade-in zoom-in-75 duration-300"
        >
          <Plus className="w-7 h-7 text-white font-black" strokeWidth={2.5} />
        </button>
      )}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
