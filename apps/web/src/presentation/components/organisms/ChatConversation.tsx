import { useEffect, useRef, type FormEvent } from 'react';
import { RotateCcw, Send, X } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import type { UseWebChatResult } from '../../hooks/useWebChat';
import { Button } from '../atoms/Button';
import { ChurchFamilyLogo } from '../atoms/ChurchFamilyLogo';
import { Input } from '../atoms/Input';
import { ChatMessageBubble } from '../molecules/ChatMessageBubble';
import { InlineErrorBanner } from '../molecules/InlineErrorBanner';
import { TypingIndicator } from '../molecules/TypingIndicator';

export interface ChatConversationProps {
  chat: UseWebChatResult;
  onClose?: () => void;
  className?: string;
}

export function ChatConversation({ chat, onClose, className = '' }: ChatConversationProps) {
  const { t } = useI18n();
  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat.messages.length, chat.isSending, chat.isLoadingWelcome, chat.errorKind]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!chat.draft.trim() || chat.isSending) {
      return;
    }
    void chat.sendText(chat.draft);
  };

  const errorMessage = (() => {
    if (!chat.errorKind) {
      return null;
    }
    if (chat.failedKind === 'welcome') {
      return t.chat.welcomeError;
    }
    switch (chat.errorKind) {
      case 'rate_limit':
        return t.chat.rateLimitError;
      case 'server':
        return t.chat.serverError;
      default:
        return t.chat.networkError;
    }
  })();

  return (
    <div className={`flex h-full flex-col overflow-hidden bg-white ${className}`}>
      <div className="flex items-center justify-between gap-2.5 border-b border-[#EAF0EC] bg-white px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#C6DFD2] bg-[#E6F2EC]">
            <ChurchFamilyLogo variant="badge" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-[0.875rem] font-bold leading-tight tracking-[-0.01em] text-[#1A2420]">
              {t.chat.title}
            </h2>
            <p className="mt-0.5 truncate text-[0.6875rem] text-[#4A5952]">{t.chat.subtitle}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void chat.resetConversation()}
            aria-label={t.chat.resetAriaLabel}
            disabled={chat.isSending || chat.isLoadingWelcome}
            className="min-h-[32px] px-2 py-1 text-[0.75rem]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.chat.resetButton}</span>
          </Button>
          {onClose ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              aria-label={t.chat.closeAriaLabel}
              className="min-h-[32px] px-2 py-1"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>

      <div className="chat-scrollbar flex-1 space-y-2.5 overflow-y-auto bg-[#FAFBFB] px-3.5 py-3.5">
        {chat.messages.length === 0 && chat.isLoadingWelcome ? (
          <div className="flex flex-col gap-2">
            <p className="text-[0.8125rem] text-[#4A5952]">{t.chat.emptyState}</p>
            <TypingIndicator />
          </div>
        ) : null}

        {chat.messages.map((message) => (
          <ChatMessageBubble
            key={message.id}
            message={message}
            disableQuickReplies={chat.isSending || chat.isLoadingWelcome}
            onSelectQuickReply={(option) => void chat.selectQuickReply(option)}
          />
        ))}

        {chat.isSending ? <TypingIndicator /> : null}

        {errorMessage ? (
          <InlineErrorBanner
            message={errorMessage}
            retryLabel={t.chat.retryButton}
            onRetry={() => void chat.retryLastFailed()}
          />
        ) : null}

        <div ref={scrollAnchorRef} />
      </div>

      <div className="border-t border-[#EAF0EC] bg-white px-3 py-2.5">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={chat.draft}
            onChange={(event) => chat.setDraft(event.target.value)}
            placeholder={t.chat.inputPlaceholder}
            aria-label={t.chat.inputAriaLabel}
            disabled={chat.isSending}
            autoComplete="off"
            className="min-h-[36px] rounded-[10px] py-1.5 text-[0.8125rem]"
          />
          <Button
            type="submit"
            variant="primary"
            aria-label={t.chat.sendAriaLabel}
            disabled={!chat.draft.trim() || chat.isSending}
            className="min-h-[36px] shrink-0 rounded-[10px] px-3 py-1.5 text-[0.75rem]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t.chat.sendButton}</span>
          </Button>
        </form>
        <p className="mt-1.5 text-[0.65625rem] text-[#4A5952]">{t.chat.sessionNotice}</p>
      </div>
    </div>
  );
}
