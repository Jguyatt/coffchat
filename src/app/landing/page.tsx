"use client";

import { SignInButton, SignUpButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LandingContactTablePreview } from "@/components/landing/LandingContactTablePreview";
import { LandingLeaderboardPreview } from "@/components/landing/LandingLeaderboardPreview";
import { LandingLinkedInImportSection } from "@/components/landing/LandingLinkedInImportSection";
import { Reveal } from "@/components/landing/Reveal";
import { LANDING_SCHOOL_LOGOS } from "@/lib/landing-school-logos";
import { cn } from "@/lib/utils";

const linkTransition =
  "transition-colors duration-200 ease-out motion-reduce:transition-none";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-200 ease-out motion-reduce:transition-none active:scale-[0.98]";

function LandingGetStarted() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <button
        type="button"
        disabled
        className={cn(
          btnBase,
          buttonVariants({ size: "lg" }),
          "cursor-wait border-0 bg-white/80 px-8 text-zinc-500 opacity-80"
        )}
      >
        Get started
      </button>
    );
  }

  if (isSignedIn) {
    return (
      <Link
        href="/dashboard"
        className={cn(
          btnBase,
          buttonVariants({ size: "lg" }),
          "border-0 bg-white px-8 text-zinc-900 shadow-lg shadow-black/25 hover:bg-white/92 hover:shadow-md"
        )}
      >
        Get started
      </Link>
    );
  }

  return (
    <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
      <button
        type="button"
        className={cn(
          btnBase,
          buttonVariants({ size: "lg" }),
          "border-0 bg-white px-8 text-zinc-900 shadow-lg shadow-black/25 hover:bg-white/92 hover:shadow-md"
        )}
      >
        Get started
      </button>
    </SignUpButton>
  );
}

function LandingEnterApp() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <span
        className={cn(
          "absolute right-6 top-7 z-20 inline-flex items-center gap-1 text-[13px] font-medium tracking-wide text-white/35 sm:right-10 sm:top-9"
        )}
        aria-hidden
      >
        Enter app
        <ArrowRight className="size-3.5 opacity-50" />
      </span>
    );
  }

  if (isSignedIn) {
    return (
      <Link
        href="/dashboard"
        className={cn(
          linkTransition,
          "group absolute right-6 top-7 z-20 inline-flex items-center gap-1 text-[13px] font-medium tracking-wide text-white/55 hover:text-white sm:right-10 sm:top-9"
        )}
      >
        Enter app
        <ArrowRight className="size-3.5 opacity-80 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
      </Link>
    );
  }

  return (
    <SignInButton mode="modal" forceRedirectUrl="/dashboard">
      <button
        type="button"
        className={cn(
          linkTransition,
          "group absolute right-6 top-7 z-20 inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[13px] font-medium tracking-wide text-white/55 hover:text-white sm:right-10 sm:top-9"
        )}
      >
        Enter app
        <ArrowRight className="size-3.5 opacity-80 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
      </button>
    </SignInButton>
  );
}

export default function LandingPage() {
  return (
    <main
      className={cn(
        "scroll-smooth min-h-screen bg-background",
        "[font-family:var(--font-inter),ui-sans-serif,system-ui,sans-serif]"
      )}
    >
      {/* Hero — full viewport, video + heavy black dim, Raleway, light type */}
      <div
        className={cn(
          "relative flex min-h-dvh flex-col overflow-hidden border-b border-border/40",
          "[font-family:var(--font-raleway),ui-sans-serif,system-ui,sans-serif]"
        )}
      >
        <div className="absolute inset-0 bg-black" aria-hidden />
        <video
          className="hero-video-bg absolute inset-0 h-full min-h-full w-full object-cover object-center"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
        >
          <source src="/landing-hero.mp4" type="video/mp4" />
        </video>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/82 via-black/78 to-black/88"
          aria-hidden
        />
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-16">
          <LandingEnterApp />

          <div className="flex flex-1 flex-col justify-center py-4 sm:py-8">
            <section className="max-w-2xl space-y-6 sm:space-y-8">
              <h1 className="max-w-[20ch] text-[2.75rem] font-bold leading-[0.95] tracking-tight text-white sm:max-w-[22ch] sm:text-6xl lg:text-7xl">
                Outreach is already hard enough.
                <br />
                <span className="text-white/88">
                  Don&apos;t run it from memory.
                </span>
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-zinc-300 sm:text-lg">
                Book coffee chats. Get ignored. Follow up anyway. Repeat until
                something breaks your way.
              </p>
              <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:gap-6">
                <LandingGetStarted />
                <Link
                  href="#how-it-works"
                  className={cn(
                    linkTransition,
                    "text-sm font-medium text-white/75 underline-offset-4 hover:text-white hover:underline"
                  )}
                >
                  See how it works
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Social proof */}
      <Reveal amount="sm">
        <div className="border-b border-border/30 py-8 sm:py-10">
          <div className="w-full px-6 sm:px-10">
            <p className="mb-6 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/80">
              Used by students at
            </p>
            <div className="grid w-full grid-cols-2 items-center justify-items-center gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-8 lg:gap-y-6">
              {LANDING_SCHOOL_LOGOS.map(({ name, src }) => (
                <div
                  key={name}
                  className="flex h-11 w-full max-w-[min(100%,220px)] items-center justify-center sm:h-14 md:h-16"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- remote Wikimedia assets; avoids next/image remotePatterns */}
                  <img
                    src={src}
                    alt={name}
                    className="max-h-full w-full object-contain object-center opacity-[0.92] transition-opacity duration-200 ease-out hover:opacity-100"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* Contacts CRM preview — same table UI as /contacts */}
      <section className="border-b border-border/30 py-16 sm:py-24">
        <div className="mx-auto max-w-[1600px] px-6 sm:px-10">
          <Reveal amount="sm">
            <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                The same pipeline table as in the app
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Fake names and firms — layout, columns, and styling match your
                Contacts page.
              </p>
            </div>
          </Reveal>
          <Reveal delayMs={100} amount="lg">
            <LandingContactTablePreview />
          </Reveal>
        </div>
      </section>

      <Reveal amount="md">
        <LandingLinkedInImportSection />
      </Reveal>

      {/* Leaderboard preview — same table pattern as /leaderboard */}
      <section className="border-b border-border/30 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <Reveal amount="sm">
            <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                See how you stack up
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                See who&apos;s out-chatting you and compete for the aura.
              </p>
            </div>
          </Reveal>
          <Reveal delayMs={80} amount="lg">
            <LandingLeaderboardPreview />
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="border-t border-border/30 bg-[color-mix(in_srgb,var(--background)_96%,_white_4%)]"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
          <Reveal amount="sm">
            <div className="mb-10 max-w-xl sm:mb-14">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Resume, pipeline, send.
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Nothing clever. Just the loop.
              </p>
            </div>
          </Reveal>
          <ol className="grid gap-8 sm:gap-10 md:grid-cols-3 md:gap-8">
            {[
              {
                n: "01",
                t: "Resume on file",
                d: "Upload once. Your drafts stop opening with a brand new life story every week.",
              },
              {
                n: "02",
                t: "People in the CRM",
                d: "Drop LinkedIn screenshots to autofill, or type. Either way they land in the table.",
              },
              {
                n: "03",
                t: "Outreach and follow-ups",
                d: "Send the cold email, log the coffee chat, nudge again when you said you would.",
              },
            ].map((step, i) => (
              <li
                key={step.n}
                className={cn(
                  "md:border-l md:border-border/50 md:pl-8",
                  i > 0 && "border-t border-border/50 pt-8 md:border-t-0",
                  i === 0 && "pt-0 md:border-l-0 md:pl-0"
                )}
              >
                <Reveal delayMs={i * 90} amount="md">
                  <p className="text-[11px] font-medium tabular-nums tracking-widest text-muted-foreground">
                    {step.n}
                  </p>
                  <p className="mt-3 text-lg font-semibold tracking-tight text-foreground">
                    {step.t}
                  </p>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                    {step.d}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Footer — distinct band, inset from page edge on large screens */}
      <footer className="mt-16 border-t border-border/50 bg-[color-mix(in_srgb,var(--sidebar)_55%,var(--background)_45%)] px-6 pb-12 pt-16 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:mx-6 sm:mb-8 sm:mt-20 sm:rounded-t-3xl sm:border sm:border-border/40 sm:px-10 sm:pb-14 sm:pt-20 sm:shadow-[0_-12px_40px_-18px_rgba(42,38,35,0.08),inset_0_1px_0_rgba(255,255,255,0.4)] md:mx-10 md:px-12 md:pb-16 md:pt-24 lg:mx-auto lg:max-w-[min(100%-3rem,72rem)]">
        <Reveal amount="sm">
          <div className="relative mx-auto max-w-6xl">
            <div className="flex flex-col gap-14 lg:flex-row lg:items-start lg:justify-between lg:gap-20">
              <div className="max-w-lg">
                <p className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  coffchat
                </p>
              </div>

              <nav
                className="flex flex-wrap items-center gap-x-10 gap-y-3 text-[13px] text-muted-foreground md:justify-end"
                aria-label="Legal"
              >
                <Link
                  href="/privacy"
                  className={cn(linkTransition, "hover:text-foreground")}
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms"
                  className={cn(linkTransition, "hover:text-foreground")}
                  title="Terms of Service"
                  aria-label="Terms of Service"
                >
                  ToS
                </Link>
              </nav>
            </div>

            <div className="mt-16 border-t border-border/45 pt-8 sm:mt-20 sm:pt-10">
              <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-[12px]">
                © {new Date().getFullYear()} coffchat · local-first · your data
                stays in your browser
              </p>
            </div>
          </div>
        </Reveal>
      </footer>
    </main>
  );
}
