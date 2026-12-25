import { useCallback, useEffect, useState } from 'react';
import { loadChurchInfo } from '../../application/use_cases/load_church_info';
import type { ChurchInfo } from '../../domain/entities/church';
import { ChurchApiRepository } from '../../infrastructure/http/church_api_repository';

const defaultChurchRepository = new ChurchApiRepository();

export interface UseChurchInfoResult {
  church: ChurchInfo | null;
  isLoading: boolean;
  hasError: boolean;
  reload: () => void;
}

export function useChurchInfo(): UseChurchInfoResult {
  const [church, setChurch] = useState<ChurchInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const reload = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setHasError(false);

    loadChurchInfo(defaultChurchRepository, controller.signal)
      .then((data) => {
        setChurch(data);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setHasError(true);
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [attempt]);

  return { church, isLoading, hasError, reload };
}
