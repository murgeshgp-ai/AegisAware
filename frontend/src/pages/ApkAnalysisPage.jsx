import { useCallback, useEffect, useState } from 'react';
import { ApkHistoryList } from '../components/apk/ApkHistoryList';
import { ApkReportView } from '../components/apk/ApkReportView';
import { ApkUploadForm } from '../components/apk/ApkUploadForm';
import { AppShell } from '../components/layout/AppShell';
import { useAuth } from '../context/useAuth';
import { apiRequest, apiUpload } from '../utils/apiClient';

export function ApkAnalysisPage() {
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
      const data = await apiRequest('/api/apk-analysis/history', { token });
      setAnalyses(Array.isArray(data.analyses) ? data.analyses : []);
    } catch (error) {
      setHistoryError(error.message || 'Unable to load saved APK reports.');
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
      .then((token) => apiRequest('/api/apk-analysis/history', { token }))
      .then((data) => {
        if (!active) return;
        setAnalyses(Array.isArray(data.analyses) ? data.analyses : []);
        setHistoryError('');
      })
      .catch((error) => {
        if (!active) return;
        setHistoryError(error.message || 'Unable to load saved APK reports.');
      });

    return () => {
      active = false;
    };
  }, [user, getIdToken]);

  async function handleAnalyze({ file, saveToHistory }) {
    setIsAnalyzing(true);
    setAnalyzeError('');
    try {
      const token = await getIdToken();
      const formData = new FormData();
      formData.append('apk', file);
      formData.append('saveToHistory', String(saveToHistory));

      const data = await apiUpload('/api/apk-analysis/analyze', {
        formData,
        token,
      });

      setActiveReport(data.report);
      setSelectedId(data.analysisId || null);

      if (saveToHistory && data.analysisId) {
        fetchHistory();
      }
    } catch (error) {
      setAnalyzeError(error.message || 'Static APK inspection failed.');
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
      await apiRequest(`/api/apk-analysis/history/${encodeURIComponent(analysisId)}`, {
        method: 'DELETE',
        token,
      });
      setAnalyses((prev) => prev.filter((item) => item.id !== analysisId));
      if (selectedId === analysisId) {
        setSelectedId(null);
        setActiveReport(null);
      }
    } catch (error) {
      setHistoryError(error.message || 'Failed to delete APK report.');
    } finally {
      setDeletingId(null);
    }
  }

  const visibleAnalyses = user ? analyses : [];
  const visibleReport = user ? activeReport : null;
  const visibleSelectedId = user ? selectedId : null;

  return (
    <AppShell
      pageTitle="APK Security Analysis"
      pageSubtitle="Non-executing static inspection for AndroidManifest.xml, dangerous permissions, hashes, and archive indicators"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <ApkUploadForm
            user={user}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            error={analyzeError}
          />
          <ApkReportView report={visibleReport} />
        </div>

        <div className="xl:col-span-4">
          <ApkHistoryList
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
    </AppShell>
  );
}
