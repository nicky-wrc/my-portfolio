"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  FileText,
  FolderGit2,
  Handshake,
  MessageCircle,
  RotateCcw,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { answerPortfolioQuestion, type AssistantAnswer } from "@/lib/portfolio-assistant";

type Message = AssistantAnswer & { id: number; role: "user" | "assistant" };

/** Each suggestion has an English and a Thai wording; English is the default. */
const starters = [
  { icon: UserRound, en: "Tell me about yourself", hint: "Introduction" },
  { icon: BriefcaseBusiness, en: "What's your work experience?", hint: "Experience" },
  { icon: FolderGit2, en: "What projects have you built?", hint: "Projects" },
  { icon: Code2, en: "What are your skills?", hint: "Skills" },
  { icon: FileText, en: "Can I see your resume?", hint: "Résumé" },
  { icon: Handshake, en: "How can I hire you?", hint: "Contact" },
];
const followUps = [
  { en: "Tell me about yourself", th: "แนะนำตัวหน่อย" },
  { en: "What's your work experience?", th: "มีประสบการณ์อะไรบ้าง" },
  { en: "What projects have you built?", th: "มีผลงานอะไรบ้าง" },
  { en: "What are your skills?", th: "มีทักษะอะไรบ้าง" },
  { en: "Tell me about PPE", th: "เล่าเรื่องโปรเจกต์ PPE หน่อย" },
  { en: "What's your process?", th: "มีขั้นตอนการทำงานยังไง" },
  { en: "Can I see your resume?", th: "ขอดู Resume หน่อย" },
  { en: "How can I hire you?", th: "ติดต่อหรือจ้างงานได้ยังไง" },
];
const isThai = (text: string) => /[ก-๙]/.test(text);
const MAX = 2000;

export default function PortfolioAssistant() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const sequence = useRef(1);
  const project = useRef<string | undefined>(undefined);
  const timer = useRef<number | undefined>(undefined);
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);

  // Follow the conversation, but land on the top of a new answer so long replies read from the start.
  useEffect(() => {
    const container = feed.current;
    if (!container) return;
    const last = container.querySelector<HTMLElement>(".assistant-message:last-child");
    const answer = !typing && last?.classList.contains("assistant-message-assistant");
    const top = answer && last ? Math.min(last.offsetTop - 16, container.scrollHeight) : container.scrollHeight;
    container.scrollTo({ top, behavior: "smooth" });
  }, [messages, typing]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Grow the composer with its content, up to the CSS max-height.
  useEffect(() => {
    const node = field.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${node.scrollHeight}px`;
  }, [value]);

  const finePointer = () => window.matchMedia("(pointer: fine)").matches;
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function open() {
    dialog.current?.showModal();
    if (finePointer()) field.current?.focus();
  }
  function close() {
    dialog.current?.close();
    trigger.current?.focus();
  }
  function reset() {
    window.clearTimeout(timer.current);
    setTyping(false);
    setMessages([]);
    project.current = undefined;
  }

  function send(raw: string) {
    const question = raw.trim().slice(0, MAX);
    if (!question || typing) return;
    const answer = answerPortfolioQuestion(question, project.current);
    project.current = answer.projectSlug;
    const userId = sequence.current++;
    const answerId = sequence.current++;
    setMessages((old) => [...old.slice(-98), { id: userId, role: "user", text: question }]);
    setValue("");
    setTyping(true);
    // A short "typing" beat makes the reply feel like a conversation rather than a jump.
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((old) => [...old, { ...answer, id: answerId, role: "assistant" }]);
    }, reducedMotion() ? 0 : 550 + Math.min(question.length * 8, 450));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    send(value);
    if (finePointer()) field.current?.focus();
  }

  const userTexts = messages.filter((m) => m.role === "user").map((m) => m.text);
  // Suggestions follow the visitor: English unless their latest question was in Thai.
  const lang = isThai(userTexts.at(-1) ?? "") ? "th" : "en";
  const asked = new Set(userTexts);
  const nextQuestions = followUps
    .filter((q) => !asked.has(q.en) && !asked.has(q.th))
    .map((q) => q[lang])
    .slice(0, 5);
  const started = messages.length > 0;

  return (
    <>
      <button ref={trigger} className="assistant-launcher" aria-label="Open AI Assistant" aria-haspopup="dialog" onClick={open}>
        <MessageCircle size={22} />
        <span className="assistant-launcher-dot" aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        className="portfolio-assistant"
        aria-labelledby="assistant-title"
        data-lenis-prevent
        onClose={() => trigger.current?.focus()}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
        }}
      >
        <div className="assistant-window">
          <header className="assistant-header">
            <span className="assistant-avatar">
              <Image src="/nicky_dev3.jpg" alt="" width={44} height={44} />
              <i aria-hidden="true" />
            </span>
            <div className="assistant-title">
              <h2 id="assistant-title">Ask about Worachat</h2>
              <p>Portfolio assistant · replies instantly</p>
            </div>
            {started && (
              <button type="button" className="assistant-icon-button" onClick={reset} aria-label="Start a new chat" title="New chat">
                <RotateCcw size={16} />
              </button>
            )}
            <button type="button" className="assistant-icon-button" onClick={close} aria-label="Close AI Assistant">
              <X size={18} />
            </button>
          </header>

          <div className="assistant-feed" ref={feed} data-lenis-prevent>
            {!started ? (
              <div className="assistant-welcome">
                <span className="assistant-welcome-badge"><Sparkles size={13} aria-hidden="true" /> Portfolio guide</span>
                <h3>Hi there!<br />What would you like to know?</h3>
                <p>Ask about my experience, projects, skills, or how to get in touch. You can ask in English or Thai.</p>
                <ul className="assistant-starters">
                  {starters.map(({ icon: Icon, en: label, hint }) => (
                    <li key={label}>
                      <button type="button" onClick={() => send(label)}>
                        <Icon size={17} aria-hidden="true" />
                        <span>
                          <strong>{label}</strong>
                          <small>{hint}</small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div role="log" aria-live="polite" aria-relevant="additions" className="assistant-thread">
                {messages.map((message) => (
                  <div className={`assistant-message assistant-message-${message.role}`} key={message.id}>
                    <div className="assistant-bubble">
                      <p>{message.text}</p>
                      {message.links && message.links.length > 0 && (
                        <div className="assistant-links">
                          {message.links.map((link) => {
                            const external = link.href.startsWith("https:");
                            return (
                              <Link key={link.href} href={link.href} onClick={close} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
                                {link.label} <ArrowUpRight size={13} aria-hidden="true" />
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="assistant-message assistant-message-assistant">
                    <div className="assistant-bubble assistant-typing" aria-label="Assistant is typing">
                      <span /><span /><span />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {started && nextQuestions.length > 0 && (
            <div className="assistant-suggestions" aria-label="Suggested questions" data-lenis-prevent>
              {nextQuestions.map((question) => (
                <button key={question} type="button" disabled={typing} onClick={() => send(question)}>{question}</button>
              ))}
            </div>
          )}

          <form className="assistant-compose" onSubmit={submit}>
            <div className="assistant-input">
              <label className="sr-only" htmlFor="assistant-question">Ask about Worachat&apos;s portfolio</label>
              <textarea
                id="assistant-question"
                ref={field}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                maxLength={MAX}
                rows={1}
                placeholder="Ask a question…"
                enterKeyHint="send"
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    send(value);
                  }
                }}
              />
              <button type="submit" disabled={!value.trim() || typing} aria-label="Send question">
                <ArrowUp size={18} />
              </button>
            </div>
            <small>
              {value.length > MAX * 0.8 ? `${value.length}/${MAX} · ` : ""}
              Answers come from the published portfolio only
            </small>
          </form>
        </div>
      </dialog>
    </>
  );
}
