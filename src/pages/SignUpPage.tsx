import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff, User, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

const DropIcon = () => (
  <svg viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-8 h-8">
    <path d="M20 2C20 2 4 18 4 30C4 39 11 46 20 46C29 46 36 39 36 30C36 18 20 2 20 2Z"
      fill="url(#dropGradient2)" stroke="rgba(52,211,153,0.6)" strokeWidth="1.5"/>
    <defs>
      <linearGradient id="dropGradient2" x1="20" y1="2" x2="20" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34d399" stopOpacity="0.8"/>
        <stop offset="100%" stopColor="#065f46" stopOpacity="0.9"/>
      </linearGradient>
    </defs>
  </svg>
);

interface SignUpPageProps { onGoToLogin: () => void; }

export default function SignUpPage({ onGoToLogin }: SignUpPageProps) {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const passwordStrength = (() => {
    if (!password) return null;
    if (password.length < 6) return { label: 'fraca', w: 'w-1/4', color: 'bg-red-500' };
    if (password.length < 10) return { label: 'média', w: 'w-2/4', color: 'bg-yellow-400' };
    if (/[^a-zA-Z0-9]/.test(password)) return { label: 'forte', w: 'w-full', color: 'bg-emerald-400' };
    return { label: 'boa', w: 'w-3/4', color: 'bg-teal-400' };
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) { setError('As senhas não coincidem.'); return; }
    if (password.length < 6) { setError('A senha deve ter no mínimo 6 caracteres.'); return; }
    setLoading(true);
    try {
      await signUp(email, password, fullName);
      setSuccess(true);
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('already registered')) setError('Este e-mail já está cadastrado. Faça login.');
      else setError(msg || 'Erro ao criar conta.');
    } finally { setLoading(false); }
  };

  if (success) return (
    <div className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden">
      <div className="drop-blob w-96 h-96 bg-emerald-700/25 top-[-10%] right-[-5%]" />
      <div className="drop-blob w-80 h-80 bg-teal-900/30 bottom-[-10%] left-[-5%]" />
      <div className="w-full max-w-md glass-orvalho rounded-[2rem] p-12 text-center animate-in zoom-in-95 duration-500 relative z-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 mb-6 mx-auto">
          <CheckCircle className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold text-[#dcfce7] mb-2">Conta criada!</h2>
        <p className="text-emerald-300/70 mb-8">Bem-vindo(a) ao Orvalho, <strong className="text-emerald-300">{fullName.split(' ')[0]}</strong>.<br/>Confirme seu e-mail para ativar.</p>
        <button onClick={onGoToLogin} className="w-full py-4 btn-orvalho rounded-2xl font-bold">Ir para o Login</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-5 py-10 relative overflow-hidden">
      <div className="drop-blob w-96 h-96 bg-emerald-700/25 top-[-10%] right-[-5%]" />
      <div className="drop-blob w-80 h-80 bg-teal-900/30 bottom-[-10%] left-[-5%]" />

      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500 relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4 relative">
            <div className="absolute w-20 h-20 bg-emerald-500/20 rounded-full blur-2xl"></div>
            <DropIcon />
          </div>
          <h1 className="text-3xl font-black text-[#f0f9ff] tracking-tight">Orvalho</h1>
          <p className="text-emerald-300/60 text-sm mt-1">Comece sua jornada de sabedoria</p>
        </div>

        <div className="glass-orvalho rounded-[2rem] p-8">
          <h2 className="text-xl font-bold text-[#dcfce7] mb-1">Criar conta</h2>
          <p className="text-emerald-300/50 text-sm mb-7">Preencha seus dados</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: 'Nome Completo', icon: <User className="w-4 h-4" />, value: fullName, onChange: setFullName, type: 'text', placeholder: 'Seu nome completo' },
              { label: 'E-mail', icon: <Mail className="w-4 h-4" />, value: email, onChange: setEmail, type: 'email', placeholder: 'seu@email.com' },
            ].map(field => (
              <div key={field.label}>
                <label className="block text-[10px] font-bold text-emerald-300/70 uppercase tracking-widest mb-2">{field.label}</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400/50">{field.icon}</span>
                  <input type={field.type} required value={field.value} onChange={e => field.onChange(e.target.value)}
                    placeholder={field.placeholder} disabled={loading}
                    className="w-full pl-11 pr-4 py-4 glass-input-orvalho rounded-2xl font-medium" />
                </div>
              </div>
            ))}

            <div>
              <label className="block text-[10px] font-bold text-emerald-300/70 uppercase tracking-widest mb-2">Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/50" />
                <input type={showPassword ? 'text' : 'password'} required value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" disabled={loading}
                  className="w-full pl-11 pr-12 py-4 glass-input-orvalho rounded-2xl font-medium" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400/50 hover:text-emerald-300 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordStrength && (
                <div className="mt-2 px-1">
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full ${passwordStrength.color} ${passwordStrength.w} rounded-full transition-all duration-500`} />
                  </div>
                  <span className="text-xs text-emerald-300/50 mt-1 block">Força: <span className="text-emerald-300/80">{passwordStrength.label}</span></span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-emerald-300/70 uppercase tracking-widest mb-2">Confirmar Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/50" />
                <input type={showPassword ? 'text' : 'password'} required value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)} placeholder="Repita a senha" disabled={loading}
                  className={`w-full pl-11 pr-4 py-4 glass-input-orvalho rounded-2xl font-medium ${confirmPassword && password !== confirmPassword ? 'border-red-500/40' : ''}`} />
                {confirmPassword && password === confirmPassword && (
                  <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                )}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-3 p-4 rounded-2xl text-red-300 text-sm bg-red-900/20 border border-red-500/20 animate-in slide-in-from-top-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{error}
              </div>
            )}

            <button type="submit" disabled={loading || !fullName || !email || !password || !confirmPassword}
              className="w-full py-4 btn-orvalho rounded-2xl text-base mt-2 flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" />Criando...</> : 'Criar Conta'}
            </button>
          </form>

          <p className="text-center text-emerald-300/50 text-sm mt-6">
            Já tem conta?{' '}
            <button onClick={onGoToLogin} className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors">Entrar</button>
          </p>
        </div>
      </div>
    </div>
  );
}
