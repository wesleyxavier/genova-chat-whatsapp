import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '../../../i18n/I18nContext';
import { HandoffContactCard } from './HandoffContactCard';

describe('HandoffContactCard', () => {
  it('renders secretary details and opens waUrl safely in a new tab', () => {
    render(
      <I18nProvider initialLocale="pt-BR">
        <HandoffContactCard
          name="Secretaria IPB"
          phone="+55 11 99999-0000"
          waUrl="https://wa.me/5511999990000"
          description="Atendimento humano de segunda a sexta."
        />
      </I18nProvider>,
    );

    expect(screen.getByText('Secretaria IPB')).toBeInTheDocument();
    expect(screen.getByText('+55 11 99999-0000')).toBeInTheDocument();
    expect(screen.getByText('Atendimento humano de segunda a sexta.')).toBeInTheDocument();

    const link = screen.getByRole('link', { name: /Abrir WhatsApp da Secretaria/i });
    expect(link).toHaveAttribute('href', 'https://wa.me/5511999990000');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('localizes the CTA in English', () => {
    render(
      <I18nProvider initialLocale="en-US">
        <HandoffContactCard
          name="Church Office"
          phone="+55 11 99999-0000"
          waUrl="https://wa.me/5511999990000"
          description="Human support Monday through Friday."
        />
      </I18nProvider>,
    );

    expect(screen.getByRole('link', { name: /Open Office WhatsApp/i })).toBeInTheDocument();
  });
});
