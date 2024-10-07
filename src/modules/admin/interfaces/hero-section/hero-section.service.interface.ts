import { CreateHeroSectionDto } from '../../dtos/hero-section/create-hero-section.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { HeroSection } from 'src/modules/entities';
import { Role } from 'src/common/types/role';

export interface HeroSectionServiceInterface {
  findHeroSectionById(id: string, role: Role): Promise<CreateHeroSectionDto>;

  findActiveHeroSection(): Promise<CreateHeroSectionDto>;

  findHeroSections(
    filter: BaseFilterDto<HeroSection>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<CreateHeroSectionDto>>;

  addHeroSection(
    data: CreateHeroSectionDto,
    createdByUserId: string,
  ): Promise<any>;

  removeHeroSection(
    heroSectionId: string,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  updateHeroSection(
    heroSectionId: string,
    updatedHeroSection: CreateHeroSectionDto,
    updateByUserId: string,
  ): Promise<CreateHeroSectionDto>;
}
