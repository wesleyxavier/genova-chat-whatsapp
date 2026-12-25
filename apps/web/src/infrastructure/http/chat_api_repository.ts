import type { ChatApiResponse, ChatSendRequest, Locale } from '../../domain/entities/chat';
import type { ChatRepository } from '../../domain/ports/chat_repository';
import { requestJson } from './http_client';

export class ChatApiRepository implements ChatRepository {
  async getWelcome(locale: Locale, signal?: AbortSignal): Promise<ChatApiResponse> {
    const query = new URLSearchParams({ locale }).toString();
    return requestJson<ChatApiResponse>(`/api/chat/welcome?${query}`, { method: 'GET', signal });
  }

  async sendMessage(request: ChatSendRequest, signal?: AbortSignal): Promise<ChatApiResponse> {
    return requestJson<ChatApiResponse>('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify(request),
      signal,
    });
  }
}
