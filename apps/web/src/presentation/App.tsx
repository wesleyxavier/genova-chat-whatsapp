import { I18nProvider } from '../i18n/I18nContext';
import { FloatingChatLauncher } from './components/organisms/FloatingChatLauncher';
import { useRoute } from './hooks/useRoute';
import { HomePage } from './pages/HomePage';
import { PrivacyPage } from './pages/PrivacyPage';

export function App() {
  const { pathname, navigate } = useRoute();

  const handleGoHome = () => navigate('/');
  const handleNavigatePrivacy = () => navigate('/privacidade');

  const isPrivacyPage = pathname === '/privacidade' || pathname === '/privacidade/';

  return (
    <I18nProvider>
      {isPrivacyPage ? (
        <PrivacyPage onGoHome={handleGoHome} onNavigatePrivacy={handleNavigatePrivacy} />
      ) : (
        <HomePage onGoHome={handleGoHome} onNavigatePrivacy={handleNavigatePrivacy} />
      )}
      <FloatingChatLauncher />
    </I18nProvider>
  );
}
