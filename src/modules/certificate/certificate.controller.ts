import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CertificateServiceInterface } from './interfaces/certificate.service.interface';
import { Public } from 'src/common/decorators/public.decorator';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { CertificateDto } from './dtos/certificate.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { AssetType } from 'src/common/types/asset.type';
import { CertificateOptionsDto } from './dtos/certificate-options.dto';
import { ActiveGuard } from 'src/authentication/active.guard';

@ApiTags('Certificate')
@Controller('certificates')
export class CertificateController {
  constructor(
    @Inject('CertificateServiceInterface')
    private readonly certificateService: CertificateServiceInterface,
  ) {}

  @Get('/type/:type/asset/:assetId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  findAll(@Param('assetId') assetId: string, @Param('type') type: AssetType) {
    return this.certificateService.findAllAssetCertificates(assetId, type);
  }

  @Get('/booking/:bookingId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR, Role.CUSTOMER)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getBookingCertificate(@Param('bookingId') bookingId: string) {
    return this.certificateService.getBookingCertificate(bookingId);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id')
  getCertificate(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.certificateService.find(id, user.id);
  }

  @Post()
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Certificate')
  @UseGuards(ActiveGuard)
  create(
    @Body() createCertificateDto: CertificateDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.certificateService.create(createCertificateDto, user);
  }

  @Get('/certificate-options/type/:type/asset/:assetId')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getAssetCertificateOptions(
    @Param('assetId') assetId: string,
    @Param('type') type: AssetType,
  ) {
    return this.certificateService.findAssetCertificateOptions(assetId, type);
  }

  @Post('/certificate-options')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Certificate Option')
  @UseGuards(ActiveGuard)
  createCertificateOption(
    @Body() certificateDto: CertificateOptionsDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.certificateService.createCertificateOption(
      certificateDto,
      user,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Certificate Option')
  @Delete('/type/:type/certificate-options/:id')
  @UseGuards(ActiveGuard)
  removeCertificateOption(
    @Param('id') id: string,
    @Param('type') type: AssetType,
    @GetUser() user: AuthPayload,
  ) {
    return this.certificateService.removeCertificateOption(id, type, user.id);
  }

  // Mock API
  @Public()
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('preview/type/:type/asset/:slug')
  getCertificatePreview(
    @Param('slug') slug: string,
    @Param('type') type: AssetType,
  ) {
    return this.certificateService.getCertificatePreview(slug, type);
  }
}
