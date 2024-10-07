import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import { JoiSchema } from 'nestjs-joi';
import { SCHEMA_VALIDATIONS } from '../constants';
import * as Joi from 'joi';
import { PublicFileDto } from './file.dto';

export class FileGroup {
  @AutoMap()
  @ApiProperty()
  title: string;

  @AutoMap()
  images: UploadFile[];
}

export class UploadFile extends PublicFileDto {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string()
      .max(SCHEMA_VALIDATIONS.UPLOAD_FILE.DOC_TITLE.DTO.MAX)
      .min(SCHEMA_VALIDATIONS.UPLOAD_FILE.DOC_TITLE.DTO.MIN)
      .required(),
  )
  docTitle: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.string().required())
  uploadType: string;
}
