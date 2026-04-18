import { AdapterSummary } from '../models/adapter.model';
import { AdapterDto } from '../models/adapters.dto';

export function mapAdapterDto(dto: AdapterDto): AdapterSummary {
  return {
    id: dto.id ?? dto.name,
    name: dto.name,
    locked: dto.locked,
    description: dto.description ?? 'No description',
    kind: dto.type ?? 'generic'
  };
}
