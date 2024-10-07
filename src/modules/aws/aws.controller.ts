import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Inject,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { S3SignedUrlService } from './s3signedUrl.service';
import { S3SignedUrlDto } from './dto/s3signedurl.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { GetUser } from 'src/authentication/get-user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import {
  OperationType,
  UploadCategory,
} from 'src/common/types/upload-category';

@ApiTags('aws')
@Controller('aws')
export class AWSController {
  constructor(private readonly s3SignedUrlService: S3SignedUrlService) {}

  @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Post('/get-s3-signed-url')
  getS3SignedUrl(@Body() data: S3SignedUrlDto, @GetUser() user: AuthPayload) {
    if (
      user.active_role === Role.CUSTOMER &&
      data.operationType === OperationType.putObject &&
      data.uploadCategory !== UploadCategory.PROFILE_IMAGE
    ) {
      throw new ForbiddenException('You are not allowed to upload this file');
    }
    return this.s3SignedUrlService.generateSignedURL(data, user);
  }

  // @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  // @ApiBearerAuth()
  // @ResponseMessage(MESSAGE.DELETE_SUCCESS)
  // @Delete('/deleteS3Object')
  // deleteS3Object(@Query() data: S3SignedUrlDto, @GetUser() user: AuthPayload) {
  //   return this.s3SignedUrlService.deleteObject(data, user);
  // }
}
