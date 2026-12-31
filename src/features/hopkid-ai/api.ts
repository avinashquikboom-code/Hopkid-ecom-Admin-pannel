import { apiRequest } from '@/shared/api/client';

export type AiProviderName = 'OPENAI' | 'GEMINI' | 'ANTHROPIC';

export interface AiStatus {
  name: string;
  primaryProvider: AiProviderName;
  providers: Record<AiProviderName, { configured: boolean; model?: string }>;
  available: boolean;
  tools: string[];
}

export interface AiChatResult {
  answer: string;
  provider: AiProviderName;
}

export interface AiHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface Envelope<T> {
  success?: boolean;
  data: T;
}

/** Read-only HopKid AI for the ecommerce admin panel. */
export const hopkidAiApi = {
  status: async (): Promise<AiStatus> => (await apiRequest<Envelope<AiStatus>>('/admin/ai/status')).data,

  chat: async (message: string, history: AiHistoryItem[], provider?: AiProviderName): Promise<AiChatResult> =>
    (
      await apiRequest<Envelope<AiChatResult>>('/admin/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message, history, provider }),
      })
    ).data,
};
