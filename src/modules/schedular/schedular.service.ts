import { Injectable } from '@nestjs/common';

import { SchedularServiceInterface } from './interfaces/schedular.service.interface';
import { SchedularProcess } from '../entities';
import { SchedularProcessRepository } from 'src/repositories/schedular-process.repository';

@Injectable()
export class SchedularService implements SchedularServiceInterface {
  constructor(
    private readonly schedularProcessRepository: SchedularProcessRepository,
  ) {}

  async create(data: SchedularProcess) {
    return this.schedularProcessRepository.repo.save(data);
  }

  async update(processId: string, data: Partial<SchedularProcess>) {
    return this.schedularProcessRepository.repo.update({ id: processId }, data);
  }
}
