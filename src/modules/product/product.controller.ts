import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { ProductServiceInterface } from './interfaces/product.service.interface';
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { formatQuery } from 'src/common/utility';
import { CreateProductDto } from './dtos/create-product.dto';
import { AssetInfoSectionDto_ } from 'src/common/dtos/asset-info-section.dto';
import { AssetDocDto_ } from 'src/common/dtos/asset-doc.dto';
import { AssetFilterDto } from 'src/common/dtos/asset-filter.dto';
import { GetUser } from '../../authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { LocationDto_ } from 'src/common/dtos/location.dto';
import { CreateAssetReviewDto } from 'src/common/dtos/create-asset-review.dto';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import {
  ProductScheduleDto,
  ProductScheduleDto_,
} from './dtos/product-schedule.dto';
import {
  CommissionDto,
  PriceOptionDto,
} from '../../common/dtos/price-option.dto';
import { ListingStatus } from 'src/common/types/listing-status';
import { AssetSharingDetailsDto } from 'src/common/dtos/asset-sharing-details.dto';
import { AssetReferralDto } from 'src/common/dtos/asset-referral.dto';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { AssetRefundRemarksDto } from 'src/common/dtos/asset-refund-remarks.dto';
import { AssetRefundPolicyDto } from 'src/common/dtos/asset-refund-policy.dto';
import { ActiveGuard } from 'src/authentication/active.guard';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(
    @Inject('ProductServiceInterface')
    private readonly productService: ProductServiceInterface,
  ) {}

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/')
  getProducts(@Query() filter: AssetFilterDto, @GetUser() user: AuthPayload) {
    formatQuery(filter, {
      category: 'Array',
      tags: 'Array',
      locations: 'Array',
      vendorIds: 'Array',
    });
    filter.companyId = user?.active_companyId;
    if (!user || !user.active_role || user.active_role === Role.CUSTOMER) {
      filter.status = ListingStatus.PUBLISHED;
    }
    return this.productService.findProducts(filter, user?.id);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/attributes')
  getProductRatingAttributes() {
    return this.productService.getProductRatingAttributes();
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:productId/ratings')
  getProductRatings(@Param('productId') productId: string) {
    return this.productService.getProductRatings(productId);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:productId/reviews')
  getProductReviews(
    @Query() filter: PaginationFilterDto,
    @Param('productId') productId: string,
  ) {
    return this.productService.getProductReviews(filter, productId);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/:productId/reviews')
  @UseGuards(ActiveGuard)
  createProductReview(
    @Param('productId') productId: string,
    @Body() productReviewDto: CreateAssetReviewDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.addProductReview(
      productReviewDto,
      user.id,
      productId,
    );
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @ApiBearerAuth()
  @Get('/:idOrSlug')
  getProduct(
    @Param('idOrSlug') idOrSlug: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.findProductBySlug(idOrSlug, user);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createProduct(
    @Body() productDto: CreateProductDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.addProduct(productDto, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @ApiBody({ type: AssetInfoSectionDto_ })
  @Post('/:idOrSlug/sections')
  @Roles(Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  upsertProductInfoSections(
    @Param('idOrSlug') idOrSlug: string,
    @Body() productSectionDtos: AssetInfoSectionDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.upsertProductInfoSections(
      idOrSlug,
      productSectionDtos.sections,
      user,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/:idOrSlug/docs')
  @ApiBody({ type: AssetDocDto_ })
  @Roles(Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  upsertProductDocs(
    @Param('idOrSlug') idOrSlug: string,
    @Body() product: AssetDocDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.upsertProductDocs(
      idOrSlug,
      product.documents,
      user,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/:idOrSlug/locations-list')
  @Roles(Role.VENDOR)
  @ApiBody({ type: LocationDto_ })
  @UseGuards(ActiveGuard)
  updateProductLocationsList(
    @Param('idOrSlug') idOrSlug: string,
    @Body()
    product: LocationDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.updateProductLocationsList(
      idOrSlug,
      product.locations,
      user,
    );
  }

  @Get('/:slug/sharing')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getSharingDetails(@Param('slug') slug: string) {
    return this.productService.getSharingDetails(slug);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @Patch('/:slug/sharing')
  @Roles(Role.VENDOR)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateSharingDetails(
    @Param('slug') slug: string,
    @Body() updateSharingDetailsDto: AssetSharingDetailsDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.updateSharingDetails(
      slug,
      updateSharingDetailsDto,
      user,
    );
  }

  @Patch('/:slug/refund-remarks')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @UseGuards(ActiveGuard)
  updateRefundRemarks(
    @Param('slug') slug: string,
    @Body() updateRefundRemarksDto: AssetRefundRemarksDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.updateRefundRemarks(
      slug,
      updateRefundRemarksDto,
      user,
    );
  }

  @Get('/:slug/refund-policy')
  @ApiBearerAuth()
  @Roles(Role.VENDOR, Role.ADMIN, Role.CUSTOMER)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getRefundPolicy(@Param('slug') slug: string) {
    return this.productService.getRefundPolicy(slug);
  }

  @Post('/:id/refund-policy')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @UseGuards(ActiveGuard)
  createRefundPolicy(
    @Param('id') id: string,
    @Body() assetRefundPolicyDto: AssetRefundPolicyDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.addRefundPolicy(id, assetRefundPolicyDto, user);
  }

  @Patch('/refund-policy/:id')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @UseGuards(ActiveGuard)
  updateRefundPolicy(
    @Param('id') id: string,
    @Body() assetRefundPolicyDto: AssetRefundPolicyDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.updateRefundPolicy(
      id,
      assetRefundPolicyDto,
      user,
    );
  }

  @Delete('/refund-policy/:id')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS)
  @UseGuards(ActiveGuard)
  removeRefundPolicy(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.productService.removeRefundPolicy(id, user);
  }

  @Post('/:id/referral-requests')
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @UseGuards(ActiveGuard)
  createProductReferralRequest(
    @Param('id') id: string,
    @Body() assetReferralDto: AssetReferralDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.addProductReferralRequest(
      assetReferralDto,
      user,
      id,
    );
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @Roles(Role.VENDOR)
  @Patch('/:idOrSlug')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateProductPrimaryInfo(
    @Param('idOrSlug') idOrSlug: string,
    @Body() productDto: CreateProductDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.updateProduct(idOrSlug, productDto, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS)
  @Roles(Role.VENDOR)
  @Delete('/:id')
  @UseGuards(ActiveGuard)
  removeProduct(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.productService.removeProduct(id, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @Roles(Role.VENDOR)
  @Patch('/:id/schedule')
  @UseGuards(ActiveGuard)
  updateProductSchedule(
    @Param('id') id: string,
    @Body() schedule: ProductScheduleDto_,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.setSchedule(id, schedule, user.id);
  }

  @Public()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @Get('/:id/schedule')
  getProductSchedule(@Param('id') id: string) {
    return this.productService.getSchedule(id);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/:slug/wishlist')
  @UseGuards(ActiveGuard)
  addProductToWishlist(
    @Param('slug') slug: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.addProductToWishlist(slug, user.id);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS)
  @Delete('/:slug/wishlist')
  @UseGuards(ActiveGuard)
  removeProductFromWishlist(
    @Param('slug') slug: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.removeProductFromWishlist(slug, user.id);
  }

  @Post('/:id/price-options')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createPriceOption(
    @Param('id') id: string,
    @Body() option: PriceOptionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.createPriceOption(id, option, user);
  }

  @Patch('/:id/commission')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @UseGuards(ActiveGuard)
  setCommission(
    @Param('id') id: string,
    @Body() commission: CommissionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.setCommission(id, commission, user.id);
  }
  @Get('/:id/commission')
  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  getCommission(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.productService.getCommission(id, user?.active_companyId);
  }

  @Get('/:id/price-options')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  getProductPriceOptions(@Param('id') id: string) {
    return this.productService.getPriceOptions(id);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @Patch('/price-options/:id')
  @ApiBody({ type: PriceOptionDto })
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  updateCategory(
    @Param('id') id: string,
    @Body() option: PriceOptionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.updatePriceOption(id, option, user);
  }

  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS)
  @Delete('/price-options/:id')
  @UseGuards(ActiveGuard)
  remove(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.productService.removePriceOption(id, user);
  }

  @Post('/:id/schedule')
  @ApiBearerAuth()
  @Roles(Role.VENDOR)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @UseGuards(ActiveGuard)
  setDateSchedule(
    @Param('id') id: string,
    @Body() option: ProductScheduleDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.setDateSchedule(id, option, user);
  }

  @Get('/schedule/:id')
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getDateSchedule(@Param('id') id: string) {
    return this.productService.getDateSchedule(id);
  }

  @Patch('/schedule/:id')
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @UseGuards(ActiveGuard)
  updateDateSchedule(
    @Param('id') id: string,
    @Body() schedule: ProductScheduleDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.updateDateSchedule(id, schedule, user);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @Patch('/:id/:status')
  @UseGuards(ActiveGuard)
  updateRequest(
    @GetUser() user: AuthPayload,
    @Param('id') id: string,
    @Param('status') status: ListingStatus,
  ) {
    return this.productService.updateProductStatus(id, status, user);
  }
}
