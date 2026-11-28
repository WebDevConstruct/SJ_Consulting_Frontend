import Link from 'next/link';
import { FileText, Mail, MapPin, Phone, ArrowLeft } from 'lucide-react';

const TOC_ITEMS = [
  { id: 'services', label: '1. Our Services' },
  { id: 'ip', label: '2. Intellectual Property Rights' },
  { id: 'userreps', label: '3. User Representations' },
  { id: 'userreg', label: '4. User Registration' },
  { id: 'purchases', label: '5. Purchases and Payment' },
  { id: 'returnno', label: '6. Refund & Cancellation Policy' },
  { id: 'prohibited', label: '7. Prohibited Activities' },
  { id: 'ugc', label: '8. User Generated Contributions' },
  { id: 'license', label: '9. Contribution Licence' },
  { id: 'reviews', label: '10. Guidelines for Reviews' },
  { id: 'sitemanage', label: '11. Services Management' },
  { id: 'ppno', label: '12. Privacy Policy' },
  { id: 'terms', label: '13. Term and Termination' },
  { id: 'modifications', label: '14. Modifications and Interruptions' },
  { id: 'law', label: '15. Governing Law' },
  { id: 'disputes', label: '16. Dispute Resolution' },
  { id: 'corrections', label: '17. Corrections' },
  { id: 'disclaimer', label: '18. Disclaimer' },
  { id: 'liability', label: '19. Limitations of Liability' },
  { id: 'indemnification', label: '20. Indemnification' },
  { id: 'userdata', label: '21. User Data' },
  { id: 'electronic', label: '22. Electronic Communications, Transactions, and Signatures' },
];

export default function TermsAndConditionsPage() {
  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg text-slate-900 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Back Navigation */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gold-600 dark:text-gold-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        {/* Header Card */}
        <header className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-dark-card border border-light-border dark:border-dark-border shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-600 dark:text-gold-400 text-xs font-semibold mb-4">
            <FileText className="w-3.5 h-3.5" />
            Legal Documentation
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
            Terms and <span className="gold-gradient-text">Conditions</span>
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Last updated: <strong className="text-slate-900 dark:text-slate-200">November 09, 2026</strong>
          </p>
        </header>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Table of Contents Sidebar */}
          <aside className="lg:col-span-4 p-5 rounded-2xl bg-white dark:bg-dark-card border border-light-border dark:border-dark-border shadow-lg lg:sticky lg:top-8">
            <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white mb-3 pb-2 border-b border-light-border dark:border-dark-border">
              Table of Contents
            </h2>
            <nav className="space-y-1.5 max-h-[65vh] overflow-y-auto no-scrollbar pr-1">
              {TOC_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block py-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </aside>

          {/* Legal Terms Body */}
          <article className="lg:col-span-8 p-6 sm:p-8 rounded-2xl bg-white dark:bg-dark-card border border-light-border dark:border-dark-border shadow-xl space-y-8 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <section id="agreement" className="space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Agreement to Our Legal Terms
              </h2>
              <p>
                We are <strong className="text-slate-900 dark:text-white">SJ Consults</strong> (“<strong>Company</strong>”, “<strong>we</strong>”, “<strong>us</strong>”, or “<strong>our</strong>”), registered in <strong className="text-slate-900 dark:text-white">Nigeria</strong> at <span className="font-medium">5 Alo Crescent Olufeyisan Street, Oworonshoki Kosofe, Lagos, Nigeria, Lagos 105102</span>.
              </p>
              <p>
                We operate the website{' '}
                <a
                  href="https://sjeduhub.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-600 dark:text-gold-400 underline underline-offset-2 font-medium"
                >
                  https://sjeduhub.com
                </a>{' '}
                (the “<strong>Site</strong>”), as well as any other related products and services that refer or link to these legal terms (collectively, the “<strong>Services</strong>”).
              </p>
              <p>
                SJ Consults is an education consulting service organisation operating in Nigeria, offering services to Nigerian students seeking structured academic guidance, university admission pathways, e-learning tools for aspirants and undergraduates, and accommodation support.
              </p>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-bg border border-light-border dark:border-dark-border space-y-2 text-xs">
                <p className="font-semibold text-slate-900 dark:text-white">Contact Us:</p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                  <span>NG09131675598</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                  <a
                    href="mailto:sjconsultsltd@gmail.com"
                    className="text-gold-600 dark:text-gold-400 hover:underline"
                  >
                    sjconsultsltd@gmail.com
                  </a>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-gold-500 shrink-0 mt-0.5" />
                  <span>5 Alo Crescent Olufeyisan Street, Oworonshoki, Kosofe, Lagos, Nigeria, 100221</span>
                </p>
              </div>

              <p>
                These Legal Terms constitute a legally binding agreement between you and <strong>SJ Consults</strong> concerning your access to and use of the Services. <strong>IF YOU DO NOT AGREE WITH ALL OF THESE LEGAL TERMS, YOU ARE EXPRESSLY PROHIBITED FROM USING THE SERVICES AND MUST DISCONTINUE USE IMMEDIATELY.</strong>
              </p>
              <p>
                We will provide prior notice of scheduled changes to the Services. Changes to these Legal Terms take effect <strong>seven (7)</strong> days after notice is given, except for security updates, bug fixes, court orders, or new functionality, which take effect immediately.
              </p>
              <p className="p-3.5 rounded-xl bg-gold-500/10 border border-gold-500/30 text-slate-800 dark:text-slate-200 text-xs font-medium">
                The Services are intended for users who are at least 18 years old. Persons under the age of 18 are not permitted to use or register for the Services without appropriate legal authorisation.
              </p>
            </section>

            <section id="services" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">1. Our Services</h2>
              <p>
                The information provided when using the Services is not intended for distribution to or use by any person or entity in any jurisdiction or country where such distribution or use would be contrary to law or regulation.
              </p>
            </section>

            <section id="ip" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">2. Intellectual Property Rights</h2>
              <p>
                We are the owner or licensee of all intellectual property rights in our Services, including all source code, databases, functionality, software, website designs, text, and graphics (“<strong>Content</strong>”), as well as the trademarks, service marks, and logos contained therein (“<strong>Marks</strong>”).
              </p>
            </section>

            <section id="userreps" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">3. User Representations</h2>
              <p>
                By using the Services, you represent and warrant that all registration information you submit will be true, accurate, current, and complete, and that you have the legal capacity and agree to comply with these Legal Terms.
              </p>
            </section>

            <section id="userreg" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">4. User Registration</h2>
              <p>
                You may be required to register to access certain features of the Services. You agree to keep your password confidential and will be responsible for all use of your account and credentials.
              </p>
            </section>

            <section id="purchases" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">5. Purchases and Payment</h2>
              <p>
                You agree to provide current, complete, and accurate purchase and account information for all transactions made via the Services, and to promptly update account and payment details when needed.
              </p>
            </section>

            <section id="returnno" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">6. Refund & Cancellation Policy</h2>
              <p>
                All sales and digital/consulting service fees are governed by the terms disclosed at the point of purchase unless otherwise required by applicable Nigerian law.
              </p>
            </section>

            <section id="prohibited" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">7. Prohibited Activities</h2>
              <p>
                You may not access or use the Services for any purpose other than that for which we make the Services available, including unauthorised scraping, automated extraction, or interfering with platform security.
              </p>
            </section>

            <section id="ugc" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">8. User Generated Contributions</h2>
              <p>
                Any content or submissions you provide through the Services must not infringe third-party rights, violate applicable laws, or contain harmful or misleading material.
              </p>
            </section>

            <section id="license" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">9. Contribution Licence</h2>
              <p>
                By submitting feedback, suggestions, or contributions, you agree that we may use and incorporate such feedback to improve and operate the Services.
              </p>
            </section>

            <section id="reviews" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">10. Guidelines for Reviews</h2>
              <p>
                Reviews and comments should reflect genuine user experience, remain respectful and lawful, and avoid false statements or promotional spam.
              </p>
            </section>

            <section id="sitemanage" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">11. Services Management</h2>
              <p>
                We reserve the right to monitor the Services for violations of these Legal Terms and to take appropriate legal or administrative action against users who violate them.
              </p>
            </section>

            <section id="ppno" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">12. Privacy Policy</h2>
              <p>
                We care about data privacy and security. Please review our Privacy Policy in accordance with applicable data protection laws, including the Nigeria Data Protection Act (NDPA).
              </p>
            </section>

            <section id="terms" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">13. Term and Termination</h2>
              <p>
                These Legal Terms remain in full force and effect while you use the Services. We reserve the right to suspend or terminate access for breaches of these terms or applicable law.
              </p>
            </section>

            <section id="modifications" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">14. Modifications and Interruptions</h2>
              <p>
                We cannot guarantee the Services will be available at all times due to hardware, software, or maintenance issues. We may modify or discontinue features without liability.
              </p>
            </section>

            <section id="law" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">15. Governing Law</h2>
              <p>
                These Legal Terms and your use of the Services are governed by and construed in accordance with the laws of the <strong>Federal Republic of Nigeria</strong>.
              </p>
            </section>

            <section id="disputes" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">16. Dispute Resolution</h2>
              <p>
                Parties agree to first attempt to resolve any dispute amicably through good-faith negotiations before escalating to formal dispute resolution or competent courts in Lagos, Nigeria.
              </p>
            </section>

            <section id="corrections" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">17. Corrections</h2>
              <p>
                There may be information on the Services that contains typographical errors, inaccuracies, or omissions. We reserve the right to correct any errors and update information at any time without prior notice.
              </p>
            </section>

            <section id="disclaimer" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">18. Disclaimer</h2>
              <p>
                The Services are provided on an “as-is” and “as-available” basis. To the fullest extent permitted by law, we disclaim all warranties, express or implied, regarding the Services and their accuracy.
              </p>
            </section>

            <section id="liability" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">19. Limitations of Liability</h2>
              <p>
                In no event will we or our directors, employees, or agents be liable to you or any third party for any indirect, consequential, exemplary, incidental, special, or punitive damages arising from your use of the Services.
              </p>
            </section>

            <section id="indemnification" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">20. Indemnification</h2>
              <p>
                You agree to defend, indemnify, and hold us harmless from and against any loss, damage, liability, claim, or demand arising out of your breach of these Legal Terms or violation of applicable law or third-party rights.
              </p>
            </section>

            <section id="userdata" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">21. User Data</h2>
              <p>
                We maintain certain data that you transmit to the Services for the purpose of managing performance and providing requested academic tools, though you remain solely responsible for data you transmit.
              </p>
            </section>

            <section id="electronic" className="space-y-2 pt-6 border-t border-light-border dark:border-dark-border">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">22. Electronic Communications, Transactions, and Signatures</h2>
              <p>
                Visiting the Services, sending us emails, and completing online forms constitute electronic communications. You consent to receive electronic communications and agree that electronic agreements, notices, and signatures satisfy legal requirements for written communication.
              </p>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}