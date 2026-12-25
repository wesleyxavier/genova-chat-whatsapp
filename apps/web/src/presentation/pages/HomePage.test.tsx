import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nContext';
import { HomePage } from './HomePage';

const MOCK_CHURCH = {
  name: 'IPB Jardim Esperança',
  tagline: 'Comunidade acolhedora e comprometida com a Palavra.',
  address: {
    street: 'Rua das Palmeiras, 120',
    city: 'São Paulo - SP',
    mapsUrl: 'https://maps.google.com/?q=Rua+das+Palmeiras+120',
  },
  schedules: [
    { id: 's1', day: 'Domingo', time: '09:30', title: 'Escola Bíblica' },
    { id: 's2', day: 'Domingo', time: '18:30', title: 'Culto Solene' },
  ],
  announcements: [
    {
      id: 'a1',
      title: 'Encontro de Famílias',
      body: 'Neste sábado às 19h no salão social.',
      date: '2026-12-27',
    },
  ],
  whatsappBotUrl: 'https://wa.me/5511900000001',
  secretary: {
    name: 'Secretaria da Igreja',
    phone: '+55 11 90000-0002',
    waUrl: 'https://wa.me/5511900000002',
  },
};

function createJsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders church sections without login or coupled chat state and switches locale', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.startsWith('/api/public/church')) {
          return createJsonResponse(MOCK_CHURCH);
        }
        return createJsonResponse({ error: 'not_found' }, 404);
      }),
    );

    render(
      <I18nProvider initialLocale="pt-BR">
        <HomePage onGoHome={vi.fn()} onNavigatePrivacy={vi.fn()} />
      </I18nProvider>,
    );

    expect(await screen.findByRole('heading', { name: 'IPB Jardim Esperança' })).toBeInTheDocument();
    expect(screen.getByText('Culto Solene')).toBeInTheDocument();
    expect(screen.getAllByText('Rua das Palmeiras, 120').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /login|entrar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Abrir atendimento' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    await waitFor(() => {
      expect(screen.getByText('Service times and gatherings')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'ES' }));
    await waitFor(() => {
      expect(screen.getByText('Horarios de culto y reuniones')).toBeInTheDocument();
    });
  });
});
