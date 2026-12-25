import type { ChurchInfo } from '../entities/church';

export interface ChurchRepository {
  getPublicChurchInfo(signal?: AbortSignal): Promise<ChurchInfo>;
}
