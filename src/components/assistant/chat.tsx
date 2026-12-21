"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, Phone, RotateCcw, Siren } from "lucide-react";
import { toast } from "sonner";
import { AssistantSuggestion } from "@/components/assistant/assistant-suggestion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { askAssistant, suggestedQuestions } from "@/data/sample-assistant";
import { siteConfig } from "@/lib/constants";
import type { AssistantReply } from "@/types";

type Message = { role: "user"; text: string } | { role: "assistant"; reply: AssistantReply };

const MESSAGE_LIMIT = 500;

// Keeps the conversation while the person looks at a doctor's page and comes back.
// It lives in memory only: a refresh clears it and nothing is stored on the device.
let savedMessages: Message[] = [];

export function Chat() {
  const [messages, setMessages] = useState<Message[]>(savedMessages);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // Goes up when a new chat starts, so a late reply to the old chat is ignored.
  const chatNumber = useRef(0);

  useEffect(() => {
    savedMessages = messages;
    // Bring the latest question to the top, so its answer reads from the beginning.
    // Instant on purpose: an emergency reply must be visible without waiting for an animation.
    const list = listRef.current;
    const questions = list?.querySelectorAll<HTMLElement>("[data-role=user]");
    const latest = questions?.[questions.length - 1];
    if (list && latest) list.scrollTop = latest.offsetTop - 16;
  }, [messages]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || isThinking) return;

    const chat = chatNumber.current;
    const previous = messages;
    setMessages([...previous, { role: "user", text: question }]);
    setInput("");
    setIsThinking(true);
    inputRef.current?.focus();

    try {
      const reply = await askAssistant(question);
      if (chat !== chatNumber.current) return;
      setMessages((current) => [...current, { role: "assistant", reply }]);
    } catch {
      if (chat !== chatNumber.current) return;
      // Give the question back so it doesn't have to be typed again.
      setMessages(previous);
      setInput(question);
      toast.error("The assistant couldn't answer. Please try again.");
    }
    setIsThinking(false);
  }

  function startNewChat() {
    chatNumber.current += 1;
    setMessages([]);
    setInput("");
    setIsThinking(false);
    inputRef.current?.focus();
  }

  return (
    <section
      aria-label="Chat with the AI Health Assistant"
      className="flex h-[min(44rem,calc(100dvh-7rem))] min-h-112 min-w-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-sm"
    >
      <header className="flex items-center gap-3 border-b px-4 py-3 sm:px-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-highlight/15 text-highlight">
          <Bot className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading font-semibold">CareSync Assistant</p>
          {/* TODO (AI step): remove this line once Gemini is connected */}
          <p className="truncate text-xs text-muted-foreground">Preview: sample replies</p>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={startNewChat} aria-label="New chat">
            <RotateCcw aria-hidden="true" /> <span className="hidden sm:inline">New chat</span>
          </Button>
        )}
      </header>

      <div ref={listRef} className="relative flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
        {messages.length === 0 && (
          <div className="flex min-h-full flex-col justify-end">
            <p className="font-heading text-xl font-semibold text-balance">
              What&apos;s bothering you today?
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Describe it in your own words, or start with one of these.
            </p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {suggestedQuestions.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => send(question)}
                    className="h-full w-full rounded-xl border bg-background px-4 py-3 text-left text-sm transition-colors outline-none hover:border-primary/40 hover:bg-secondary/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* role="log" makes screen readers announce new messages */}
        <div role="log" aria-label="Conversation" className="space-y-5">
          {messages.map((message, index) =>
            message.role === "user" ? (
              <p
                key={index}
                data-role="user"
                className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-primary-foreground"
              >
                <span className="sr-only">You: </span>
                {message.text}
              </p>
            ) : (
              <AssistantMessage key={index} reply={message.reply} />
            ),
          )}
          {isThinking && (
            <p className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md bg-muted px-4 py-3.5">
              <span className="sr-only">The assistant is writing a reply</span>
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  aria-hidden="true"
                  className="size-2 rounded-full bg-muted-foreground/60 motion-safe:animate-bounce"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </p>
          )}
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
        className="border-t p-3 sm:p-4"
      >
        <div className="flex items-end gap-2">
          <Textarea
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              // Enter sends, Shift+Enter adds a line. isComposing: Enter is also used to
              // pick a word on some Bangla keyboards, which must not send the message.
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send(input);
              }
            }}
            rows={1}
            maxLength={MESSAGE_LIMIT}
            placeholder="Describe your symptoms"
            aria-label="Your message"
            className="max-h-32 min-h-11 resize-none py-2.5"
          />
          <Button
            type="submit"
            size="icon-lg"
            className="size-11 shrink-0"
            disabled={!input.trim() || isThinking}
            aria-label="Send message"
          >
            <ArrowUp aria-hidden="true" />
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Guidance only, not a diagnosis. It doesn&apos;t replace a doctor.
        </p>
      </form>
    </section>
  );
}

function AssistantMessage({ reply }: { reply: AssistantReply }) {
  if (reply.isEmergency) {
    return (
      <div className="rounded-2xl rounded-bl-md border border-destructive/40 bg-destructive/5 p-4 sm:max-w-[85%]">
        <p className="flex items-center gap-2 font-semibold text-destructive">
          <Siren className="size-5" aria-hidden="true" /> Get help now
        </p>
        <p className="mt-2 text-sm leading-relaxed">{reply.text}</p>
        <Button variant="destructive" size="lg" className="mt-4 w-full sm:w-auto" asChild>
          <a href={`tel:${siteConfig.emergencyPhone}`}>
            <Phone aria-hidden="true" /> Call {siteConfig.emergencyPhone}
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:max-w-[85%]">
      <div className="space-y-2.5 rounded-2xl rounded-bl-md bg-muted px-4 py-3 text-sm leading-relaxed">
        <p>
          <span className="sr-only">Assistant: </span>
          {reply.text}
        </p>
        {reply.watchFor && (
          <p>
            <strong className="font-semibold">Call {siteConfig.emergencyPhone} if</strong>{" "}
            {reply.watchFor}.
          </p>
        )}
      </div>
      {reply.department && (
        <AssistantSuggestion department={reply.department} doctors={reply.doctors ?? []} />
      )}
    </div>
  );
}
