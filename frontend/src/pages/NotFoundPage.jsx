import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { SectionCard } from '../components/ui/SectionCard';

export function NotFoundPage() {
  return (
    <AppShell pageTitle="Route Not Found" pageSubtitle="Requested platform module does not exist">
      <SectionCard>
        <div className="flex flex-col items-start gap-4 py-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F0FD] text-[#6865D9]">
            <Compass className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#252943]">404 — Page Not Found</h2>
            <p className="text-sm text-[#777B91]">
              The route you requested is not registered in this workspace.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#6865D9] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5753C9]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </SectionCard>
    </AppShell>
  );
}
