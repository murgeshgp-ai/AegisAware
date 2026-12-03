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
      subtitle="Deceptive URL patterns inspected by the AegisAware parser."
      action={
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF6FE] text-[#1E4D8C]">
          <BookOpen className="h-4 w-4" />
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {PHISHING_PATTERNS.map((pattern) => (
          <div
            key={pattern.name}
            className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-4"
          >
            <h3 className="text-xs font-semibold text-[#252943]">{pattern.name}</h3>
            <p className="mt-2 rounded-lg border border-[#ECEEF7] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[11px] font-medium text-[#4A47B5] break-all">
              {pattern.example}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#777B91]">{pattern.explanation}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
