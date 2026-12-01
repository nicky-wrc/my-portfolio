"use client";

import { PortfolioArrow } from "@/components/ui/PortfolioIcons";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { Terminal, X } from "lucide-react";
import { projects } from "@/data/projects";
import { skills } from "@/data/skills";
import { siteConfig } from "@/data/site";
import { education, internship } from "@/data/experience";

type CommandInfo = { name: string; description: string };

/** Recruiter-first commands, shown on the welcome screen and in `help`. */
const mainCommands: CommandInfo[] = [
  { name: "about", description: "Who I am, in 30 seconds" },
  { name: "experience", description: "My internship and what I delivered" },
  { name: "projects", description: `Browse all ${projects.length} projects` },
  { name: "skills", description: "Languages, frameworks, and tools" },
  { name: "education", description: "Where I study" },
  { name: "resume", description: "View or download my résumé" },
  { name: "contact", description: "Email, phone, and profiles" },
];
const funCommands: CommandInfo[] = [
  { name: "neofetch", description: "Profile summary, terminal style" },
  { name: "hack", description: "Run a (harmless) portfolio scan" },
  { name: "matrix", description: "Enter the Matrix" },
  { name: "theme amber", description: "Switch terminal colors" },
];
const quickCommands = ["about", "experience", "projects", "skills", "resume", "contact", "help", "clear"];
const commands = [
  ...new Set([
    ...quickCommands,
    ...mainCommands.map((c) => c.name),
    ...funCommands.map((c) => c.name),
    "theme matrix",
    "theme dracula",
    "exit",
  ]),
];
const themes = { matrix: "#39d353", amber: "#ffb000", dracula: "#bd93f9" };
type Entry = { id: number; command: string; output: ReactNode };

type RunHandler = (command: string) => void;

/** Clickable command, used anywhere a result suggests what to try next. */
function Run({ name, onRun }: { name: string; onRun: RunHandler }) {
  return (
    <button type="button" className="terminal-run" onClick={() => onRun(name)}>
      {name}
    </button>
  );
}

function Next({ items, onRun, label = "Next →" }: { items: string[]; onRun: RunHandler; label?: string }) {
  return (
    <p className="terminal-next">
      <span>{label}</span>
      {items.map((item) => <Run key={item} name={item} onRun={onRun} />)}
    </p>
  );
}

function CommandList({ items, onRun }: { items: CommandInfo[]; onRun: RunHandler }) {
  return (
    <ul className="terminal-command-grid">
      {items.map((item) => (
        <li key={item.name}>
          <button type="button" onClick={() => onRun(item.name)}>
            <code>› {item.name}</code>
            <span>{item.description}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function TerminalSandbox() {
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const [value, setValue] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [theme, setTheme] = useState<keyof typeof themes>("matrix");
  const [showWelcome, setShowWelcome] = useState(true);
  const [lastCommand, setLastCommand] = useState("");

  // Scroll to the top of the newest result so long outputs read from the start.
  useEffect(() => {
    const container = output.current;
    const latest = container?.querySelector<HTMLElement>(".terminal-entry:last-child");
    if (!container) return;
    container.scrollTo({ top: latest ? latest.offsetTop - 12 : 0, behavior: "smooth" });
  }, [entries]);

  const finePointer = () => window.matchMedia("(pointer: fine)").matches;

  function open() {
    dialog.current?.showModal();
    // Only focus the prompt where a keyboard is likely; on phones it would pop the keyboard open.
    if (finePointer()) input.current?.focus();
  }

  function close() {
    dialog.current?.close();
    launcher.current?.focus();
  }

  const run = (command: string) => execute(command);

  function execute(raw: string, fromKeyboard = false) {
    const command = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (!command) return;
    setValue("");
    setHistory((previous) => [...previous.slice(-49), command]);
    setHistoryIndex(-1);
    setLastCommand(command);
    let result: ReactNode;
    switch (command) {
      case "clear":
        setEntries([]);
        setShowWelcome(false);
        if (fromKeyboard) input.current?.focus();
        return;
      case "exit":
        close();
        return;
      case "help":
      case "ls":
      case "menu":
        result = (
          <div className="terminal-help">
            <p className="terminal-heading">Explore my portfolio</p>
            <CommandList items={mainCommands} onRun={run} />
            <p className="terminal-heading">Just for fun</p>
            <CommandList items={funCommands} onRun={run} />
            <p className="terminal-muted">
              Click any command, or type it below. Keyboard: ↑ ↓ history · Tab autocomplete · Esc close.
            </p>
          </div>
        );
        break;
      case "about":
      case "whoami":
        result = (
          <>
            <p className="terminal-heading">{siteConfig.name}</p>
            <p>
              Backend-focused full-stack developer and final-year Computer Science
              student at {education.school}, based in {siteConfig.location}.
            </p>
            <p>
              I build web applications, REST APIs, role-based business systems,
              real-time apps, and applied AI projects, turning complex requirements
              into software that is understandable, maintainable, and useful.
            </p>
            <p className="terminal-status">● Open to internship opportunities</p>
            <Next items={["experience", "projects", "resume"]} onRun={run} />
          </>
        );
        break;
      case "experience":
      case "work":
        result = (
          <>
            <p className="terminal-heading">{internship.role}</p>
            <p className="terminal-muted">
              {internship.company} · {internship.period}
            </p>
            <ul className="terminal-list">
              {internship.highlights.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <span>{item.description}</span>
                </li>
              ))}
            </ul>
            <Next items={["projects", "skills", "contact"]} onRun={run} />
          </>
        );
        break;
      case "education":
        result = (
          <>
            <p className="terminal-heading">{education.field}</p>
            <p>
              {education.school} · {education.status}
            </p>
            <Next items={["experience", "projects"]} onRun={run} />
          </>
        );
        break;
      case "skills":
        result = (
          <>
            <dl className="terminal-skills">
              {skills.map((group) => (
                <div key={group.category}>
                  <dt>{group.category}</dt>
                  <dd>{group.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
            <Next items={["projects", "experience"]} onRun={run} />
          </>
        );
        break;
      case "projects":
        result = (
          <>
            <p className="terminal-muted">Click a project to open its case study.</p>
            <ul className="terminal-projects">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link href={`/projects/${project.slug}`} onClick={close}>
                    {project.title} <PortfolioArrow />
                  </Link>
                  <span>{project.category}</span>
                </li>
              ))}
            </ul>
            <p className="terminal-next">
              <Link href="/projects" onClick={close}>
                Open the full project archive <PortfolioArrow />
              </Link>
            </p>
          </>
        );
        break;
      case "contact":
        result = (
          <>
            <ul className="terminal-contact">
              <li><span>Email</span><a href={siteConfig.emailHref}>{siteConfig.email}</a></li>
              <li><span>Phone</span><a href={siteConfig.phoneHref}>{siteConfig.phone}</a></li>
              <li><span>LinkedIn</span><a href={siteConfig.linkedin.url} target="_blank" rel="noreferrer">Worachat Paranya <PortfolioArrow /></a></li>
              <li><span>GitHub</span><a href={siteConfig.github.url} target="_blank" rel="noreferrer">@{siteConfig.github.handle} <PortfolioArrow /></a></li>
            </ul>
            <p className="terminal-next">
              <Link href="/contact" onClick={close}>
                Send a message through the contact form <PortfolioArrow />
              </Link>
            </p>
          </>
        );
        break;
      case "resume":
      case "cv":
        result = (
          <>
            <ul className="terminal-contact">
              <li><span>View</span><Link href="/resume" onClick={close}>Open résumé page <PortfolioArrow /></Link></li>
              <li><span>Download</span><a href={siteConfig.resume.download} download={siteConfig.resume.downloadName}>{siteConfig.resume.downloadName}</a></li>
            </ul>
            <Next items={["contact"]} onRun={run} />
          </>
        );
        break;
      case "neofetch":
        result = (
          <>
            {`${siteConfig.name}\n────────────────────────\nRole      ${siteConfig.role}\nFocus     Backend · APIs · Applied AI\nStudy     ${education.field}, ${education.school}\nLocation  ${siteConfig.location}\nProjects  ${projects.length}\nStack     Next.js · React · TypeScript · Spring Boot · Python\nGitHub    @${siteConfig.github.handle}\nStatus    Open to internships`}
            <Next items={["about", "projects"]} onRun={run} />
          </>
        );
        break;
      case "matrix":
        setTheme("matrix");
        result = (
          <>
            <pre className="terminal-matrix" aria-label="Decorative Matrix code">{"01 10 01 11 00 01 10 01\n10 01 11 00 10 11 01 10\n11 00 10 01 01 10 11 00\n00 11 01 10 11 00 10 01"}</pre>
            <p className="terminal-muted">Wake up… the projects have you.</p>
            <Next items={["projects", "theme amber"]} onRun={run} />
          </>
        );
        break;
      case "hack":
        result = (
          <>
            {`[SIMULATION] Running portfolio diagnostics...\n[ OK ] Clean, maintainable code\n[ OK ] Problem-solving module online\n[ OK ] ${projects.length} projects ready to explore\n[ OK ] Team player, eager to learn\nAccess granted. Welcome to Worachat's portfolio.`}
            <Next items={["projects", "about"]} onRun={run} />
          </>
        );
        break;
      default: {
        const chosen = command.slice(6);
        if (command.startsWith("theme ") && Object.hasOwn(themes, chosen)) {
          setTheme(chosen as keyof typeof themes);
          const others = Object.keys(themes).filter((name) => name !== chosen);
          result = (
            <>
              Theme changed to {chosen}.
              <Next items={others.map((name) => `theme ${name}`)} onRun={run} />
            </>
          );
        } else {
          result = (
            <>
              Command not found: {command}
              <Next label="Try →" items={["help", "about", "projects"]} onRun={run} />
            </>
          );
        }
      }
    }
    setEntries((previous) => [...previous.slice(-49), { id: nextId.current++, command, output: result }]);
    if (fromKeyboard) input.current?.focus();
  }

  return (
    <>
      <button ref={launcher} style={process.env.NODE_ENV === "development" ? { bottom: 80 } : undefined} className="terminal-launcher" aria-label="Open portfolio terminal" aria-haspopup="dialog" onClick={open}><Terminal size={22} /></button>
      <dialog ref={dialog} className="portfolio-terminal" aria-labelledby="terminal-title" data-lenis-prevent style={{ borderColor: `${themes[theme]}55`, color: themes[theme], "--terminal-accent": themes[theme] } as CSSProperties} onClose={() => launcher.current?.focus()} onClick={(event) => { if (event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close(); } }}>
        <div className="terminal-window">
          <header className="terminal-header">
            <div className="terminal-dots" aria-hidden="true"><i /><i /><i /></div>
            <Terminal size={15} aria-hidden="true" /><h2 id="terminal-title">Portfolio Terminal</h2>
            <span className="terminal-theme">theme: {theme}</span>
            <button onClick={close} aria-label="Close terminal"><X size={16} /></button>
          </header>
          <nav className="terminal-quick" aria-label="Quick commands">
            <span className="terminal-quick-label" aria-hidden="true"><b className="click">Click to run</b><b className="tap">Tap to run</b></span>
            {quickCommands.map((command) => (
              <button key={command} type="button" aria-pressed={lastCommand === command} onClick={() => execute(command)}>
                {command}
              </button>
            ))}
          </nav>
          <div className="terminal-output" ref={output} data-lenis-prevent>
            {showWelcome ? (
              <div className="terminal-banner">
                <pre aria-hidden="true">{`██╗    ██╗██████╗
██║    ██║██╔══██╗
██║ █╗ ██║██████╔╝
██║███╗██║██╔═══╝
╚███╔███╔╝██║
 ╚══╝╚══╝ ╚═╝`}</pre>
                <p className="terminal-banner-title">WORACHAT PARANYA <span>● ONLINE</span></p>
                <p className="terminal-banner-intro">
                  Welcome! This is an interactive version of my portfolio.
                  <br />
                  <strong>No typing needed:</strong> click any command below, or type it in the prompt.
                </p>
                <p className="terminal-heading">Start here</p>
                <CommandList items={mainCommands} onRun={run} />
                <p className="terminal-heading">Just for fun</p>
                <CommandList items={funCommands} onRun={run} />
              </div>
            ) : entries.length === 0 ? (
              <p className="terminal-muted">Screen cleared. Pick a command above, or <Run name="help" onRun={run} />.</p>
            ) : null}
            <div role="log" aria-live="polite" aria-relevant="additions">{entries.map((entry) => <div key={entry.id} className="terminal-entry"><p className="terminal-prompt-line">guest@worachat.dev:~$ <span>{entry.command}</span></p><div className="terminal-result">{entry.output}</div></div>)}</div>
          </div>
          <form className="terminal-input" onSubmit={(event) => { event.preventDefault(); execute(value, true); }}>
            <label htmlFor="terminal-command">guest@worachat.dev:~$</label>
            <input ref={input} id="terminal-command" value={value} maxLength={200} onChange={(event) => { setValue(event.target.value); setHistoryIndex(-1); }} placeholder="Type a command, e.g. about" autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go" onKeyDown={(event) => {
              if (event.key === "Tab" && value.trim()) {
                const matches = commands.filter((command) => command.startsWith(value.trim().toLowerCase()));
                if (matches.length === 1) { event.preventDefault(); setValue(matches[0]); }
              }
              if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                event.preventDefault();
                const index = event.key === "ArrowUp" ? (historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1)) : (historyIndex < 0 || historyIndex >= history.length - 1 ? -1 : historyIndex + 1);
                setHistoryIndex(index);
                setValue(history[index] ?? "");
              }
            }} />
            <button type="submit" aria-label="Run command">↵</button>
          </form>
        </div>
      </dialog>
    </>
  );
}
