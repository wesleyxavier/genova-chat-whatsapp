import { expect, test } from '@playwright/test';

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

test.use({ locale: 'pt-BR' });

test('public home page, webchat flow, language switch, and privacy navigation', async ({ page }) => {
  await page.route('**/api/public/church', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_CHURCH),
    });
  });

  await page.route('**/api/chat/welcome**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        sessionId: 'e2e-session-1',
        source: 'menu',
        nextState: 'menu',
        messages: [
          { type: 'text', text: 'Olá! Como podemos ajudar hoje?' },
          {
            type: 'quick_replies',
            prompt: 'Escolha uma opção:',
            options: [
              { id: 'schedules', label: 'Horários de culto' },
              { id: 'secretary', label: 'Falar com a secretaria' },
            ],
          },
        ],
      }),
    });
  });

  await page.route('**/api/chat/messages', async (route) => {
    const body = route.request().postDataJSON() as { text: string; actionId?: string };

    if (body.actionId === 'schedules') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sessionId: 'e2e-session-1',
          source: 'rule',
          nextState: 'menu',
          messages: [
            { type: 'text', text: 'Nossos cultos de domingo são às 09:30 e às 18:30.' },
          ],
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        sessionId: 'e2e-session-1',
        source: 'handoff',
        nextState: 'handoff',
        messages: [
          { type: 'text', text: `Encaminhamos sua mensagem: ${body.text}` },
          {
            type: 'contact_card',
            name: 'Secretaria da Igreja',
            phone: '+55 11 90000-0002',
            waUrl: 'https://wa.me/5511900000002',
            description: 'Atendimento humano de segunda a sexta.',
          },
        ],
      }),
    });
  });

  await page.goto('/');

  // Public content loads without login
  await expect(page.getByRole('heading', { name: 'IPB Jardim Esperança' })).toBeVisible();
  await expect(page.getByText('Culto Solene')).toBeVisible();
  await expect(page.getByText('Rua das Palmeiras, 120').first()).toBeVisible();
  await expect(page.getByRole('button', { name: /login|entrar/i })).toHaveCount(0);

  // Open floating chatbot widget
  await page.getByRole('button', { name: 'Abrir atendimento' }).click();
  await expect(page.getByRole('dialog', { name: 'Atendimento da igreja' })).toBeVisible();

  // Quick reply interaction
  await page.getByRole('button', { name: 'Horários de culto' }).click();
  await expect(page.getByText('Nossos cultos de domingo são às 09:30 e às 18:30.')).toBeVisible();

  // Free text message -> HandoffContactCard
  await page.getByLabel('Mensagem para o atendimento').fill('Quero falar com a secretaria');
  await page.getByRole('button', { name: 'Enviar mensagem' }).click();
  await expect(page.getByText('Atendimento humano de segunda a sexta.')).toBeVisible();
  await expect(page.getByRole('link', { name: /Abrir WhatsApp da Secretaria/i }).first()).toBeVisible();

  // Language switcher PT | EN | ES
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByText('Service times and gatherings')).toBeVisible();

  await page.getByRole('button', { name: 'ES', exact: true }).click();
  await expect(page.getByText('Horarios de culto y reuniones')).toBeVisible();

  await page.getByRole('button', { name: 'PT', exact: true }).click();
  await expect(page.getByText('Horários de culto e reuniões')).toBeVisible();

  // Privacy page navigation
  await page.getByRole('link', { name: 'Política de Privacidade' }).click();
  await expect(page).toHaveURL(/\/privacidade$/);
  await expect(page.getByRole('heading', { name: 'Política de Privacidade' })).toBeVisible();
});
