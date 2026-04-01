import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service · coffchat",
  description: "Terms for using coffchat.",
};

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-background px-6 py-12 sm:px-10 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <p className="mb-8 text-sm text-muted-foreground">
          <Link
            href="/landing"
            className="text-foreground underline-offset-4 hover:underline"
          >
            ← Back to landing
          </Link>
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: April 1, 2026
        </p>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-muted-foreground">
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">
              Agreement
            </h2>
            <p>
              By using coffchat (“the Service”), you agree to these Terms. If you
              do not agree, do not use the Service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">
              The Service
            </h2>
            <p>
              coffchat is provided for personal productivity and networking
              organization. It is not a broker-dealer, investment adviser, or
              legal service. Nothing in the app is financial, legal, or career
              advice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">
              Your responsibility
            </h2>
            <p>
              You are responsible for how you use the Service, including
              compliance with laws, school or employer policies, and third-party
              terms (for example LinkedIn or email providers). You are
              responsible for backing up any data you care about; browser storage
              can be cleared or lost if you reset your device or browser.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">
              Disclaimer
            </h2>
            <p>
              THE SERVICE IS PROVIDED “AS IS” WITHOUT WARRANTIES OF ANY KIND,
              EXPRESS OR IMPLIED. TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE
              AUTHORS AND CONTRIBUTORS ARE NOT LIABLE FOR ANY INDIRECT,
              INCIDENTAL, OR CONSEQUENTIAL DAMAGES ARISING FROM YOUR USE OF THE
              SERVICE.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">Changes</h2>
            <p>
              We may update these Terms from time to time. Continued use after
              changes means you accept the updated Terms. Check the “Last
              updated” date above.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
