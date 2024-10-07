import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from '../constants';

export class FileDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .max(SCHEMA_VALIDATIONS.UPLOAD_FILE.BASE_PATH.DTO.MAX)
      .required(),
  )
  basePath: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .max(SCHEMA_VALIDATIONS.UPLOAD_FILE.FILE_NAME.DTO.MAX)
      .required(),
  )
  fileName: string;
}

export class PublicFileDto extends FileDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .uri()
      .max(SCHEMA_VALIDATIONS.UPLOAD_FILE.PUBLIC_URL.DTO.MAX)
      .required(),
  )
  publicUrl: string;
}
