"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type Stage = "idle" | "pending" | "done";

const DONE_HOLD_MS = 250;
const INTERNAL_PROTOCOLS = ["http:", "https:"];

const NavigationProgress = () => {
  const pathname = usePathname();
  const [stage, setStage] = useState<Stage>("idle");

  useEffect(() => {
    if (stage !== "pending") {
      return;
    }
    setStage("done");
    const timer = window.setTimeout(() => setStage("idle"), DONE_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [pathname, stage]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented) {
        return;
      }
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const element =
        event.target instanceof Element ? event.target : null;
      const anchor = element?.closest("a");
      if (!anchor) {
        return;
      }
      if (anchor.hasAttribute("download")) {
        return;
      }
      const target = anchor.getAttribute("target");
      if (target && target !== "_self") {
        return;
      }
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      let destination: URL;
      try {
        destination = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }
      if (!INTERNAL_PROTOCOLS.includes(destination.protocol)) {
        return;
      }
      if (destination.origin !== window.location.origin) {
        return;
      }
      if (
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      ) {
        return;
      }
      setStage("pending");
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  const widthClass =
    stage === "pending" ? "w-[88%]" : stage === "done" ? "w-full" : "w-0";
  const opacityClass =
    stage === "idle" ? "opacity-0" : stage === "done" ? "opacity-0" : "opacity-100";
  const durationClass =
    stage === "pending"
      ? "duration-[1400ms]"
      : stage === "done"
        ? "duration-300"
        : "duration-0";

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-1 h-[2px] bg-washi-shu transition-all ease-out ${widthClass} ${opacityClass} ${durationClass}`}
    />
  );
};

export default NavigationProgress;
