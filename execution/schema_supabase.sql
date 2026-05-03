-- ============================================================
-- SCHEMA: Tabela de Perfis de Usuário (RVsemanal)
-- Execute este script no Editor SQL do seu projeto Supabase
-- ============================================================

-- 1. Tabela de Perfis vinculada ao sistema de autenticação do Supabase
CREATE TABLE IF NOT EXISTS public.profiles (
  id           UUID         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name    TEXT         NOT NULL,
  email        TEXT         NOT NULL,
  avatar_url   TEXT,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id)
);

-- 2. Habilitar Row Level Security (RLS) para proteger os dados
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Políticas de Segurança
-- Usuário só pode ler seu próprio perfil
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Usuário pode criar seu próprio perfil (no cadastro)
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Usuário pode atualizar seu próprio perfil
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- 4. Atualizar updated_at automaticamente via trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_profiles_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 5. Certifique-se que a tabela 'logs' também tem RLS habilitado
-- (Caso ainda não tenha rodado o script anterior)
CREATE TABLE IF NOT EXISTS public.logs (
  id          UUID         NOT NULL DEFAULT gen_random_uuid(),
  user_id     UUID         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content     TEXT         NOT NULL,
  category    TEXT         NOT NULL,
  audio_url   TEXT,
  metadata    JSONB,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id)
);

ALTER TABLE public.logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own logs"
  ON public.logs FOR ALL
  USING (auth.uid() = user_id);
