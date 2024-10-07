import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { Brackets, DeepPartial, In } from 'typeorm';
import { HeroSectionServiceInterface } from '../../interfaces/hero-section/hero-section.service.interface';
import { CreateHeroSectionDto } from '../../dtos/hero-section/create-hero-section.dto';
import { HeroSection, HeroSectionImage } from 'src/modules/entities';
import { HeroSectionRepository } from 'src/repositories/hero-section.repository';
import { HeroSectionImageRepository } from 'src/repositories/hero-section-image.repository';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Role } from 'src/common/types/role';
import { CreateHeroSectionImageDto } from '../../dtos/hero-section/create-hero-section-image.dto';

@Injectable()
export class HeroSectionService implements HeroSectionServiceInterface {
  constructor(
    private readonly heroSectionRepository: HeroSectionRepository,
    private readonly heroSectionImageRepository: HeroSectionImageRepository,
    @InjectMapper() private readonly heroSectionMapper: Mapper,
  ) {}

  async findHeroSections(
    filter: BaseFilterDto<HeroSection>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<CreateHeroSectionDto>> {
    filter.searchColumns = ['title', 'shortDescription', 'buttonText'];
    filter.relations = {
      leftImage: true,
      rightImage: true,
    };

    const builder = this.heroSectionRepository.advanceFilterBuilder(filter);

    const totalCount = await builder.getCount();
    const heroSections = await builder.getMany();

    const mappedHeroSections = await this.heroSectionMapper.mapArrayAsync(
      heroSections,
      HeroSection,
      CreateHeroSectionDto,
    );

    return {
      totalCount,
      page: filter.page,
      limit: filter.limit,
      rows: mappedHeroSections,
    };
  }

  async findHeroSectionById(
    id: string,
    userRole: Role,
  ): Promise<CreateHeroSectionDto> {
    const heroSection = await this.heroSectionRepository
      .advanceFilterBuilder({
        where: {
          id,
        },
        relations: {
          leftImage: true,
          rightImage: true,
        },
      })
      .getOne();

    const mappedHeroSection = await this.heroSectionMapper.mapAsync(
      heroSection,
      HeroSection,
      CreateHeroSectionDto,
    );

    if (!heroSection) {
      throw new BadRequestException('Hero Section Not Found');
    }

    return mappedHeroSection;
  }

  async findActiveHeroSection(): Promise<CreateHeroSectionDto> {
    const heroSection = await this.heroSectionRepository.findOne({
      where: {
        isActive: true,
      },
      relations: {
        leftImage: true,
        rightImage: true,
      },
    });

    if (!heroSection) {
      throw new BadRequestException('Hero Section Not Found');
    }

    return this.heroSectionMapper.mapAsync(
      heroSection,
      HeroSection,
      CreateHeroSectionDto,
    );
  }

  async addHeroSection(
    data: CreateHeroSectionDto,
    createdByUserId: string,
  ): Promise<any> {
    const heroSection = this.heroSectionMapper.map(
      data,
      CreateHeroSectionDto,
      HeroSection,
    );

    if (data.leftImage && data.rightImage) {
      const leftImage = this.heroSectionMapper.map(
        data.leftImage,
        CreateHeroSectionImageDto,
        HeroSectionImage,
      );
      const rightImage = this.heroSectionMapper.map(
        data.rightImage,
        CreateHeroSectionImageDto,
        HeroSectionImage,
      );

      heroSection.leftImage =
        await this.heroSectionImageRepository.createWithAudit(
          leftImage,
          createdByUserId,
        );
      heroSection.rightImage =
        await this.heroSectionImageRepository.createWithAudit(
          rightImage,
          createdByUserId,
        );
    } else {
      throw new BadRequestException('Hero Section Images not found');
    }

    if (data.isActive) {
      // Make other Hero Sections InActive
      await this.heroSectionRepository.update(
        { isActive: true },
        { isActive: false },
      );
    }

    const createdHeroSection = await this.heroSectionRepository.saveWithAudit(
      heroSection,
      createdByUserId,
    );

    return this.heroSectionMapper.mapAsync(
      createdHeroSection,
      HeroSection,
      CreateHeroSectionDto,
    );
  }

  async updateHeroSection(
    heroSectionId: string,
    updatedHeroSectionDto: CreateHeroSectionDto,
    updatedByUserId: string,
  ): Promise<any> {
    // Check Validations
    if (updatedHeroSectionDto.isActive === false) {
      throw new BadRequestException('Hero Section cannot be made inactive');
    }

    const oldHeroSection = await this.heroSectionRepository.findOne({
      where: { id: heroSectionId },
      select: { leftImageId: true, rightImageId: true },
    });

    if (updatedHeroSectionDto.leftImage) {
      await this.heroSectionImageRepository.update(
        oldHeroSection.leftImageId,
        this.heroSectionMapper.map(
          updatedHeroSectionDto.leftImage,
          CreateHeroSectionImageDto,
          HeroSectionImage,
        ),
      );
    }

    if (updatedHeroSectionDto.rightImage) {
      await this.heroSectionImageRepository.update(
        oldHeroSection.rightImageId,
        this.heroSectionMapper.map(
          updatedHeroSectionDto.rightImage,
          CreateHeroSectionImageDto,
          HeroSectionImage,
        ),
      );
    }

    const heroSection = this.heroSectionMapper.map(
      updatedHeroSectionDto,
      CreateHeroSectionDto,
      HeroSection,
    );

    let { leftImage, rightImage, ...updates }: DeepPartial<HeroSection> =
      Object.keys(heroSection).reduce((result, key) => {
        if (heroSection[key] || updatedHeroSectionDto[key]) {
          result[key] = heroSection[key];
        }
        return result;
      }, {});

    if (updates.isActive) {
      // Make other Hero Sections InActive
      await this.heroSectionRepository.update(
        { isActive: true },
        { isActive: false },
      );
    }

    await this.heroSectionRepository.update(heroSectionId, {
      ...updates,
      updatedById: updatedByUserId,
    });

    return updatedHeroSectionDto;
  }

  async removeHeroSection(
    id: string,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    const heroSection = await this.heroSectionRepository.findOneOrThrowError({
      where: {
        id,
      },
      relations: { leftImage: true, rightImage: true },
    });

    if (!heroSection) {
      throw new BadRequestException('Hero Section not found');
    }
    if (heroSection.isActive) {
      throw new BadRequestException('You Cannot Delete Active Hero Section');
    }

    const deletedHeroSection =
      await this.heroSectionRepository.softRemoveWithAudit(
        heroSection,
        removedByUserId,
      );

    return { deletedId: deletedHeroSection.id };
  }
}
