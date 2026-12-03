import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { ScamHistoryList } from '../components/socialEngineering/ScamHistoryList';
import { ScamMessageForm } from '../components/socialEngineering/ScamMessageForm';
import { ScamTacticsGuide } from '../components/socialEngineering/ScamTacticsGuide';
import { ScamVerdictReport } from '../components/socialEngineering/ScamVerdictReport';
import { useAuth } from '../context/useAuth';
import { apiRequest } from '../utils/apiClient';

export function SocialEngineeringPage() {
  const { user, getIdToken } = useAuth();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const [activeReport, setActiveReport] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const [analyses, setAnalyses] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = useCallback(async () => {
    if (!user) return;
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const token = await getIdToken();
      const data = await apiRequest('/api/social-engineering/history', { token });
      setAnalyses(Array.isArray(data.analyses) ? data.analyses : []);
    } catch (error) {
      setHistoryError(error.message || 'Unable to load saved scam analyses.');
    } finally {
      setHistoryLoading(false);
    }
  }, [user, getIdToken]);

  useEffect(() => {
    let active = true;
    if (!user) {
      return () => {
        active = false;
      };
    }

    getIdToken()
      .then((token) => apiRequest('/api/social-engineering/history', { token }))
      .then((data) => {
        if (!active) return;
        setAnalyses(Array.isArray(data.analyses) ? data.analyses : []);
        setHistoryError('');
      })
      .catch((error) => {
        if (!active) return;
        setHistoryError(error.message || 'Unable to load saved scam analyses.');
      });

    return () => {
      active = false;
    };
  }, [user, getIdToken]);

  async function handleAnalyze({ messageText, channel, saveToHistory }) {
    setIsAnalyzing(true);
    setAnalyzeError('');
    try {
      const token = await getIdToken();
      const data = await apiRequest('/api/social-engineering/analyze', {
        method: 'POST',
        token,
        body: { messageText, channel, saveToHistory },
      });
      setActiveReport(data.report);
      setSelectedId(data.analysisId || null);
      if (saveToHistory && data.analysisId) {
        fetchHistory();
      }
    } catch (error) {
      setAnalyzeError(error.message || 'Social engineering analysis failed.');
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleSelect(item) {
    setActiveReport(item);
    setSelectedId(item.id);
    setAnalyzeError('');
  }

  async function handleDelete(analysisId) {
    setDeletingId(analysisId);
    try {
      const token = await getIdToken();
      await apiRequest(`/api/social-engineering/history/${encodeURIComponent(analysisId)}`, {
        method: 'DELETE',
        token,
      });
      setAnalyses((prev) => prev.filter((item) => item.id !== analysisId));
      if (selectedId === analysisId) {
        setSelectedId(null);
        setActiveReport(null);
      }
    } catch (error) {
      setHistoryError(error.message || 'Failed to delete analysis record.');
    } finally {
      setDeletingId(null);
    }
  }

  const visibleAnalyses = user ? analyses : [];
  const visibleReport = user ? activeReport : null;
  const visibleSelectedId = user ? selectedId : null;

  return (
    <AppShell
      pageTitle="Social Engineering & Scam Analysis"
      pageSubtitle="Digital arrest scams, fake authority impersonation, banking/OTP fraud, and suspicious message triage"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            <ScamMessageForm
              user={user}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              error={analyzeError}
            />
            <ScamVerdictReport report={visibleReport} />
          </div>

          <div className="xl:col-span-4">
            <ScamHistoryList
              user={user}
              analyses={visibleAnalyses}
              loading={historyLoading}
              error={historyError}
              selectedId={visibleSelectedId}
              onSelect={handleSelect}
              onDelete={handleDelete}
              onRefresh={fetchHistory}
              deletingId={deletingId}
            />
          </div>
        </div>

        <ScamTacticsGuide />
      </div>
    </AppShell>
  );
}
