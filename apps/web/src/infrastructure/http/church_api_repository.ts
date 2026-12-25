import type { ChurchInfo } from '../../domain/entities/church';
import type { ChurchRepository } from '../../domain/ports/church_repository';
import { requestJson } from './http_client';

export class ChurchApiRepository implements ChurchRepository {
  async getPublicChurchInfo(signal?: AbortSignal): Promise<ChurchInfo> {
    return requestJson<ChurchInfo>('/api/public/church', { method: 'GET', signal });
  }
}
