"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import InkStamp from "@/components/ink-stamp";
import SplitText from "@/components/split-text";
import { ROUTES } from "@/constants";
import { RESERVATION_CELEBRATION_COPY } from "@/constants/copy";

const DURATION_MS = 2400;

const ReservationCelebration = () => {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsVisible(false);
      router.replace(ROUTES.DASHBOARD);
    }, DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [router]);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="fixed inset-0 z-1 flex flex-col items-center justify-center bg-washi-kinari/95 backdrop-blur-sm animate-celebration-backdrop pointer-events-none"
    >
      <InkStamp label={RESERVATION_CELEBRATION_COPY.stampLabel} />
      <div className="mt-10 font-display text-xl tracking-[0.25em] text-washi-sumi md:text-2xl">
        <SplitText delaySeconds={0.25}>
          {RESERVATION_CELEBRATION_COPY.headline}
        </SplitText>
      </div>
      <div className="shu-rule mt-8 w-40 origin-center animate-celebration-line" />
    </div>
  );
};

export default ReservationCelebration;
