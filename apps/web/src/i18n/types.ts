import type { Locale } from '../domain/entities/chat';

export interface TranslationDictionary {
  brand: {
    fallbackName: string;
    subtitle: string;
    publicBadge: string;
  };
  locale: {
    switcherLabel: string;
    ptLabel: string;
    enLabel: string;
    esLabel: string;
  };
  header: {
    whatsappCta: string;
    openChat: string;
  };
  hero: {
    welcomeBadge: string;
    fallbackTagline: string;
    primaryCta: string;
    secondaryCta: string;
    description: string;
  };
  church: {
    loadingTitle: string;
    loadingMessage: string;
    errorTitle: string;
    errorMessage: string;
    retryButton: string;
    schedulesTitle: string;
    schedulesEmpty: string;
    addressTitle: string;
    openMaps: string;
    secretaryTitle: string;
    secretaryCta: string;
    announcementsTitle: string;
    announcementsEmpty: string;
  };
  chat: {
    title: string;
    subtitle: string;
    resetButton: string;
    resetAriaLabel: string;
    closeAriaLabel: string;
    openFloatingLabel: string;
    greetingTooltip: string;
    inputPlaceholder: string;
    inputAriaLabel: string;
    sendButton: string;
    sendAriaLabel: string;
    typingLabel: string;
    emptyState: string;
    welcomeError: string;
    networkError: string;
    rateLimitError: string;
    serverError: string;
    retryButton: string;
    handoffCta: string;
    handoffBadge: string;
    userLabel: string;
    botLabel: string;
    quickRepliesAriaLabel: string;
    sessionNotice: string;
  };
  footer: {
    rights: string;
    privacyLink: string;
    publicInfoNote: string;
  };
  privacy: {
    backHome: string;
    badge: string;
    title: string;
    updatedAt: string;
    intro: string;
    sections: {
      dataCollectedTitle: string;
      dataCollectedBody: string;
      usageTitle: string;
      usageBody: string;
      storageTitle: string;
      storageBody: string;
      whatsappTitle: string;
      whatsappBody: string;
      rightsTitle: string;
      rightsBody: string;
    };
    contactTitle: string;
    contactBody: string;
    contactCta: string;
  };
}

export type { Locale };
