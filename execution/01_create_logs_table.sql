-- Cria o tipo Enum para as categorias
CREATE TYPE log_category AS ENUM (
  'Espiritual', 
  'IA', 
  'Projetos', 
  'Desenvolvimento Pessoal', 
  'Família'
);

-- Cria a tabela de logs
CREATE TABLE logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  audio_url TEXT,
  category log_category NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilita Row Level Security (RLS) por segurança
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;

-- Cria políticas para que o usuário só tenha acesso aos próprios logs
CREATE POLICY "Usuários podem ver seus próprios logs" ON logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir seus próprios logs" ON logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus próprios logs" ON logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus próprios logs" ON logs
  FOR DELETE USING (auth.uid() = user_id);
