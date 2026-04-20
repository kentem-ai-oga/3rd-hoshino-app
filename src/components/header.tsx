"use client";

import { LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { type User } from "@supabase/supabase-js";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { BRAND, NAV_COPY } from "@/constants/copy";
import { ROUTES } from "@/constants";

const navLinks = [
  { name: NAV_COPY.home, href: ROUTES.HOME },
  { name: NAV_COPY.listings, href: ROUTES.LISTINGS },
] as const;

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const getSupabase = useCallback(() => {
    if (!supabaseRef.current) {
      supabaseRef.current = createClient();
    }
    return supabaseRef.current;
  }, []);

  useEffect(() => {
    const supabase = getSupabase();

    const loadSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
    };
    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [getSupabase]);

  const handleSignOut = async () => {
    const supabase = getSupabase();
    await supabase.auth.signOut();
    router.push(ROUTES.HOME);
    router.refresh();
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const toggleMobileMenu = () => setMobileMenuOpen((previous) => !previous);

  const displayName =
    user?.user_metadata?.full_name ?? user?.email ?? NAV_COPY.dashboard;
  const avatarUrl = user?.user_metadata?.avatar_url ?? "";
  const initial = displayName.charAt(0);

  return (
    <header className="sticky top-0 z-1 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex h-20 items-center justify-between">
          <Link
            href={ROUTES.HOME}
            onClick={closeMobileMenu}
            className="flex items-baseline gap-3"
          >
            <span className="font-display text-2xl tracking-[0.18em] text-foreground">
              {BRAND.NAME_JA}
            </span>
            <span className="hidden font-body text-[10px] uppercase tracking-[0.5em] text-muted-foreground sm:inline">
              {BRAND.NAME_EN}
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-body text-sm tracking-[0.2em] text-foreground/75 transition-colors hover:text-primary"
              >
                {link.name}
              </Link>
            ))}

            {user ? (
              <div className="flex items-center gap-4 border-l border-border pl-6">
                <Link
                  href={ROUTES.DASHBOARD}
                  className="font-body text-sm tracking-[0.2em] text-foreground/75 transition-colors hover:text-primary"
                >
                  {NAV_COPY.dashboard}
                </Link>
                <Avatar className="h-9 w-9 border border-border">
                  <AvatarImage src={avatarUrl} alt={displayName} />
                  <AvatarFallback className="bg-muted font-display text-foreground">
                    {initial}
                  </AvatarFallback>
                </Avatar>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSignOut}
                  aria-label={NAV_COPY.logout}
                  className="text-foreground/70 hover:text-primary"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-4 border-l border-border pl-6">
                <Button
                  asChild
                  variant="ghost"
                  className="font-body tracking-[0.2em]"
                >
                  <Link href={ROUTES.LOGIN}>{NAV_COPY.login}</Link>
                </Button>
                <Button
                  asChild
                  className="rounded-none bg-primary font-body tracking-[0.2em] text-primary-foreground hover:bg-primary/90"
                >
                  <Link href={ROUTES.LOGIN}>{NAV_COPY.register}</Link>
                </Button>
              </div>
            )}
          </nav>

          <div className="flex items-center gap-3 md:hidden">
            {user && (
              <Avatar className="h-8 w-8 border border-border">
                <AvatarImage src={avatarUrl} alt={displayName} />
                <AvatarFallback className="bg-muted font-display text-xs text-foreground">
                  {initial}
                </AvatarFallback>
              </Avatar>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMobileMenu}
              aria-label={
                mobileMenuOpen ? NAV_COPY.menuClose : NAV_COPY.menuOpen
              }
              className="text-foreground/70"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-background/95 backdrop-blur-md md:hidden">
          <div className="container mx-auto space-y-1 px-4 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMobileMenu}
                className="block py-3 font-body text-sm tracking-[0.2em] text-foreground/80 transition-colors hover:text-primary"
              >
                {link.name}
              </Link>
            ))}

            {user ? (
              <div className="space-y-2 pt-2">
                <Link
                  href={ROUTES.DASHBOARD}
                  onClick={closeMobileMenu}
                  className="block py-3 font-body text-sm tracking-[0.2em] text-foreground/80 hover:text-primary"
                >
                  {NAV_COPY.dashboard}
                </Link>
                <Button
                  variant="outline"
                  onClick={handleSignOut}
                  className="w-full border-border font-body tracking-[0.2em]"
                >
                  {NAV_COPY.logout}
                </Button>
              </div>
            ) : (
              <div className="space-y-2 pt-2">
                <Button
                  asChild
                  variant="outline"
                  className="w-full border-border font-body tracking-[0.2em]"
                >
                  <Link href={ROUTES.LOGIN} onClick={closeMobileMenu}>
                    {NAV_COPY.login}
                  </Link>
                </Button>
                <Button
                  asChild
                  className="w-full bg-primary font-body tracking-[0.2em] text-primary-foreground"
                >
                  <Link href={ROUTES.LOGIN} onClick={closeMobileMenu}>
                    {NAV_COPY.register}
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
