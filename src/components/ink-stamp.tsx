"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { ANIMATION_DURATION_MS } from "@/constants/theme";

type Props = {
  label: string;
  className?: string;
  delaySeconds?: number;
};

const MILLISECONDS_PER_SECOND = 1000;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const IMPRINT_SCALE_FROM = 1.4;
const IMPRINT_ROTATE_FROM = -8;

const InkStamp = ({ label, className = "", delaySeconds = 0 }: Props) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    if (prefersReduced) {
      gsap.set(el, { scale: 1, rotate: 0, opacity: 1 });
      return;
    }
    gsap.set(el, {
      scale: IMPRINT_SCALE_FROM,
      rotate: IMPRINT_ROTATE_FROM,
      opacity: 0,
    });
    gsap.to(el, {
      scale: 1,
      rotate: 0,
      opacity: 1,
      delay: delaySeconds,
      duration:
        ANIMATION_DURATION_MS.STAMP_IMPRINT / MILLISECONDS_PER_SECOND,
      ease: "back.out(1.6)",
    });
  }, [delaySeconds]);

  return (
    <span
      ref={ref}
      aria-hidden
      className={`inline-flex items-center justify-center opacity-0 ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        className="h-16 w-16"
      >
        <rect
          x="6"
          y="6"
          width="88"
          height="88"
          fill="none"
          stroke="var(--washi-shu)"
          strokeWidth="5"
        />
        <text
          x="50%"
          y="58%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="var(--font-shippori), serif"
          fontSize="48"
          fontWeight="700"
          fill="var(--washi-shu)"
        >
          {label}
        </text>
      </svg>
    </span>
  );
};

export default InkStamp;
