export type Mode = 'political' | 'lawyer';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  mode?: Mode;
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  mode: Mode;
  messages: Message[];
  createdAt: Date;
}

export interface GroqMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}
