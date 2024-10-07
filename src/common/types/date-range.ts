import { ColumnType, ValueTransformer } from 'typeorm';
import { Range } from 'pg-range';

export const DateRangeTransformer: ValueTransformer = {
  to(value: Range<Date>): Range<Date> {
    return value;
  },
  from(value: string): Range<Date> | string {
    if (!value) {
      return new Range<Date>();
    }
    const [begin, end] = value?.slice(1, -1).split(',');
    if (begin && end) {
      const endDate = new Date(end);
      endDate.setDate(endDate.getDate() - 1); // Subtract one day
      return new Range(new Date(begin), endDate);
    }
    return new Range(new Date(), new Date());
  },
};
