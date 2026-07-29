/**
 * LLM client contract.
 * Concrete implementations (OpenAI / Anthropic / local) live alongside this file
 * and are picked at boot based on the LLM_PROVIDER env.
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  responseFormat?: { type: 'json_object' | 'text' };
  metadata?: Record<string, string>;
}

export interface ChatCompletionResponse {
  content: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
  model: string;
}

export interface LLMClient {
  complete(request: ChatCompletionRequest): Promise<ChatCompletionResponse>;
}

/**
 * Factory stub. Real selection will happen after env parsing wires up.
 */
export const createLLMClient = (): LLMClient => {
  throw new Error('LLM client not implemented yet');
};