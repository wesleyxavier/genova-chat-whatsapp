import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import type { UseWebChatResult } from '../../hooks/useWebChat';
import { ChurchFamilyLogo } from '../atoms/ChurchFamilyLogo';
import { ChatConversation } from './ChatConversation';

export interface ChatWidgetProps {
  chat: UseWebChatResult;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function ChatWidget({ chat, isOpen, onOpen, onClose }: ChatWidgetProps) {
  const { t } = useI18n();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleToggle = () => {
    if (isOpen) {
      onClose();
    } else {
      onOpen();
    }
  };

  return (
    <div className="group/launcher fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-5 sm:right-5">
      <section
        role="dialog"
        aria-modal="false"
        aria-label={t.chat.title}
        aria-hidden={!isOpen}
        className={`mb-3.5 flex h-[min(560px,calc(100vh-7.5rem))] w-[min(360px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-[18px] border border-[#DCE7E0] bg-white shadow-chat-window transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none invisible translate-y-3.5 scale-[0.94] opacity-0'
        }`}
      >
        <ChatConversation chat={chat} />
      </section>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[88px] right-0 whitespace-nowrap rounded-full border border-[#D4E8DC] bg-white px-3 py-1.5 text-[12px] font-semibold tracking-[-0.01em] text-[#1F6B4A] shadow-[0_6px_16px_rgba(14,84,46,0.1)] transition-all duration-200 ${
          isOpen
            ? 'translate-y-1.5 scale-95 opacity-0'
            : 'translate-y-1.5 scale-95 opacity-0 group-hover/launcher:translate-y-0 group-hover/launcher:scale-100 group-hover/launcher:opacity-100 group-focus-within/launcher:translate-y-0 group-focus-within/launcher:scale-100 group-focus-within/launcher:opacity-100'
        }`}
      >
        {t.chat.greetingTooltip}
        <span className="absolute -bottom-[5px] right-[26px] h-2 w-2 rotate-45 border-b border-r border-[#D4E8DC] bg-white" />
      </div>

      <div className="flex flex-col items-center">
        <div className={`relative ${isOpen ? '' : 'chatbot-float-bob'}`}>
          {!isOpen ? (
            <div
              aria-hidden="true"
              className="chatbot-pulse-ring pointer-events-none absolute -inset-1 rounded-full border-2 border-[#2F7D5B]/35"
            />
          ) : null}

          <button
            type="button"
            onClick={handleToggle}
            aria-label={isOpen ? t.chat.closeAriaLabel : t.chat.openFloatingLabel}
            aria-expanded={isOpen}
            aria-pressed={isOpen}
            className="chatbot-fab relative flex h-[68px] w-[68px] cursor-pointer items-center justify-center rounded-full border-[1.5px] border-white/30 outline-none transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.07] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#008B7D] focus-visible:ring-offset-2"
          >
            <span
              className={`absolute flex h-10 w-10 items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpen ? 'scale-50 rotate-45 opacity-0' : 'scale-100 rotate-0 opacity-100'
              }`}
              aria-hidden="true"
            >
              <ChurchFamilyLogo variant="bubble" />
            </span>

            <span
              className={`absolute flex h-7 w-7 items-center justify-center text-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpen ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-90 opacity-0'
              }`}
              aria-hidden="true"
            >
              <X className="h-6 w-6" strokeWidth={2.4} />
            </span>

            <span
              aria-hidden="true"
              className={`chatbot-status-dot absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-[2.5px] border-[#F6F7F6] bg-[#4ADE80] shadow-[0_2px_6px_rgba(11,75,40,0.25)] transition-all duration-200 ${
                isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
              }`}
            />
          </button>
        </div>

        <div
          aria-hidden="true"
          className="chatbot-ground-shadow pointer-events-none mt-2 h-2 w-[46px] rounded-full"
        />
      </div>
    </div>
  );
}
