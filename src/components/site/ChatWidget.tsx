import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Loader2, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/geekie-logo.png.asset.json";

type Msg = { role: "user" | "assistant"; content: string };

const STORAGE_KEY = "geekie-chat-history-v2";
const CONV_KEY = "geekie-chat-conversation-id-v1";
const GREETING: Msg = {
  role: "assistant",
  content:
    "👋 Hi, I'm **Geekie AI** — your virtual guide to Geekie I-Solutions.\n\nAsk me about:\n\n- **EdTech** products (SMS, LMS, AI Career Guidance)\n- **Academic Research** support\n- **Consultancy** & digital transformation\n- **Tech Skills Academy** courses\n\nWhat would you like to explore today?",
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Msg[];
        if (Array.isArray(parsed) && parsed.length) setMessages(parsed);
      }
      const cid = localStorage.getItem(CONV_KEY);
      if (cid) setConversationId(cid);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      /* ignore */
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setError(null);
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setSending(true);
    try {
      const { data: session } = await supabase.auth.getSession();
      const token = session.session?.access_token;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          messages: next.filter((m) => !(m.role === "assistant" && m === GREETING)),
          conversation_id: conversationId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reach Geekie AI");
      if (data.conversation_id && data.conversation_id !== conversationId) {
        setConversationId(data.conversation_id);
        try {
          localStorage.setItem(CONV_KEY, data.conversation_id);
        } catch {
          /* ignore */
        }
      }
      setMessages((m) => [...m, { role: "assistant", content: data.content }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setMessages([GREETING]);
    setConversationId(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(CONV_KEY);
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      {/* Launcher */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close chat" : "Open chat with Geekie AI"}
        className="fixed bottom-5 right-5 z-[60] h-14 w-14 rounded-full shadow-lg grid place-items-center text-white transition-transform hover:scale-105"
        style={{
          background:
            "linear-gradient(135deg, var(--sky-bright) 0%, var(--deep) 100%)",
        }}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-[60] w-[calc(100vw-2.5rem)] sm:w-[400px] h-[600px] max-h-[82vh] flex flex-col rounded-2xl border border-border bg-background shadow-2xl overflow-hidden">
          {/* Header */}
          <div
            className="px-4 py-3 flex items-center gap-3 text-white"
            style={{
              background:
                "linear-gradient(135deg, var(--deep) 0%, var(--sky-bright) 100%)",
            }}
          >
            <img src={logo.url} alt="" className="h-8 w-8 rounded-full bg-white/95 p-1" />
            <div className="flex-1 leading-tight">
              <div className="text-sm font-display font-bold flex items-center gap-1.5">
                Geekie AI <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="text-[10px] opacity-85">Your Geekie I-Solutions guide</div>
            </div>
            <button
              onClick={reset}
              className="text-[10px] uppercase tracking-wide opacity-80 hover:opacity-100"
              title="Clear conversation"
            >
              Reset
            </button>
          </div>

          {/* Transcript */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" ? (
                  <div className="max-w-[90%] rounded-2xl rounded-bl-sm px-4 py-3 text-[13.5px] shadow-sm bg-background border border-border text-foreground">
                    <div
                      className="geekie-ai-md leading-relaxed"
                      style={
                        {
                          // Scoped typography tweaks for the AI markdown
                        } as React.CSSProperties
                      }
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    </div>
                  </div>
                ) : (
                  <div
                    className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm shadow-sm text-white"
                    style={{ background: "var(--deep)" }}
                  >
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-background border border-border rounded-2xl px-3.5 py-2.5 text-sm text-muted-foreground inline-flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking…
                </div>
              </div>
            )}
            {error && (
              <div className="text-xs text-destructive text-center px-2">{error}</div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="border-t border-border p-3 flex items-end gap-2 bg-background"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Ask Geekie AI anything…"
              className="flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm max-h-32 focus:outline-none focus:ring-2 focus:ring-[color:var(--sky-bright)]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="h-10 w-10 rounded-xl grid place-items-center text-white disabled:opacity-50"
              style={{ background: "var(--deep)" }}
              aria-label="Send"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      )}

      {/* Scoped markdown styles for Geekie AI replies */}
      <style>{`
        .geekie-ai-md > *:first-child { margin-top: 0; }
        .geekie-ai-md > *:last-child { margin-bottom: 0; }
        .geekie-ai-md p { margin: 0 0 0.6rem; }
        .geekie-ai-md h1, .geekie-ai-md h2, .geekie-ai-md h3 {
          font-family: var(--font-display, inherit);
          font-weight: 700;
          margin: 0.9rem 0 0.4rem;
          line-height: 1.25;
          color: var(--deep);
        }
        .geekie-ai-md h1 { font-size: 1.05rem; }
        .geekie-ai-md h2 { font-size: 1rem; }
        .geekie-ai-md h3 { font-size: 0.95rem; }
        .geekie-ai-md ul, .geekie-ai-md ol {
          margin: 0.35rem 0 0.7rem 1.15rem;
          padding: 0;
        }
        .geekie-ai-md ul { list-style: disc; }
        .geekie-ai-md ol { list-style: decimal; }
        .geekie-ai-md li { margin: 0.2rem 0; padding-left: 0.15rem; }
        .geekie-ai-md li > p { margin: 0; }
        .geekie-ai-md strong { color: var(--deep); font-weight: 700; }
        .geekie-ai-md a {
          color: var(--deep);
          text-decoration: underline;
          text-underline-offset: 2px;
          font-weight: 600;
        }
        .geekie-ai-md a:hover { color: var(--ember); }
        .geekie-ai-md code {
          background: color-mix(in oklch, var(--deep) 8%, transparent);
          color: var(--deep);
          padding: 0.05rem 0.35rem;
          border-radius: 4px;
          font-size: 0.85em;
        }
        .geekie-ai-md pre {
          background: color-mix(in oklch, var(--deep) 6%, transparent);
          padding: 0.7rem 0.85rem;
          border-radius: 8px;
          overflow-x: auto;
          margin: 0.5rem 0 0.7rem;
        }
        .geekie-ai-md pre code { background: transparent; padding: 0; color: inherit; }
        .geekie-ai-md blockquote {
          margin: 0.5rem 0;
          padding: 0.3rem 0.75rem;
          border-left: 3px solid var(--ember);
          color: color-mix(in oklch, var(--foreground) 75%, transparent);
          font-style: italic;
        }
        .geekie-ai-md hr {
          border: 0;
          border-top: 1px solid var(--border);
          margin: 0.85rem 0;
        }
        .geekie-ai-md table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85em;
          margin: 0.5rem 0 0.7rem;
        }
        .geekie-ai-md th, .geekie-ai-md td {
          border: 1px solid var(--border);
          padding: 0.35rem 0.5rem;
          text-align: left;
        }
        .geekie-ai-md th { background: color-mix(in oklch, var(--deep) 6%, transparent); }
      `}</style>
    </>
  );
}
