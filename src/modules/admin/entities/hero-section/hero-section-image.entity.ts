import { Entity, Column, OneToOne } from 'typeorm';
import { Tables } from '../../../../database/tables.enum';
import { AutoMap } from '@automapper/classes';
import { AbstractAuditableEntity } from '../../../../common/entities/abstract.auditable.entity';
import { SCHEMA_VALIDATIONS } from '../../../../common/constants';
import { HeroSection } from './hero-section.entity';

@Entity({ name: Tables.HeroSectionImage })
export class HeroSectionImage extends AbstractAuditableEntity {
  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.HERO_SECTION_IMAGE.BASE_PATH.ENTITY.MAX,
  })
  basePath: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.HERO_SECTION_IMAGE.FILE_NAME.ENTITY.MAX,
  })
  fileName: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.HERO_SECTION_IMAGE.PUBLIC_URL.ENTITY.MAX,
  })
  publicUrl: string;

  @AutoMap()
  @Column({
    length: SCHEMA_VALIDATIONS.HERO_SECTION_IMAGE.ALT.ENTITY.MAX,
    nullable: true,
  })
  alt: string;

  // @Index()
  // @ManyToOne(() => HeroSection, (heroSection) => heroSection.heroSectionImages)
  // @JoinColumn({ name: 'hero_section_id' })
  // heroSection: HeroSection;

  // @AutoMap()
  // @Column({ type: 'uuid' })
  // heroSectionId: string;

  @OneToOne(() => HeroSection, (leftHero) => leftHero.leftImage)
  leftHero: HeroSection;

  @OneToOne(() => HeroSection, (rightHero) => rightHero.rightImage)
  rightHero: HeroSection;
}
