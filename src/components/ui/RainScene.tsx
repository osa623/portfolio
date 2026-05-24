import { useEffect, useRef } from "react";
type Layer = {
  count: number;
  minDuration: number;
  maxDuration: number;
  minHeight: number;
  maxHeight: number;
  minOpacity: number;
  maxOpacity: number;
  width: number;
  blur: number;
  color: string;
  className: string;
};
const LAYERS: Layer[] = [
  {
    // background — faint, slow, tiny
    count: 90,
    minDuration: 1.4,
    maxDuration: 2.4,
    minHeight: 30,
    maxHeight: 60,
    minOpacity: 0.08,
    maxOpacity: 0.24,
    width: 1,
    blur: 0.6,
    color: "rgba(190,220,255,0.72)",
    className: "rain-bg",
  },
  {
    // mid
    count: 70,
    minDuration: 0.9,
    maxDuration: 1.4,
    minHeight: 55,
    maxHeight: 95,
    minOpacity: 0.18,
    maxOpacity: 0.42,
    width: 1.2,
    blur: 0.8,
    color: "rgba(215,235,255,0.86)",
    className: "rain-mid",
  },
  {
    // foreground — large, fast, bright
    count: 45,
    minDuration: 0.45,
    maxDuration: 0.8,
    minHeight: 90,
    maxHeight: 160,
    minOpacity: 0.35,
    maxOpacity: 0.72,
    width: 1.8,
    blur: 0.9,
    color: "rgba(225,240,255,0.95)",
    className: "rain-fg",
  },
];
const rand = (min: number, max: number) => Math.random() * (max - min) + min;
export function RainScene() {
  const rootRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Build raindrops
    const fragments: HTMLElement[] = [];
    LAYERS.forEach((layer) => {
      const wrap = document.createElement("div");
      wrap.className = `rain-layer ${layer.className}`;
      for (let i = 0; i < layer.count; i++) {
        const drop = document.createElement("span");
        const duration = rand(layer.minDuration, layer.maxDuration);
        const delay = -rand(0, duration);
        const left = rand(-10, 110); // vw, allow overflow for diagonal
        const height = rand(layer.minHeight, layer.maxHeight);
        const opacity = rand(layer.minOpacity, layer.maxOpacity);
        const windJitter = rand(-2, 2); // deg jitter per drop
        drop.className = "raindrop";
        drop.style.left = `${left}vw`;
        drop.style.height = `${height}px`;
        drop.style.width = `${layer.width}px`;
        drop.style.opacity = String(opacity);
        drop.style.filter = `blur(${layer.blur}px)`;
        drop.style.background = `linear-gradient(to bottom, transparent, ${layer.color})`;
        drop.style.animationDuration = `${duration}s`;
        drop.style.animationDelay = `${delay}s`;
        drop.style.setProperty("--wind-jitter", `${windJitter}deg`);
        wrap.appendChild(drop);
      }
      root.appendChild(wrap);
      fragments.push(wrap);
    });
    // Splash particles at bottom — recycled pool
    const splashLayer = document.createElement("div");
    splashLayer.className = "splash-layer";
    root.appendChild(splashLayer);
    fragments.push(splashLayer);
    const SPLASH_POOL = 28;
    const splashes: HTMLElement[] = [];
    for (let i = 0; i < SPLASH_POOL; i++) {
      const s = document.createElement("span");
      s.className = "splash";
      splashLayer.appendChild(s);
      splashes.push(s);
    }
    let splashIdx = 0;
    const spawnSplash = () => {
      const s = splashes[splashIdx];
      splashIdx = (splashIdx + 1) % SPLASH_POOL;
      const left = rand(0, 100);
      const scale = rand(0.6, 1.2);
      s.style.left = `${left}vw`;
      s.style.setProperty("--splash-scale", String(scale));
      // restart animation
      s.style.animation = "none";
      // force reflow
      void s.offsetWidth;
      s.style.animation = "";
    };
    const splashTimer = window.setInterval(() => {
      // spawn a couple per tick for steady rhythm
      spawnSplash();
      if (Math.random() > 0.4) spawnSplash();
    }, 90);
    // Lightning — occasional, soft, double-flash sometimes
    let lightningTimer: number;
    const scheduleLightning = () => {
      const wait = rand(7000, 18000);
      lightningTimer = window.setTimeout(() => {
        const flash = flashRef.current;
        if (flash) {
          flash.classList.remove("flash-active");
          void flash.offsetWidth;
          flash.classList.add("flash-active");
          if (Math.random() > 0.55) {
            window.setTimeout(() => {
              flash.classList.remove("flash-active");
              void flash.offsetWidth;
              flash.classList.add("flash-active");
            }, 180);
          }
        }
        scheduleLightning();
      }, wait);
    };
    scheduleLightning();
    return () => {
      window.clearInterval(splashTimer);
      window.clearTimeout(lightningTimer);
      fragments.forEach((f) => f.remove());
    };
  }, []);
  return (
    <div className="rain-scene" aria-hidden="true">
      <div className="rain-ambient" />
      <div ref={rootRef} className="rain-root" />
      <div className="rain-mist" />
      <div className="rain-mist rain-mist-2" />
      <div ref={flashRef} className="rain-lightning" />
      <div className="rain-vignette" />
    </div>
  );
}
export default RainScene;
