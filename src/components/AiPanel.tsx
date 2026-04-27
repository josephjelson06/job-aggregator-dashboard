import { useEffect, useRef, useState } from 'react';
import {
  X,
  Bot,
  Send,
  StopCircle,
  Briefcase,
  FileText,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { buildSystemPrompt, useGroq } from '../hooks/useGroq';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_ACTIONS = [
  { icon: FileText, label: 'Write a cover letter for this job' },
  { icon: Briefcase, label: 'What skills does this job require?' },
  { icon: MessageSquare, label: 'Generate interview questions for this role' },
  { icon: Sparkles, label: 'How can I improve my application?' },
];

// Simple markdown → plain JSX renderer (bold + newlines)
function MdText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return part.split('\n').map((line, j) => (
          <span key={`${i}-${j}`}>
            {line}
            {j < part.split('\n').length - 1 && <br />}
          </span>
        ));
      })}
    </>
  );
}

export function AiPanel() {
  const { isAiPanelOpen, setIsAiPanelOpen, selectedJobForAi, feedJobs, trackerEntries, stats } =
    useApp();
  const { send, abort, isLoading, error } = useGroq();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Reset messages when selected job changes
  useEffect(() => {
    setMessages([]);
  }, [selectedJobForAi]);

  const trackerSummary = `${stats.saved} saved, ${stats.applied} applied, ${stats.interviews} interviews, ${stats.offered} offered`;

  function getSystemPrompt() {
    return buildSystemPrompt({
      feedCount: feedJobs.length,
      trackerSummary,
      selectedJob: selectedJobForAi,
    });
  }

  async function handleSend(text?: string) {
    const content = (text ?? input).trim();
    if (!content || isLoading) return;
    setInput('');

    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', content };
    const assistantId = `a-${Date.now()}`;
    const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '' };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);

    const history = [...messages, userMsg].map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    await send(
      [{ role: 'system', content: getSystemPrompt() }, ...history],
      (token) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + token } : m)),
        );
      },
    );
  }

  return (
    <AnimatePresence>
      {isAiPanelOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAiPanelOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-[420px] flex flex-col bg-[#111113] border-l border-white/10 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">JobAI Assistant</p>
                  <p className="text-[10px] text-white/40">Powered by Groq · Llama 3.3 70B</p>
                </div>
              </div>
              <button
                onClick={() => setIsAiPanelOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Selected job context chip */}
            {selectedJobForAi && (
              <div className="mx-4 mt-3 shrink-0 flex items-center gap-2 px-3 py-2 bg-primary/10 border border-primary/20 rounded-lg text-[11px] text-primary">
                <Briefcase className="w-3 h-3 shrink-0" />
                <span className="truncate">Context: {selectedJobForAi.title} @ {selectedJobForAi.company}</span>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 custom-scrollbar">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <p className="text-xs text-white/40 text-center">
                    {selectedJobForAi
                      ? `Ask me anything about "${selectedJobForAi.title}" at ${selectedJobForAi.company}`
                      : 'Ask me anything about your job search'}
                  </p>
                  <div className="space-y-2">
                    {QUICK_ACTIONS.map(({ icon: Icon, label }) => (
                      <button
                        key={label}
                        onClick={() => void handleSend(label)}
                        className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg border border-white/8 bg-white/[0.02] hover:bg-white/5 text-xs text-white/70 hover:text-white transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn(
                      'max-w-[85%] rounded-xl px-4 py-3 text-xs leading-relaxed',
                      msg.role === 'user'
                        ? 'bg-primary/15 text-white border border-primary/20'
                        : 'bg-white/[0.04] text-white/85 border border-white/8',
                    )}
                  >
                    {msg.content ? (
                      <MdText text={msg.content} />
                    ) : (
                      <span className="inline-flex gap-1 items-center text-white/30">
                        <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1 h-1 rounded-full bg-current animate-bounce" style={{ animationDelay: '300ms' }} />
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {error && (
                <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="shrink-0 px-4 py-4 border-t border-white/10">
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder="Ask about cover letters, interview prep, job analysis..."
                  className="flex-1 resize-none bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-primary/40 transition-colors custom-scrollbar"
                />
                {isLoading ? (
                  <button
                    onClick={abort}
                    className="p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-colors shrink-0"
                  >
                    <StopCircle className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => void handleSend()}
                    disabled={!input.trim()}
                    className="p-3 rounded-xl bg-primary/90 text-black hover:bg-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-[10px] text-white/20 mt-2 text-center">
                Shift+Enter for new line · Enter to send
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
