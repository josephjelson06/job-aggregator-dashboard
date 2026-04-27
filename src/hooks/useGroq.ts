import { useCallback, useRef, useState } from 'react';
import { Job } from '../data';

interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

export function useGroq() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (
      messages: GroqMessage[],
      onChunk: (token: string) => void,
    ): Promise<void> => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const apiKey = (import.meta as any).env?.VITE_GROQ_API_KEY as string | undefined;
      if (!apiKey) {
        setError('Groq API key not found. Add VITE_GROQ_API_KEY to .env.local');
        return;
      }

      abortRef.current?.abort();
      abortRef.current = new AbortController();

      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(GROQ_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ model: MODEL, messages, stream: true }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error((body as any)?.error?.message ?? `Groq API error ${res.status}`);
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error('No response body.');

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              const token: string = parsed?.choices?.[0]?.delta?.content ?? '';
              if (token) onChunk(token);
            } catch {
              // skip malformed SSE lines
            }
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
  }, []);

  return { send, abort, isLoading, error };
}

// ─── System prompt builder ────────────────────────────────────────────────────
export function buildSystemPrompt(opts: {
  feedCount: number;
  trackerSummary: string;
  selectedJob?: Job | null;
}): string {
  const job = opts.selectedJob;
  const jobContext = job
    ? `
The user has selected a specific job for this conversation:
- Title: ${job.title}
- Company: ${job.company}
- Location: ${job.location} ${job.remote ? '(Remote)' : ''}
- Tags/Skills: ${job.tags.join(', ')}
- Source: ${job.source}
${job.description ? `- Description snippet: ${job.description.slice(0, 500)}...` : ''}
`
    : '';

  return `You are JobAI, an expert career assistant embedded inside a job aggregator dashboard.

Current context:
- The user's job feed has ${opts.feedCount} live jobs (mostly from Arbeitnow).
- Tracker summary: ${opts.trackerSummary}
${jobContext}

Your capabilities:
1. Write tailored cover letters for specific jobs (ask for user's background if not provided).
2. Analyse job listings and explain key requirements.
3. Suggest improvements to applications.
4. Answer questions about the job search pipeline.
5. Help prepare for interviews by generating likely questions.

Style guidelines:
- Be concise and professional.
- Use markdown for structure when writing cover letters or lists.
- Keep responses focused — the user is a busy job seeker.`;
}
