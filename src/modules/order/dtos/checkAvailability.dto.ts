import { AutoMap } from '@automapper/classes';
import { ApiProperty } from '@nestjs/swagger';
import * as Joi from 'joi';
import { SCHEMA_VALIDATIONS as VALIDATIONS } from '../../../common/constants';
import { JoiSchemaOptions, JoiSchema, CREATE } from 'nestjs-joi';
import { AssetType } from 'src/common/types/asset.type';

export class ProductCartItem {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.string().trim().min(VALIDATIONS.ASSET.NAME.DTO.MIN).required())
  slug: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.number().positive().max(20).optional())
  quantity: number;
}

@JoiSchemaOptions({
  allowUnknown: false,
})
export class PriceOption {
  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.string().uuid().optional())
  priceOptionId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.string().uuid().required())
  customPriceId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(Joi.number().positive().required())
  // TODO: Fix error message of nesting in case of validation failure
  quantity: number;

  @AutoMap()
  name: string;

  @AutoMap()
  price: number;

  @AutoMap()
  customPrice: number;
}
//TODO: fix casing issuein case of raw results
export class PriceOptionRaw {
  priceoptionid: string;
  custompriceid: string;
  quantity: number;
  name: string;
  price: number;
  customprice: number;
}

@JoiSchemaOptions({
  allowUnknown: false,
})
export class CheckAvailabilityDto {
  @AutoMap()
  @ApiProperty()
  @JoiSchema(
    Joi.string()
      .valid(...Object.values(AssetType))
      .required(),
  )
  assetType: AssetType;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string().uuid().when('assetType', {
      is: AssetType.PRODUCT,
      then: Joi.forbidden(),
      otherwise: Joi.required(),
    }),
  )
  assetId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string().uuid().when('assetType', {
      is: AssetType.PRODUCT,
      then: Joi.forbidden(),
      otherwise: Joi.required(),
    }),
  )
  scheduleId: string;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.string().uuid().when('assetType', {
      is: AssetType.PRODUCT,
      then: Joi.forbidden(),
      otherwise: Joi.required(),
    }),
  )
  slotId: string;

  @ApiProperty({ type: [PriceOption], required: true })
  @JoiSchema([PriceOption], (arraySchema: Joi.ArraySchema<PriceOption>) =>
    arraySchema.min(1).when('assetType', {
      is: AssetType.PRODUCT,
      then: Joi.forbidden(),
      otherwise: Joi.required(),
    }),
  )
  options: [PriceOption];

  @ApiProperty({ type: [ProductCartItem], required: true })
  @JoiSchema(
    [ProductCartItem],
    (arraySchema: Joi.ArraySchema<ProductCartItem>) =>
      arraySchema.min(1).when('assetType', {
        is: AssetType.PRODUCT,
        then: Joi.required(),
        otherwise: Joi.forbidden(),
      }),
  )
  products: [ProductCartItem];

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.date().iso().when('assetType', {
      is: AssetType.PRODUCT,
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    }),
  )
  startDate: Date;

  @ApiProperty()
  @AutoMap()
  @JoiSchema(
    Joi.date().iso().min(Joi.ref('startDate')).when('assetType', {
      is: AssetType.PRODUCT,
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    }),
  )
  endDate: Date;
}
