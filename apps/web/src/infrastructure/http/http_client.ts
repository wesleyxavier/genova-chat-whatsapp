import { ChatApiError } from '../../domain/entities/chat';

export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ChatApiError('network', 'Network request failed.');
  }

  if (response.status === 429) {
    throw new ChatApiError('rate_limit', 'Too many requests.', 429);
  }

  if (!response.ok) {
    throw new ChatApiError('server', `Request failed with status ${response.status}.`, response.status);
  }

  return (await response.json()) as T;
}
