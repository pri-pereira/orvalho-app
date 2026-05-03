export type Category = string; // Suporta categorias padrão e dinâmicas criadas pelo usuário
export const DEFAULT_CATEGORIES: Category[] = ['Espiritual', 'IA', 'Projetos', 'Desenvolvimento Pessoal', 'Família'];

export interface LogEntry {
  id: string;
  user_id: string;
  content: string;
  audio_url?: string | null;
  category: Category;
  metadata?: Record<string, any> | null;
  created_at: string;
}

// Representação simplificada do Database gerado pelo Supabase
export interface Database {
  public: {
    Tables: {
      logs: {
        Row: LogEntry;
        Insert: Omit<LogEntry, 'id' | 'created_at'>;
        Update: Partial<Omit<LogEntry, 'id' | 'created_at'>>;
      };
    };
  };
}
