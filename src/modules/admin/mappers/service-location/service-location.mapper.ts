/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import {
  createMap,
  forMember,
  mapFrom,
  Mapper,
  mapWith,
} from '@automapper/core';
import { Inject, Injectable } from '@nestjs/common';
import slugify from 'slugify';
import { Category, ServiceLocation } from '../../../entities';
import { CreateUpdateServiceLocationDto } from '../../dtos/service-location/create-update-service-location.dto';
import { ViewServiceLocationDto } from '../../dtos/service-location/view-service-location.dto';

@Injectable()
export class ServiceLocationMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        CreateUpdateServiceLocationDto,
        ServiceLocation,
        forMember(
          (dest) => dest.slug,
          mapFrom((src) =>
            src?.name ? slugify(src.name, { lower: true }) : undefined,
          ),
        ),
      );

      createMap(mapper, ServiceLocation, ViewServiceLocationDto);
    };
  }
}
