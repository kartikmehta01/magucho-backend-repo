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
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { GetUser } from '../../authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { CategoryServiceInterface } from './interfaces/category/category.service.interface';
import { CreateUpdateCategoryDto } from './dtos/category/create-update-category.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { ServiceLocationServiceInterface } from './interfaces/location/service-location.service.interface';
import { CreateUpdateServiceLocationDto } from './dtos/service-location/create-update-service-location.dto';
import { TrainingServiceInterface } from '../training/interfaces/training.service.interface';
import { ExperienceServiceInterface } from '../experience/interfaces/experience.service.interface';
import { ProductServiceInterface } from '../product/interfaces/product.service.interface';
import { CreateAssetAttributeDto } from 'src/common/dtos/create-asset-attribute.dto';
import { UserServiceInterface } from '../user/interfaces/user.service.interface';
import { UpdateAssetStatusDto } from '../../common/dtos/update-asset-status.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Category, HeroSection, ServiceLocation, User } from '../entities';
import { formatQuery } from 'src/common/utility';
import { ActiveGuard } from 'src/authentication/active.guard';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { HeroSectionServiceInterface } from './interfaces/hero-section/hero-section.service.interface';
import { CreateHeroSectionDto } from './dtos/hero-section/create-hero-section.dto';

@ApiTags('Admin')
@UseGuards(ActiveGuard)
@Controller('admin')
export class AdminController {
  constructor(
    @Inject('CategoryServiceInterface')
    private readonly categoryService: CategoryServiceInterface,
    @Inject('ServiceLocationServiceInterface')
    private readonly serviceLocationService: ServiceLocationServiceInterface,
    @Inject('HeroServiceInterface')
    private readonly heroSectionService: HeroSectionServiceInterface,
    @Inject('TrainingServiceInterface')
    private readonly trainingService: TrainingServiceInterface,
    @Inject('ExperienceServiceInterface')
    private readonly experienceService: ExperienceServiceInterface,
    @Inject('ProductServiceInterface')
    private readonly productService: ProductServiceInterface,
    @Inject('UserServiceInterface')
    private readonly userService: UserServiceInterface,
  ) {}

  //FIXME: This is needed for all/anonymous users to only return public properties

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/categories')
  getCategories(
    @Query() filter: BaseFilterDto<Category>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.categoryService.findCategories(filter, user);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/categories/:slug')
  getCategory(@Param('slug') slug: string, @GetUser() user: AuthPayload) {
    return this.categoryService.findCategoryBySlug(slug, user.active_role);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Category')
  @Post('/categories')
  createCategory(
    @Body() categoryDto: CreateUpdateCategoryDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.categoryService.addCategory(categoryDto, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Category')
  @Patch('/categories/:id')
  @ApiBody({ type: CreateUpdateCategoryDto })
  @UseInterceptors(TransactionInterceptor)
  updateCategory(
    @Param('id') id: string,
    @Body() categoryDto: CreateUpdateCategoryDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.categoryService.updateCategory(id, categoryDto, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Category')
  @Delete('/categories/:id')
  @UseInterceptors(TransactionInterceptor)
  removeCategory(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.categoryService.removeCategory(id, user.id);
  }

  // Locations

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/service-locations')
  getServiceLocations(
    @Query() filter: BaseFilterDto<ServiceLocation>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.serviceLocationService.getServiceLocations(filter, user);
  }

  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/service-locations/:slug')
  getServiceLocation(
    @Param('slug') slug: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.serviceLocationService.findServiceLocationBySlug(
      slug,
      user.active_role,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Service Location')
  @Post('/service-locations')
  createServiceLocation(
    @Body() serviceLocationDto: CreateUpdateServiceLocationDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.serviceLocationService.addServiceLocation(
      serviceLocationDto,
      user.id,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Service Location')
  @Patch('/service-locations/:id')
  @ApiBody({ type: CreateUpdateServiceLocationDto })
  updateServiceLocation(
    @Param('id') id: string,
    @Body() serviceLocationDto: CreateUpdateServiceLocationDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.serviceLocationService.updateServiceLocation(
      id,
      serviceLocationDto,
      user.id,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Service Location')
  @Delete('/service-locations/:id')
  removeServiceLocation(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.serviceLocationService.removeServiceLocation(id, user.id);
  }

  // Hero Section

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/hero-sections')
  getHeroSections(
    @Query() filter: BaseFilterDto<HeroSection>,
    @GetUser() user: AuthPayload,
  ) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.heroSectionService.findHeroSections(filter, user);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/hero-sections/:id')
  getHeroSection(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.heroSectionService.findHeroSectionById(id, user.active_role);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Hero Section')
  @Post('/hero-sections')
  @UseInterceptors(TransactionInterceptor)
  createHeroSection(
    @Body() heroSectionDto: CreateHeroSectionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.heroSectionService.addHeroSection(heroSectionDto, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Hero Section')
  @Patch('/hero-sections/:id')
  @ApiBody({ type: CreateHeroSectionDto })
  @UseInterceptors(TransactionInterceptor)
  updateHeroSection(
    @Param('id') id: string,
    @Body() heroSectionDto: CreateHeroSectionDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.heroSectionService.updateHeroSection(
      id,
      heroSectionDto,
      user.id,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Hero Section')
  @Delete('/hero-sections/:id')
  @UseInterceptors(TransactionInterceptor)
  removeHeroSection(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.heroSectionService.removeHeroSection(id, user.id);
  }

  // User Management

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/users')
  getUsers(@Query() filter: BaseFilterDto<User>) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.userService.getUsers(filter);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'User Status')
  @Patch('/users/:userId/change-status')
  @ApiBody({ type: UpdateAssetStatusDto })
  updateUserStatus(
    @Param('userId') userId: string,
    @Body() updateUserStatusDto: UpdateAssetStatusDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.userService.updateUserStatus(
      userId,
      updateUserStatusDto,
      user.id,
    );
  }

  // Rating Attributes

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'User Rating Attribute')
  @Post('/user-attributes')
  createUserRatingAttribute(
    @Body() userAttributeDto: CreateAssetAttributeDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.userService.addUserRatingAttribute(userAttributeDto, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'User Rating Attribute')
  @Delete('/user-attributes/:id')
  @UseInterceptors(TransactionInterceptor)
  removeUserRatingAttribute(
    @Param('id') id: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.userService.removeUserRatingAttribute(id, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Training Rating Attribute')
  @Post('/training-attributes')
  createTrainingRatingAttribute(
    @Body() trainingAttributeDto: CreateAssetAttributeDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.addTrainingRatingAttribute(
      trainingAttributeDto,
      user.id,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Training Rating Attribute')
  @Delete('/training-attributes/:id')
  @UseInterceptors(TransactionInterceptor)
  removeTrainingRatingAttribute(
    @Param('id') id: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.trainingService.removeTrainingRatingAttribute(id, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Experience Rating Attribute')
  @Post('/experience-attributes')
  createExperienceRatingAttribute(
    @Body() experienceAttributeDto: CreateAssetAttributeDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.addExperienceRatingAttribute(
      experienceAttributeDto,
      user.id,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Experience Rating Attribute')
  @Delete('/experience-attributes/:id')
  @UseInterceptors(TransactionInterceptor)
  removeExperienceRatingAttribute(
    @Param('id') id: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.removeExperienceRatingAttribute(id, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Product Rating Attribute')
  @Post('/product-attributes')
  createProductRatingAttribute(
    @Body() productAttributeDto: CreateAssetAttributeDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.addProductRatingAttribute(
      productAttributeDto,
      user.id,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Product Rating Attribute')
  @Delete('/product-attributes/:id')
  @UseInterceptors(TransactionInterceptor)
  removeProductRatingAttribute(
    @Param('id') id: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.productService.removeProductRatingAttribute(id, user.id);
  }

  // Delete Reviews

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'User Review')
  @Delete('/user-reviews/:id')
  removeUserReview(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.userService.removeUserReview(id, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Training Review')
  @Delete('/training-reviews/:id')
  removeTrainingReview(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.trainingService.removeTrainingReview(id, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Experience Review')
  @Delete('/experience-reviews/:id')
  removeExperienceReview(
    @Param('id') id: string,
    @GetUser() user: AuthPayload,
  ) {
    return this.experienceService.removeExperienceReview(id, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Product Review')
  @Delete('/product-reviews/:id')
  removeProductReview(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.productService.removeProductReview(id, user.id);
  }
}
