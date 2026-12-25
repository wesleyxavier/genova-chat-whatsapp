import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import { FloatingChatLauncher } from './FloatingChatLauncher';

const MOCK_WELCOME = {
  sessionId: 'sess-test-1',
  source: 'menu',
  nextState: 'menu',
  messages: [
    {
      type: 'text',
      text: 'Olá! Como podemos ajudar você hoje?',
    },
    {
      type: 'quick_replies',
      prompt: 'Escolha uma opção:',
      options: [
        { id: 'schedules', label: 'Horários de culto' },
        { id: 'secretary', label: 'Falar com a secretaria' },
      ],
    },
  ],
};

function createJsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('FloatingChatLauncher', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('works independently: opens dialog, handles quick replies, handoff card, and 429 retry', async () => {
    let failNextMessage = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString();

        if (url.startsWith('/api/chat/welcome')) {
          return createJsonResponse(MOCK_WELCOME);
        }

        if (url.startsWith('/api/chat/messages')) {
          if (failNextMessage) {
            failNextMessage = false;
            return createJsonResponse({ error: 'rate_limit' }, 429);
          }

          const body = JSON.parse(String(init?.body ?? '{}')) as {
            text: string;
            actionId?: string;
          };

          if (body.actionId === 'secretary') {
            return createJsonResponse({
              sessionId: 'sess-test-1',
              source: 'handoff',
              nextState: 'handoff',
              messages: [
                {
                  type: 'contact_card',
                  name: 'Secretaria da Igreja',
                  phone: '+55 11 90000-0002',
                  waUrl: 'https://wa.me/5511900000002',
                  description: 'Atendimento direto pelo WhatsApp.',
                },
              ],
            });
          }

          return createJsonResponse({
            sessionId: 'sess-test-1',
            source: 'bot',
            nextState: 'answered',
            messages: [
              {
                type: 'text',
                text: `Recebemos sua pergunta: ${body.text}`,
              },
            ],
          });
        }

        return createJsonResponse({ error: 'not_found' }, 404);
      }),
    );

    render(
      <I18nProvider initialLocale="pt-BR">
        <FloatingChatLauncher />
      </I18nProvider>,
    );

    const openChatFab = screen.getByRole('button', { name: 'Abrir atendimento' });
    fireEvent.click(openChatFab);
    expect(screen.getByRole('dialog', { name: 'Atendimento da igreja' })).toBeInTheDocument();

    const secretaryChip = await screen.findByRole('button', { name: 'Falar com a secretaria' });
    fireEvent.click(secretaryChip);

    expect(await screen.findByText('Atendimento direto pelo WhatsApp.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir WhatsApp da Secretaria/i })).toBeInTheDocument();

    failNextMessage = true;
    const input = screen.getByLabelText('Mensagem para o atendimento');
    fireEvent.change(input, { target: { value: 'Tem estacionamento?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensagem' }));

    expect(await screen.findByText(/Muitas mensagens em pouco tempo/i)).toBeInTheDocument();
    expect(input).toHaveValue('Tem estacionamento?');

    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(
      await screen.findByText('Recebemos sua pergunta: Tem estacionamento?'),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Abrir atendimento' })).toBeInTheDocument();
  });
});
