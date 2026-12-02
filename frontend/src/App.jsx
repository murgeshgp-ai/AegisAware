import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { NAV_ITEMS } from './config/navigation';
import { DashboardPage } from './pages/DashboardPage';
import { ModulePreviewPage } from './pages/ModulePreviewPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PhishingLabPage } from './pages/PhishingLabPage';
import { ProfileAuthPage } from './pages/ProfileAuthPage';

export default function App() {
  const plannedModules = NAV_ITEMS.filter(
    (item) => item.path !== '/' && item.path !== '/profile' && item.path !== '/phishing',
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/phishing" element={<PhishingLabPage />} />
        <Route path="/profile" element={<ProfileAuthPage />} />
        {plannedModules.map((moduleConfig) => (
          <Route
            key={moduleConfig.id}
            path={moduleConfig.path}
            element={<ModulePreviewPage moduleConfig={moduleConfig} />}
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
