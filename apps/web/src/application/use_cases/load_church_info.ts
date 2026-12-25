import type { ChurchInfo } from '../../domain/entities/church';
import type { ChurchRepository } from '../../domain/ports/church_repository';

export async function loadChurchInfo(
  repository: ChurchRepository,
  signal?: AbortSignal,
): Promise<ChurchInfo> {
  return repository.getPublicChurchInfo(signal);
}
