"use client";

import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  MessageSquare,
  Trophy,
  TrendingUp,
  Users,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/trajectory", label: "Trajectory", icon: TrendingUp },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/chats", label: "Chats", icon: MessageSquare },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/firms", label: "Firms", icon: Building2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { setTheme, resolvedTheme } = useTheme();
  const { isSignedIn, isLoaded } = useAuth();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex min-h-0 shrink-0 flex-col border-b border-border/40 bg-sidebar/80 backdrop-blur-xl md:sticky md:top-0 md:h-screen md:w-[220px] md:border-b-0 md:border-r md:border-border/40">
        <div className="flex h-14 flex-1 items-center gap-3 px-4 md:h-full md:flex-col md:items-stretch md:px-3 md:py-6">
          <Link
            href="/"
            className="shrink-0 px-1 text-[15px] font-semibold tracking-tight text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50 md:text-base"
          >
            coffchat
          </Link>
          <nav className="ml-auto flex gap-1 md:ml-0 md:mt-1 md:flex-1 md:flex-col md:gap-0.5">
            {nav.map(({ href, label, icon: Icon }) => {
              const primary = href === "/dashboard" || href === "/contacts";
              const active =
                href === "/dashboard"
                  ? pathname === "/dashboard"
                  : href === "/trajectory"
                    ? pathname === "/trajectory"
                    : href === "/calendar"
                      ? pathname === "/calendar"
                      : href === "/chats"
                        ? pathname === "/chats"
                    : href === "/leaderboard"
                      ? pathname === "/leaderboard"
                        : href === "/firms"
                          ? pathname === "/firms"
                          : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                    primary && !active && "font-semibold text-foreground/90",
                    active
                      ? "bg-muted text-foreground shadow-sm ring-1 ring-border/70 dark:bg-muted/80 dark:ring-border"
                      : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                  )}
                >
                  <Icon className="size-[18px] shrink-0 opacity-80" />
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="flex shrink-0 items-center gap-2 md:mt-auto md:w-full md:justify-between">
            {isLoaded && isSignedIn ? (
              <UserButton
                appearance={{
                  elements: {
                    userButtonAvatarBox: "size-8",
                  },
                }}
              />
            ) : isLoaded ? (
              <SignInButton mode="modal" forceRedirectUrl="/dashboard">
                <button
                  type="button"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-8 border-border/60 px-2 text-[12px]"
                  )}
                >
                  Sign in
                </button>
              </SignInButton>
            ) : (
              <span className="size-8 shrink-0 rounded-full bg-muted" aria-hidden />
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="relative shrink-0"
              aria-label="Toggle theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </Button>
          </div>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-8 justify-start px-2 text-muted-foreground hover:text-foreground"
            )}
          >
            Landing
          </Link>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
