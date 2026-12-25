import { useState } from 'react';
import { useI18n } from '../../../i18n/useI18n';
import { useWebChat } from '../../hooks/useWebChat';
import { ChatWidget } from './ChatWidget';

export interface FloatingChatLauncherProps {
  defaultOpen?: boolean;
}

export function FloatingChatLauncher({ defaultOpen = false }: FloatingChatLauncherProps) {
  const { locale } = useI18n();
  const chat = useWebChat(locale);
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <ChatWidget
      chat={chat}
      isOpen={isOpen}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
    />
  );
}
