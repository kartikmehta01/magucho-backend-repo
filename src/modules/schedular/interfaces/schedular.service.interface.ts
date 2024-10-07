import { SchedularProcess } from '../entities/schedular-process.entity';

export interface SchedularServiceInterface {
  create(data: SchedularProcess);
  update(processId: string, data: Partial<SchedularProcess>);
}
