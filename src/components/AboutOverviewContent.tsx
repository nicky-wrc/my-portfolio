"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type PointerEvent } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import {
  ArrowUpRight,
  Boxes,
  Building2,
  CalendarDays,
  FileText,
  Github,
  GraduationCap,
  Instagram,
  Linkedin,
  MapPin,
  Network,
  ShieldCheck,
} from "lucide-react";
import AboutHeader from "@/components/sections/About/AboutHeader";
import { siteConfig } from "@/data/site";
import { projects } from "@/data/projects";
import { internship } from "@/data/experience";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useIntroAnimation } from "@/context/IntroAnimationContext";

const EASE = [0.22, 1, 0.36, 1] as const;

const principles = [
  {
    icon: Network,
    title: "Think in systems",
    description:
      "Clear data models and predictable APIs come first, so features stay easy to extend.",
  },
  {
    icon: Boxes,
    title: "Build end to end",
    description:
      "From interface to infrastructure: frontend, backend, database, and deployment.",
  },
  {
    icon: ShieldCheck,
    title: "Software teams can own",
    description:
      "Readable, maintainable code that the next developer can understand and continue.",
  },
];

const coreStack = [
  "TypeScript",
  "Next.js",
  "React",
  "Node.js",
  "Spring Boot",
  "Python",
  "PostgreSQL",
  "Express",
];

const socials = [
  { label: "GitHub", href: siteConfig.github.url, icon: Github },
  { label: "LinkedIn", href: siteConfig.linkedin.url, icon: Linkedin },
  { label: "Instagram", href: siteConfig.instagram.url, icon: Instagram },
];

/** Shared in-view props: plays once, waits for the intro, and is static under reduced motion. */
function useReveal(amount = 0.25) {
  const reduced = usePrefersReducedMotion();
  const { isIntroComplete } = useIntroAnimation();
  return {
    reduced,
    props: {
      initial: reduced ? (false as const) : "hidden",
      animate: reduced ? "visible" : "hidden",
      whileInView: reduced || isIntroComplete ? "visible" : "hidden",
      viewport: { once: true, amount },
    },
  };
}

const group = (stagger = 0.09, delay = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

const pop: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.85 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE },
  },
};

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = usePrefersReducedMotion();
  const { isIntroComplete } = useIntroAnimation();
  useEffect(() => {
    if (!inView || reduced || !isIntroComplete || !ref.current) return;
    const node = ref.current;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (value) => {
        node.textContent = String(Math.round(value)).padStart(2, "0");
      },
    });
    return () => controls.stop();
  }, [inView, reduced, isIntroComplete, to]);
  return <span ref={ref}>{String(to).padStart(2, "0")}</span>;
}

function Portrait() {
  const { reduced, props } = useReveal(0.3);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), {
    stiffness: 160,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), {
    stiffness: 160,
    damping: 18,
  });
  const handleMove = (event: PointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - bounds.left) / bounds.width - 0.5);
    y.set((event.clientY - bounds.top) / bounds.height - 0.5);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <motion.div
      className="about-portrait-wrap"
      onPointerMove={handleMove}
      onPointerLeave={reset}
      {...props}
    >
      <motion.figure
        className="about-portrait"
        style={{ rotateX, rotateY }}
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0% round 28px)" },
          visible: {
            clipPath: "inset(0% 0% 0% 0% round 28px)",
            transition: { duration: 1.1, ease: EASE },
          },
        }}
      >
        <motion.div
          className="about-portrait-media"
          variants={{
            hidden: { scale: 1.18 },
            visible: { scale: 1, transition: { duration: 1.4, ease: EASE } },
          }}
        >
          <Image
            src="/nicky_dev3.jpg"
            alt="Portrait of Worachat Paranya"
            fill
            sizes="(max-width: 767px) 90vw, 420px"
            className="about-portrait-img"
          />
        </motion.div>
        <figcaption className="about-status">
          <span className="about-status-dot" aria-hidden="true" />
          Open to internship opportunities
        </figcaption>
      </motion.figure>
      <motion.span
        className="about-portrait-glow"
        aria-hidden="true"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 1.2, delay: 0.6 } },
        }}
      />
    </motion.div>
  );
}

export default function AboutOverviewContent() {
  const { props } = useReveal();
  const { props: tightProps } = useReveal(0.15);
  return (
    <section id="about" className="about-section">
      <AboutHeader />

      <div
        className="about-shell"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          for (const card of event.currentTarget.querySelectorAll<HTMLElement>(
            ".about-card",
          )) {
            const bounds = card.getBoundingClientRect();
            card.style.setProperty("--glow-x", `${event.clientX - bounds.left}px`);
            card.style.setProperty("--glow-y", `${event.clientY - bounds.top}px`);
          }
        }}
      >
        {/* Intro: portrait + story */}
        <div className="about-intro">
          <Portrait />

          <motion.div className="about-copy" {...props} variants={group(0.09, 0.15)}>
            <motion.p variants={rise} className="about-eyebrow">
              <span aria-hidden="true" /> About me
            </motion.p>
            <motion.h3 variants={rise} className="about-name">
              Worachat Paranya<span>.</span>
            </motion.h3>
            <motion.p variants={rise} className="about-role">
              Backend-focused Full-Stack Developer
            </motion.p>
            <motion.p variants={rise} className="about-lead">
              I&apos;m a final-year Computer Science student at Khon Kaen
              University who turns complex requirements into software that is{" "}
              <em>understandable, maintainable, and useful.</em>
            </motion.p>
            <motion.p variants={rise} className="about-body">
              My work spans REST APIs, role-based business systems, real-time
              applications, data workflows, and computer vision.
            </motion.p>

            <motion.ul variants={rise} className="about-facts">
              <li>
                <Link href="/projects" className="about-fact about-fact-link">
                  <strong>
                    <CountUp to={projects.length} />
                    <ArrowUpRight aria-hidden="true" />
                  </strong>
                  <span>Projects built</span>
                </Link>
              </li>
              <li className="about-fact">
                <strong>
                  <GraduationCap aria-hidden="true" /> Final year
                </strong>
                <span>Computer Science · KKU</span>
              </li>
              <li className="about-fact">
                <strong>
                  <MapPin aria-hidden="true" /> Khon Kaen
                </strong>
                <span>Based in Thailand</span>
              </li>
            </motion.ul>

            <motion.div variants={rise} className="about-actions">
              <Link href="/resume" className="gradient-button">
                <FileText size={16} aria-hidden="true" /> View résumé
              </Link>
              <Link href="/#contact" className="pill-button">
                Get in touch <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <div className="about-socials">
                {socials.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon aria-hidden="true" />
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* How I build */}
        <div className="about-block">
          <motion.div className="about-block-head" {...props} variants={rise}>
            <p className="about-kicker">How I build</p>
            <h3>Principles behind my work</h3>
          </motion.div>
          <motion.ul className="about-principles" {...tightProps} variants={group(0.12)}>
            {principles.map(({ icon: Icon, title, description }, index) => (
              <motion.li key={title} variants={rise} className="about-card about-principle">
                <div className="about-principle-top">
                  <span className="about-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="about-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h4>{title}</h4>
                <p>{description}</p>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div className="about-card about-stack" {...tightProps} variants={group(0.05, 0.1)}>
            <motion.div variants={rise} className="about-stack-label">
              <p className="about-kicker">Core stack</p>
              <p>Tools I reach for most often</p>
            </motion.div>
            <ul className="about-chips">
              {coreStack.map((name) => (
                <motion.li key={name} variants={pop}>
                  {name}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Experience */}
        <motion.section
          className="about-card about-xp"
          aria-labelledby="internship-experience-title"
          {...tightProps}
          variants={group(0.1)}
        >
          <motion.header variants={rise} className="about-xp-head">
            <p className="about-kicker">Internship experience</p>
            <h3 id="internship-experience-title">{internship.role}</h3>
            <ul className="about-xp-meta">
              <li>
                <Building2 aria-hidden="true" /> {internship.company}
              </li>
              <li>
                <CalendarDays aria-hidden="true" /> {internship.period}
              </li>
            </ul>
          </motion.header>

          <ol className="about-timeline">
            {internship.highlights.map((highlight, index) => (
              <motion.li key={highlight.title} variants={rise}>
                <span className="about-timeline-marker" aria-hidden="true">
                  <motion.span
                    className="about-timeline-line"
                    variants={{
                      hidden: { scaleY: 0 },
                      visible: {
                        scaleY: 1,
                        transition: { duration: 0.9, ease: EASE, delay: 0.2 },
                      },
                    }}
                  />
                  <span className="about-timeline-dot">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>
                <div>
                  <h4>{highlight.title}</h4>
                  <p>{highlight.description}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </motion.section>
      </div>
    </section>
  );
}
