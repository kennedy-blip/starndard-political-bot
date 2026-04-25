import { useState, useCallback, useRef } from 'react';
import { Message, Mode, GroqMessage } from '../types/chat';
import { POLITICAL_SYSTEM_PROMPT, LAWYER_SYSTEM_PROMPT } from '../data/systemPrompts';
import { fetchKenyaNews, formatNewsForPrompt } from '../services/newsService';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

function isNewsQuery(content: string): boolean {
  const newsKeywords = [
    'latest', 'current', 'recent', 'today', 'news', 'happening', 'now',
    'parliament', 'bill', 'passed', 'ruto', 'cabinet', 'senate', 'assembly',
    'election', 'protests', 'finance bill', 'budget', 'iebc', 'county',
    'governor', '2024', '2025', 'this week', 'this month', 'yesterday',
    'announced', 'arrested', 'impeached', 'appointed', 'resigned', 'fired',
    'strike', 'demonstrations', 'court ruling', 'judgment', 'verdict',
  ];
  const lower = content.toLowerCase();
  return newsKeywords.some((kw) => lower.includes(kw));
}

export function useGroqChat(apiKey: string, gNewsKey: string = '', newsApiKey: string = '') {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingNews, setIsFetchingNews] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastNewsSource, setLastNewsSource] = useState<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);

  const getSystemPrompt = (mode: Mode): string => {
    return mode === 'lawyer' ? LAWYER_SYSTEM_PROMPT : POLITICAL_SYSTEM_PROMPT;
  };

  const sendMessage = useCallback(
    async (content: string, mode: Mode, conversationHistory: Message[]) => {
      if (!apiKey.trim()) {
        setError('Please enter your Groq API key to continue.');
        return;
      }

      setIsLoading(true);
      setError(null);

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      const userMessage: Message = {
        id: generateId(),
        role: 'user',
        content,
        timestamp: new Date(),
        mode,
      };

      const assistantMessageId = generateId();
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        mode,
        isStreaming: true,
      };

      const updatedMessages = [...conversationHistory, userMessage];
      setMessages([...updatedMessages, assistantMessage]);

      // Determine if we should fetch real-time news
      let newsContext = '';
      const shouldFetchNews = isNewsQuery(content);

      if (shouldFetchNews && (gNewsKey || newsApiKey)) {
        setIsFetchingNews(true);
        try {
          // Extract keywords from the query for targeted news search
          const searchQuery = content.slice(0, 100);
          const newsResult = await fetchKenyaNews(searchQuery, gNewsKey, newsApiKey);
          newsContext = formatNewsForPrompt(newsResult);
          setLastNewsSource(newsResult.source);
        } catch {
          newsContext = '[REAL-TIME NEWS: News fetch failed. Proceeding with knowledge base only.]';
        } finally {
          setIsFetchingNews(false);
        }
      } else if (shouldFetchNews && !gNewsKey && !newsApiKey) {
        // Try RSS feeds (no key needed)
        setIsFetchingNews(true);
        try {
          const newsResult = await fetchKenyaNews(content.slice(0, 100), '', '');
          if (newsResult.articles.length > 0) {
            newsContext = formatNewsForPrompt(newsResult);
            setLastNewsSource(newsResult.source);
          }
        } catch {
          // Silently fail — RSS is best-effort
        } finally {
          setIsFetchingNews(false);
        }
      }

      // Build the final user content with news context if available
      const finalUserContent = newsContext
        ? `${content}\n\n${newsContext}`
        : content;

      // Build Groq messages array
      const groqMessages: GroqMessage[] = [
        { role: 'system', content: getSystemPrompt(mode) },
        ...updatedMessages.slice(0, -1).map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        { role: 'user', content: finalUserContent },
      ];

      try {
        const response = await fetch(GROQ_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: MODEL,
            messages: groqMessages,
            max_tokens: 4096,
            temperature: 0.6,
            stream: true,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            (errorData as { error?: { message?: string } })?.error?.message ||
              `API Error: ${response.status} ${response.statusText}`
          );
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No response body');

        const decoder = new TextDecoder();
        let fullContent = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim();
              if (data === '[DONE]') continue;
              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  fullContent += delta;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMessageId
                        ? { ...m, content: fullContent, isStreaming: true }
                        : m
                    )
                  );
                }
              } catch {
                // ignore parse errors
              }
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessageId ? { ...m, isStreaming: false } : m
          )
        );

        return [
          ...updatedMessages,
          { ...assistantMessage, content: fullContent, isStreaming: false },
        ];
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          setMessages((prev) => prev.filter((m) => m.id !== assistantMessageId));
          return updatedMessages;
        }
        const errorMsg = err instanceof Error ? err.message : 'An unknown error occurred';
        setError(errorMsg);
        setMessages((prev) => prev.filter((m) => m.id !== assistantMessageId));
        return updatedMessages;
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey, gNewsKey, newsApiKey]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    setMessages,
    isLoading,
    isFetchingNews,
    error,
    sendMessage,
    clearMessages,
    setError,
    lastNewsSource,
  };
}
