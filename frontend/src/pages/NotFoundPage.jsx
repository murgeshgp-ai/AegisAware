import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { SectionCard } from '../components/ui/SectionCard';

export function NotFoundPage() {
  return (
    <AppShell pageTitle="Route Not Found" pageSubtitle="Requested platform module does not exist">
      <SectionCard>
        <div className="flex flex-col items-start gap-4 py-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-800 bg-[#090E1A] text-cyan-300">
            <Compass className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-100">404 — Page Not Found</h2>
            <p className="text-sm text-slate-400">
              The route you requested is not registered in this workspace.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </SectionCard>
    </AppShell>
  );
}
