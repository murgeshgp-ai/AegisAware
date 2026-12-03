import { useState } from 'react';
import { ArchitectureRoadmap } from '../components/dashboard/ArchitectureRoadmap';
import { QuickPreCheck } from '../components/dashboard/QuickPreCheck';
import { ReadinessBanner } from '../components/dashboard/ReadinessBanner';
import { ThreatVectorCards } from '../components/dashboard/ThreatVectorCards';
import { VerificationProtocol } from '../components/dashboard/VerificationProtocol';
import { AppShell } from '../components/layout/AppShell';
import { EMERGENCY_TRIAGE_STEPS } from '../data/dashboardKnowledge';

export function DashboardPage() {
  const [sessionChecksCount, setSessionChecksCount] = useState(0);
  const [completedTriageIds, setCompletedTriageIds] = useState([]);

  function handleToggleStep(stepId) {
    setCompletedTriageIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  }

  return (
    <AppShell
      pageTitle="Cybersecurity Operations Dashboard"
      pageSubtitle="Phishing, Social Engineering & Scam Analysis, and Malicious Application Defense"
    >
      <div className="space-y-6">
        <ReadinessBanner
          sessionChecksCount={sessionChecksCount}
          completedTriageCount={completedTriageIds.length}
          totalTriageCount={EMERGENCY_TRIAGE_STEPS.length}
        />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <QuickPreCheck onRunCheck={() => setSessionChecksCount((count) => count + 1)} />
          </div>
          <div className="xl:col-span-5">
            <VerificationProtocol
              completedIds={completedTriageIds}
              onToggleStep={handleToggleStep}
              onResetSteps={() => setCompletedTriageIds([])}
            />
          </div>
        </div>

        <ThreatVectorCards />

        <ArchitectureRoadmap />
      </div>
    </AppShell>
  );
}
