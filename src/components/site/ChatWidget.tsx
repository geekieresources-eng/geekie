import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Loader2, Sparkles, History, Plus, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/geekie-logo.png.asset.json";

type Msg = {
  role: "user" | "assistant";
  content: string;
  /** DB id of the persisted assistant message (signed-in users only). */
  id?: string | null;
  /** Knowledge-base topics that grounded this answer. */
  topics?: string[];
};
type Conversation = { id: string; title: string; updated_at: string };

const STORAGE_KEY = "geekie-chat-history-v2";
const CONV_KEY = "geekie-chat-conversation-id-v1";
const GREETING: Msg = {
  role: "assistant",
  content:
    "👋 Hi, I'm **Geekie AI** — your virtual guide to Geekie I-Solutions.\n\nAsk me about:\n\n- **EdTech** products (SMS, LMS, AI Career Guidance)\n- **Academic Research** support\n- **Consultancy** & digital transformation\n- **Tech Skills Academy** courses\n\nWhat would you like to explore today?",
};

// Sanitizer: strip raw HTML tags/attrs; allow only what Markdown produces.
const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    "p","br","hr","strong","em","del","code","pre","blockquote",
    "ul","ol","li","h1","h2","h3","h4","h5","h6",
    "a","table","thead","tbody","tr","th","td","span",
  ],
  attributes: {
    ...defaultSchema.attributes,
    a: [["href"], ["title"], ["target", "_blank"], ["rel", "noopener noreferrer"]],
    code: [["className"]],
    span: [["className"]],
  },
  protocols: {
    ...defaultSchema.protocols,
    href: ["http", "https", "mailto", "tel", "/"],
  },
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Track auth for history availability
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUserId(s?.user?.id ?? null));
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Restore local state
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
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open]);

  const loadConversations = useCallback(async () => {
    if (!userId) {
      setConversations([]);
      return;
    }
    const { data } = await supabase
      .from("chat_conversations")
      .select("id, title, updated_at")
      .order("updated_at", { ascending: false })
      .limit(30);
    setConversations((data as Conversation[]) ?? []);
  }, [userId]);

  useEffect(() => {
    if (showHistory) loadConversations();
  }, [showHistory, loadConversations]);

  const openConversation = async (id: string) => {
    const { data } = await supabase
      .from("chat_messages")
      .select("id, role, content, knowledge_topics")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    const loaded = ((data as Array<{ id: string; role: string; content: string; knowledge_topics: string[] | null }>) ?? [])
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map<Msg>((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
        id: m.id,
        topics: m.knowledge_topics ?? [],
      }));
    setMessages(loaded.length ? loaded : [GREETING]);
    setConversationId(id);
    try {
      localStorage.setItem(CONV_KEY, id);
    } catch {
      /* ignore */
    }
    setShowHistory(false);
  };

  const deleteConversation = async (id: string) => {
    if (!confirm("Delete this conversation?")) return;
    await supabase.from("chat_messages").delete().eq("conversation_id", id);
    await supabase.from("chat_conversations").delete().eq("id", id);
    if (id === conversationId) newConversation();
    loadConversations();
  };

  const newConversation = () => {
    setMessages([GREETING]);
    setConversationId(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(CONV_KEY);
    } catch {
      /* ignore */
    }
    setShowHistory(false);
  };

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
          // Send only what the model needs — id/topics are UI metadata.
          messages: next
            .filter((m) => !(m.role === "assistant" && m === GREETING))
            .map((m) => ({ role: m.role, content: m.content })),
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
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: data.content,
          id: data.message_id ?? null,
          topics: Array.isArray(data.knowledge_topics) ? data.knowledge_topics : [],
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close chat" : "Open chat with Geekie AI"}
        className="fixed bottom-5 right-5 z-[60] h-14 w-14 rounded-full shadow-lg grid place-items-center text-white transition-transform hover:scale-105"
        style={{ background: "linear-gradient(135deg, var(--sky-bright) 0%, var(--deep) 100%)" }}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-[60] w-[calc(100vw-2.5rem)] sm:w-[420px] h-[620px] max-h-[82vh] flex flex-col rounded-2xl border border-border bg-background shadow-2xl overflow-hidden">
          <div
            className="px-4 py-3 flex items-center gap-3 text-white"
            style={{ background: "linear-gradient(135deg, var(--deep) 0%, var(--sky-bright) 100%)" }}
          >
            <img src={logo.url} alt="" className="h-8 w-8 rounded-full bg-white/95 p-1" />
            <div className="flex-1 leading-tight">
              <div className="text-sm font-display font-bold flex items-center gap-1.5">
                Geekie AI <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="text-[10px] opacity-85">
                {showHistory ? "Your conversations" : "Your Geekie I-Solutions guide"}
              </div>
            </div>
            {userId && (
              <button
                onClick={() => setShowHistory((v) => !v)}
                className="text-white/85 hover:text-white p-1.5 rounded-md hover:bg-white/10"
                title={showHistory ? "Back to chat" : "Chat history"}
                aria-label="Chat history"
              >
                <History className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={newConversation}
              className="text-white/85 hover:text-white p-1.5 rounded-md hover:bg-white/10"
              title="New conversation"
              aria-label="New conversation"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {showHistory ? (
            <div className="flex-1 overflow-y-auto p-3 bg-muted/20">
              {!userId ? (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  Sign in to save and revisit your conversations.
                </div>
              ) : conversations === null ? (
                <div className="p-6 flex justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  No saved conversations yet.
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {conversations.map((c) => (
                    <li
                      key={c.id}
                      className={`group flex items-center gap-2 rounded-lg border border-border bg-card p-2.5 hover:border-[color:var(--sky-bright)] transition-colors ${
                        c.id === conversationId ? "ring-1 ring-[color:var(--sky-bright)]" : ""
                      }`}
                    >
                      <button
                        onClick={() => openConversation(c.id)}
                        className="flex-1 text-left"
                      >
                        <div className="text-sm font-medium line-clamp-1">{c.title}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {new Date(c.updated_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                        </div>
                      </button>
                      <button
                        onClick={() => deleteConversation(c.id)}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive p-1"
                        aria-label="Delete conversation"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role === "assistant" ? (
                    <div className="max-w-[90%] rounded-2xl rounded-bl-sm px-4 py-3 text-[13.5px] shadow-sm bg-background border border-border text-foreground">
                      <div className="geekie-ai-md leading-relaxed">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[[rehypeSanitize, sanitizeSchema]]}
                          components={{
                            a: ({ node, ...props }) => (
                              <a {...props} target={props.href?.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer" />
                            ),
                            table: ({ node, ...props }) => (
                              <div className="overflow-x-auto"><table {...props} /></div>
                            ),
                          }}
                        >
                          {m.content}
                        </ReactMarkdown>
                      </div>
                      {m !== GREETING && (
                        <AnswerFeedback
                          messageId={m.id ?? null}
                          conversationId={conversationId}
                          question={findQuestion(messages, i)}
                          answer={m.content}
                          topics={m.topics ?? []}
                        />
                      )}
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
              {error && <div className="text-xs text-destructive text-center px-2">{error}</div>}
            </div>
          )}

          {!showHistory && (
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
          )}
        </div>
      )}

      <style>{`
        .geekie-ai-md > *:first-child { margin-top: 0; }
        .geekie-ai-md > *:last-child { margin-bottom: 0; }
        .geekie-ai-md p { margin: 0 0 0.6rem; }
        .geekie-ai-md h1, .geekie-ai-md h2, .geekie-ai-md h3, .geekie-ai-md h4 {
          font-family: var(--font-display, inherit);
          font-weight: 700;
          margin: 0.9rem 0 0.4rem;
          line-height: 1.25;
          color: var(--deep);
        }
        .geekie-ai-md h1 { font-size: 1.05rem; }
        .geekie-ai-md h2 { font-size: 1rem; }
        .geekie-ai-md h3 { font-size: 0.95rem; }
        .geekie-ai-md h4 { font-size: 0.9rem; }
        .geekie-ai-md ul, .geekie-ai-md ol { margin: 0.35rem 0 0.7rem 1.15rem; padding: 0; }
        .geekie-ai-md ul { list-style: disc; }
        .geekie-ai-md ol { list-style: decimal; }
        .geekie-ai-md li { margin: 0.2rem 0; padding-left: 0.15rem; }
        .geekie-ai-md li > p { margin: 0; }
        .geekie-ai-md strong { color: var(--deep); font-weight: 700; }
        .geekie-ai-md a { color: var(--deep); text-decoration: underline; text-underline-offset: 2px; font-weight: 600; }
        .geekie-ai-md a:hover { color: var(--ember); }
        .geekie-ai-md :not(pre) > code {
          background: color-mix(in oklch, var(--deep) 8%, transparent);
          color: var(--deep);
          padding: 0.05rem 0.35rem;
          border-radius: 4px;
          font-size: 0.85em;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }
        .geekie-ai-md pre {
          background: oklch(0.18 0.03 260);
          color: oklch(0.95 0.01 240);
          padding: 0.75rem 0.9rem;
          border-radius: 10px;
          overflow-x: auto;
          margin: 0.6rem 0 0.8rem;
          font-size: 0.78rem;
          line-height: 1.5;
          border: 1px solid color-mix(in oklch, var(--deep) 30%, transparent);
        }
        .geekie-ai-md pre code {
          background: transparent;
          padding: 0;
          color: inherit;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }
        .geekie-ai-md blockquote {
          margin: 0.6rem 0;
          padding: 0.5rem 0.9rem;
          border-left: 3px solid var(--ember);
          background: color-mix(in oklch, var(--ember) 6%, transparent);
          color: color-mix(in oklch, var(--foreground) 82%, transparent);
          font-style: italic;
          border-radius: 0 6px 6px 0;
        }
        .geekie-ai-md blockquote p { margin: 0; }
        .geekie-ai-md hr { border: 0; border-top: 1px solid var(--border); margin: 0.85rem 0; }
        .geekie-ai-md table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.82em;
          margin: 0.6rem 0 0.8rem;
          border: 1px solid var(--border);
          border-radius: 6px;
          overflow: hidden;
        }
        .geekie-ai-md th, .geekie-ai-md td {
          border: 1px solid var(--border);
          padding: 0.4rem 0.55rem;
          text-align: left;
          vertical-align: top;
        }
        .geekie-ai-md th {
          background: color-mix(in oklch, var(--deep) 8%, transparent);
          font-weight: 700;
          color: var(--deep);
        }
        .geekie-ai-md tbody tr:nth-child(even) { background: color-mix(in oklch, var(--muted) 40%, transparent); }
      `}</style>
    </>
  );
}
