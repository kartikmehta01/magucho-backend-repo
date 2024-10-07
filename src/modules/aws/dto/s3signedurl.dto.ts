import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JoiSchema, JoiSchemaOptions } from 'nestjs-joi';
import * as Joi from 'joi';
import {
  OperationType,
  UploadCategory,
} from 'src/common/types/upload-category';
import { SCHEMA_VALIDATIONS, VALIDATIONS } from 'src/common/constants';

@JoiSchemaOptions({
  allowUnknown: false,
})
export class S3SignedUrlDto {
  @ApiPropertyOptional()
  @JoiSchema(
    Joi.string()
      .trim()
      .valid(...Object.values(UploadCategory))
      .when('operationType', {
        is: Joi.valid(OperationType.putObject),
        then: Joi.required(),
        otherwise: Joi.forbidden(),
      }),
  )
  uploadCategory: UploadCategory;

  @ApiProperty({ required: true })
  @JoiSchema(
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.UPLOAD_FILE.FILE_NAME.DTO.MAX)
      .when('uploadCategory', [
        {
          is: Joi.valid(null),
          then: Joi.string(),
        },
        {
          is: Joi.valid(UploadCategory.ASSET_DOCS),
          then: Joi.string()
            .regex(VALIDATIONS.DOCUMENT.reg, VALIDATIONS.DOCUMENT.name)
            .messages({
              'string.pattern.name': VALIDATIONS.DOCUMENT.message('Document'),
            }),
          otherwise: Joi.string()
            .regex(VALIDATIONS.IMAGE.reg, VALIDATIONS.IMAGE.name)
            .messages({
              'string.pattern.name': VALIDATIONS.IMAGE.message('Image'),
            }),
        },
      ])
      .required(),
  )
  fileName: string;

  // basePath is optional but required for getObject and deleteObject operations
  @ApiPropertyOptional()
  @JoiSchema(
    Joi.string()
      .trim()
      .max(SCHEMA_VALIDATIONS.UPLOAD_FILE.BASE_PATH.DTO.MAX)
      .when('operationType', {
        is: Joi.valid(OperationType.getObject, OperationType.deleteObject),
        then: Joi.required(),
        otherwise: Joi.forbidden(),
      }),
  )
  basePath: string;

  @ApiProperty({ required: true })
  @JoiSchema(
    Joi.string()
      .trim()
      .valid(...Object.values(OperationType))
      .optional(),
  )
  operationType: OperationType;
}
