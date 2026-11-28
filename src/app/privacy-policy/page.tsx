import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | SJ EduHub",
  description:
    "Learn how SJ Consults collects, uses, protects, and retains personal information when you use SJ EduHub.",
};

const LAST_UPDATED = {
  dateTime: "2026-11-24",
  label: "24 November 2026",
};

const CONTACT = {
  organisation: "SJ Consults",
  email: "sjconsults@gmail.com",
  phoneDisplay: "09131675598",
  phoneHref: "+2349131675598",
  address:
    "5 ALO CRESCENT, OLUFEYISAN, OWORONSHOKI, LAGOS, NIGERIA",
};

const sections = [
  { id: "introduction", title: "Introduction and scope" },
  { id: "eligibility", title: "Who our services are for" },
  { id: "information", title: "Information we collect" },
  { id: "sources", title: "How we obtain information" },
  { id: "purposes", title: "Purposes and lawful bases" },
  { id: "children", title: "Children and guardian consent" },
  { id: "public-features", title: "Leaderboards and shared features" },
  { id: "sharing", title: "Who receives information" },
  { id: "transfers", title: "International processing" },
  { id: "storage-technologies", title: "Cookies and browser storage" },
  { id: "retention", title: "How long we retain information" },
  { id: "security", title: "Security" },
  { id: "rights", title: "Your privacy rights" },
  { id: "automation", title: "Automated processing" },
  { id: "communications", title: "Communications" },
  { id: "external-services", title: "External services" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact and complaints" },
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

function PolicyList({ children }: { children: ReactNode }) {
  return (
    <ul className="list-disc space-y-3 pl-5 marker:text-gold-500">
      {children}
    </ul>
  );
}

function PolicyNotice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-sm border border-gold-400/30 bg-gold-400/5 p-4 sm:p-5">
      {children}
    </div>
  );
}

function ExternalLinkItem({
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

export default function PrivacyPolicyPage() {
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
            <ShieldCheck
              aria-hidden="true"
              className="h-6 w-6 text-gold-600 dark:text-gold-300"
              strokeWidth={1.6}
            />
          </div>

          <p className="mt-6 text-xs font-medium uppercase tracking-[0.18em] text-gold-700 dark:text-gold-300">
            SJ EduHub · Privacy
          </p>

          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-current/65 sm:text-base">
            How SJ Consults handles personal information across
            SJ EduHub, our educational support services, and related
            student interactions.
          </p>

          <p className="mt-5 text-xs text-current/50">
            Last updated:{" "}
            <time dateTime={LAST_UPDATED.dateTime}>
              {LAST_UPDATED.label}
            </time>
          </p>
        </header>

        <div className="grid items-start gap-10 pt-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14 lg:pt-10">
          <aside className="lg:sticky lg:top-24">
            <nav
              aria-label="Privacy policy contents"
              className="rounded-sm border border-paper-line bg-paper-soft p-5 dark:border-ink-line dark:bg-ink-surface lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto"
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
            <PolicySection
              id="introduction"
              title="1. Introduction and scope"
            >
              <p>
                SJ EduHub is a product operated by SJ Consults, an
                education consulting organisation operating in Nigeria.
                SJ Consults is the data controller for personal
                information processed for the purposes described in
                this policy.
              </p>

              <p>
                This policy applies when you visit SJ EduHub, create
                an account, use our learning and examination-preparation
                tools, request admission guidance or accommodation
                support, make payments, or communicate with us.
              </p>

              <p>
                We handle personal information in accordance with the
                Nigeria Data Protection Act, 2023, and other applicable
                Nigerian data-protection requirements.
              </p>

              <p>
                This policy explains our practices; it is not a request
                for blanket consent to every form of processing.
                Where consent is required, we request it separately
                for the relevant purpose.
              </p>
            </PolicySection>

            <PolicySection
              id="eligibility"
              title="2. Who our services are for"
            >
              <p>
                Our services are offered only to Nigerians, including
                students seeking admission to Nigerian universities
                and students pursuing undergraduate degrees at Nigerian
                universities.
              </p>

              <p>
                We may request information reasonably necessary to
                establish eligibility for a particular service. We do
                not require identity documents merely because you
                browse publicly accessible information.
              </p>

              <p>
                Our service eligibility does not prevent us from
                processing limited information about website visitors,
                prospective users, parents, guardians, or people who
                contact us, as described in this policy.
              </p>
            </PolicySection>

            <PolicySection
              id="information"
              title="3. Information we collect"
            >
              <p>
                The information we collect depends on the features
                you use and the services you request.
              </p>

              <PolicyList>
                <li>
                  Account and contact information: username, email
                  address, telephone number, account identifiers, and
                  profile details you provide.
                </li>
                <li>
                  Identity and eligibility information: name, date of
                  birth or age information, student status, and other
                  information necessary for a specific verification or
                  service requirement.
                </li>
                <li>
                  Academic information: intended or current university,
                  programme, subjects, courses, study preferences, and
                  relevant application information or documents you
                  submit.
                </li>
                <li>
                  Learning and assessment activity: CBT answers,
                  session participation, scores, completion records,
                  points, rankings, and related progress information.
                </li>
                <li>
                  Guardian-consent information: the student account
                  concerned, guardian details supplied during the
                  consent process, consent status, relevant timestamps,
                  and records reasonably necessary to verify and
                  demonstrate the consent obtained.
                </li>
                <li>
                  Transaction information: services purchased, payment
                  status, transaction references, invoices, and
                  relevant payment confirmations.
                </li>
                <li>
                  Accommodation enquiries: preferred location, budget,
                  requested arrangements, and information necessary to
                  respond to an enquiry or facilitate an arrangement.
                </li>
                <li>
                  Communications: enquiries, support requests,
                  complaints, feedback, and documents or messages
                  you send us.
                </li>
                <li>
                  Technical and usage information: IP address,
                  browser and device information, access times,
                  security events, and relevant website interactions.
                </li>
                <li>
                  Preferences: settings such as website appearance
                  and communication choices.
                </li>
              </PolicyList>

              <p>
                Information required for a particular transaction or
                feature will be identified when it is requested.
                If you do not provide necessary information, we may
                be unable to create an account, verify eligibility,
                process a payment, or provide the requested service.
                Optional information is not required to access
                unrelated services.
              </p>

              <p>
                Please do not send passwords, payment-card security
                codes, health records, biometric information, or
                unrelated identity documents through support messages.
                If a service requires sensitive personal information,
                we will explain the purpose and applicable safeguards
                before collecting it.
              </p>
            </PolicySection>

            <PolicySection
              id="sources"
              title="4. How we obtain information"
            >
              <PolicyList>
                <li>
                  Directly from you when you register, update your
                  profile, use a service, submit a form, or contact us.
                </li>
                <li>
                  From your parent or guardian during consent,
                  verification, or related support interactions.
                </li>
                <li>
                  Automatically through the operation of the platform,
                  including learning sessions, authentication,
                  security logging, and browser storage.
                </li>
                <li>
                  From payment providers and other service providers
                  where necessary to confirm a transaction or fulfil
                  a service you requested.
                </li>
                <li>
                  From institutions or accommodation providers where
                  a requested service requires an exchange of
                  information and an appropriate lawful basis exists.
                </li>
              </PolicyList>
            </PolicySection>

            <PolicySection
              id="purposes"
              title="5. Purposes and lawful bases"
            >
              <p>
                We identify an appropriate lawful basis for each
                processing activity. Depending on the circumstances,
                the following bases apply:
              </p>

              <PolicyList>
                <li>
                  Providing requested services — taking steps at your
                  request before entering into a contract, or
                  performing a contract with you. This includes
                  account administration, learning access, purchased
                  services, and responding to relevant enquiries.
                </li>
                <li>
                  Payments and transaction administration — performing
                  the relevant service contract and meeting applicable
                  accounting, tax, or other legal obligations.
                </li>
                <li>
                  Security, abuse prevention, and service reliability —
                  our legitimate interests in protecting users and
                  operating a reliable service, where those interests
                  are not overridden by your rights and interests.
                </li>
                <li>
                  Support, complaints, and legal claims — performing
                  our contractual obligations, meeting legal
                  obligations, or pursuing legitimate interests in
                  resolving disputes and protecting legal rights,
                  as appropriate.
                </li>
                <li>
                  Optional communications and features — your consent
                  where required. You may withdraw consent without
                  affecting processing that was lawful before
                  withdrawal.
                </li>
                <li>
                  Children’s information — verified consent from a
                  parent or legal guardian where required by law,
                  subject to any applicable statutory exception.
                </li>
              </PolicyList>

              <p>
                Where we rely on legitimate interests, we consider
                necessity, proportionality, and the effect on users,
                particularly children. We do not treat account creation
                as permission for unrelated advertising or disclosure.
              </p>
            </PolicySection>

            <PolicySection
              id="children"
              title="6. Children and guardian consent"
            >
              <p>
                We recognise that some aspirants and students are
                under 18. Where parental or guardian consent is
                required, we obtain and verify it before enabling
                processing or services that depend on that consent,
                unless an applicable legal exception permits otherwise.
              </p>

              <p>
                We seek to limit information collected before consent
                to what is necessary to establish age or eligibility,
                arrange guardian consent, and protect the service.
                Pre-consent processing must itself have an appropriate
                lawful basis.
              </p>

              <PolicyNotice>
                <p>
                  For an account requiring guardian consent, a
                  guardian-consent link is generated following
                  successful signup and displayed on the student’s
                  profile with its expiry date and a two-day deadline
                  warning.
                </p>

                <p className="mt-3">
                  The link is valid for 48 hours from issuance. It
                  must no longer authorise consent submission after
                  expiry or successful use. Opening the link alone
                  does not constitute consent.
                </p>
              </PolicyNotice>

              <p>
                The student should share the link only with their
                parent or legal guardian. An expired link does not
                amount to consent, automatically approve an account,
                or automatically delete the account.
              </p>

              <p>
                Accounts awaiting required verification or guardian
                consent remain subject to the relevant access
                restrictions. Minors who have not completed the
                required verification and guardian-consent process
                are excluded from the leaderboard.
              </p>

              <p>
                A parent or legal guardian may contact us to ask about
                a child’s information, correct it, withdraw consent,
                or request deletion, subject to verification of their
                authority and applicable law. Withdrawal may prevent
                us from continuing services that depend on consent.
              </p>
            </PolicySection>

            <PolicySection
              id="public-features"
              title="7. Leaderboards and shared features"
            >
              <p>
                Where a leaderboard is available to other users or
                visitors, the displayed information is limited to
                usernames, ranks, and points. Your own view may
                include a “You” indicator.
              </p>

              <p>
                The leaderboard is not intended to disclose legal
                names, email addresses, telephone numbers, dates of
                birth, internal account identifiers, guardian details,
                or profile photographs.
              </p>

              <p>
                Choose a username that does not reveal your legal
                name, telephone number, school identifier, or other
                information you do not want others to know.
                A username can still be personal information if it
                identifies or can be linked to an individual.
              </p>

              <p>
                Peer or multiplayer features may show your username
                and relevant participation or result information to
                other participants. Avoid entering private information
                into any shared feature.
              </p>
            </PolicySection>

            <PolicySection
              id="sharing"
              title="8. Who receives information"
            >
              <p>
                We disclose personal information only where an
                appropriate lawful basis exists and the disclosure
                is necessary for the relevant purpose. Recipients
                may include:
              </p>

              <PolicyList>
                <li>
                  Authorised SJ Consults personnel who require access
                  for service delivery, support, finance, security,
                  or compliance.
                </li>
                <li>
                  Technology providers supporting hosting,
                  authentication, databases, storage, communications,
                  and security. Our platform uses Supabase for
                  relevant backend services.
                </li>
                <li>
                  Payment providers handling payments and transaction
                  verification for services you purchase.
                </li>
                <li>
                  Universities, academic-service providers, or
                  accommodation providers where an authorised service
                  request requires an exchange of relevant information.
                </li>
                <li>
                  Parents or legal guardians where necessary for
                  consent, safeguarding, or the lawful exercise of
                  rights concerning a child.
                </li>
                <li>
                  Professional advisers, regulators, courts, or law
                  enforcement where legally required or otherwise
                  lawfully necessary.
                </li>
                <li>
                  Other participants or viewers, limited to the
                  information described for shared features.
                </li>
              </PolicyList>

              <p>
                Internal access to verification information does not
                make that information public. We limit disclosure
                to what is relevant and require appropriate
                confidentiality and data-protection arrangements
                where applicable.
              </p>
            </PolicySection>

            <PolicySection
              id="transfers"
              title="9. International processing"
            >
              <p>
                Although our services are offered only to Nigerians,
                technology providers may store or process information
                outside Nigeria. Service eligibility does not mean
                that all information is hosted exclusively in Nigeria.
              </p>

              <p>
                Where personal information is transferred outside
                Nigeria, we must establish a permitted transfer basis
                and appropriate protection under applicable Nigerian
                law. Depending on the transfer, this may involve
                adequacy arrangements, appropriate contractual
                safeguards, or another legally permitted condition.
              </p>

              <p>
                You may contact us for information about the relevant
                destinations and safeguards applicable to your data,
                subject to lawful confidentiality and security limits.
              </p>
            </PolicySection>

            <PolicySection
              id="storage-technologies"
              title="10. Cookies and browser storage"
            >
              <p>
                SJ EduHub uses cookies or similar browser-storage
                technologies where relevant to authentication,
                security, and saved preferences such as website
                appearance.
              </p>

              <p>
                The technologies used, their purposes, and available
                controls are described in our{" "}
                <Link
                  href="/cookie-policy"
                  className="text-gold-700 underline underline-offset-4 dark:text-gold-300"
                >
                  Cookie Policy
                </Link>
                .
              </p>

              <p>
                Where optional tracking requires consent, it must not
                operate before the necessary consent is obtained.
                You can also manage stored website data through your
                browser. Blocking or deleting necessary storage may
                sign you out or affect functionality.
              </p>
            </PolicySection>

            <PolicySection
              id="retention"
              title="11. How long we retain information"
            >
              <p>
                We retain personal information only for as long as
                necessary for the relevant lawful purpose. An active
                account does not justify retaining every item of
                information indefinitely.
              </p>

              <PolicyList>
                <li>
                  Account and learning records: generally while your
                  account remains active and the records remain
                  necessary to provide the relevant services.
                </li>
                <li>
                  Unconsented or incomplete registrations: only for
                  as long as reasonably necessary to complete the
                  process, address a related issue, or meet another
                  applicable lawful purpose.
                </li>
                <li>
                  Guardian-consent links: usable for 48 hours from
                  issuance. Expiry or successful use ends their
                  ability to authorise a consent submission.
                </li>
                <li>
                  Guardian-consent evidence: retained separately for
                  as long as necessary to administer and demonstrate
                  consent or meet applicable legal requirements.
                </li>
                <li>
                  Payment, invoice, and accounting records: retained
                  for applicable statutory periods and other justified
                  transaction-related purposes.
                </li>
                <li>
                  Enquiries, support records, security logs, and
                  disputes: retained for periods proportionate to
                  resolution, security needs, applicable limitation
                  periods, and legal obligations.
                </li>
              </PolicyList>

              <p>
                Following account closure or a valid deletion request,
                we delete or anonymise information that is no longer
                required. Where information must be retained, we
                restrict its use to the justified retention purpose.
              </p>

              <p>
                Backup copies may remain until their normal secure
                replacement or deletion cycle. Data retained in
                backups is not intended for routine use, and applicable
                deletion restrictions must be maintained if a backup
                is restored.
              </p>
            </PolicySection>

            <PolicySection
              id="security"
              title="12. Security"
            >
              <p>
                We use technical and organisational measures
                appropriate to the nature and risks of the information
                we process. These measures are intended to prevent
                unauthorised access, disclosure, alteration, loss,
                or destruction.
              </p>

              <p>
                Access should be limited to authorised persons and
                services with a legitimate need. No internet service
                or storage system can guarantee absolute security.
              </p>

              <p>
                Protect your account credentials, use a strong
                password, and avoid sharing private account or
                guardian-consent links with unintended recipients.
                Contact us promptly if you suspect unauthorised access.
              </p>

              <p>
                Where a personal-data breach occurs, we assess it
                and make notifications to the regulator and affected
                individuals where required by applicable law.
              </p>
            </PolicySection>

            <PolicySection
              id="rights"
              title="13. Your privacy rights"
            >
              <p>
                Subject to applicable conditions and exceptions,
                you may:
              </p>

              <PolicyList>
                <li>
                  Request information about our processing and access
                  to your personal information.
                </li>
                <li>
                  Request correction of inaccurate or incomplete
                  information.
                </li>
                <li>
                  Request deletion of information where there is no
                  continuing lawful basis to retain it.
                </li>
                <li>
                  Request restriction of processing in appropriate
                  circumstances.
                </li>
                <li>
                  Object to relevant processing, including processing
                  based on legitimate interests and direct marketing.
                </li>
                <li>
                  Withdraw consent where processing relies on consent,
                  without affecting earlier lawful processing.
                </li>
                <li>
                  Request portability of eligible information where
                  the legal requirements apply.
                </li>
                <li>
                  Exercise applicable rights concerning solely
                  automated decisions with legal or similarly
                  significant effects.
                </li>
                <li>
                  Complain to the Nigeria Data Protection Commission.
                </li>
              </PolicyList>

              <p>
                Send requests to{" "}
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="break-all text-gold-700 underline underline-offset-4 dark:text-gold-300"
                >
                  {CONTACT.email}
                </a>{" "}
                with the subject “Privacy Request”. Explain your
                request and provide enough information to identify
                the relevant account without sending passwords.
              </p>

              <p>
                We may request proportionate verification before
                releasing or changing information. We respond within
                applicable statutory time limits and explain any
                lawful refusal, restriction, or extension.
              </p>
            </PolicySection>

            <PolicySection
              id="automation"
              title="14. Automated processing"
            >
              <p>
                The platform may automatically calculate scores,
                points, progress summaries, and leaderboard positions
                from session activity. Account controls may also use
                verification and consent status to determine access
                to relevant features.
              </p>

              <p>
                These tools support learning and platform
                administration. SJ EduHub scores and rankings do not
                determine university admission or replace decisions
                by universities or examination bodies.
              </p>

              <p>
                Contact us if you believe an automated result or
                access restriction is inaccurate. Where applicable
                law provides rights to human intervention, to express
                your view, or to challenge a solely automated decision,
                you may exercise those rights through our privacy
                contact.
              </p>
            </PolicySection>

            <PolicySection
              id="communications"
              title="15. Communications"
            >
              <p>
                We may send communications necessary for account
                administration, security, guardian consent, payments,
                support, and delivery of services you request.
              </p>

              <p>
                Where we send optional promotional communications,
                we obtain consent where required and provide a way
                to unsubscribe or withdraw that consent. Opting out
                of promotions does not prevent necessary service
                or legal notices.
              </p>
            </PolicySection>

            <PolicySection
              id="external-services"
              title="16. External services"
            >
              <p>
                University websites, payment services, accommodation
                providers, and other external services may apply
                their own privacy policies and terms.
              </p>

              <p>
                Review those policies before submitting information
                directly to them. Their independent processing is
                distinct from processing carried out on our behalf.
                This does not remove our obligations for information
                we disclose or processing for which we remain
                responsible.
              </p>
            </PolicySection>

            <PolicySection
              id="changes"
              title="17. Changes to this policy"
            >
              <p>
                We may update this policy to reflect changes in
                services, processing practices, or applicable law.
                The date at the top identifies the latest revision.
              </p>

              <p>
                Where required, we provide additional notice of
                material changes and obtain fresh consent before
                introducing processing that requires it. Continued
                use alone is not treated as consent where specific
                consent is legally required.
              </p>
            </PolicySection>

            <PolicySection
              id="contact"
              title="18. Contact and complaints"
            >
              <p>
                Contact SJ Consults about this policy, privacy
                concerns, guardian-consent matters, or the exercise
                of your rights:
              </p>

              <address className="space-y-5 rounded-sm border border-paper-line bg-paper-soft p-5 not-italic dark:border-ink-line dark:bg-ink-surface sm:p-6">
                <p className="font-display text-lg text-current">
                  {CONTACT.organisation}
                </p>

                <div className="flex items-start gap-3">
                  <MapPin
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-gold-600 dark:text-gold-300"
                  />
                  <p>{CONTACT.address}</p>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-gold-600 dark:text-gold-300"
                  />
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="break-all text-gold-700 underline underline-offset-4 dark:text-gold-300"
                  >
                    {CONTACT.email}
                  </a>
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-gold-600 dark:text-gold-300"
                  />
                  <a
                    href={`tel:${CONTACT.phoneHref}`}
                    className="text-gold-700 underline underline-offset-4 dark:text-gold-300"
                  >
                    {CONTACT.phoneDisplay}
                  </a>
                </div>
              </address>

              <p>
                You may lodge a complaint directly with the{" "}
                <ExternalLinkItem href="https://ndpc.gov.ng/">
                  Nigeria Data Protection Commission
                </ExternalLinkItem>
                . You do not have to contact us first to exercise
                that right.
              </p>

              <p>
                The Commission publishes its current contact details
                on its{" "}
                <ExternalLinkItem href="https://ndpc.gov.ng/contact/">
                  contact page
                </ExternalLinkItem>
                , including{" "}
                <a
                  href="mailto:info@ndpc.gov.ng"
                  className="text-gold-700 underline underline-offset-4 dark:text-gold-300"
                >
                  info@ndpc.gov.ng
                </a>
                .
              </p>
            </PolicySection>

            <footer className="border-t border-paper-line pt-6 text-xs leading-6 text-current/50 dark:border-ink-line">
              SJ EduHub is a product of SJ Consults. Services are
              offered only to Nigerians.
            </footer>
          </article>
        </div>
      </div>
    </main>
  );
}