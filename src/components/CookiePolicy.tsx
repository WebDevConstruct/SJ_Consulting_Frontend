import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Cookie,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Cookie Policy | SJ EduHub",
  description:
    "Learn how SJ Consults uses cookies and similar technologies on SJ EduHub and how to manage your browser preferences.",
};

const sections = [
  { id: "about", title: "About this policy" },
  { id: "what-are-cookies", title: "Cookies and similar technologies" },
  { id: "why-we-use-them", title: "Why these technologies are used" },
  { id: "storage-details", title: "Cookies and browser storage" },
  { id: "your-choices", title: "Your choices" },
  { id: "devices", title: "Browsers and devices" },
  { id: "other-technologies", title: "Analytics and other tracking" },
  { id: "updates", title: "Policy updates" },
  { id: "contact", title: "Contact SJ Consults" },
] as const;

type PolicySectionProps = {
  id: string;
  title: string;
  children: ReactNode;
};

function PolicySection({
  id,
  title,
  children,
}: PolicySectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-28"
    >
      <h2
        id={`${id}-heading`}
        className="font-display text-xl tracking-tight sm:text-2xl"
      >
        {title}
      </h2>

      <div className="mt-4 space-y-4 text-sm leading-7 text-current/70 sm:text-[15px]">
        {children}
      </div>
    </section>
  );
}

function ExternalPolicyLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-sm text-gold-700 underline decoration-gold-500/40 underline-offset-4 transition hover:decoration-gold-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500 dark:text-gold-300"
    >
      {children}
      <ExternalLink
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0"
      />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function StorageCard({
  name,
  category,
  details,
}: {
  name: string;
  category: string;
  details: ReadonlyArray<{
    label: string;
    value: ReactNode;
  }>;
}) {
  return (
    <div className="overflow-hidden rounded-sm border border-paper-line dark:border-ink-line">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-line bg-paper-soft px-4 py-4 dark:border-ink-line dark:bg-ink-soft sm:px-5">
        <h3 className="min-w-0 text-sm font-medium">
          <code className="break-all">{name}</code>
        </h3>

        <span className="rounded-sm border border-gold-400/30 bg-gold-400/10 px-2 py-1 text-xs text-gold-700 dark:text-gold-300">
          {category}
        </span>
      </div>

      <dl className="divide-y divide-paper-line px-4 dark:divide-ink-line sm:px-5">
        {details.map(({ label, value }) => (
          <div
            key={label}
            className="grid gap-1 py-3 sm:grid-cols-[110px_minmax(0,1fr)] sm:gap-4"
          >
            <dt className="text-xs font-medium text-current/80">
              {label}
            </dt>

            <dd className="min-w-0 break-words text-sm leading-6 text-current/65">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function CookiePolicyPage() {
  return (
    <main className="min-h-screen bg-paper-surface text-ink dark:bg-ink dark:text-paper-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm text-sm text-current/60 transition hover:text-gold-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500 dark:hover:text-gold-300"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to SJ EduHub
        </Link>

        <header className="mt-8 border-b border-paper-line pb-8 dark:border-ink-line sm:pb-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-gold-400/30 bg-gold-400/10">
            <Cookie
              aria-hidden="true"
              className="h-6 w-6 text-gold-600 dark:text-gold-300"
              strokeWidth={1.6}
            />
          </div>

          <p className="mt-6 text-xs font-medium uppercase tracking-[0.18em] text-gold-700 dark:text-gold-300">
            SJ EduHub · Legal
          </p>

          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            Cookie Policy
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-current/65 sm:text-base">
            How cookies and similar technologies support your
            experience on SJ EduHub, and the choices available to you.
          </p>

          <p className="mt-5 text-xs text-current/50">
            Last updated:{" "}
            <time dateTime="2026-11-19">24th November 2026</time>
          </p>
        </header>

        <div className="grid gap-10 pt-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14 lg:pt-10">
          <aside>
            <nav
              aria-label="Cookie policy contents"
              className="rounded-sm border border-paper-line bg-paper-soft p-5 dark:border-ink-line dark:bg-ink-surface lg:sticky lg:top-24"
            >
              <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-current/50">
                On this page
              </h2>

              <ol className="mt-4 space-y-1">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex gap-3 rounded-sm px-2 py-2 text-sm leading-5 text-current/65 transition hover:bg-gold-400/10 hover:text-gold-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500 dark:hover:text-gold-300"
                    >
                      <span className="shrink-0 text-current/40">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <article className="min-w-0 space-y-10 sm:space-y-12">
            <PolicySection id="about" title="1. About this policy">
              <p>
                SJ EduHub is a product of SJ Consults, an education
                consulting organisation operating in Nigeria. In this
                policy, “SJ Consults”, “we”, “us”, and “our” refer to
                the organisation operating SJ EduHub.
              </p>

              <p>
                This policy explains the use of cookies and similar
                technologies when you visit or use SJ EduHub at{" "}
                <a
                  href="https://sjeduhub.com"
                  className="break-all text-gold-700 underline underline-offset-4 dark:text-gold-300"
                >
                  sjeduhub.com
                </a>
                . It explains what these technologies do and how you
                can manage them.
              </p>

              <p>
                Where information collected through these technologies
                identifies you, or can be linked to you, its processing
                is also covered by our Privacy Policy.
              </p>
            </PolicySection>

            <PolicySection
              id="what-are-cookies"
              title="2. Cookies and similar technologies"
            >
              <p>
                Cookies are small files stored by your browser when
                you visit a website. They can support functions such
                as keeping you signed in, protecting services, and
                remembering preferences.
              </p>

              <p>
                First-party cookies are associated with the website
                you visit. Third-party cookies are associated with
                other domains whose services are used by that website.
              </p>

              <p>
                Local storage is a separate browser-storage technology.
                Unlike cookies, its contents are not automatically
                included with every HTTP request. It can be used to
                remember settings such as your preferred appearance.
              </p>
            </PolicySection>

            <PolicySection
              id="why-we-use-them"
              title="3. Why these technologies are used"
            >
              <ul className="list-disc space-y-3 pl-5 marker:text-gold-500">
                <li>
                  Security and service protection: supporting measures
                  against automated abuse and malicious traffic.
                </li>
                <li>
                  Account access: supporting authentication and access
                  to account features where browser storage or cookies
                  are used for that purpose.
                </li>
                <li>
                  Preferences: remembering settings such as a selected
                  light or dark appearance.
                </li>
              </ul>

              <div className="flex gap-3 rounded-sm border border-gold-400/30 bg-gold-400/5 p-4">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-1 h-5 w-5 shrink-0 text-gold-600 dark:text-gold-300"
                  strokeWidth={1.6}
                />
                <p>
                  Blocking storage required for account access or
                  security may prevent some features from working.
                  Removing a saved appearance preference may reset
                  your theme.
                </p>
              </div>
            </PolicySection>

            <PolicySection
              id="storage-details"
              title="4. Cookies and browser storage"
            >
              <p>
                The entries below describe technologies identified in
                our current cookie inventory. Their availability may
                depend on the services you access and your browser
                settings.
              </p>

              <div className="space-y-5">
                <StorageCard
                  name="__cf_bm"
                  category="Security"
                  details={[
                    {
                      label: "Purpose",
                      value:
                        "Supports Cloudflare bot-management protections used by service infrastructure.",
                    },
                    {
                      label: "Domain",
                      value: ".supabase.co",
                    },
                    {
                      label: "Technology",
                      value: "HTTP cookie",
                    },
                    {
                      label: "Duration",
                      value: "30 minutes of inactivity.",
                    },
                    {
                      label: "Provider",
                      value: (
                        <ExternalPolicyLink href="https://www.cloudflare.com/privacypolicy/">
                          Cloudflare Privacy Policy
                        </ExternalPolicyLink>
                      ),
                    },
                  ]}
                />

                <StorageCard
                  name="sj-consult-theme"
                  category="Preference"
                  details={[
                    {
                      label: "Purpose",
                      value:
                        "Remembers the selected website appearance, such as light or dark mode.",
                    },
                    {
                      label: "Website",
                      value: "SJ EduHub",
                    },
                    {
                      label: "Technology",
                      value: "Browser local storage",
                    },
                    {
                      label: "Duration",
                      value:
                        "No automatic expiry unless implemented by the application. Remains until removed by the application, the browser, or the user.",
                    },
                  ]}
                />
              </div>
            </PolicySection>

            <PolicySection
              id="your-choices"
              title="5. Your choices"
            >
              <p>
                You can manage cookies and stored website data through
                your browser settings. Depending on your browser, you
                may be able to delete existing data, block certain
                cookies, or set permissions for individual websites.
              </p>

              <p>
                Deleting website data may sign you out and remove
                saved preferences. Blocking certain cookies or storage
                may also affect website functionality.
              </p>

              <p>
                For instructions, consult your browser’s privacy or
                site-data settings. Chrome users can also visit{" "}
                <ExternalPolicyLink href="https://support.google.com/chrome/answer/95647">
                  Google’s cookie-management guide
                </ExternalPolicyLink>
                .
              </p>
            </PolicySection>

            <PolicySection
              id="devices"
              title="6. Browsers and devices"
            >
              <p>
                Browser-stored preferences generally apply to the
                browser and device where they were saved. They may
                not carry across to another browser or device unless
                a particular setting is saved to your account.
              </p>

              <p>
                Clearing website data or ending a private-browsing
                session may remove saved settings.
              </p>
            </PolicySection>

            <PolicySection
              id="other-technologies"
              title="7. Analytics and other tracking"
            >
              <p>
                Cookies are not the only technologies that can collect
                information about website use. Analytics scripts,
                tracking pixels, and similar tools may also process
                information about visits or interactions.
              </p>

              <p>
                Any use of these tools on SJ EduHub should be described
                with its actual purpose, provider, duration, and
                available controls. The presence of a security cookie
                or saved theme preference does not by itself indicate
                that advertising tracking is in use.
              </p>
            </PolicySection>

            <PolicySection
              id="updates"
              title="8. Policy updates"
            >
              <p>
                We may update this policy to reflect changes to our
                website, service providers, or applicable requirements.
                The date at the top of this page indicates when the
                policy was last updated.
              </p>
            </PolicySection>

            <PolicySection
              id="contact"
              title="9. Contact SJ Consults"
            >
              <p>
                If you have questions about this policy or the use of
                cookies and similar technologies on SJ EduHub, please
                contact SJ Consults through the support contact
                published on our website.
              </p>

              <address className="rounded-sm border border-paper-line bg-paper-soft p-5 not-italic dark:border-ink-line dark:bg-ink-surface">
                <p className="font-medium text-current">
                  SJ Consults
                </p>
                <p className="mt-2">
                  5 Alos Crescent, Olufeyisan, Oworonshoki, 
                  <br />
                  Lagos, Nigeria
                </p>
              </address>
            </PolicySection>

            <footer className="border-t border-paper-line pt-6 text-xs leading-6 text-current/50 dark:border-ink-line">
              Original policy generated using{" "}
              <ExternalPolicyLink href="https://termly.io/products/cookie-consent-manager/">
                Termly&apos;s Cookie Consent Manager
              </ExternalPolicyLink>
              ; adapted for SJ EduHub.
            </footer>
          </article>
        </div>
      </div>
    </main>
  );
}