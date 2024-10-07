import { AuthPayload } from 'src/authentication/dto/auth-data';
import { ViewServiceLocationDto } from '../../dtos/service-location/view-service-location.dto';
import { CreateUpdateServiceLocationDto } from '../../dtos/service-location/create-update-service-location.dto';
import { Role } from 'src/common/types/role';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { ServiceLocation } from '../../entities/service-location/service-location.entity';

export interface ServiceLocationServiceInterface {
  findServiceLocationBySlug(
    slug: string,
    userRole: Role,
  ): Promise<ViewServiceLocationDto>;

  getServiceLocations(
    filter: BaseFilterDto<ServiceLocation>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewServiceLocationDto>>;

  addServiceLocation(
    data: CreateUpdateServiceLocationDto,
    createdByUserId: string,
  ): Promise<ViewServiceLocationDto>;

  removeServiceLocation(
    categoryId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  updateServiceLocation(
    categoryId: string,
    updatedCategory: CreateUpdateServiceLocationDto,
    updateByUserId: string,
  ): Promise<ViewServiceLocationDto>;
}
