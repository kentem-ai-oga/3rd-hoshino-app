import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

const DEFAULT_NEXT_PATH = "/";
const SANITIZE_BASE = "http://sanitize.invalid";

const sanitizeNextPath = (rawNext: string): string => {
  if (!rawNext.startsWith("/")) {
    return DEFAULT_NEXT_PATH;
  }
  try {
    const parsed = new URL(rawNext, SANITIZE_BASE);
    if (parsed.origin !== SANITIZE_BASE) {
      return DEFAULT_NEXT_PATH;
    }
    if (parsed.pathname.includes("\\")) {
      return DEFAULT_NEXT_PATH;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return DEFAULT_NEXT_PATH;
  }
};

export const GET = async (request: Request) => {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = sanitizeNextPath(searchParams.get("next") ?? DEFAULT_NEXT_PATH);

  if (code) {
    const supabase = await createServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login`);
};
