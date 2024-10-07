import { AutoMap } from '@automapper/classes';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Tables } from 'src/database/tables.enum';
import { BookingStatusType } from '../../../common/types/booking-status.type';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../constants';

@Entity({ name: Tables.BookingStatus })
export class BookingStatus {
  @AutoMap()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.BOOKING_STATUS_TYPE.ENTITY.MAX, unique: true })
  name: BookingStatusType;
}
