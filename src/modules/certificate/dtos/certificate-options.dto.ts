import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as Validations } from '../constants';
import { CREATE, JoiSchema, JoiSchemaOptions, UPDATE } from 'nestjs-joi';
import { AutoMap } from '@automapper/classes';
import { PublicFileDto } from 'src/common/dtos/file.dto';
import { AssetType } from 'src/common/types/asset.type';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CertificateOptionsDto {
  @ApiProperty()
  @JoiSchema([CREATE], Joi.string().uuid().required())
  assetId: string;

  @ApiProperty({ enum: AssetType })
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(AssetType))
      .required(),
  )
  assetType: AssetType;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    [CREATE],
    Joi.string()
      .trim()
      .min(Validations.CERTIFICATE_OPTIONS.DTO.NAME.MIN)
      .max(Validations.CERTIFICATE_OPTIONS.DTO.NAME.MAX)
      .required(),
  )
  @JoiSchema(
    [UPDATE],
    Joi.string()
      .trim()
      .min(Validations.CERTIFICATE_OPTIONS.DTO.NAME.MIN)
      .max(Validations.CERTIFICATE_OPTIONS.DTO.NAME.MAX)
      .optional(),
  )
  name: string;

  @ApiProperty({ type: PublicFileDto, required: true })
  @AutoMap(() => PublicFileDto)
  @JoiSchema(PublicFileDto, (schema) => schema.optional())
  logo: PublicFileDto;
}
