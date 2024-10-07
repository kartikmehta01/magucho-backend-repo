import { DeepPartial } from 'typeorm';

export type EntityPartial<T> = DeepPartial<T> & {
  createdById?: string;
  updatedById?: string;
  id?: string;
};
