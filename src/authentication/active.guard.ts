import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthPayload } from './dto/auth-data';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { User, UserRoleCompany } from 'src/modules/entities';
import { Role } from 'src/common/types/role';

@Injectable()
export class ActiveGuard implements CanActivate {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const user: AuthPayload = context.switchToHttp().getRequest().user;

    // If Role is vendor, then check company status as well
    if (user.active_role === Role.VENDOR) {
      return await this.handleVendorActive(user);
    }

    return await this.handleUserActive(user);
  }

  private async handleVendorActive(user: AuthPayload): Promise<boolean> {
    const userRoleCompanyRepository =
      this.dataSource.getRepository(UserRoleCompany);
    const userCompany = await userRoleCompanyRepository.findOne({
      where: { userId: user.id, companyId: user.active_companyId },
      select: { user: { isActive: true }, company: { isActive: true } },
      relations: { user: true, company: true },
    });
    if (!userCompany) {
      throw new UnauthorizedException('Vendor Does not exist');
    }
    if (!userCompany.user.isActive || !userCompany.company.isActive) {
      throw new UnauthorizedException('Vendor or Company is not active');
    }

    return userCompany.user.isActive && userCompany.company.isActive;
  }

  private async handleUserActive(user: AuthPayload): Promise<boolean> {
    if (!user?.id) {
      throw new UnauthorizedException('Please Login first');
    }

    const userRepository = this.dataSource.getRepository(User);
    const userRecord = await userRepository.findOne({
      where: { id: user.id },
      select: { isActive: true },
    });

    if (!userRecord) {
      throw new UnauthorizedException('User Does not exist');
    }
    if (!userRecord.isActive) {
      throw new UnauthorizedException('User is not active');
    }

    return userRecord.isActive;
  }
}
