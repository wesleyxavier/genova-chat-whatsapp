import type { ChatApiResponse, ChatSendRequest, Locale } from '../entities/chat';

export interface ChatRepository {
  getWelcome(locale: Locale, signal?: AbortSignal): Promise<ChatApiResponse>;
  sendMessage(request: ChatSendRequest, signal?: AbortSignal): Promise<ChatApiResponse>;
}
