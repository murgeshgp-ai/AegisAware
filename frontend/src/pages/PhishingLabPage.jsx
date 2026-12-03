import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { PhishingAnatomyGuide } from '../components/phishing/PhishingAnatomyGuide';
import { ScanHistoryList } from '../components/phishing/ScanHistoryList';
import { UrlAnalysisForm } from '../components/phishing/UrlAnalysisForm';
import { UrlVerdictReport } from '../components/phishing/UrlVerdictReport';
import { useAuth } from '../context/useAuth';
import { apiRequest } from '../utils/apiClient';

export function PhishingLabPage() {
  const { user, getIdToken } = useAuth();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const [activeReport, setActiveReport] = useState(null);
  const [selectedScanId, setSelectedScanId] = useState(null);

  const [scans, setScans] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = useCallback(async () => {
    if (!user) {
      return;
    }

    setHistoryLoading(true);
    setHistoryError('');
    try {
      const token = await getIdToken();
      const data = await apiRequest('/api/url-analysis/history', { token });
      setScans(Array.isArray(data.scans) ? data.scans : []);
    } catch (error) {
      setHistoryError(error.message || 'Unable to load saved scan history.');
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
      .then((token) => apiRequest('/api/url-analysis/history', { token }))
      .then((data) => {
        if (!active) return;
        setScans(Array.isArray(data.scans) ? data.scans : []);
        setHistoryError('');
      })
      .catch((error) => {
        if (!active) return;
        setHistoryError(error.message || 'Unable to load saved scan history.');
      });

    return () => {
      active = false;
    };
  }, [user, getIdToken]);

  async function handleAnalyze({ url, contextText, saveToHistory }) {
    setIsAnalyzing(true);
    setAnalyzeError('');
    try {
      const token = await getIdToken();
      const data = await apiRequest('/api/url-analysis/analyze', {
        method: 'POST',
        token,
        body: { url, contextText, saveToHistory },
      });

      setActiveReport(data.report);
      setSelectedScanId(data.scanId || null);

      if (saveToHistory && data.scanId) {
        fetchHistory();
      }
    } catch (error) {
      setAnalyzeError(error.message || 'URL inspection failed.');
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleSelectScan(scan) {
    setActiveReport(scan);
    setSelectedScanId(scan.id);
    setAnalyzeError('');
  }

  async function handleDeleteScan(scanId) {
    setDeletingId(scanId);
    try {
      const token = await getIdToken();
      await apiRequest(`/api/url-analysis/history/${encodeURIComponent(scanId)}`, {
        method: 'DELETE',
        token,
      });
      setScans((prev) => prev.filter((item) => item.id !== scanId));
      if (selectedScanId === scanId) {
        setSelectedScanId(null);
        setActiveReport(null);
      }
    } catch (error) {
      setHistoryError(error.message || 'Failed to delete scan record.');
    } finally {
      setDeletingId(null);
    }
  }

  const visibleScans = user ? scans : [];
  const visibleReport = user ? activeReport : null;
  const visibleSelectedScanId = user ? selectedScanId : null;

  return (
    <AppShell
      pageTitle="Phishing & Suspicious URL Lab"
      pageSubtitle="Server-side SSRF-safe inspection, redirect tracing, and AI lure explanation"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            <UrlAnalysisForm
              user={user}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              error={analyzeError}
            />
            <UrlVerdictReport report={visibleReport} />
          </div>

          <div className="xl:col-span-4">
            <ScanHistoryList
              user={user}
              scans={visibleScans}
              loading={historyLoading}
              error={historyError}
              selectedScanId={visibleSelectedScanId}
              onSelectScan={handleSelectScan}
              onDeleteScan={handleDeleteScan}
              onRefresh={fetchHistory}
              deletingId={deletingId}
            />
          </div>
        </div>

        <PhishingAnatomyGuide />
      </div>
    </AppShell>
  );
}
