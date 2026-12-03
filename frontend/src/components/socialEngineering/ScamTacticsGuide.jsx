import { BookOpen } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';

const SCAM_CATEGORIES = [
  {
    title: 'Digital Arrest & Virtual Custody',
    pattern: '"Stay on video call / CBI warrant / RBI verification account"',
    explanation:
      'No police, CBI, NCB, or court authority conducts "digital arrests" over WhatsApp/Skype or demands escrow transfers to prove innocence.',
  },
  {
    title: 'Fake Authority & Parcel Seizure',
    pattern: '"Customs seized drugs linked to your Aadhaar / TRAI SIM block"',
    explanation:
      'Fraudsters fabricate courier seizures or SIM deactivation warnings to trigger panic before transferring victims to fake "officers".',
  },
  {
    title: 'Banking, KYC & OTP Theft',
    pattern: '"Account blocked today / share OTP to cancel / install AnyDesk"',
    explanation:
      'OTPs and remote-access apps (AnyDesk, TeamViewer) hand attackers immediate control over banking transactions.',
  },
  {
    title: 'WhatsApp & Phishing Lures',
    pattern: '"Unclaimed refund / prize / tap shortened link within 2 hours"',
    explanation:
      'Artificial deadlines and secrecy ("do not inform family") are engineered to prevent independent verification.',
  },
];

export function ScamTacticsGuide() {
  return (
    <SectionCard
      title="Common Social Engineering & Scam Patterns"
      subtitle="Reference indicators evaluated across digital arrest, impersonation, and financial fraud messages."
      action={
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FDF0F0] text-[#992D2D]">
          <BookOpen className="h-4 w-4" />
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {SCAM_CATEGORIES.map((item) => (
          <div key={item.title} className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-4">
            <h3 className="text-xs font-semibold text-[#252943]">{item.title}</h3>
            <p className="mt-2 rounded-lg border border-[#ECEEF7] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[11px] font-medium text-[#4A47B5]">
              {item.pattern}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#777B91]">{item.explanation}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
