import {
  AlertCircle,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { useState } from 'react';
import { AuthGateBanner } from '../ui/AuthGateBanner';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

const CHANNELS = [
  { value: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle },
  { value: 'sms', label: 'SMS / Text', Icon: Smartphone },
  { value: 'email', label: 'Email', Icon: Mail },
  { value: 'call_transcript', label: 'Call / Video', Icon: PhoneCall },
  { value: 'other', label: 'Other', Icon: MessageSquare },
];

const TEST_EXAMPLES = [
  {
    label: 'Digital Arrest / CBI Call',
    channel: 'call_transcript',
    messageText:
      'This is Inspector Sharma from CBI Cyber Crime Cell. A parcel with illegal drugs and your Aadhaar has been seized at Customs. A non-bailable arrest warrant is issued. You are under digital arrest—stay on this Skype video call, keep your camera on, do not tell anyone, and transfer Rs. 85,000 to the RBI verification account within 2 hours.',
  },
  {
    label: 'Bank KYC & OTP Fraud',
    channel: 'sms',
    messageText:
      'URGENT: Your bank netbanking account will be blocked today. Update your KYC immediately at http://198.51.100.40/kyc-verify or share the 6-digit OTP sent to your mobile to cancel the block.',
  },
  {
    label: 'WhatsApp Impersonation',
    channel: 'whatsapp',
    messageText:
      'Hello, TRAI has flagged your mobile number for illegal SIM misuse. Your number will be disconnected within 2 hours. Install AnyDesk QuickSupport or click https://bit.ly/3xSampleVerify for urgent action.',
  },
];

export function ScamMessageForm({ user, onAnalyze, isAnalyzing, error }) {
  const [channel, setChannel] = useState('whatsapp');
  const [messageText, setMessageText] = useState('');
  const [saveToHistory, setSaveToHistory] = useState(true);
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    const trimmed = messageText.trim();
    if (trimmed.length < 10) {
      setValidationError(
        'Enter at least 10 characters of the suspicious message or call transcript.',
      );
      return;
    }
    if (trimmed.length > 4000) {
      setValidationError('Message text must be 4000 characters or fewer.');
      return;
    }

    onAnalyze({
      messageText: trimmed,
      channel,
      saveToHistory,
    });
  }

  function applyExample(example) {
    setValidationError('');
    setChannel(example.channel);
    setMessageText(example.messageText);
  }

  const displayedError = validationError || error;

  return (
    <SectionCard
      title="Social Engineering & Scam Message Analyzer"
      subtitle="Evaluate WhatsApp messages, SMS alerts, emails, or call transcripts for digital arrest coercion, fake authority impersonation, and financial/OTP fraud."
      action={
        <StatusBadge tone="active" dot>
          Live Analyzer
        </StatusBadge>
      }
    >
      {!user ? (
        <AuthGateBanner
          title="Sign in required for scam & social-engineering analysis"
          description="Gemini contextual threat analysis and Firestore report history are authenticated per account UID. Sign in on the Profile page to analyze suspicious messages."
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <p className="mb-2 block text-xs font-semibold text-[#252943]">
              Message Source / Channel
            </p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Message channel">
              {CHANNELS.map((item) => {
                const Icon = item.Icon;
                const active = channel === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setChannel(item.value)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                      active
                        ? 'border-[#6865D9] bg-[#F0F0FD] text-[#4A47B5] shadow-xs'
                        : 'border-[#E6E8F2] bg-[#F9FAFD] text-[#5A5E75] hover:border-[#C7CBE0] hover:bg-[#FFFFFF] hover:text-[#252943]'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#6865D9]' : 'text-[#777B91]'}`} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="scam-message-input"
                className="block text-xs font-semibold text-[#252943]"
              >
                Suspicious Message or Call Transcript
              </label>
              <span className="font-mono text-[11px] text-[#777B91] tabular-nums">
                {messageText.length} / 4000 characters
              </span>
            </div>
            <textarea
              id="scam-message-input"
              rows={6}
              maxLength={4000}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Paste the suspicious WhatsApp message, SMS, email, OTP request, or summary of a threatening video call..."
              className="saas-input w-full rounded-xl px-4 py-3 text-xs leading-relaxed sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#5A5E75]">
              <input
                type="checkbox"
                checked={saveToHistory}
                onChange={(e) => setSaveToHistory(e.target.checked)}
                className="h-4 w-4 rounded border-[#DDE0EE] accent-[#6865D9]"
              />
              Save analysis report to my Firestore history
            </label>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6865D9] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#5753C9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Message...
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4" />
                  Analyze Threat Indicators
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#ECEEF7] pt-3.5 text-xs text-[#777B91]">
            <span className="font-medium">Scenarios:</span>
            {TEST_EXAMPLES.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => applyExample(example)}
                className="rounded-lg border border-[#E6E8F2] bg-[#F9FAFD] px-2.5 py-1 text-xs font-medium text-[#5A5E75] transition-colors hover:border-[#6865D9]/40 hover:bg-[#F0F0FD] hover:text-[#4A47B5]"
              >
                {example.label}
              </button>
            ))}
          </div>

          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#E88787]/65 bg-[#FDF0F0] p-3.5 text-xs text-[#992D2D]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{displayedError}</p>
            </div>
          )}
        </form>
      )}
    </SectionCard>
  );
}
