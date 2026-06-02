"use client";

import { useEffect, useState, useMemo } from "react";
import Particles from "@tsparticles/react";
import type { ISourceOptions } from "@tsparticles/engine";

const desktopOptions: ISourceOptions = {
  fpsLimit: 60,
  particles: {
    number: { value: 80, density: { enable: true } },
    color: { value: ["#00f0ff", "#ff2d95", "#a855f7"] },
    opacity: {
      value: { min: 0.1, max: 0.5 },
      animation: { enable: true, speed: 0.3, sync: false },
    },
    size: {
      value: { min: 0.5, max: 2 },
      animation: { enable: true, speed: 0.5, sync: false },
    },
    move: {
      enable: true,
      speed: 0.3,
      direction: "none" as const,
      random: true,
      straight: false,
      outModes: { default: "out" as const },
    },
    links: {
      enable: true,
      distance: 150,
      color: "rgba(0, 240, 255, 0.15)",
      opacity: 0.3,
      width: 0.5,
    },
  },
  interactivity: {
    events: {
      onHover: {
        enable: true,
        mode: "grab",
        parallax: { enable: true, force: 30, smooth: 10 },
      },
    },
    modes: {
      grab: { distance: 180, links: { opacity: 0.6, color: "#00f0ff" } },
    },
  },
  detectRetina: true,
  smooth: true,
};

const mobileOptions: ISourceOptions = {
  ...desktopOptions,
  particles: {
    ...desktopOptions.particles,
    number: { value: 30, density: { enable: true } },
    links: {
      ...(desktopOptions.particles?.links as object),
      distance: 100,
      opacity: 0.15,
    },
  },
};

export default function ParticleBackground() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const opts = useMemo(() => (isMobile ? mobileOptions : desktopOptions), [isMobile]);

  return (
    <Particles
      id="tsparticles"
      options={opts}
      className="fixed inset-0 -z-10 pointer-events-none"
    />
  );
}
