import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircleHeart, X, Send, Sparkles } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { supabase } from "@/integrations/supabase/client";
import { buildClinicalContext } from "@/lib/clinicalContextService";
import { cn } from "@/lib/utils";

interface Msg { role: "user" | "assistant"; content: string; ts: string }

export function PregnancyChatbot() {
  const { t, locale, pregnancy, rtl } = useApp();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load chat history once
  useEffect(() => {
    if (!user || loaded) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "chats", user.id));
        if (snap.exists()) {
          const data = snap.data() as { messages?: Msg[] };
          setMessages(data.messages || []);
        }
      } catch (e) { console.warn("chat load failed", e); }
      setLoaded(true);
    })();
  }, [user, loaded]);

  // Auto-scroll
  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  // Hide on staff portal pages and for guests — AFTER hooks to keep hook order stable.
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) return null;
  if (!user) return null;

  const persist = async (next: Msg[]) => {
    if (!user) return;
    try {
      await setDoc(doc(db, "chats", user.id), {
        userId: user.id,
        messages: next.slice(-50),
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (e) { console.warn("chat save failed", e); }
  };

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    const userMsg: Msg = { role: "user", content: text, ts: new Date().toISOString() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setSending(true);
    try {
      const ctx = user ? await buildClinicalContext(user.id) : { text: "", hasData: false };
      const { data, error } = await supabase.functions.invoke("pregnancy-chat", {
        body: {
          messages: next.map(({ role, content }) => ({ role, content })),
          locale,
          week: pregnancy?.currentWeek,
          trimester: pregnancy?.trimester,
          clinicalContext: ctx.text || undefined,
        },
      });
      if (error) throw error;
      const reply = (data as any)?.reply || t("chat.error");
      const finalMsgs: Msg[] = [...next, { role: "assistant", content: reply, ts: new Date().toISOString() }];
      setMessages(finalMsgs);
      await persist(finalMsgs);
    } catch (e) {
      console.error("chat failed", e);
      const finalMsgs: Msg[] = [...next, { role: "assistant", content: t("chat.error"), ts: new Date().toISOString() }];
      setMessages(finalMsgs);
    }
    setSending(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 18 }}
        onClick={() => setOpen(true)}
        aria-label={t("chat.open")}
        className={cn(
          "fixed z-40 bottom-24 w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-primary-foreground bg-gradient-to-br from-primary to-primary/80 hover:scale-105 active:scale-95 transition-transform",
          rtl ? "left-4" : "right-4"
        )}
        style={{ boxShadow: "0 10px 30px -10px hsl(var(--primary) / 0.55)" }}
      >
        <MessageCircleHeart size={24} />
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-accent ring-2 ring-background animate-pulse" />
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:w-[420px] sm:max-w-[92vw] h-[80vh] sm:h-[600px] sm:max-h-[85vh] bg-card sm:rounded-3xl rounded-t-3xl shadow-2xl flex flex-col overflow-hidden border border-border"
            >
              {/* Header */}
              <div className="bg-gradient-to-br from-bloom to-lavender px-5 py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-card flex items-center justify-center">
                  <Sparkles size={18} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold font-display text-foreground">{t("chat.title")}</p>
                  <p className="text-[11px] text-foreground/60">{t("chat.subtitle")}</p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-full bg-card/60 hover:bg-card flex items-center justify-center"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {messages.length === 0 && (
                  <div className="text-center mt-8 px-4">
                    <div className="text-4xl mb-3">🌸</div>
                    <p className="text-sm font-medium text-foreground mb-1">{t("chat.welcome")}</p>
                    <p className="text-xs text-muted-foreground">{t("chat.welcomeHint")}</p>
                  </div>
                )}
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex",
                      m.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words",
                        m.role === "user"
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-muted text-foreground rounded-bl-md"
                      )}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-2xl rounded-bl-md px-3.5 py-2.5">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="border-t border-border p-3 bg-card">
                <div className="flex items-end gap-2">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder={t("chat.placeholder")}
                    rows={1}
                    className="flex-1 resize-none rounded-2xl bg-muted px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 max-h-32"
                  />
                  <button
                    onClick={send}
                    disabled={!input.trim() || sending}
                    className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 hover:scale-105 active:scale-95 transition-transform shrink-0"
                    aria-label="Send"
                  >
                    <Send size={16} />
                  </button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center mt-2">{t("chat.disclaimer")}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
