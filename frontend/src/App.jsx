import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ApkAnalysisPage } from './pages/ApkAnalysisPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PhishingLabPage } from './pages/PhishingLabPage';
import { ProfileAuthPage } from './pages/ProfileAuthPage';
import { SocialEngineeringPage } from './pages/SocialEngineeringPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/phishing" element={<PhishingLabPage />} />
        <Route path="/social-engineering" element={<SocialEngineeringPage />} />
        <Route path="/digital-arrest" element={<Navigate to="/social-engineering" replace />} />
        <Route path="/apk-analysis" element={<ApkAnalysisPage />} />
        <Route path="/profile" element={<ProfileAuthPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
