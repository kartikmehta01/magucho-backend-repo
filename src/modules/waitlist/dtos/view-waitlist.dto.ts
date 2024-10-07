import { AutoMap } from '@automapper/classes';

export class ViewWaitlistDto {
  @AutoMap()
  userId: string;

  @AutoMap()
  createdAt: Date;

  @AutoMap()
  userName: string;

  @AutoMap()
  email: string;
}
