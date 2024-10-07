import { ValueTransformer } from 'typeorm';

export const FloatTransformer: ValueTransformer = {
  to(value) {
    return value;
  },
  from(value) {
    return parseFloat(value);
  },
};
