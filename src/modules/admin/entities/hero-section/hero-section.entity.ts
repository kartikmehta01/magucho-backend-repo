import { Entity, JoinColumn, Index, Column, OneToOne } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { Tables } from 'src/database/tables.enum';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../../common/constants';
import { AbstractAuditableEntity } from '../../../../common/entities/abstract.auditable.entity';
import { HeroSectionImage } from './hero-section-image.entity';

@Entity({ name: Tables.HeroSection })
export class HeroSection extends AbstractAuditableEntity {
  @AutoMap()
  @Column({ length: VALIDATIONS.HERO_SECTION.TITLE.ENTITY.MAX })
  title: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.HERO_SECTION.SHORT_DESCRIPTION.ENTITY.MAX })
  shortDescription: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.HERO_SECTION.BUTTON_TEXT.ENTITY.MAX })
  buttonText: string;

  @AutoMap()
  @Column({ length: VALIDATIONS.HERO_SECTION.BUTTON_LINK.ENTITY.MAX })
  buttonLink: string;

  @AutoMap()
  @Column({ type: 'bool', default: false })
  isActive: boolean;

  // @AutoMap()
  // @OneToMany(() => HeroSectionImage, (heroImages) => heroImages.heroSection, {
  //   cascade: true,
  // })
  // heroSectionImages: HeroSectionImage[];

  @Index()
  @AutoMap()
  @OneToOne(() => HeroSectionImage, (leftImage) => leftImage.leftHero, {
    cascade: true,
  })
  @JoinColumn({ name: 'left_image_id' })
  leftImage: HeroSectionImage;

  @AutoMap()
  @Column({ type: 'uuid' })
  leftImageId: string;

  @Index()
  @AutoMap()
  @OneToOne(() => HeroSectionImage, (rightImage) => rightImage.rightHero, {
    cascade: true,
  })
  @JoinColumn({ name: 'right_image_id' })
  rightImage: HeroSectionImage;

  @AutoMap()
  @Column({ type: 'uuid' })
  rightImageId: string;
}
