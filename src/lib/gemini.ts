import { GoogleGenerativeAI } from "@google/generative-ai";

// Inicializa o SDK usando a variável de ambiente do Vite
// O fallback vazio evita a quebra imediata da aplicação caso não exista
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export interface GeminiInsights {
  keyPoints: string[];
  context?: string;
}

/**
 * Função de serviço (Service) para integrar com o Google Gemini 1.5 Flash.
 * Atua como um "mentor de memória" para os logs do usuário.
 * 
 * @param logContent - O conteúdo do log que foi digitado/gravado.
 * @param searchWeb - Booleano indicando se o Gemini deve buscar dados recentes na internet.
 * @returns Um objeto JSON garantido pela API com 'keyPoints' e opcionalmente 'context'.
 */
export async function generateLogInsights(logContent: string, searchWeb: boolean = false): Promise<GeminiInsights> {
  if (!apiKey) {
    throw new Error("VITE_GEMINI_API_KEY não está definida nas variáveis de ambiente (.env).");
  }

  try {
    // Escolhemos o modelo veloz recomendado (1.5 Flash)
    const modelName = "gemini-1.5-flash";
    
    // Configura a ferramenta nativa de busca do Google (Grounding) se solicitado
    const tools = searchWeb ? [{ googleSearch: {} }] : undefined;

    // Inicializa o modelo configurando as tools dinamicamente (usamos "as any" para contornar tipagens estritas da lib)
    const model = genAI.getGenerativeModel({
      model: modelName,
      tools: tools as any
    });

    // Constrói o Prompt obedecendo às restrições exatas do sistema
    const prompt = `
Você é um mentor de memória focado em extração de conhecimento e organização.
Analise a seguinte entrada de log do usuário.

Sua tarefa:
1. Resuma a entrada fornecendo exatamente 3 pontos chave (key points) concisos.
${searchWeb ? '2. Use sua ferramenta de busca na web (Grounding) para adicionar um único parágrafo de "contexto profundo" baseado em dados reais e recentes da internet que se conectem com a entrada.' : ''}

IMPORTANTE: Você deve retornar APENAS um objeto JSON válido, sem NENHUMA marcação Markdown ao redor (como \`\`\`), seguindo estritamente esta estrutura:
{
  "keyPoints": ["Ponto 1", "Ponto 2", "Ponto 3"]${searchWeb ? ',\n  "context": "O parágrafo de contexto profundo baseado na web"' : ''}
}

Entrada do log:
"${logContent}"
`;

    // Chamada à API forçando o formato de resposta JSON (Native JSON Mode)
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const responseText = result.response.text();
    
    // Converte o texto JSON perfeitamente formatado para o nosso objeto TypeScript
    const data = JSON.parse(responseText) as GeminiInsights;
    return data;

  } catch (error: any) {
    console.error("Erro no serviço do Gemini:", error);
    throw new Error(`Erro ao gerar insights com Gemini: ${error.message}`);
  }
}

/**
 * Função de serviço avançada: Lê todos os logs de uma semana e cria uma Metáfora Unificadora.
 * 
 * @param logs - Array de logs retornados pelo Supabase
 * @returns O texto poético da metáfora unificadora.
 */
export async function generateMasterInsight(logs: any[]): Promise<string> {
  if (!apiKey) {
    throw new Error("VITE_GEMINI_API_KEY não está definida nas variáveis de ambiente.");
  }

  if (!logs || logs.length === 0) {
    return "Você ainda não possui logs nesta semana para que eu possa gerar uma metáfora.";
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Monta o contexto transformando os logs em texto legível para a IA
    const logsContext = logs.map((log, index) => `
--- Registro ${index + 1} (${log.category}) ---
Conteúdo: ${log.content}
Insights da época: ${JSON.stringify(log.metadata?.ai_insights?.keyPoints || [])}
    `).join("\n");

    const prompt = `
Você é um mentor cognitivo mestre.
Abaixo estão os aprendizados e reflexões de um usuário durante esta semana, categorizados em várias áreas da vida.

Sua tarefa:
Crie uma ÚNICA "Metáfora Unificadora" (ou uma breve e poderosa história/analogia) que conecte e entrelace a essência de TODOS esses aprendizados distintos em um único conceito central. 
O objetivo é que o usuário se lembre da sabedoria da semana inteira apenas lembrando desta sua metáfora.

REGRAS:
1. Seja poético, profundo, mas direto ao ponto.
2. Não use jargões difíceis.
3. Formate a sua resposta em Markdown bonito, usando negritos para as ideias centrais.
4. Conclua com 1 frase de impacto inspiradora.

Registros da semana:
${logsContext}
`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    return result.response.text();

  } catch (error: any) {
    console.error("Erro no Master Insight do Gemini:", error);
    throw new Error(`Falha ao gerar Metáfora Unificadora: ${error.message}`);
  }
}

/**
 * Pede à IA para gerar uma pergunta de reflexão com base em um insight/log antigo.
 * 
 * @param logContent - O texto do log original.
 * @returns A pergunta gerada pela IA.
 */
export async function generateReflectionQuestion(logContent: string): Promise<string> {
  if (!apiKey) {
    throw new Error("VITE_GEMINI_API_KEY não está definida nas variáveis de ambiente.");
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
Você é um mentor socrático focado em retenção de memória e evolução pessoal.
O usuário resgatou um aprendizado ou registro de dias/semanas atrás.

Aprendizado original:
"${logContent}"

Sua tarefa:
Crie UMA ÚNICA pergunta instigante e curta (no máximo 2 frases) que faça o usuário refletir sobre como ele aplicou esse aprendizado nos dias que se seguiram, ou como isso transformou a sua visão desde então. A pergunta deve ser direta e convidativa.
Não use jargões. Não responda nada além da pergunta.
`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    return result.response.text();

  } catch (error: any) {
    console.error("Erro ao gerar pergunta de reflexão:", error);
    throw new Error(`Falha ao gerar pergunta: ${error.message}`);
  }
}


