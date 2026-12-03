import { AlertCircle, KeyRound, Loader2, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

const CHANNELS = [
  { value: 'whatsapp', label: 'WhatsApp Message' },
  { value: 'sms', label: 'SMS / Text Message' },
  { value: 'email', label: 'Email' },
  { value: 'call_transcript', label: 'Call / Video Transcript' },
  { value: 'other', label: 'Other Message' },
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
      subtitle="Inspect WhatsApp, SMS, email, or call transcripts for digital arrest coercion, fake authority impersonation, banking/OTP fraud, and manipulation tactics."
      action={<StatusBadge tone="active">Phase 4 · Active</StatusBadge>}
    >
      {!user ? (
        <div className="space-y-4 rounded-lg border border-amber-500/25 bg-amber-500/5 p-4">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-100">
                Sign in required for server-side scam analysis &amp; history
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                Gemini-assisted analysis and saved Firestore history are authenticated and isolated
                to your account UID. Sign in on the Profile page to analyze suspicious messages.
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-medium text-slate-950 transition-colors hover:bg-cyan-400"
          >
            Go to Profile &amp; Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="scam-channel-select"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Message Source / Channel
              </label>
              <select
                id="scam-channel-select"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {CHANNELS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end justify-start sm:justify-end">
              <span className="font-mono text-xs text-slate-400">
                {messageText.length} / 4000 characters
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="scam-message-input"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Suspicious Message or Call Transcript
            </label>
            <textarea
              id="scam-message-input"
              rows={5}
              maxLength={4000}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Paste the suspicious WhatsApp message, SMS, email, OTP request, or summary of a threatening video call..."
              className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={saveToHistory}
                onChange={(e) => setSaveToHistory(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-[#070B14] accent-cyan-500"
              />
              Save analysis report to my Firestore history
            </label>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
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

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            <span>Test examples:</span>
            {TEST_EXAMPLES.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => applyExample(example)}
                className="rounded-md border border-slate-800 bg-[#090E1A] px-2.5 py-1 text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
              >
                {example.label}
              </button>
            ))}
          </div>

          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p>{displayedError}</p>
            </div>
          )}
        </form>
      )}
    </SectionCard>
  );
}
