"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { ANIMATION_DURATION_MS } from "@/constants/theme";

type Props = {
  children: string;
  className?: string;
  delaySeconds?: number;
};

const MILLISECONDS_PER_SECOND = 1000;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const NON_BREAKING_SPACE = "\u00A0";
const CHAR_ATTR = "data-split-char";

const SplitText = ({ children, className = "", delaySeconds = 0 }: Props) => {
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) {
      return;
    }
    const chars = el.querySelectorAll<HTMLElement>(`[${CHAR_ATTR}]`);
    if (chars.length === 0) {
      return;
    }
    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    if (prefersReduced) {
      gsap.set(chars, { opacity: 1, y: 0 });
      return;
    }
    gsap.set(chars, { opacity: 0, y: "1em" });
    gsap.to(chars, {
      opacity: 1,
      y: 0,
      delay: delaySeconds,
      duration:
        ANIMATION_DURATION_MS.SPLIT_TEXT_DURATION / MILLISECONDS_PER_SECOND,
      ease: "power3.out",
      stagger:
        ANIMATION_DURATION_MS.SPLIT_TEXT_STAGGER / MILLISECONDS_PER_SECOND,
    });
  }, [delaySeconds, children]);

  const glyphs = Array.from(children);

  return (
    <span ref={rootRef} className={className}>
      {glyphs.map((glyph, index) => (
        <span
          key={`${glyph}-${index}`}
          data-split-char
          className="inline-block opacity-0"
        >
          {glyph === " " ? NON_BREAKING_SPACE : glyph}
        </span>
      ))}
    </span>
  );
};

export default SplitText;
