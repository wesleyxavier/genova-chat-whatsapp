import { ChurchInfoSection } from '../components/organisms/ChurchInfoSection';
import { HeroSection } from '../components/organisms/HeroSection';
import { PublicFooter } from '../components/organisms/PublicFooter';
import { PublicHeader } from '../components/organisms/PublicHeader';
import { useChurchInfo } from '../hooks/useChurchInfo';

export interface HomePageProps {
  onNavigatePrivacy: () => void;
  onGoHome: () => void;
}

export function HomePage({ onNavigatePrivacy, onGoHome }: HomePageProps) {
  const { church, isLoading, hasError, reload } = useChurchInfo();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1C1917]">
      <PublicHeader churchName={church?.name} onGoHome={onGoHome} />

      <main className="flex-1">
        <HeroSection church={church} />
        <ChurchInfoSection
          church={church}
          isLoading={isLoading}
          hasError={hasError}
          onRetry={reload}
        />
      </main>

      <PublicFooter
        churchName={church?.name}
        socialLinks={church?.socialLinks}
        whatsappUrl={church?.secretary.waUrl || church?.whatsappBotUrl}
        onNavigatePrivacy={onNavigatePrivacy}
      />
    </div>
  );
}
