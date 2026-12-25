import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChatService,
  createBotMessage,
  createUserMessage,
  trimMessages,
} from '../../application/use_cases/chat_service';
import {
  ChatApiError,
  type ChatErrorKind,
  type ChatMessage,
  type Locale,
  type QuickReplyOption,
} from '../../domain/entities/chat';
import { ChatApiRepository } from '../../infrastructure/http/chat_api_repository';
import { LocalStorageChatSessionStore } from '../../infrastructure/storage/local_storage_chat_session_store';

interface FailedPayload {
  kind: 'welcome' | 'message';
  text?: string;
  actionId?: string;
}

export interface UseWebChatResult {
  sessionId: string;
  messages: ChatMessage[];
  draft: string;
  setDraft: (value: string) => void;
  isSending: boolean;
  isLoadingWelcome: boolean;
  errorKind: ChatErrorKind | null;
  failedKind: 'welcome' | 'message' | null;
  sendText: (text: string) => Promise<void>;
  selectQuickReply: (option: QuickReplyOption) => Promise<void>;
  retryLastFailed: () => Promise<void>;
  resetConversation: () => Promise<void>;
}

function resolveErrorKind(error: unknown): ChatErrorKind {
  if (error instanceof ChatApiError) {
    return error.kind;
  }
  return 'network';
}

export function useWebChat(locale: Locale): UseWebChatResult {
  const service = useMemo(
    () => new ChatService(new ChatApiRepository(), new LocalStorageChatSessionStore()),
    [],
  );

  const initialSession = useMemo(() => service.loadSession(), [service]);
  const [sessionId, setSessionId] = useState(initialSession.sessionId);
  const [messages, setMessages] = useState<ChatMessage[]>(initialSession.messages);
  const [lastState, setLastState] = useState<string | undefined>(initialSession.lastState);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoadingWelcome, setIsLoadingWelcome] = useState(false);
  const [errorKind, setErrorKind] = useState<ChatErrorKind | null>(null);
  const [failedPayload, setFailedPayload] = useState<FailedPayload | null>(null);

  const hasBootstrappedWelcome = useRef(false);
  const activeSessionIdRef = useRef(sessionId);
  const messagesRef = useRef(messages);

  useEffect(() => {
    activeSessionIdRef.current = sessionId;
  }, [sessionId]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    service.persistSession({ sessionId, messages, lastState });
  }, [service, sessionId, messages, lastState]);

  const loadWelcome = useCallback(
    async (targetLocale: Locale, currentSessionId: string) => {
      setIsLoadingWelcome(true);
      setErrorKind(null);
      setFailedPayload(null);

      try {
        const response = await service.fetchWelcome(targetLocale);
        if (response.sessionId && response.sessionId !== currentSessionId) {
          setSessionId(response.sessionId);
        }
        setLastState(response.nextState);
        setMessages((prev) => (prev.length === 0 ? [createBotMessage(response)] : prev));
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setErrorKind(resolveErrorKind(error));
        setFailedPayload({ kind: 'welcome' });
      } finally {
        setIsLoadingWelcome(false);
      }
    },
    [service],
  );

  useEffect(() => {
    if (hasBootstrappedWelcome.current) {
      return;
    }
    hasBootstrappedWelcome.current = true;
    if (messages.length === 0) {
      void loadWelcome(locale, sessionId);
    }
  }, [loadWelcome, locale, messages.length, sessionId]);

  const dispatchMessage = useCallback(
    async (text: string, actionId: string | undefined, isRetry: boolean) => {
      const trimmed = text.trim();
      if (!trimmed || isSending) {
        return;
      }

      setErrorKind(null);
      setFailedPayload(null);
      setIsSending(true);

      if (!isRetry) {
        const optimisticUserMessage = createUserMessage(trimmed);
        setMessages((prev) => trimMessages([...prev, optimisticUserMessage]));
        setDraft('');
      }

      try {
        const response = await service.sendMessage({
          sessionId: activeSessionIdRef.current,
          text: trimmed,
          actionId,
          locale,
        });

        if (response.sessionId && response.sessionId !== activeSessionIdRef.current) {
          setSessionId(response.sessionId);
        }
        setLastState(response.nextState);
        setMessages((prev) => trimMessages([...prev, createBotMessage(response)]));
      } catch (error) {
        setErrorKind(resolveErrorKind(error));
        setFailedPayload({ kind: 'message', text: trimmed, actionId });
        if (!actionId) {
          setDraft(trimmed);
        }
      } finally {
        setIsSending(false);
      }
    },
    [isSending, locale, service],
  );

  const sendText = useCallback(
    async (text: string) => {
      await dispatchMessage(text, undefined, false);
    },
    [dispatchMessage],
  );

  const selectQuickReply = useCallback(
    async (option: QuickReplyOption) => {
      await dispatchMessage(option.label, option.id, false);
    },
    [dispatchMessage],
  );

  const retryLastFailed = useCallback(async () => {
    if (!failedPayload) {
      return;
    }
    if (failedPayload.kind === 'welcome') {
      await loadWelcome(locale, activeSessionIdRef.current);
      return;
    }
    if (failedPayload.text) {
      await dispatchMessage(failedPayload.text, failedPayload.actionId, true);
    }
  }, [dispatchMessage, failedPayload, loadWelcome, locale]);

  const resetConversation = useCallback(async () => {
    const fresh = service.resetSession();
    setSessionId(fresh.sessionId);
    setMessages([]);
    setLastState(undefined);
    setDraft('');
    setErrorKind(null);
    setFailedPayload(null);
    await loadWelcome(locale, fresh.sessionId);
  }, [loadWelcome, locale, service]);

  return {
    sessionId,
    messages,
    draft,
    setDraft,
    isSending,
    isLoadingWelcome,
    errorKind,
    failedKind: failedPayload?.kind ?? null,
    sendText,
    selectQuickReply,
    retryLastFailed,
    resetConversation,
  };
}
