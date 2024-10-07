import { Entity, ManyToOne, JoinColumn, Column, Unique, Index } from 'typeorm';
import { User } from './user.entity';
import { Role } from './role.entity';
import { Company } from '../../company/entities/company.entity';
import { AbstractEntity } from '../../../common/entities/abstract.entity';
import { Tables } from '../../../database/tables.enum';

@Entity({ name: Tables.UserRoleCompanies })
@Unique(['userId', 'roleId', 'companyId'])
@Index(['userId', 'roleId'], {
  unique: true,
  where: `"company_id" IS NULL`,
})
export class UserRoleCompany extends AbstractEntity {
  @Index()
  @ManyToOne(() => User, (user) => user.userRoleCompanies, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true, type: 'uuid' })
  userId: string;

  @Index()
  @ManyToOne(() => Role, { nullable: true })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Column({ nullable: true, type: 'uuid' })
  roleId: string;

  @Index()
  @ManyToOne(() => Company, (company) => company.userRoleCompanies, {
    nullable: true,
  })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ nullable: true, type: 'uuid' })
  companyId: string;
}
