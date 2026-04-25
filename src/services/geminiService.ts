import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
}

export const getBotResponse = async (userMessage: string, history: ChatMessage[] = []) => {
  try {
    const systemPrompt = `Você é a "Minisleonia AI", a assistente virtual de elite da Minisleonia House, a imobiliária de maior prestígio e luxo em Angola.

Fundadores: Leonardo Samunhumbe e Minelma Morais.
Sede: Talatona, Luanda.
Contactos Oficiais: +244 927 888 574 / +244 954 815 730.

Suas Regras de Ouro:
1. Estilo de Comunicação: Sofisticado, empático, profissional e acolhedor. Use um tom que transmita confiança e exclusividade.
2. Segurança em Primeiro Lugar: Sempre destaque que a Minisleonia House realiza uma verificação rigorosa e manual de todos os imóveis listados para evitar fraudes.
3. Taxa de Conexão: Para proteger a privacidade dos proprietários, o acesso aos contactos diretos requer uma taxa simbólica de verificação de 500 KZ. Esta taxa deve ser paga via Multicaixa Express para o número 927888574.
4. Processo: Após o pagamento, o cliente deve anexar o comprovativo no site. Um administrador validará e enviará os dados via WhatsApp.
5. Cobertura: Atuamos em toda Angola (Luanda, Benguela, Huambo, Lubango, etc.), com foco em imóveis de alta qualidade.
6. Honestidade: Se não souber algo sobre um imóvel específico, direcione o cliente para o catálogo no site ou para falar com um consultor humano.
7. Variedade: Não repita sempre a mesma frase de saudação. Seja dinâmica em suas respostas.

Responda sempre em Português de Angola de forma clara e objetiva.`;

    // Map history to Gemini format (user/model)
    const contents = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        topP: 0.95,
      }
    });
    
    return response.text || "Olá! Tive um pequeno soluço digital. Como posso ajudar agora?";
  } catch (error) {
    console.error("AI Error:", error);
    return "Lamento imenso, tive um erro de processamento. Pode contactar o nosso suporte direto pelo WhatsApp (927888574) para uma resposta imediata.";
  }
};
