import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

// Ícone de Gota SVG
const DropIcon = () => (
  <svg viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-8 h-8">
    <path d="M20 2C20 2 4 18 4 30C4 39 11 46 20 46C29 46 36 39 36 30C36 18 20 2 20 2Z"
      fill="url(#dropGradient)" stroke="rgba(52,211,153,0.6)" strokeWidth="1.5"/>
    <defs>
      <linearGradient id="dropGradient" x1="20" y1="2" x2="20" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34d399" stopOpacity="0.8"/>
        <stop offset="100%" stopColor="#065f46" stopOpacity="0.9"/>
      </linearGradient>
    </defs>
  </svg>
);

interface LoginPageProps {
  onGoToSignUp: () => void;
}

export default function LoginPage({ onGoToSignUp }: LoginPageProps) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('Invalid login credentials')) {
        setError('E-mail ou senha incorretos. Verifique suas credenciais.');
      } else if (msg.includes('Email not confirmed')) {
        setError('Confirme seu e-mail antes de fazer login.');
      } else {
        setError(msg || 'Erro ao fazer login.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden">
      {/* Blobs de fundo */}
      <div className="drop-blob w-96 h-96 bg-emerald-700/25 top-[-10%] right-[-5%]" />
      <div className="drop-blob w-80 h-80 bg-teal-900/30 bottom-[-10%] left-[-5%]" />
      <div className="drop-blob w-64 h-64 bg-emerald-500/10 top-[40%] left-[20%]" />

      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500 relative z-10">

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center mb-5 relative">
            <div className="absolute w-20 h-20 bg-emerald-500/20 rounded-full blur-2xl"></div>
            <DropIcon />
          </div>
          <h1 className="text-4xl font-black text-[#f0f9ff] tracking-tight">Orvalho</h1>
          <p className="text-emerald-300/70 font-medium mt-2 text-sm tracking-wide uppercase">Seu diário de sabedoria</p>
        </div>

        {/* Card de Login */}
        <div className="glass-orvalho rounded-[2rem] p-8">
          <h2 className="text-xl font-bold text-[#dcfce7] mb-1">Entrar</h2>
          <p className="text-emerald-300/50 text-sm mb-7">Bem-vindo de volta</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-emerald-300/70 uppercase tracking-widest mb-2">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/50" />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="seu@email.com" disabled={loading}
                  className="w-full pl-11 pr-4 py-4 glass-input-orvalho rounded-2xl font-medium" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-emerald-300/70 uppercase tracking-widest mb-2">Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/50" />
                <input type={showPassword ? 'text' : 'password'} required value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="••••••••" disabled={loading}
                  className="w-full pl-11 pr-12 py-4 glass-input-orvalho rounded-2xl font-medium" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400/50 hover:text-emerald-300 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-3 p-4 rounded-2xl text-red-300 text-sm font-medium bg-red-900/20 border border-red-500/20 animate-in slide-in-from-top-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{error}
              </div>
            )}

            <button type="submit" disabled={loading || !email || !password}
              className="w-full py-4 btn-orvalho rounded-2xl text-base mt-2 flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" />Entrando...</> : 'Entrar'}
            </button>
          </form>

          <p className="text-center text-emerald-300/50 text-sm mt-6">
            Não tem conta?{' '}
            <button onClick={onGoToSignUp}
              className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors">
              Criar conta
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
