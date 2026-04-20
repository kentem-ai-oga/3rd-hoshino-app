"use client";

import { useEffect, useState } from "react";
import { BRAND } from "@/constants/copy";
import { ANIMATION_DURATION_MS, STORAGE_KEYS } from "@/constants/theme";

type Stage = "shown" | "fading" | "hidden";

const PaperVeil = () => {
  const [stage, setStage] = useState<Stage>("shown");

  useEffect(() => {
    const alreadyDismissed =
      sessionStorage.getItem(STORAGE_KEYS.PAPER_VEIL_DISMISSED) === "true";
    if (alreadyDismissed) {
      setStage("hidden");
      return;
    }

    let done = false;
    const finalize = () => {
      if (done) {
        return;
      }
      done = true;
      sessionStorage.setItem(STORAGE_KEYS.PAPER_VEIL_DISMISSED, "true");
      setStage("fading");
    };

    const fontsReady = document.fonts.ready.then(() => undefined);
    const minHold = new Promise<void>((resolve) =>
      window.setTimeout(resolve, ANIMATION_DURATION_MS.VEIL_MIN_HOLD),
    );

    Promise.all([fontsReady, minHold]).then(() => {
      finalize();
    });

    return () => {
      done = true;
    };
  }, []);

  if (stage === "hidden") {
    return null;
  }

  const handleAnimationEnd = () => {
    if (stage === "fading") {
      setStage("hidden");
    }
  };

  const fadingClass = stage === "fading" ? "animate-veil-fade" : "";

  return (
    <div
      aria-hidden
      onAnimationEnd={handleAnimationEnd}
      className={`fixed inset-0 z-1 flex items-center justify-center washi-texture ${fadingClass}`}
    >
      <div className="relative flex flex-col items-center justify-center gap-10 pointer-events-none">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <span className="block h-3 w-3 rounded-full bg-washi-sumi animate-veil-inkling" />
        </div>
        <span className="font-display text-2xl tracking-[0.35em] text-washi-sumi/80">
          {BRAND.NAME_JA}
        </span>
      </div>
    </div>
  );
};

export default PaperVeil;
