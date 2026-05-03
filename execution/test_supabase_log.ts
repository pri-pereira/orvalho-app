import { supabase, saveLog } from '../src/lib/supabase';
import { Category } from '../src/lib/types';

// Necessário para carregar as variáveis de ambiente (se usar dotenv no projeto local)
// import * as dotenv from 'dotenv';
// dotenv.config({ path: '../.env' });

async function testSupabaseIntegration() {
  console.log("Iniciando script de teste de execução do Supabase...\n");

  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;

  try {
    // 1. Simular Autenticação de Usuário
    // Como saveLog exige um usuário logado, tentaremos autenticar caso as variáveis de teste existam.
    if (email && password) {
      console.log(`Tentando autenticar como ${email}...`);
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        throw new Error(`Falha no login: ${authError.message}`);
      }
      console.log("✅ Usuário autenticado com sucesso!");
    } else {
      console.log("⚠️ TEST_USER_EMAIL ou TEST_USER_PASSWORD não definidos no ambiente.");
      console.log("A chamada de saveLog provavelmente falhará com erro de autenticação se não houver sessão ativa.\n");
    }

    // 2. Tentar salvar o Log
    const text = 'Log de teste executado via script local. Avaliando funcionalidade.';
    const category: Category = 'IA';
    const audioUrl = 'https://exemplo.com/mock-audio.mp3';

    console.log(`Tentando salvar um log na categoria [${category}]...`);
    const logData = await saveLog(text, category, audioUrl);

    console.log("✅ Log inserido com sucesso no banco de dados!");
    console.log("Detalhes do registro:", logData);

  } catch (error: any) {
    console.error("❌ Ocorreu um erro durante a execução:");
    console.error(error.message);
  }
}

// Executar o teste
testSupabaseIntegration();
