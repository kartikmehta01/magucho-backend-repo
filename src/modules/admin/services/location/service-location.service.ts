import { InjectMapper } from '@automapper/nestjs';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { ServiceLocationServiceInterface } from '../../interfaces/location/service-location.service.interface';
import { CreateUpdateServiceLocationDto } from '../../dtos/service-location/create-update-service-location.dto';
import { ViewServiceLocationDto } from '../../dtos/service-location/view-service-location.dto';
import { ServiceLocationRepository } from 'src/repositories/service-location.repository';
import { Mapper } from '@automapper/core';
import { ServiceLocation } from '../../entities/service-location/service-location.entity';
import { AuthHelper } from 'src/common/helpers/auth.helper';
import { Role } from 'src/common/types/role';
import { DTOSanitizerHelper } from 'src/common/helpers/dto.sanitizer.helper';
import { PAGINATION } from 'src/common/constants';
import { DeepPartial } from 'typeorm';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';

@Injectable()
export class ServiceLocationService implements ServiceLocationServiceInterface {
  constructor(
    //FIXME: Inject a base CategoryRepository @Inject('CategoryRepository')
    // @Inject('currentUser') private readonly currentUser: AuthPayload,
    private readonly serviceLocationRepository: ServiceLocationRepository,
    // private readonly categoryImagesRepository: CategoryImagesRepository,
    @InjectMapper() private readonly serviceLocationMapper: Mapper,
  ) {}

  async getServiceLocations(
    filter: BaseFilterDto<ServiceLocation>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ViewServiceLocationDto>> {
    // const filter = this._getUpdatedBaseFilter(categoryFilter);
    filter.searchColumns = ['name', 'slug', 'city'];

    const builder = this.serviceLocationRepository.advanceFilterBuilder(filter);

    const totalCount = await builder.getCount();
    const serviceLocations = await builder.getMany();

    // this mapping gets all fields in dto mapped. Sanitization to be done next
    const mappedServiceLocations =
      await this.serviceLocationMapper.mapArrayAsync(
        serviceLocations,
        ServiceLocation,
        ViewServiceLocationDto,
      );
    const userRole = user?.active_role ?? Role.CUSTOMER;

    const transformedServiceLocations =
      this._sanitizeMultipleServiceLocationsForUserRole(
        mappedServiceLocations,
        userRole,
      );

    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: transformedServiceLocations,
    };
  }

  async findServiceLocationBySlug(
    slug: string,
    userRole: Role,
  ): Promise<ViewServiceLocationDto> {
    const location = await this.serviceLocationRepository.findOneOrThrowError({
      where: {
        slug,
      },
    });

    const mappedServiceLocation = await this.serviceLocationMapper.mapAsync(
      location,
      ServiceLocation,
      ViewServiceLocationDto,
    );

    if (!location) {
      throw new BadRequestException('Location Not Found');
    }

    const transformedServiceLocation =
      this._sanitizeSingleServiceLocationForUserRole(
        mappedServiceLocation,
        userRole,
      );
    return transformedServiceLocation;
  }

  async addServiceLocation(
    data: CreateUpdateServiceLocationDto,
    createdByUserId: string,
  ): Promise<ViewServiceLocationDto> {
    const serviceLocation = this.serviceLocationMapper.map(
      data,
      CreateUpdateServiceLocationDto,
      ServiceLocation,
    );

    const createdServiceLocation =
      await this.serviceLocationRepository.saveWithAudit(
        serviceLocation,
        createdByUserId,
      );

    return this.serviceLocationMapper.mapAsync(
      createdServiceLocation,
      ServiceLocation,
      ViewServiceLocationDto,
    );
  }

  async removeServiceLocation(
    id: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const serviceLocation =
      await this.serviceLocationRepository.findOneOrThrowError({
        where: {
          id,
        },
        relations: ['productServiceLocation'],
      });

    if (!serviceLocation) {
      throw new BadRequestException('Service Location not found');
    }

    //TODO: The following should be done in a Transaction as an atomic operation
    //otherwise due to cascading all active products/experiences/trainings will be marked as
    // removed (to check if this propogates further to all grand children too)

    // Check if any of the related children are active
    const hasAtleastOneChildActive =
      serviceLocation.productServiceLocation.length > 0;

    if (hasAtleastOneChildActive) {
      throw new BadRequestException(
        'Service Location has Active children so cannot be deleted!',
      );
    }

    // None of the children are Active, so we can deactivate category
    const deletedCategory =
      await this.serviceLocationRepository.softRemoveWithAudit(
        serviceLocation,
        removedByUserId,
      );

    // return deletedCategory.id;

    return { deletedId: deletedCategory.id };
  }

  async updateServiceLocation(
    serviceLocationId: string,
    updatedServiceLocationDto: CreateUpdateServiceLocationDto,
    updatedByUserId: string,
  ): Promise<ViewServiceLocationDto> {
    const serviceLocation = this.serviceLocationMapper.map(
      updatedServiceLocationDto,
      CreateUpdateServiceLocationDto,
      ServiceLocation,
    );

    let updates: DeepPartial<ServiceLocation> = Object.keys(
      serviceLocation,
    ).reduce((result, key) => {
      if (serviceLocation[key] || updatedServiceLocationDto[key]) {
        result[key] = serviceLocation[key];
      }
      return result;
    }, {});

    await this.serviceLocationRepository.update(serviceLocationId, {
      ...updates,
      updatedById: updatedByUserId,
    });

    let updatedServiceLocation: DeepPartial<ServiceLocation> = { ...updates };

    return this.serviceLocationMapper.mapAsync(
      updatedServiceLocation,
      ServiceLocation,
      ViewServiceLocationDto,
    );
  }

  private _sanitizeSingleServiceLocationForUserRole(
    serviceLocation: ViewServiceLocationDto,
    userRole: Role,
  ): ViewServiceLocationDto {
    const sanitizedServiceLocation = DTOSanitizerHelper.SanitizeDTO(
      serviceLocation,
      ViewServiceLocationDto,
      userRole,
    );

    return sanitizedServiceLocation;
  }

  private _sanitizeMultipleServiceLocationsForUserRole(
    mappedServiceLocations: ViewServiceLocationDto[],
    userRole: Role,
  ): ViewServiceLocationDto[] {
    const transformedServiceLocations: ViewServiceLocationDto[] = [];
    // User is not an admin, omit admin-only fields
    mappedServiceLocations.forEach((serviceLocations) => {
      transformedServiceLocations.push(
        this._sanitizeSingleServiceLocationForUserRole(
          serviceLocations,
          userRole,
        ),
      );
    });

    return transformedServiceLocations;
  }
}
