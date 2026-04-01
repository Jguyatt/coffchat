import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy · coffchat",
  description: "How coffchat handles your data.",
};

export default function PrivacyPolicyPage() {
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
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: April 1, 2026
        </p>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-muted-foreground">
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">
              Overview
            </h2>
            <p>
              coffchat (“we”, “the app”) is built as a{" "}
              <strong className="font-medium text-foreground">
                local-first
              </strong>{" "}
              tool. Your contacts, outreach notes, and related information are
              stored in your own browser using standard web storage (for example
              localStorage or IndexedDB, depending on your browser and how the app
              is implemented).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">
              What we don’t do
            </h2>
            <p>
              We do not run a traditional account system for the app itself in
              the way many cloud apps do. We do not sell your personal
              information. We do not use your contact data to train machine
              learning models.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">
              Optional features
            </h2>
            <p>
              If you use features that call external services (for example to
              enrich a profile or resolve an email), only the data you choose to
              send in that request is transmitted. You should review those
              providers’ privacy policies separately. API keys or secrets you
              configure stay on your device unless you explicitly configure
              otherwise.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">
              Changes
            </h2>
            <p>
              We may update this policy from time to time. The “Last updated”
              date at the top will change when we do.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">Contact</h2>
            <p>
              For privacy questions about this app, use the contact method
              provided by the project maintainer, if any.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
