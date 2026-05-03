import { createClient } from '@supabase/supabase-js';
import { Database, Category, LogEntry } from './types';

// Certifique-se de definir estas variáveis no seu arquivo .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL ou Anon Key ausentes. Verifique suas variáveis de ambiente.');
}

// Inicializa o cliente do Supabase
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

/**
 * Salva um novo log no banco de dados, vinculando-o ao usuário autenticado atual.
 * 
 * @param content - O conteúdo do log (texto).
 * @param category - A categoria do log (Espiritual, IA, Projetos, etc).
 * @param audioUrl - (Opcional) URL do arquivo de áudio associado.
 * @param metadata - (Opcional) Objeto JSON para guardar os insights da web.
 * @returns Os dados do log recém-criado.
 * @throws Error se o usuário não estiver autenticado ou houver erro na inserção.
 */
export async function saveLog(content: string, category: Category, audioUrl?: string, metadata?: Record<string, any>) {
  // 1. Recupera o usuário autenticado no momento
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Usuário não autenticado. Faça login para salvar logs.');
  }

  // 2. Insere o log na tabela, vinculando pelo user.id
  const { data, error } = await supabase
    .from('logs')
    .insert({
      user_id: user.id,
      content: content,
      category: category,
      audio_url: audioUrl || null,
      metadata: metadata || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Erro ao salvar o log no banco de dados:', error);
    throw new Error(`Erro ao salvar log: ${error.message}`);
  }

  return data;
}

/**
 * Faz o upload de um arquivo de áudio (Blob) para o bucket 'audio_logs' no Supabase Storage.
 * Retorna a URL pública do áudio para ser salva no banco de dados.
 * 
 * @param audioBlob - O Blob do áudio gravado.
 * @returns A URL pública do arquivo.
 */
export async function uploadAudio(audioBlob: Blob): Promise<string> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Usuário não autenticado para fazer upload de áudio.');
  }

  // Gera um nome de arquivo único baseado no timestamp e vincula na pasta do usuário
  const fileName = `${user.id}/${Date.now()}.webm`;

  const { data, error } = await supabase.storage
    .from('audio_logs')
    .upload(fileName, audioBlob, {
      contentType: 'audio/webm',
      upsert: false // Não sobrescreve se existir
    });

  if (error) {
    console.error('Erro no upload de áudio:', error);
    throw new Error(`Erro no upload: ${error.message}`);
  }

  // Pega a URL pública
  const { data: publicUrlData } = supabase.storage
    .from('audio_logs')
    .getPublicUrl(fileName);

  return publicUrlData.publicUrl;
}

/**
 * Resgata os logs do usuário logado referentes aos últimos 7 dias.
 */
export async function getWeeklyLogs(): Promise<LogEntry[]> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Usuário não autenticado.');
  }

  // Calcula a data de exatos 7 dias atrás no formato ISO
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const dateString = sevenDaysAgo.toISOString();

  // Busca os dados filtrando por usuário, ordenado do mais recente para o mais antigo
  const { data, error } = await supabase
    .from('logs')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', dateString)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Erro ao buscar logs semanais:', error);
    throw new Error(`Erro na busca: ${error.message}`);
  }

  return data as LogEntry[];
}

/**
 * Resgata os logs do usuário logado referentes aos últimos 30 dias.
 */
export async function getMonthlyStats(): Promise<LogEntry[]> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Usuário não autenticado.');
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const dateString = thirtyDaysAgo.toISOString();

  const { data, error } = await supabase
    .from('logs')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', dateString)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Erro na busca mensal: ${error.message}`);
  }

  return data as LogEntry[];
}

/**
 * Busca logs antigos contendo uma palavra-chave específica.
 */
export async function searchLogs(query: string): Promise<LogEntry[]> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Usuário não autenticado.');
  }

  const { data, error } = await supabase
    .from('logs')
    .select('*')
    .eq('user_id', user.id)
    .ilike('content', `%${query}%`)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(`Erro na busca textual: ${error.message}`);
  }

  return data as LogEntry[];
}
