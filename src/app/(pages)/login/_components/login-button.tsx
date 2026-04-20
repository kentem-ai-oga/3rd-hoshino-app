"use client";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { LOGIN_COPY } from "@/constants/copy";

const OAUTH_CALLBACK_PATH = "/auth/callback";

type Props = {
  nextPath: string;
};

const buildRedirectTo = (nextPath: string): string => {
  const base = `${window.location.origin}${OAUTH_CALLBACK_PATH}`;
  if (!nextPath) {
    return base;
  }
  return `${base}?next=${encodeURIComponent(nextPath)}`;
};

const LoginButton = ({ nextPath }: Props) => {
  const handleGoogleLogin = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: buildRedirectTo(nextPath),
      },
    });
  };

  return (
    <Button
      onClick={handleGoogleLogin}
      className="w-full rounded-none bg-primary py-6 font-body text-sm tracking-[0.3em] text-primary-foreground hover:bg-primary/90"
    >
      {LOGIN_COPY.googleCta}
    </Button>
  );
};

export default LoginButton;
