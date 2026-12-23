"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { toast } from "sonner";
import { AssistantSuggestion } from "@/components/assistant/assistant-suggestion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/lib/constants";
import { postPublic } from "@/lib/public-api";
import type { AssistantReply } from "@/types";

type Message = { role: "user"; text: string } | { role: "assistant"; reply: AssistantReply };

const suggestedQuestions = [
  "I get bad headaches a few times a week",
  "My child has had a fever since yesterday",
  "My lower back hurts when I sit",
  "I have an itchy rash on my arm",
];

const MESSAGE_LIMIT = 500;
const LONGEST_WAIT = 35_000; // the server itself waits up to 25 seconds for the AI
const REMEMBERED = 10; // earlier messages the assistant gets to read, the most the API accepts

const toHistory = (messages: Message[]) =>
  messages.slice(-REMEMBERED).map((message) => ({
    role: message.role,
    text: message.role === "user" ? message.text : message.reply.text,
  }));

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

    const result = await postPublic<AssistantReply>(
      "/ai/chat",
      { message: question, history: toHistory(previous) },
      LONGEST_WAIT,
    );
    if (chat !== chatNumber.current) return;
    if (result.ok) {
      setMessages((current) => [...current, { role: "assistant", reply: result.data }]);
    } else {
      // Give the question back so it doesn't have to be typed again.
      setMessages(previous);
      setInput(question);
      toast.error(result.message);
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
      className="flex h-[min(44rem,calc(100dvh-7rem))] min-h-112 min-w-0 flex-col overflow-hidden surface shadow-lift"
    >
      <header className="flex min-h-16 items-center gap-3 border-b px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-lg leading-tight font-semibold">CareSync Assistant</p>
        </div>
        {messages.length > 0 && (
          <Button variant="outline" size="sm" onClick={startNewChat}>
            New chat
          </Button>
        )}
      </header>

      <div ref={listRef} className="relative flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
        {messages.length === 0 && (
          <div className="flex min-h-full flex-col justify-end">
            <p className="font-heading text-2xl font-semibold text-balance">
              What&apos;s bothering you today?
            </p>
            <p className="mt-1 text-muted-foreground">
              Describe it in your own words, or start with one of these.
            </p>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {suggestedQuestions.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => send(question)}
                    className="h-full w-full rounded-lg border bg-secondary/50 px-4 py-3 text-left font-medium text-secondary-foreground transition-[translate,border-color,box-shadow] duration-300 outline-none hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-card focus-visible:ring-2 focus-visible:ring-ring"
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
                className="ml-auto w-fit max-w-[85%] rounded-lg rounded-br-none bg-primary px-4 py-2.5 wrap-anywhere whitespace-pre-wrap text-primary-foreground"
              >
                <span className="sr-only">You: </span>
                {message.text}
              </p>
            ) : (
              <AssistantMessage key={index} reply={message.reply} />
            ),
          )}
          {isThinking && (
            <p className="flex w-fit items-center gap-1.5 rounded-lg rounded-bl-none bg-muted px-4 py-3.5">
              <span className="sr-only">The assistant is writing a reply</span>
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-muted-foreground motion-safe:animate-bounce"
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
        className="border-t p-3 sm:px-6 sm:py-4"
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
            className="max-h-32 min-h-11 resize-none py-2.5 md:text-base"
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
        <p className="mt-2 text-xs text-muted-foreground">
          Guidance only, not a diagnosis. It doesn&apos;t replace a doctor. Google&apos;s Gemini AI
          writes the replies, so leave out names and phone numbers.
        </p>
      </form>
    </section>
  );
}

function AssistantMessage({ reply }: { reply: AssistantReply }) {
  if (reply.isEmergency) {
    return (
      <div className="rounded-lg rounded-bl-none bg-destructive/8 p-4 sm:max-w-[85%] sm:p-5">
        <p className="font-heading text-xl font-semibold text-destructive">Get help now</p>
        <p className="mt-1.5">{reply.text}</p>
        <Button variant="destructive" size="lg" className="mt-4 w-full sm:w-auto" asChild>
          <a href={`tel:${siteConfig.emergencyPhone}`}>Call {siteConfig.emergencyPhone}</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:max-w-[85%]">
      <div className="space-y-2.5 rounded-lg rounded-bl-none bg-muted px-4 py-3">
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
