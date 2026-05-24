import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import Lenis from "lenis";
import { ChevronDown, ArrowUpRight, Mail, Phone, Moon, Sun, MapPin, GraduationCap, Briefcase, Code2, Quote, FileText, Volume2, VolumeX } from "lucide-react";

const Github = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const Linkedin = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);
import heroMountains from "@/assets/hero-mountains.jpg";
import portrait from "@/assets/portrait.png";
import rainSound from "@/assets/rain.mp3";
import umbrellaSound from "@/assets/Umbrella.mp3";
import { cn } from "@/lib/utils";
import RainScene from "@/components/ui/RainScene";

const NAME = "Osanda Hirushaka";

type Sub = {
  label: string;
  caption?: string;
  description?: string;
  techStack?: string[];
  links?: { label: string; url: string }[];
  children?: Sub[];
};
type Section = { num: string; title: string; sub: string; branches: Sub[]; leftWidget?: React.ReactNode };

/* ─── Magnetic hover wrapper ─── */
function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMouse = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * strength);
    y.set((e.clientY - cy) * strength);
  }, [x, y, strength]);

  const reset = useCallback(() => { x.set(0); y.set(0); }, [x, y]);

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      transition={{ type: "spring", stiffness: 250, damping: 15 }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Dark mode hook ─── */
function useDarkMode(): [boolean, () => void] {
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  return [dark, () => setDark((d) => !d)];
}

type MusicVoice = {
  oscillator?: OscillatorNode;
  gain: GainNode;
  filter?: BiquadFilterNode;
  noiseSource?: AudioBufferSourceNode;
};

type ThemeMusic = {
  output: GainNode;
  voices: MusicVoice[];
};

function createNoiseBuffer(context: AudioContext) {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < data.length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  return buffer;
}

function createThemeMusic(context: AudioContext, mode: "light" | "dark") {
  const output = context.createGain();
  const voices: MusicVoice[] = [];
  output.gain.value = 0;
  output.connect(context.destination);

  const addTone = (frequency: number, type: OscillatorType, volume: number, detune = 0) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    oscillator.detune.value = detune;
    gain.gain.value = volume;
    oscillator.connect(gain);
    gain.connect(output);
    oscillator.start();
    voices.push({ oscillator, gain });
  };

  if (mode === "light") {
    addTone(261.63, "sine", 0.035);
    addTone(329.63, "triangle", 0.022, 5);
    addTone(392, "sine", 0.018, -4);
    addTone(523.25, "sine", 0.012, 8);
  } else {
    addTone(110, "sine", 0.035);
    addTone(146.83, "triangle", 0.022, -6);
    addTone(220, "sine", 0.014, 4);

    const noiseSource = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    noiseSource.buffer = createNoiseBuffer(context);
    noiseSource.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = 780;
    gain.gain.value = 0.018;
    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(output);
    noiseSource.start();
    voices.push({ noiseSource, filter, gain });
  }

  voices.forEach((voice, index) => {
    const lfo = context.createOscillator();
    const lfoGain = context.createGain();
    const baseGain = voice.gain.gain.value;

    lfo.frequency.value = mode === "light" ? 0.045 + index * 0.012 : 0.025 + index * 0.008;
    lfoGain.gain.value = baseGain * 0.35;
    voice.gain.gain.value = baseGain * 0.75;
    lfo.connect(lfoGain);
    lfoGain.connect(voice.gain.gain);
    lfo.start();
    voices.push({ oscillator: lfo, gain: lfoGain });
  });

  return { output, voices };
}

function useThemeMusic(dark: boolean, heroInView: boolean) {
  const contextRef = useRef<AudioContext | null>(null);
  const musicRef = useRef<{ light: ThemeMusic } | null>(null);
  const rainAudioRef = useRef<HTMLAudioElement | null>(null);
  const umbrellaAudioRef = useRef<HTMLAudioElement | null>(null);
  const rainFadeFrameRef = useRef<number | null>(null);
  const umbrellaFadeFrameRef = useRef<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);

  const ensureMusic = useCallback(() => {
    if (typeof window === "undefined") return null;

    // @ts-expect-error webkitAudioContext is present in older Safari.
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return { rainAudio: rainAudioRef.current, umbrellaAudio: umbrellaAudioRef.current };

    if (!contextRef.current) {
      const context = new AudioContextConstructor();
      contextRef.current = context;
      musicRef.current = {
        light: createThemeMusic(context, "light"),
      };
    }

    if (!rainAudioRef.current) {
      const rainAudio = new Audio(rainSound);
      rainAudio.loop = true;
      rainAudio.preload = "auto";
      rainAudio.volume = 0;
      rainAudioRef.current = rainAudio;
    }

    if (!umbrellaAudioRef.current) {
      const umbrellaAudio = new Audio(umbrellaSound);
      umbrellaAudio.loop = true;
      umbrellaAudio.preload = "auto";
      umbrellaAudio.volume = 0;
      umbrellaAudioRef.current = umbrellaAudio;
    }

    contextRef.current.resume();
    setReady(true);
    return { rainAudio: rainAudioRef.current, umbrellaAudio: umbrellaAudioRef.current };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    ensureMusic();

    const unlock = () => {
      const audio = ensureMusic();
      if (dark && !muted) {
        audio?.rainAudio?.play().catch(() => undefined);
        audio?.umbrellaAudio?.play().catch(() => undefined);
      }
    };

    unlock();

    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("touchstart", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [dark, ensureMusic, heroInView, muted]);

  useEffect(() => {
    localStorage.setItem("music-muted", String(muted));
  }, [muted]);

  useEffect(() => {
    const context = contextRef.current;
    const music = musicRef.current;
    if (!context || !music) return;

    const now = context.currentTime;
    const activeVolume = muted || dark ? 0 : 0.2;
    const rainAudio = rainAudioRef.current;
    const umbrellaAudio = umbrellaAudioRef.current;

    music.light.output.gain.cancelScheduledValues(now);
    music.light.output.gain.linearRampToValueAtTime(activeVolume, now + 0.9);

    if (!rainAudio || !umbrellaAudio) return;

    const fadeDuration = 900;
    const shouldKeepDarkAudioPlaying = dark && !muted;

    const fadeAudio = (
      audio: HTMLAudioElement,
      frameRef: React.MutableRefObject<number | null>,
      targetVolume: number,
      shouldKeepPlaying: boolean,
    ) => {
      const fadeStartVolume = audio.volume;
      const fadeStartTime = performance.now();

      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }

      audio.muted = muted;

      if (shouldKeepPlaying) {
        audio.play().catch(() => undefined);
      }

      const fade = (time: number) => {
        const progress = Math.min((time - fadeStartTime) / fadeDuration, 1);
        audio.volume = fadeStartVolume + (targetVolume - fadeStartVolume) * progress;

        if (progress < 1) {
          frameRef.current = requestAnimationFrame(fade);
          return;
        }

        audio.volume = targetVolume;
        frameRef.current = null;

        if (!shouldKeepPlaying) {
          audio.pause();
        }
      };

      frameRef.current = requestAnimationFrame(fade);
    };

    fadeAudio(rainAudio, rainFadeFrameRef, shouldKeepDarkAudioPlaying ? (heroInView ? 0.55 : 0.08) : 0, shouldKeepDarkAudioPlaying);
    fadeAudio(umbrellaAudio, umbrellaFadeFrameRef, shouldKeepDarkAudioPlaying ? (heroInView ? 0.3 : 0.6) : 0, shouldKeepDarkAudioPlaying);
  }, [dark, heroInView, muted, ready]);

  useEffect(() => {
    return () => {
      const context = contextRef.current;
      const music = musicRef.current;
      if (!context || !music) return;

      music.light.voices.forEach((voice) => {
        voice.oscillator?.stop();
        voice.noiseSource?.stop();
      });
      if (rainFadeFrameRef.current !== null) {
        cancelAnimationFrame(rainFadeFrameRef.current);
      }
      if (umbrellaFadeFrameRef.current !== null) {
        cancelAnimationFrame(umbrellaFadeFrameRef.current);
      }
      rainAudioRef.current?.pause();
      umbrellaAudioRef.current?.pause();
      context.close();
    };
  }, []);

  const toggleMuted = useCallback(() => {
    ensureMusic();
    setMuted((value) => !value);
  }, [ensureMusic]);

  return { muted, toggleMuted };
}

/* ─── Data ─── */
const SECTIONS_DATA: Omit<Section, "leftWidget">[] = [
  {
    num: "01",
    title: "About Me",
    sub: "Professional Summary",
    branches: [
      {
        label: "Professional Summary",
        caption: "Software Engineering Undergraduate",
        description: "I'm a final year undergraduate at SLIIT (Sri Lanka Institute of Information Technology), specializing in Software Engineering. Focused on designing and building scalable software systems with strong analytical, problem-solving, and system design skills. Experienced in applying engineering principles to real-world problems across full-stack development, data pipelines, and automation."
      },
      {
        label: "Core Philosophy",
        caption: "Real world application",
        description: "I focus on bridging the gap between rigorous software engineering principles and real-world execution. Combining high-performance backends, clean frontend architecture, and responsive user designs to build software that is both elegant and durable."
      },
      {
        label: "Current Focus",
        caption: "Right Now, Im Thinking of ,",
        description: "Actively exploring AI/ML-powered applications, scalable cloud-native systems, and high-performance modern web technologies. Passionate about turning complex business ideas into practical, solution-driven software products while building production-grade tools that create real impact for real users.."
      }
    ]
  },
  {
    num: "02",
    title: "My Projects",
    sub: "Selected work & applications",
    branches: [
      {
        label: "Featured Projects",
        children: [
          {
            label: "Intelligence Business Analysis Platform For Srilankan PLC Companies",
            caption: "Web and Mobile Platform — React-Native, Python, TypeScript, Tailwind CSS, Redis, Postgres, MongoDB",
            description: "Designing and engineering a hybrid platform for aggregating, extracting, and analyzing company data from financial reports. Focused on validating critical financial metrics, performing advanced calculations, identifying patterns, predicting potential risks, and delivering data-driven insights through scalable and intelligent analysis systems.",
            techStack: ["Next.js 14", "Python", "TypeScript", "Tailwind CSS", "Redis", "Postgres", "MongoDB"],
            links: [{ label: "Source Code", url: "https://github.com/osanda" }]
          },
          {
            label: "Stock Market Exchange Prediction Application",
            caption: "Web Platform — Next.js 14, TypeScript, Tailwind CSS",
            description: "Designing and engineering a web platform for aggregating and analyzing stock market data, focusing on predictive modeling and automated fundamental analysis. Built real-time stock metrics visualizations, financial ratio calculations, valuation engines, and a backend supporting user accounts and Multi-Factor Authentication (MFA).",
            techStack: ["Next.js 14", "Python", "TypeScript", "Tailwind CSS", "Redis", "Postgres", "MongoDB"],
            links: [{ label: "Source Code", url: "https://github.com/osanda" }]
          },
          {
            label: "Stock Annual/Quarter Report Data Extraction System",
            caption: "Web App — Python, React.js, TailwindCSS",
            description: "End-to-end automated system for extracting, validating, and structuring financial data from complex Annual PDF reports. Employs table extractors and Tesseract OCR integrated with LLMs (OpenAI/Anthropic) to digitize and audit reports, leveraging a custom validation layer utilizing confidence scores to achieve >75% accuracy.",
            techStack: ["Python", "React.js", "TailwindCSS", "Tesseract OCR", "LLMs"],
            links: [{ label: "Source Code", url: "https://github.com/osanda" }]
          },
          {
            label: "Turboss Web Application",
            caption: "Automobile Industry — Next.js, Tailwind CSS",
            description: "Designed and developed Turboss, an interactive web platform for the automobile industry, emphasizing speed, accessibility, clean design, and immersive animations to drive user engagement.",
            techStack: ["Next.js", "Tailwind CSS"],
            links: [
              { label: "Source Code", url: "https://github.com/osanda" },
              { label: "Live Site", url: "https://turboss.works" }
            ]
          },
          {
            label: "Baos Wheels",
            caption: "Automotive Platform — React.js, Tailwind CSS, MongoDB, Firebase",
            description: "A next-generation automotive content platform built for Sri Lanka's car enthusiast community. Integrates complete user management, detailed car reviews, structured automotive analysis, and articles.",
            techStack: ["React.js", "Tailwind CSS", "MongoDB", "Firebase"],
            links: [
              { label: "Source Code", url: "https://github.com/osanda" },
              { label: "Live Site", url: "https://baoswheels.com" }
            ]
          },
          {
            label: "Robotics Simulation Framework (Gazebo)",
            caption: "Robotics — Python, C++, ROS, ROS2, Linux",
            description: "Designed and configured simulated robot models (kinematics, joint parameters, and sensors) inside the Gazebo simulator to validate motion and control feedback loops before deployment.",
            techStack: ["Python", "C++", "ROS", "ROS2", "Linux", "Gazebo"],
            links: [{ label: "Source Code", url: "https://github.com/osanda" }]
          },
        {
          label: "AI-Powered Semantic Matching & Data Modeling Engine - FINDASSURE",
          caption: "AI / Data Intelligence Platform - Python, Anthropic, FAISS INDEX, SBERT",
          description:
            "Designed and developed an AI-powered semantic matching and data modeling engine focused on intelligent entity mapping, similarity detection, and structured data analysis. Implemented scalable processing pipelines, contextual matching algorithms, and adaptive data relationships to improve accuracy, automation, and decision-making across complex datasets.",
          techStack: [
            "Python",
            "FastAPI",
            "Anthropic",
            "MongoDB",
            "Machine Learning"
          ],
          links: [
            {
              label: "Source Code",
              url: "https://github.com/osa623"
            }
          ]
        },
          {
            label: "Pixel Plaza Interactive Shopping App",
            caption: "Web App — MERN Stack, Tailwind CSS",
            description: "Developed an interactive e-commerce shopping web application allowing users to explore and purchase products using a map-based user interface.",
            techStack: ["MERN Stack", "Express.js", "React.js", "Node.js", "Tailwind CSS"],
            links: [{ label: "Source Code", url: "https://github.com/osa623" }]
          },
          {
          label: "SensGrid - Enterprise Content Management Platform",
          caption: "Web Platform / Enterprise Management System",
          description:
            "Designed and developed a scalable web-based content management platform for Srilanka Telecome - Digital Lab, enabling administrators to efficiently manage, organize, and distribute digital content through a centralized system. Focused on building responsive user interfaces, secure backend services, real-time data handling, and optimized system performance using modern full-stack technologies and containerized deployment workflows.",
          techStack: [
            "TypeScript",
            "React.js",
            "Tailwind CSS",
            "Node.js",
            "Express.js",
            "MongoDB",
            "Docker",
            "EmailJS",
            "REST API",
            "Git",
            "JWT Authentication"
          ],
          links: [
            {
              label: "Source Code",
              url: "https://github.com/osa623"
            }
          ]
        }
        ]
      }
    ]
  },
  {
    num: "03",
    title: "My Skills",
    sub: "Technical & professional capabilities",
    branches: [
      {
        label: "Technical Skills",
        caption: "Languages & Frameworks",
        description: "• Programming Languages: C, C++, Java, JavaScript, Python, Solidity\n• Web Technologies: HTML, CSS, jQuery\n• Frameworks & Libraries: React.js, Next.js, Express.js, .NET, Java Collections\n• Databases & Cloud: MongoDB, Firebase, Supabase, MySQL\n• Tools & Platforms: Node.js, Git, GitHub, Docker, VS Code, Antigravity\n• Blockchain: Solidity Smart Contracts"
      },
      {
        label: "Soft Skills",
        caption: "Collaboration & Execution",
        description: "Problem Solving, Self-Learning, Communication, Adaptability, Team Working, Critical Thinking, Creativity."
      },
      {
        label: "Creative Designing Tools",
        caption: "Design & Animation",
        description: "Adobe Photoshop, After Effects, Adobe Illustrator, Premiere Pro, and Blender."
      },
      {
        label: "Interests & Content",
        caption: "Auto Systems & Media",
        description: "Social Media Content Creation, Presenting, Video Editing, and Self Learning in Automotive Systems and Business Related Concepts"
      }
    ]
  },
  {
    num: "04",
    title: "Tech Stack",
    sub: "Technologies I work with",
   branches: [
  {
    label: "Programming Languages",
    techStack: [
      "C",
      "C++",
      "Java",
      "C#",
      "JavaScript",
      "TypeScript",
      "Python",
      "Go",
      "PHP",
      "Kotlin",
      "Dart",
      "Bash",
      "Solidity"
    ]
  },
  {
    label: "Web & Frameworks",
    techStack: [
      "React.js",
      "Next.js",
      "Vue.js",
      "Nuxt.js",
      "Angular",
      "Express.js",
      "NestJS",
      "Node.js",
      ".NET",
      "ASP.NET Core",
      "Laravel",
      "Django",
      "Flask",
      "Spring Boot",
      "Tailwind CSS",
      "Bootstrap",
      "Material UI",
      "HTML",
      "CSS",
      "SASS",
      "jQuery"
    ]
  },
  {
    label: "Databases & Tools",
    techStack: [
      "MongoDB",
      "PostgreSQL",
      "MySQL",
      "SQLite",
      "Firebase",
      "Supabase",
      "Redis",
      "GraphQL",
      "REST API",
      "Git",
      "GitHub",
      "GitLab",
      "Docker",
      "Kubernetes",
      "NGINX",
      "Vercel",
      "Netlify",
      "AWS",
      "Azure",
      "Google Cloud",
      "Linux",
      "Postman",
      "Figma",
      "CI/CD"
    ]
  },
  {
    label: "AI / Data / Blockchain",
    techStack: [
      "TensorFlow",
      "PyTorch",
      "OpenCV",
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "OpenAI API",
      "Deep Learning",
      "Data Analysis",
      "Web3.js",
      "Ethers.js",
      "Hardhat",
      "Truffle",
    ]
  }
]
  },
  {
    num: "05",
    title: "Testimonials",
    sub: "Client & community feedback",
    branches: [
      {
        label: "Turboss Automobile Platform Review",
        caption: "High-Performance Interactive Web App",
        description: "\"he developed Turboss with an outstanding focus on accessibility, modern aesthetics, and performance. The user experience is smooth and perfectly aligned with industry needs.\""
      },
      {
        label: "Baos Wheels Community Response",
        caption: "Automotive Content Space",
        description: "\"The car reviews and automotive portal built by Osanda has revitalized our local car enthusiast community. Excellent implementation of database syncing and user interfaces.\""
      }
    ]
  },
  {
    num: "06",
    title: "Education & Positions",
    sub: "Academic milestones & roles",
    branches: [
      {
        label: "Education",
        children: [
          {
            label: "Sri Lanka Institute of Information Technology (SLIIT)",
            caption: "Bachelor of Information Technology in Software Engineering (2022 - Present)",
            description: "Specializing in Software Engineering in my fourth/final year."
          },
          {
            label: "Advanced Level - Physical Science",
            caption: "Secondary Education (Completed 2021)",
            description: "Completed A/L exams with Combined Mathematics (C), Chemistry (C), Physics (C) and General English (A)"
          }
        ]
      },
      {
        label: "Positions of Responsibility",
        children: [
          {
            label: "Graphic Designer and Video Editor - Leo Club of SLIIT",
            caption: "Design Panel Member (2023 - 2024)",
            description: "Produced high-quality flyers, posters, marketing graphics, and custom video content for various Leo Club community projects."
          }
        ]
      }
    ]
  },
  {
    num: "07",
    title: "Contact Me",
    sub: "Let's connect",
    branches: [
      {
        label: "Direct Details",
        caption: "Email & Phone",
        description: "Email: osandam23@gmail.com\nPhone: +94-716324776",
        links: [
          { label: "Email Me", url: "mailto:osandam23@gmail.com" },
          { label: "Call Me", url: "tel:+94716324776" }
        ]
      },
      {
        label: "Social Hubs",
        caption: "Professional Networks",
        links: [
          { label: "GitHub Profile", url: "https://github.com/osa623" },
          { label: "LinkedIn Profile", url: "https://linkedin.com/in/osanda" }
        ]
      },
      {
        label: "Active Web Properties",
        caption: "Live Portals",
        links: [
          { label: "baoswheels.com", url: "https://baos-wheels-2-0.vercel.app/" },
          { label: "turboss.works", url: "https://turboss.works" },
          { label: "buyzonlabs.page", url: "https://buyzonlabs.page" }
        ]
      }
    ]
  }
];

/* ─── Left-column widget components ─── */

function AboutWidget() {
  const stats = [
    { icon: <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.5} />, label: "Status", value: "Final Year - Undergraduate" },
    { icon: <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />, label: "Location", value: "Colombo,Sri Lanka" },
    { icon: <Briefcase className="h-3.5 w-3.5" strokeWidth={1.5} />, label: "Focus", value: "Software Engineering , Custom AI/ML Development" },
    { icon: <Code2 className="h-3.5 w-3.5" strokeWidth={1.5} />, label: "StartUps", value: "BaosWheels | BuyZonlabs [Co] " }
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="mt-6"
    >
      <div className="grid grid-cols-2 gap-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
            className="flex items-center gap-2.5 rounded-sm border border-foreground/8 bg-foreground/[0.02] px-3 py-2.5 group hover:bg-foreground/[0.05] transition-all duration-300"
          >
            <span className="text-foreground/40 group-hover:text-foreground/70 transition-colors">{s.icon}</span>
            <div>
              <div className="text-[11px] tracking-luxe uppercase text-foreground/40">{s.label}</div>
              <div className="text-[15px] font-serif text-foreground/80">{s.value}</div>
            </div>
          </motion.div>
        ))}
      </div>
       <motion.div

            className="flex items-center gap-2.5 my-2 rounded-sm border border-foreground/8 bg-foreground/[0.02] px-3 py-2.5 group hover:bg-foreground/[0.05] transition-all duration-300"
          >
            <div className="flex">
            <Code2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            <div className="text-[11px] px-3 text-nowrap tracking-luxe uppercase text-foreground/40">Software Projects</div>
            <div className="px-3">
              <div className="text-[11px] tracking-luxe text-red-500 uppercase text-foreground/40">Completed</div>
              <div className="text-[15px] font-serif text-foreground/80">40+ Projects</div>
            </div>
            </div>
            <div className="flex">
            
            <div>
              <div className="text-[11px] text-green-500 tracking-luxe uppercase text-foreground/40">Active</div>
              <div className="text-[15px] font-serif text-foreground/80">3 Projects</div>
            </div>
            </div>
      </motion.div>
       <motion.div

            className="flex items-center gap-2.5 my-2 rounded-sm border border-foreground/8 bg-foreground/[0.02] px-3 py-2.5 group hover:bg-foreground/[0.05] transition-all duration-300"
          >
            <div className="flex">
            <Code2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            <div className="text-[11px] px-3 text-nowrap tracking-luxe uppercase text-foreground/40">Social Media Projects</div>
            <div className="px-3">
              <div className="text-[11px] tracking-luxe text-red-500 uppercase text-foreground/40">Completed</div>
              <div className="text-[15px] font-serif text-foreground/80">200+ Projects</div>
            </div>
            </div>
            <div className="flex">
            
    
            </div>
      </motion.div>
      <motion.div
            className="flex items-center my-2 gap-2.5 rounded-sm border border-foreground/8 bg-foreground/[0.02] px-3 py-2.5 group hover:bg-foreground/[0.05] transition-all duration-300"
          >
            <div className="flex">
            
            <div className="px-3">
              <div className="text-[15px] font-serif text-foreground/80">Apart from developing software, I am also involved in building an automotive-tech brand called Baos Wheels, along with a <span className="text-orange-500 text-xl">60,000+</span> member growing community.</div>
            </div>
            </div>
            <div className="flex">
            
    
            </div>
      </motion.div>
      <motion.div
            className="flex items-center my-2 gap-2.5 rounded-sm border cursor-pointer border-b-foreground/9 bg-foreground/[0.3] px-3 py-2.5 group hover:bg-foreground/[0.40] transition-all duration-300"
          >
            <div className="flex">   

            <div className="flex px-3">
             <div className="text-[11px] px-3 text-nowrap tracking-luxe uppercase text-foreground/40">Download Resume</div>
             <FileText className="h-3.7 w-3.7" strokeWidth={1.5} />
            </div>
            </div>
            <div className="flex">
            
    
            </div>
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="mt-4 text-[14px] font-serif italic text-foreground/45 border-l-2 border-foreground/10 pl-3"
      >
        "Engineering software that solves real problems — one commit at a time."
      </motion.p>
    </motion.div>
  );
}

function ProjectsWidget() {
  const domains = [
    { label: "FinTech", count: "4", pct: 85 },
    { label: "Automotive", count: "3", pct: 85 },
    { label: "Education", count: "4", pct: 50 },
    { label: "E-Commerce", count: "3", pct: 50 },
    { label: "Robotics", count: "2", pct: 50 },
    { label: "Others", count: "25+", pct: 50 },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="mt-6 space-y-3"
    >
      <div className="text-[11px] tracking-luxe uppercase text-foreground/40 mb-2">Project Domains</div>
      {domains.map((d, i) => (
        <div key={d.label} className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-serif text-foreground/70">{d.label}</span>
            <span className="text-[12px] tracking-wider text-foreground/40">{d.count} projects</span>
          </div>
          <div className="h-[3px] w-full bg-foreground/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 + i * 0.1, ease: "easeOut" }}
              className="h-full bg-foreground/20 rounded-full origin-left"
              style={{ width: `${d.pct}%` }}
            />
          </div>
        </div>
      ))}
    </motion.div>
  );
}

function SkillsWidget() {
  const areas = [
    { label: "Frontend", level: 98 },
    { label: "Backend", level: 95 },
    { label: "DevOps", level: 75 },
    { label: "Design", level: 98 },
    { label: "Data / ML", level: 80 },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="mt-6 space-y-3"
    >
      <div className="text-[11px] tracking-luxe uppercase text-foreground/40 mb-2">Skill Distribution</div>
      {areas.map((a, i) => (
        <div key={a.label} className="flex items-center gap-3">
          <span className="text-[14px] font-serif text-foreground/70 w-16 shrink-0">{a.label}</span>
          <div className="flex-1 h-[3px] bg-foreground/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-foreground/25 rounded-full origin-left"
              style={{ width: `${a.level}%` }}
            />
          </div>
          <span className="text-[12px] text-foreground/35 w-7 text-right">{a.level}%</span>
        </div>
      ))}
    </motion.div>
  );
}

function TechWidget() {
  const values = ["Clean Code", "Scalable Architecture", "Pixel-Perfect UI", "Test-Driven", "Performance First"];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="mt-6"
    >
      <div className="text-[11px] tracking-luxe uppercase text-foreground/40 mb-3">Engineering Values</div>
      <div className="flex flex-wrap gap-2">
        {values.map((v, i) => (
          <motion.span
            key={v}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
            className="px-2.5 py-1 text-[12px] tracking-wider uppercase border border-foreground/8 rounded-sm text-foreground/55 hover:text-foreground/80 hover:border-foreground/20 transition-all duration-300 cursor-default font-sans"
          >
            {v}
          </motion.span>
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="mt-4 text-[13px] text-foreground/35 font-serif italic"
      >
        Constantly evolving · Always shipping
      </motion.div>
    </motion.div>
  );
}

function TestimonialsWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1, delay: 0.2 }}
      className="mt-6 flex items-center justify-center"
    >
      <Quote className="h-20 w-20 text-foreground/[0.06] animate-float" strokeWidth={0.8} />
    </motion.div>
  );
}

function EducationWidget() {
  const highlights = [
    { label: "Enginner", value: "Software", sub: "1" },
    { label: "Year", value: "Final", sub: "4th Year" },
    { label: "Role", value: "Designer", sub: "Leo Club" },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="mt-6 space-y-3"
    >
      {highlights.map((h, i) => (
        <motion.div
          key={h.label}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
          className="flex items-baseline gap-3 group"
        >
          <span className="text-3xl font-serif font-medium text-foreground/70 group-hover:text-foreground transition-colors">{h.value}</span>
          <div>
            <span className="text-[12px] tracking-luxe uppercase text-foreground/35">{h.label}</span>
            <span className="text-[13px] text-foreground/45 ml-2 font-serif italic">{h.sub}</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

function ContactWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="mt-6"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="relative flex h-2 w-2">
          <span className="animate-active-pulse absolute inline-flex h-full w-full rounded-full bg-green-500/60"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500/80"></span>
        </span>
        <span className="text-[12px] tracking-luxe uppercase text-foreground/50">Available for Opportunities</span>
      </div>
      <p className="text-[14px] font-serif text-foreground/50 leading-relaxed">
        Open to internships, freelance collaborations, and full-time roles in software engineering. Let's build something impactful together.
      </p>
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="mt-4 h-px w-full bg-foreground/8 origin-left"
      />
      <div className="mt-3 flex gap-3">
        {[
          { icon: <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />, href: "mailto:osandam23@gmail.com" },
          { icon: <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />, href: "tel:+94716324776" },
          { icon: <Github className="h-3.5 w-3.5" strokeWidth={1.5} />, href: "https://github.com/osanda" },
          { icon: <Linkedin className="h-3.5 w-3.5" strokeWidth={1.5} />, href: "https://linkedin.com/in/osanda" },
        ].map((item, i) => (
          <motion.a
            key={i}
            href={item.href}
            target={item.href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            initial={{ opacity: 0, scale: 0 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.6 + i * 0.08, ease: "backOut" }}
            className="flex items-center justify-center h-8 w-8 rounded-full border border-foreground/10 text-foreground/40 hover:text-foreground hover:border-foreground/30 transition-all duration-300"
          >
            {item.icon}
          </motion.a>
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Left widget map keyed by section num ─── */
const LEFT_WIDGETS: Record<string, React.ReactNode> = {
  "01": <AboutWidget />,
  "02": <ProjectsWidget />,
  "03": <SkillsWidget />,
  "04": <TechWidget />,
  "05": <TestimonialsWidget />,
  "06": <EducationWidget />,
  "07": <ContactWidget />,
};

/* ─── Smooth scroll ─── */
function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.4, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    let id: number;
    const raf = (time: number) => {
      lenis.raf(time);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
}

/* ─── Top Bar ─── */
function TopBar({
  dark,
  muted,
  toggle,
  toggleMuted,
}: {
  dark: boolean;
  muted: boolean;
  toggle: () => void;
  toggleMuted: () => void;
}) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 flex items-center justify-between px-6 py-5 md:px-10">
      <div className="flex items-center gap-3">
        <Magnetic strength={0.2}>
          <button
            onClick={toggle}
            className="group flex items-center gap-2 rounded-full border border-foreground/15 bg-background/60 backdrop-blur-sm px-3 py-1.5 text-[12px] tracking-[0.15em] uppercase text-foreground/80 hover:bg-background transition-all duration-300 node-glow"
            aria-label="Toggle theme"
          >
            <motion.div
              initial={false}
              animate={{ rotate: dark ? 180 : 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              {dark ? <Sun className="h-3 w-3" strokeWidth={1.5} /> : <Moon className="h-3 w-3" strokeWidth={1.5} />}
            </motion.div>
            <span>{dark ? "Light" : "Dark"}</span>
          </button>
        </Magnetic>
        <Magnetic strength={0.2}>
          <button
            onClick={toggleMuted}
            className="group flex items-center gap-2 rounded-full border border-foreground/15 bg-background/60 backdrop-blur-sm px-3 py-1.5 text-[12px] tracking-[0.15em] uppercase text-foreground/80 hover:bg-background transition-all duration-300 node-glow"
            aria-label={muted ? "Unmute background music" : "Mute background music"}
          >
            {muted ? <VolumeX className="h-3 w-3" strokeWidth={1.5} /> : <Volume2 className="h-3 w-3" strokeWidth={1.5} />}
            <span>{muted ? "Muted" : "Sound"}</span>
          </button>
        </Magnetic>
      </div>
      <div className="flex items-center gap-3">
        <Magnetic strength={0.15}>
          <a
            href="https://github.com/osanda"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 rounded-full border border-foreground/15 bg-background/60 backdrop-blur-sm px-3 py-1.5 text-[12px] tracking-[0.15em] uppercase text-foreground/80 hover:bg-background transition-all duration-300"
          >
            <Github className="h-3 w-3" strokeWidth={1.5} />
            <span>github.com/osanda</span>
          </a>
        </Magnetic>
        <Magnetic strength={0.15}>
          <a
            href="https://linkedin.com/in/osanda"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 rounded-full border border-foreground/15 bg-background/60 backdrop-blur-sm px-3 py-1.5 text-[12px] tracking-[0.15em] uppercase text-foreground/80 hover:bg-background transition-all duration-300"
          >
            <Linkedin className="h-3 w-3" strokeWidth={1.5} />
            <span>linkedin.com/in/osanda</span>
          </a>
        </Magnetic>
      </div>
    </header>
  );
}

/* ─── Hero ─── */
function LightBirds() {
  return (
    <div className="light-birds" aria-hidden="true">
      <span className="bird bird-far bird-1" />
      <span className="bird bird-far bird-2" />
      <span className="bird bird-mid bird-3" />
      <span className="bird bird-mid bird-4" />
      <span className="bird bird-near bird-5" />
      <span className="bird bird-near bird-6" />
    </div>
  );
}

function Hero({
  dark,
  onVisibilityChange,
}: {
  dark: boolean;
  onVisibilityChange: (visible: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    const hero = ref.current;
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        onVisibilityChange(entry.isIntersecting);
      },
      { threshold: 0 }
    );

    observer.observe(hero);

    return () => observer.disconnect();
  }, [onVisibilityChange]);

  return (
    <section ref={ref} className="relative h-[90vh] min-h-[640px] w-full overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        <img
          src={heroMountains}
          alt=""
          className="h-full w-full object-cover opacity-70 grayscale"
        />
        {!dark && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-200/55 blur-3xl" />
            <div className="absolute right-0 top-0 h-[70%] w-[60%] bg-[radial-gradient(circle_at_75%_10%,rgba(255,244,190,0.78),rgba(255,197,86,0.24)_28%,transparent_62%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,228,129,0.34)_0%,transparent_28%,rgba(255,255,255,0.22)_43%,transparent_64%)] mix-blend-screen" />
            <div className="absolute inset-0 bg-amber-100/15 mix-blend-soft-light" />
            <LightBirds />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/10 to-background" />
      </motion.div>

      {dark && (
        <div className="absolute inset-0 z-[1]">
          <RainScene />
        </div>
      )}

      <motion.div
        style={{ opacity }}
        className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
      >
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.3 }}
          className="text-[12px] tracking-luxe uppercase text-foreground/70"
        >
          Software Engineer <span className="mx-2">•</span> Innovator<span className="mx-2">•</span> Designer<span className="mx-2">•</span> Content Creator 
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "mt-6 font-serif text-6xl md:text-8xl lg:text-[6.5rem] leading-[0.95] tracking-tight text-foreground",
            dark ? "font-medium" : "font-semibold"
          )}
        >
          {NAME}
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="mt-10 h-px w-12 bg-foreground/40 origin-center"
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 1.4 }}
          className="mt-8 max-w-md text-[17px] leading-relaxed text-foreground/80 font-serif"
        >
         Thinking about what <span className="font-bold text-foreground text-2xl">crazy</span> idea to pick next from my brain.<br />
        Always up to building something that turns the world <span className="font-bold text-foreground text-2xl">Upside Down</span>
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 1.7 }}
          className="mt-3 font-serif italic text-foreground/50 text-[16px] flex items-center gap-2"
        >
          
          
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 2.0 }}
          className="mt-2 font-serif italic text-foreground/40 text-[15px]"
        >
          Scroll down to explore
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 8, 0] }}
          transition={{
            opacity: { duration: 1, delay: 2.3 },
            y: { duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 2.3 },
          }}
          className="mt-12 text-foreground/40"
        >
          <ChevronDown strokeWidth={1} className="h-7 w-7" />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ─── SubBranch (tree node) ─── */
function SubBranch({
  sub,
  depth = 0,
  index = 0,
  parentOpen = true,
}: {
  sub: Sub;
  depth?: number;
  index?: number;
  parentOpen?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const hasChildren = !!sub.children?.length;
  const hasDetails = !!(sub.description || sub.techStack || sub.links);
  const isClickable = hasChildren || hasDetails;

  const toggleOpen = () => {
    if (isClickable) {
      setOpen(!open);
    }
  };

  return (
    <div className="relative">
      {/* Horizontal connector line from the vertical branch to this node */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: parentOpen ? 1 : 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.4, delay: 0.1 + index * 0.05, ease: "easeOut" }}
        className="absolute right-full top-[20px] h-px bg-line origin-right hidden md:block"
        style={{ width: "40px" }}
      />

      <div className="flex items-start gap-4 py-2 group">
        <div className="relative mt-2 ml-2">
          <button
            onClick={toggleOpen}
            className={cn(
              "relative block focus:outline-none",
              isClickable ? "cursor-pointer" : "cursor-default"
            )}
            aria-label={sub.label}
          >
            {/* Node dot with glow */}
            <motion.span
              initial={{ scale: 0 }}
              whileInView={{ scale: parentOpen ? 1 : 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.3, delay: 0.2 + index * 0.05, ease: "backOut" }}
              className={cn(
                "block h-2 w-2 rounded-full border border-node bg-background transition-all node-glow",
                isClickable && "group-hover:scale-125",
                open ? "bg-foreground border-foreground scale-110" : "bg-background"
              )}
            />
          </button>
        </div>

        <div className="flex-1 select-none">
          <motion.div
            onClick={toggleOpen}
            whileHover={isClickable ? { x: 3 } : undefined}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={cn(
              "font-serif text-[19px] text-foreground leading-tight inline-block",
              isClickable && "cursor-pointer hover:text-foreground/80 transition-colors"
            )}
          >
            {sub.label}
          </motion.div>

          {sub.caption && (
            <div className="font-serif italic text-[15px] text-foreground/55 mt-0.5">
              {sub.caption}
            </div>
          )}

          {isClickable && (
            <button
              onClick={toggleOpen}
              className="text-[11px] tracking-luxe uppercase text-foreground/45 mt-1 block hover:text-foreground transition-colors"
            >
              {open ? "Collapse" : hasChildren ? "Expand Tree" : "Read Details"}
            </button>
          )}

          {/* Details (Description, tech stack, links) */}
          <AnimatePresence initial={false}>
            {hasDetails && open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden pr-6 pb-2"
              >
                {sub.description && (
                  <motion.p
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="mt-2 text-[16px] text-foreground/75 leading-relaxed font-serif max-w-lg whitespace-pre-wrap"
                  >
                    {sub.description}
                  </motion.p>
                )}
                {sub.techStack && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {sub.techStack.map((tech, idx) => (
                      <motion.span
                        key={tech}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.15 + idx * 0.04 }}
                        className="px-2 py-0.5 text-[11px] tracking-wider uppercase bg-foreground/5 border border-foreground/10 text-foreground/70 rounded-sm font-sans hover:bg-foreground/10 transition-colors"
                      >
                        {tech}
                      </motion.span>
                    ))}
                  </div>
                )}
                {sub.links && (
                  <div className="flex gap-4 mt-3">
                    {sub.links.map((lnk) => (
                      <Magnetic key={lnk.label} strength={0.2}>
                        <a
                          href={lnk.url}
                          target={lnk.url.startsWith("http") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[13px] uppercase tracking-wider text-foreground/60 hover:text-foreground transition-colors font-serif border-b border-foreground/10 pb-0.5 hover:border-foreground"
                        >
                          {lnk.label} <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                        </a>
                      </Magnetic>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Recursive Children lists */}
      <AnimatePresence initial={false}>
        {hasChildren && open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden pl-10 ml-[4px]"
          >
            {/* Horizontal line from parent node to sub-vertical line */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="absolute left-0 top-[20px] h-px bg-line origin-left hidden md:block"
              style={{ width: "40px" }}
            />

            {/* Second-level vertical branch line */}
            <motion.div
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="absolute left-10 top-[20px] bottom-[20px] w-px bg-line origin-top hidden md:block"
            />

            <div className="py-2 space-y-1">
              {sub.children!.map((c, idx) => (
                <SubBranch
                  key={c.label}
                  sub={c}
                  depth={depth + 1}
                  index={idx}
                  parentOpen={open}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Section ─── */
function SectionBlock({ section }: { section: Section }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="relative pt-10 pb-12 md:pb-20">
      {/* Section Number */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="absolute top-0 left-0 text-[12px] tracking-luxe uppercase text-foreground/40 font-serif"
      >
        {section.num}
      </motion.div>

      {/* Center node on the main vertical timeline line */}
      <div className="hidden md:block absolute left-1/2 top-[60px] -translate-x-1/2 z-20">
        <motion.button
          onClick={() => setOpen(!open)}
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5, delay: 0.1, ease: "backOut" }}
          className={cn(
            "h-3 w-3 rounded-full border border-node bg-background transition-all hover:scale-150 focus:outline-none node-glow",
            open ? "bg-foreground border-foreground scale-110" : "bg-background"
          )}
        />
      </div>

      <div className="grid grid-cols-12 gap-0 items-start">
        {/* Left side: Title, subtitle, widget, and connector line */}
        <div className="col-span-12 md:col-span-6 pr-10 relative flex flex-col justify-start">
          <div className="flex items-center justify-between gap-4 h-10">
            <button
              onClick={() => setOpen(!open)}
              className="group inline-flex items-center gap-3 text-left focus:outline-none cursor-pointer"
            >
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="font-serif text-5xl md:text-5xl font-medium text-foreground tracking-tight hover:text-foreground/80 transition-colors"
              >
                {section.title}
              </motion.h2>
            </button>
            {/* Horizontal line extending from title to the center */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: open ? 1 : 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
              className="hidden md:block h-px bg-line origin-left flex-1"
            />
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-2 font-serif italic text-[16px] text-foreground/55"
          >
            {section.sub}
          </motion.p>

          {/* Left column widget */}
          {LEFT_WIDGETS[section.num]}
          {
          section.title === 'My Projects'
            ? <div className="flex hidden bg-white mt-12 w-full h-0" />
            : <div className="flex hidden bg-blue w-full h-0" />
        }
       
        </div>

        {/* Right side: Branches */}
        <div className="col-span-12 md:col-span-6 relative pl-0 md:pl-10 mt-6 md:mt-0">
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden pl-0 md:pl-10 ml-0 md:ml-[4px]"
              >
                {/* Horizontal connector from center node to the vertical branch line */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="absolute left-0 top-[20px] h-px bg-line origin-left hidden md:block"
                  style={{ width: "40px" }}
                />

                {/* Vertical branch line for this section */}
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
                  className="absolute left-10 top-[20px] bottom-[20px] w-px bg-line origin-top hidden md:block"
                />

                <div className="space-y-1">
                  {section.branches.map((b, idx) => (
                    <SubBranch
                      key={b.label}
                      sub={b}
                      index={idx}
                      parentOpen={open}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ─── Timeline ─── */
function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 30%", "end 80%"],
  });
  const scale = useSpring(scrollYProgress, { stiffness: 80, damping: 30 });

  const sections: Section[] = SECTIONS_DATA.map((s) => ({
    ...s,
    leftWidget: LEFT_WIDGETS[s.num],
  }));

  return (
    <section ref={ref} className="relative max-w-6xl mx-auto px-6 md:px-10 lg:pb-12">
      {/* Main vertical line (background) */}
      <div className="hidden md:block absolute left-1/2 top-0 bottom-32 -translate-x-1/2 w-px bg-line/50" />
      {/* Animated growng line */}
      <motion.div
        style={{ scaleY: scale }}
        className="hidden md:block absolute left-1/2 top-0 bottom-32 -translate-x-1/2 w-px bg-foreground/40 origin-top"
      />

      {sections.map((s) => (
        <SectionBlock key={s.num} section={s} />
      ))}

      {/* Portrait atf bottom */}
      <div className="relative flex flex-col items-center mt-60">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "backOut" }}
          className="h-3 w-3 rounded-full border border-node bg-background node-glow"
        />
        <motion.img
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          src={portrait}
          alt={NAME}
          loading="lazy"
          className="mt-20 w-60 md:w-96 z-40 scale-125 grayscale hover:grayscale-0 transition-all duration-700"
        />
        
        
        {/* 1st Section - large */}
        <div className="hidden lg:flex absolute md:text-[360pt] text-[560pt] blur-3xl font-stretch-100% font-light z-20 text-nowrap">
          OSANDA
        </div>
        <div className="hidden lg:flex absolute md:text-[360pt] text-[560pt] text-yellow-400 ml-3 font-serif font-light z-20 text-nowrap">
          OSANDA
        </div>
        <div className=" hidden lg:flex absolute md:text-[360pt] text-[560pt] text-yellow-400 ml-2 font-serif font-light z-20 text-nowrap">
          OSANDA
        </div>
         <div className="hidden lg:flex absolute md:text-[360pt] text-[560pt] font-extralight font-serif z-30 text-nowrap">
          OSANDA
        </div>

        
        {/* mobile- Section - large */}
        <div className="md:hidden absolute bottom-6 text-nowrap blur-3xl scale-150 text-[200pt] z-30">
          OSANDA
        </div>
         <div className="md:hidden absolute bottom-6 text-nowrap  text-yellow-400 ml-3 scale-150 text-[200pt] z-30">
          OSANDA
        </div>
         <div className="md:hidden absolute bottom-6 text-nowrap  text-yellow-400 ml-2 scale-150 text-[200pt] z-30">
          OSANDA
        </div>
        <div className="md:hidden absolute bottom-6 text-nowrap  text-white scale-150 text-[200pt] z-30">
          OSANDA
        </div>

         <div className="md:hidden absolute bottom-6 text-nowrap bottom-60 rotate-180 blur-3xl scale-150 text-[200pt] z-30">
          OSANDA
        </div>
         <div className="md:hidden absolute bottom-6 text-nowrap opacity-60 bottom-40 rotate-180  text-yellow-400 ml-3 scale-150 text-[200pt] z-30">
          OSANDA
        </div>
         <div className="md:hidden absolute bottom-6 text-nowrap opacity-60 bottom-40 rotate-180  text-yellow-400 ml-2 scale-150 text-[200pt] z-30">
          OSANDA
        </div>
        <div className="md:hidden absolute bottom-6 text-nowrap opacity-60 bottom-40 rotate-180  text-white scale-150 text-[200pt] z-30">
          OSANDA
        </div>

           <div className="md:hidden absolute  text-nowrap bottom-20 rotate-180 blur-3xl scale-150 text-[200pt] z-30">
          OSANDA
        </div>
         <div className="md:hidden absolute  text-nowrap opacity-20 bottom-76 rotate-180  text-yellow-400 ml-3 scale-150 text-[200pt] z-30">
          OSANDA
        </div>
         <div className="md:hidden absolute text-nowrap opacity-20 bottom-76 rotate-180  text-yellow-400 ml-2 scale-150 text-[200pt] z-30">
          OSANDA
        </div>
        <div className="md:hidden absolute  text-nowrap opacity-20 bottom-76 rotate-180  text-white scale-150 text-[200pt] z-30">
          OSANDA
        </div>

        {/* 2nd Section - large */}
         <div className="absolute hidden lg:flex md:text-[360pt] bottom-20 rotate-180 blur-3xl font-stretch-100% font-light z-20 text-nowrap">
          OSANDA
        </div>
        <div className="absolute hidden lg:flex md:text-[360pt] bottom-20 rotate-180  text-yellow-400 ml-3 font-serif font-extralight z-20 text-nowrap">
          OSANDA
        </div>
        <div className="absolute hidden lg:flex md:text-[360pt] bottom-20 rotate-180  text-yellow-400 ml-2 font-serif font-light z-20 text-nowrap">
          OSANDA
        </div>
         <div className="absolute hidden lg:flex md:text-[360pt] bottom-20 rotate-180 font-extralight font-serif z-30 text-nowrap">
          OSANDA
        </div>

      </div>
    </section>
  );
}

/* ─── Main ─── */
export function Portfolio() {
  useLenis();
  const [dark, toggleDark] = useDarkMode();
  const [heroInView, setHeroInView] = useState(true);
  const handleHeroVisibilityChange = useCallback((visible: boolean) => {
    setHeroInView(visible);
  }, []);
  const { muted, toggleMuted } = useThemeMusic(dark, heroInView);

  return (
    <main className="relative min-h-screen bg-background text-foreground grain vignette overflow-hidden">
      <TopBar dark={dark} muted={muted} toggle={toggleDark} toggleMuted={toggleMuted} />
      <Hero dark={dark} onVisibilityChange={handleHeroVisibilityChange} />
      <Timeline />
    </main>
  );
}
