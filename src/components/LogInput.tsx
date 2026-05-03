import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, Square, Send, Sparkles, Bot, FolderKanban,
  UserCircle, Users, Trash2, AudioLines, Globe, Plus, X
} from 'lucide-react';
import { Category, DEFAULT_CATEGORIES } from '../lib/types';
import { saveLog, uploadAudio } from '../lib/supabase';
import { generateLogInsights } from '../lib/gemini';

// Ícones padrão por categoria (para as categorias originais)
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Espiritual': <Sparkles className="w-4 h-4" />,
  'IA': <Bot className="w-4 h-4" />,
  'Projetos': <FolderKanban className="w-4 h-4" />,
  'Desenvolvimento Pessoal': <UserCircle className="w-4 h-4" />,
  'Família': <Users className="w-4 h-4" />,
};

// Persistência das categorias no localStorage
const STORAGE_KEY = 'rvsemanal_categories';

function loadCategories(): Category[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {/* ignore */}
  return DEFAULT_CATEGORIES;
}

function saveCategoriesToStorage(cats: Category[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cats));
}

export default function LogInput() {
  const [categories, setCategories] = useState<Category[]>(loadCategories);
  const [content, setContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>(() => loadCategories()[0] ?? 'IA');

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchWeb, setSearchWeb] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);

  // Estado para o modal "Nova Categoria"
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const newCategoryInputRef = useRef<HTMLInputElement>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => { if (audioUrl) URL.revokeObjectURL(audioUrl); };
  }, [audioUrl]);

  useEffect(() => {
    if (showAddModal) {
      setTimeout(() => newCategoryInputRef.current?.focus(), 100);
    }
  }, [showAddModal]);

  // ── Gerenciamento de Categorias ───────────────────────
  const handleAddCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    if (categories.map(c => c.toLowerCase()).includes(name.toLowerCase())) {
      setError('Essa categoria já existe!');
      return;
    }
    const updated = [...categories, name];
    setCategories(updated);
    saveCategoriesToStorage(updated);
    setSelectedCategory(name);
    setNewCategoryName('');
    setShowAddModal(false);
    setError(null);
  };

  const handleRemoveCategory = (cat: Category, e: React.MouseEvent) => {
    e.stopPropagation();
    if (categories.length <= 1) {
      setError('Você precisa ter pelo menos uma categoria.');
      return;
    }
    const updated = categories.filter(c => c !== cat);
    setCategories(updated);
    saveCategoriesToStorage(updated);
    if (selectedCategory === cat) setSelectedCategory(updated[0]);
    setError(null);
  };

  // ── Gravação de Áudio ─────────────────────────────────
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch {
      setError("Permissão de microfone negada ou dispositivo não encontrado.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) stopRecording();
    else { if (audioBlob) clearAudio(); startRecording(); }
  };

  const clearAudio = () => {
    setAudioBlob(null);
    if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
    audioChunksRef.current = [];
  };

  // ── Submit ────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !audioBlob) return;
    setIsSubmitting(true);
    setError(null);
    setAiStatus('Iniciando...');
    try {
      let finalAudioUrl: string | undefined;
      let aiInsights = null;
      if (audioBlob) {
        setAiStatus('Fazendo upload do áudio...');
        finalAudioUrl = await uploadAudio(audioBlob);
      }
      if (content.trim()) {
        setAiStatus(searchWeb ? 'Pesquisando na web e gerando insights...' : 'Sintetizando resumo...');
        try { aiInsights = await generateLogInsights(content, searchWeb); }
        catch (aiErr) { console.warn("Falha ao gerar insights:", aiErr); }
      }
      setAiStatus('Salvando no banco de dados...');
      const metadata = {
        source: 'web_app', device: navigator.userAgent,
        has_audio: !!audioBlob, ai_insights: aiInsights
      };
      await saveLog(content, selectedCategory, finalAudioUrl, metadata);
      setContent('');
      clearAudio();
      setSearchWeb(false);
      setAiStatus(null);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      alert('Log e insights salvos com sucesso!');
    } catch (err: any) {
      setError(err.message || 'Erro inesperado ao salvar o log.');
      setAiStatus(null);
    } finally {
      setIsSubmitting(false);
      setAiStatus(null);
    }
  };

  return (
    <>
      <div className="w-full max-w-2xl mx-auto p-5 glass-panel rounded-[2rem] transition-all">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* ── Seletor de Categorias + Add / Remove ── */}
          <div className="flex flex-wrap gap-2 items-center">
            {categories.map((category, index) => {
              const isSelected = selectedCategory === category;
              const glassClass = isSelected
                ? (index % 2 === 0 ? 'glass-button-purple' : 'glass-button-teal')
                : 'glass-button text-zinc-500';
              const icon = CATEGORY_ICONS[category] ?? <Sparkles className="w-4 h-4" />;

              return (
                <div key={category} className="relative group/pill">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`flex items-center gap-2 px-4 py-2.5 pr-8 rounded-2xl text-sm transition-all duration-300 ${glassClass}`}
                  >
                    {icon}
                    {category}
                  </button>
                  {/* Botão de remover (visível no hover) */}
                  <button
                    type="button"
                    onClick={(e) => handleRemoveCategory(category, e)}
                    title={`Remover categoria "${category}"`}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-lg opacity-0 group-hover/pill:opacity-100 text-zinc-400 hover:text-red-500 hover:bg-red-50/80 transition-all duration-200"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {/* Botão de Adicionar Categoria */}
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              title="Adicionar nova categoria"
              className="flex items-center justify-center w-10 h-10 glass-button rounded-2xl text-zinc-500 hover:text-purple-600 transition-all duration-300"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {/* ── Campo de Texto ── */}
          <div className="relative group">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleInput}
              placeholder="O que está na sua mente?"
              className="w-full min-h-[140px] p-5 pb-20 glass-input rounded-3xl resize-none text-zinc-800 transition-all duration-300"
              disabled={isSubmitting || isRecording}
            />

            {audioUrl && !isRecording && (
              <div className="absolute left-4 bottom-4 flex items-center gap-2 bg-white/60 backdrop-blur-md border border-white/80 shadow-sm px-3 py-1.5 rounded-2xl">
                <AudioLines className="w-4 h-4 text-zinc-500" />
                <audio src={audioUrl} controls className="h-6 w-32 max-w-full opacity-80" />
                <button type="button" onClick={clearAudio}
                  className="text-zinc-400 hover:text-red-500 transition-colors ml-1" title="Descartar áudio">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="absolute bottom-5 right-5 flex items-center gap-3">
              {isSubmitting && aiStatus && (
                <span className="text-xs font-semibold text-purple-600 animate-pulse mr-2 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {aiStatus}
                </span>
              )}
              {isRecording && <span className="text-sm font-semibold text-red-500 animate-pulse mr-2">Gravando...</span>}

              <button type="button" onClick={() => setSearchWeb(!searchWeb)} disabled={isSubmitting}
                className={`p-3.5 rounded-2xl transition-all duration-300 flex items-center justify-center disabled:opacity-50 ${searchWeb ? 'glass-button-teal' : 'glass-button'}`}
                title={searchWeb ? "Pesquisa Google Ativada" : "Ativar Pesquisa na Web"}>
                <Globe className={`w-5 h-5 ${searchWeb ? "animate-pulse" : ""}`} />
              </button>

              <button type="button" onClick={toggleRecording} disabled={isSubmitting}
                className={`p-3.5 rounded-2xl transition-all duration-300 flex items-center justify-center disabled:opacity-50 ${
                  isRecording
                    ? 'bg-red-400/20 border border-red-300/50 shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),_0_10px_25px_rgba(239,68,68,0.3)] text-red-600'
                    : audioBlob ? 'glass-button-teal' : 'glass-button'}`}
                title={isRecording ? "Parar gravação" : "Gravar áudio"}>
                {isRecording ? <Square className="w-5 h-5 fill-current animate-pulse" /> : <Mic className="w-5 h-5" />}
              </button>

              <button type="submit"
                disabled={(!content.trim() && !audioBlob) || isSubmitting || isRecording}
                className="flex items-center justify-center p-3.5 glass-button-dark rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed">
                {isSubmitting
                  ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Send className="w-5 h-5 ml-0.5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-sm px-2 font-medium animate-in fade-in slide-in-from-top-2">{error}</div>
          )}
        </form>
      </div>

      {/* ── Modal "Nova Categoria" ── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/10 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-panel rounded-3xl p-8 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-extrabold text-zinc-800 text-lg">Nova Categoria</h3>
              <button onClick={() => { setShowAddModal(false); setNewCategoryName(''); setError(null); }}
                className="p-2 glass-button rounded-xl text-zinc-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              ref={newCategoryInputRef}
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }}
              placeholder="Ex: Finanças, Saúde, Arte..."
              maxLength={30}
              className="w-full px-5 py-4 glass-input rounded-2xl text-zinc-800 font-medium mb-4"
            />

            {error && <p className="text-red-500 text-sm font-medium mb-4">{error}</p>}

            <div className="flex gap-3">
              <button type="button" onClick={() => { setShowAddModal(false); setNewCategoryName(''); setError(null); }}
                className="flex-1 py-3 glass-button rounded-2xl text-sm font-semibold">
                Cancelar
              </button>
              <button type="button" onClick={handleAddCategory}
                disabled={!newCategoryName.trim()}
                className="flex-1 py-3 glass-button-purple rounded-2xl text-sm disabled:opacity-40">
                <span className="flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Adicionar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
