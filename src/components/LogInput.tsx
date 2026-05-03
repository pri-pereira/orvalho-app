import React, { useState, useRef, useEffect } from 'react';
import {
  Mic, Square, Send, Sparkles, Bot, FolderKanban,
  UserCircle, Users, Trash2, AudioLines, Globe, Plus, X
} from 'lucide-react';
import { Category, DEFAULT_CATEGORIES } from '../lib/types';
import { saveLog, uploadAudio } from '../lib/supabase';
import { generateLogInsights } from '../lib/gemini';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Espiritual': <Sparkles className="w-3.5 h-3.5" />,
  'IA': <Bot className="w-3.5 h-3.5" />,
  'Projetos': <FolderKanban className="w-3.5 h-3.5" />,
  'Desenvolvimento Pessoal': <UserCircle className="w-3.5 h-3.5" />,
  'Família': <Users className="w-3.5 h-3.5" />,
};

const STORAGE_KEY = 'rvsemanal_categories';
function loadCategories(): Category[] {
  try { const s = localStorage.getItem(STORAGE_KEY); if (s) return JSON.parse(s); } catch {}
  return DEFAULT_CATEGORIES;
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
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const newCatInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { return () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }; }, [audioUrl]);
  useEffect(() => { if (showAddModal) setTimeout(() => newCatInputRef.current?.focus(), 100); }, [showAddModal]);

  const saveCategoriesToStorage = (cats: Category[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(cats));

  const handleAddCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    if (categories.map(c => c.toLowerCase()).includes(name.toLowerCase())) { setError('Categoria já existe.'); return; }
    const updated = [...categories, name];
    setCategories(updated); saveCategoriesToStorage(updated);
    setSelectedCategory(name); setNewCategoryName(''); setShowAddModal(false); setError(null);
  };

  const handleRemoveCategory = (cat: Category, e: React.MouseEvent) => {
    e.stopPropagation();
    if (categories.length <= 1) { setError('Precisa ter pelo menos uma categoria.'); return; }
    const updated = categories.filter(c => c !== cat);
    setCategories(updated); saveCategoriesToStorage(updated);
    if (selectedCategory === cat) setSelectedCategory(updated[0]);
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (textareaRef.current) { textareaRef.current.style.height = 'auto'; textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`; }
  };

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr; audioChunksRef.current = [];
      mr.ondataavailable = e => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob); setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start(); setIsRecording(true);
    } catch { setError("Microfone negado ou indisponível."); }
  };

  const stopRecording = () => { if (mediaRecorderRef.current && isRecording) { mediaRecorderRef.current.stop(); setIsRecording(false); } };
  const clearAudio = () => { setAudioBlob(null); if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); } audioChunksRef.current = []; };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !audioBlob) return;
    setIsSubmitting(true); setError(null); setAiStatus('Iniciando...');
    try {
      let finalAudioUrl: string | undefined;
      let aiInsights = null;
      if (audioBlob) { setAiStatus('Upload do áudio...'); finalAudioUrl = await uploadAudio(audioBlob); }
      if (content.trim()) {
        setAiStatus(searchWeb ? 'Pesquisando e gerando insights...' : 'Sintetizando...');
        try { aiInsights = await generateLogInsights(content, searchWeb); } catch {}
      }
      setAiStatus('Salvando...');
      await saveLog(content, selectedCategory, finalAudioUrl, { source: 'web_app', ai_insights: aiInsights });
      setContent(''); clearAudio(); setSearchWeb(false); setAiStatus(null);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      alert('Gota de sabedoria salva! 💧');
    } catch (err: any) { setError(err.message || 'Erro ao salvar.'); setAiStatus(null); }
    finally { setIsSubmitting(false); setAiStatus(null); }
  };

  return (
    <>
      <div className="w-full max-w-2xl mx-auto glass-orvalho rounded-[2rem] p-5">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Seletor de Categorias */}
          <div className="flex flex-wrap gap-2 items-center">
            {categories.map((cat, i) => {
              const isSelected = selectedCategory === cat;
              return (
                <div key={cat} className="relative group/pill">
                  <button type="button" onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center gap-2 px-3.5 py-2 pr-8 rounded-2xl text-sm font-medium transition-all duration-300 ${isSelected ? 'pill-orvalho-active' : 'pill-orvalho hover:border-emerald-500/30 hover:text-emerald-200'}`}>
                    {CATEGORY_ICONS[cat] ?? <Sparkles className="w-3.5 h-3.5" />}
                    {cat}
                  </button>
                  <button type="button" onClick={e => handleRemoveCategory(cat, e)} title="Remover"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-lg opacity-0 group-hover/pill:opacity-100 text-emerald-300/40 hover:text-red-400 transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
            <button type="button" onClick={() => setShowAddModal(true)} title="Adicionar categoria"
              className="flex items-center justify-center w-9 h-9 rounded-2xl pill-orvalho hover:border-emerald-500/40 hover:text-emerald-300 transition-all">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Campo de Texto */}
          <div className="relative">
            <textarea ref={textareaRef} value={content} onChange={handleInput}
              placeholder="Qual gota de conhecimento você quer guardar hoje?"
              className="w-full min-h-[140px] p-5 pb-20 glass-input-orvalho rounded-3xl resize-none font-medium transition-all"
              disabled={isSubmitting || isRecording} />

            {audioUrl && !isRecording && (
              <div className="absolute left-4 bottom-4 flex items-center gap-2 px-3 py-1.5 rounded-2xl"
                style={{ background: 'rgba(6, 78, 59, 0.5)', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
                <AudioLines className="w-4 h-4 text-emerald-400" />
                <audio src={audioUrl} controls className="h-6 w-28 opacity-80" />
                <button type="button" onClick={clearAudio} className="text-emerald-400/50 hover:text-red-400 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="absolute bottom-5 right-5 flex items-center gap-2">
              {isSubmitting && aiStatus && (
                <span className="text-xs font-semibold text-emerald-400 animate-pulse flex items-center gap-1 mr-1">
                  <Sparkles className="w-3 h-3" />{aiStatus}
                </span>
              )}
              {isRecording && <span className="text-xs text-red-400 animate-pulse font-semibold mr-1">Gravando...</span>}

              {/* Web Search */}
              <button type="button" onClick={() => setSearchWeb(!searchWeb)} disabled={isSubmitting}
                className={`p-3 rounded-xl transition-all ${searchWeb ? 'pill-orvalho-active text-emerald-300' : 'pill-orvalho hover:border-emerald-500/30'}`}>
                <Globe className={`w-4 h-4 ${searchWeb ? 'animate-pulse' : ''}`} />
              </button>

              {/* Mic */}
              <button type="button" onClick={isRecording ? stopRecording : startRecording} disabled={isSubmitting}
                className={`p-3 rounded-xl transition-all ${isRecording ? 'bg-red-500/20 border border-red-500/30 text-red-400' : audioBlob ? 'pill-orvalho-active' : 'pill-orvalho hover:border-emerald-500/30'}`}>
                {isRecording ? <Square className="w-4 h-4 fill-current animate-pulse" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Send */}
              <button type="submit" disabled={(!content.trim() && !audioBlob) || isSubmitting || isRecording}
                className="p-3 btn-orvalho rounded-xl disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center">
                {isSubmitting
                  ? <div className="w-4 h-4 border-2 border-emerald-300/30 border-t-emerald-300 rounded-full animate-spin" />
                  : <Send className="w-4 h-4 text-[#dcfce7] ml-0.5" />}
              </button>
            </div>
          </div>

          {error && <p className="text-red-400 text-sm px-1 font-medium">{error}</p>}
        </form>
      </div>

      {/* Modal Nova Categoria */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0, 20, 10, 0.6)', backdropFilter: 'blur(8px)' }}>
          <div className="glass-orvalho rounded-3xl p-8 w-full max-w-sm animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-[#dcfce7] text-lg">Nova Categoria</h3>
              <button onClick={() => { setShowAddModal(false); setNewCategoryName(''); setError(null); }}
                className="btn-orvalho-ghost p-2 rounded-xl"><X className="w-4 h-4" /></button>
            </div>
            <input ref={newCatInputRef} type="text" value={newCategoryName}
              onChange={e => setNewCategoryName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }}
              placeholder="Ex: Saúde, Finanças, Arte..." maxLength={30}
              className="w-full px-5 py-4 glass-input-orvalho rounded-2xl font-medium mb-4" />
            {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
            <div className="flex gap-3">
              <button onClick={() => { setShowAddModal(false); setNewCategoryName(''); setError(null); }}
                className="flex-1 py-3 btn-orvalho-ghost rounded-2xl text-sm">Cancelar</button>
              <button onClick={handleAddCategory} disabled={!newCategoryName.trim()}
                className="flex-1 py-3 btn-orvalho rounded-2xl text-sm flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" />Adicionar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
