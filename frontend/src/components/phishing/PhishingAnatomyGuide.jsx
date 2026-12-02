import { BookOpen } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';

const PHISHING_PATTERNS = [
  {
    name: 'Userinfo (@) Host Masking',
    example: 'https://bank-support.com@198.51.100.24/login',
    explanation:
      'Browsers treat everything before "@" as optional username credentials. The real destination is the host after "@".',
  },
  {
    name: 'IDN Homograph / Punycode (xn--)',
    example: 'https://xn--pypal-4ve.com/signin',
    explanation:
      'Attackers register Cyrillic or accented Unicode lookalikes that translate to "xn--" labels under DNS.',
  },
  {
    name: 'Subdomain Brand Spoofing',
    example: 'https://portal.tax-refund.verify-user.example.org',
    explanation:
      'Only the rightmost domain before the first "/" (here, example.org) controls ownership—leftmost words are arbitrary subdomains.',
  },
  {
    name: 'Shortener & Redirect Hiding',
    example: 'https://bit.ly/3xExample -> external redirect',
    explanation:
      'URL shorteners hide the final landing domain; always trace redirects before opening on a primary device.',
  },
];

export function PhishingAnatomyGuide() {
  return (
    <SectionCard
      title="Phishing Link Anatomy Reference"
      subtitle="Key deceptive URL structures evaluated by the AegisAware inspector."
      action={<BookOpen className="h-4 w-4 text-cyan-400" />}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {PHISHING_PATTERNS.map((pattern) => (
          <div
            key={pattern.name}
            className="rounded-lg border border-slate-800 bg-[#090E1A] p-4"
          >
            <h3 className="text-xs font-semibold text-slate-100">{pattern.name}</h3>
            <p className="mt-1.5 rounded bg-[#070B14] px-2.5 py-1.5 font-mono text-[11px] text-cyan-300 break-all">
              {pattern.example}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">{pattern.explanation}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
