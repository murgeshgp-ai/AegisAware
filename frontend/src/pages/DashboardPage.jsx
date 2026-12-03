import { useEffect, useState } from 'react';
import { ArchitectureRoadmap } from '../components/dashboard/ArchitectureRoadmap';
import { QuickPreCheck } from '../components/dashboard/QuickPreCheck';
import { ReadinessBanner } from '../components/dashboard/ReadinessBanner';
import { RecentActivityCard } from '../components/dashboard/RecentActivityCard';
import { ThreatVectorCards } from '../components/dashboard/ThreatVectorCards';
import { VerificationProtocol } from '../components/dashboard/VerificationProtocol';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/useAuth';
import { EMERGENCY_TRIAGE_STEPS } from '../data/dashboardKnowledge';
import { apiRequest } from '../utils/apiClient';

function isFlaggedVerdict(verdict) {
  return verdict === 'high_risk_indicators' || verdict === 'suspicious_indicators';
}

export function DashboardPage() {
  const { user, getIdToken } = useAuth();

  const [sessionPrechecks, setSessionPrechecks] = useState([]);
  const [completedTriageIds, setCompletedTriageIds] = useState([]);
  const [healthState, setHealthState] = useState({
    loading: true,
    online: false,
    firebaseAdminConfigured: false,
    geminiConfigured: false,
  });

  const [savedHistory, setSavedHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');

  useEffect(() => {
    let active = true;

    apiRequest('/api/health')
      .then((data) => {
        if (!active) return;
        setHealthState({
          loading: false,
          online: data?.status === 'ok',
          firebaseAdminConfigured: Boolean(data?.firebaseAdminConfigured),
          geminiConfigured: Boolean(data?.geminiConfigured),
        });
      })
      .catch(() => {
        if (!active) return;
        setHealthState({
          loading: false,
          online: false,
          firebaseAdminConfigured: false,
          geminiConfigured: false,
        });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!user) {
      return () => {
        active = false;
      };
    }

    Promise.resolve()
      .then(() => {
        if (active) {
          setHistoryLoading(true);
          setHistoryError('');
        }
        return getIdToken();
      })
      .then((token) =>
        Promise.all([
          apiRequest('/api/url-analysis/history', { token }).catch(() => ({ scans: [] })),
          apiRequest('/api/social-engineering/history', { token }).catch(() => ({ analyses: [] })),
          apiRequest('/api/apk-analysis/history', { token }).catch(() => ({ analyses: [] })),
        ]),
      )
      .then(([urlRes, scamRes, apkRes]) => {
        if (!active) return;

        const merged = [
          ...(Array.isArray(urlRes?.scans) ? urlRes.scans : []).map((scan) => ({
            uidKey: `url-${scan.id}`,
            type: 'url',
            target: scan.hostname || scan.normalizedUrl || 'URL Inspection',
            verdict: scan.verdict,
            timestamp: scan.createdAt || null,
          })),
          ...(Array.isArray(scamRes?.analyses) ? scamRes.analyses : []).map((item) => ({
            uidKey: `scam-${item.id}`,
            type: 'scam',
            target: item.messagePreview || `${item.channel || 'Message'} analysis`,
            verdict: item.riskLevel,
            timestamp: item.createdAt || null,
          })),
          ...(Array.isArray(apkRes?.analyses) ? apkRes.analyses : []).map((item) => ({
            uidKey: `apk-${item.id}`,
            type: 'apk',
            target: item.metadata?.packageName || item.fileInfo?.fileName || 'APK Package',
            verdict: item.riskLevel,
            timestamp: item.createdAt || null,
          })),
        ].sort((a, b) => {
          const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
          const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
          return timeB - timeA;
        });

        setSavedHistory(merged);
      })
      .catch((error) => {
        if (!active) return;
        setHistoryError(error.message || 'Unable to load workspace history.');
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, getIdToken]);

  function handleRunPrecheck(analysis) {
    setSessionPrechecks((prev) => [
      {
        uidKey: `precheck-${Date.now()}-${prev.length}`,
        type: 'precheck',
        target: analysis.hostname || analysis.normalizedUrl,
        verdict: analysis.verdict,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
  }

  function handleToggleStep(stepId) {
    setCompletedTriageIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  }

  const activeSavedHistory = user ? savedHistory : [];
  const combinedActivities = user ? activeSavedHistory : sessionPrechecks;
  const flaggedActivityCount = combinedActivities.filter((item) =>
    isFlaggedVerdict(item.verdict),
  ).length;

  return (
    <AppShell
      pageTitle="Operations Dashboard"
      pageSubtitle="Phishing, Social Engineering & Scam Analysis, and Static APK Defense"
    >
      <div className="space-y-6">
        <ReadinessBanner
          user={user}
          sessionChecksCount={sessionPrechecks.length}
          savedActivityCount={activeSavedHistory.length}
          flaggedActivityCount={flaggedActivityCount}
          completedTriageCount={completedTriageIds.length}
          totalTriageCount={EMERGENCY_TRIAGE_STEPS.length}
          healthState={healthState}
        />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <QuickPreCheck onRunCheck={handleRunPrecheck} />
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

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <RecentActivityCard
              user={user}
              activities={combinedActivities}
              loading={Boolean(user) && historyLoading}
              error={user ? historyError : ''}
            />
          </div>
          <div className="xl:col-span-5">
            <ArchitectureRoadmap healthState={healthState} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
