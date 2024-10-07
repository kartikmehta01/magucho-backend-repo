import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { CategoryServiceInterface } from '../admin/interfaces/category/category.service.interface';
import { ServiceLocationServiceInterface } from '../admin/interfaces/location/service-location.service.interface';
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/authentication/get-user.decorator';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { CheckoutDto } from './dtos/checkout.dto';
import { ChekoutServiceInterface } from './interfaces/checkout.service.interface';
import { OrganizationTypeList } from 'src/common/types/organization.type';
import { HomeServiceInterface } from './interfaces/home.service.interface';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Category, ServiceLocation, Training } from '../entities';
import { formatQuery } from 'src/common/utility';
import { CheckAvailabilityDto } from './dtos/checkAvailability.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import {
  BookingDateRangeList,
  ScheduleDateRangeList,
} from 'src/common/types/date-range.type';
import { CompanyServiceInterface } from '../company/interfaces/company.service.interface';
import { TagSearch } from './dtos/tagSearch.dto';
import { SelectionFilterDto } from 'src/common/dtos/selection-filter.dto';
import { ActiveGuard } from 'src/authentication/active.guard';
import { HeroSectionServiceInterface } from '../admin/interfaces/hero-section/hero-section.service.interface';

@ApiTags('Home')
@Controller('home')
export class HomeController {
  constructor(
    @Inject('CategoryServiceInterface')
    private readonly categoryService: CategoryServiceInterface,
    @Inject('ServiceLocationServiceInterface')
    private readonly serviceLocationService: ServiceLocationServiceInterface,
    @Inject('CheckoutServiceInterface')
    private readonly checkoutService: ChekoutServiceInterface,
    @Inject('HomeServiceInterface')
    private readonly homeService: HomeServiceInterface,
    @Inject('CompanyServiceInterface')
    private readonly companyService: CompanyServiceInterface,
    @Inject('HeroServiceInterface')
    private readonly heroSectionService: HeroSectionServiceInterface,
  ) {}

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/hero-sections/active')
  getActiveHeroSection() {
    return this.heroSectionService.findActiveHeroSection();
  }

  @Public()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/search')
  getSearchResults(@Body() filter: BaseFilterDto<Training>) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.homeService.findAssets(filter);
  }

  @Get('/search-companies')
  @ApiBearerAuth()
  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @ApiQuery({ name: 'search', required: false })
  searchCompanies(
    @Query('search') search?: string,
    @GetUser() user?: AuthPayload,
  ) {
    return this.companyService.searchCompanies(search, user);
  }

  @Get('/companies')
  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  selectCompanies(@Query() filter: SelectionFilterDto) {
    formatQuery(filter, {
      select: 'Array',
    });
    return this.companyService.selectCompanies(filter);
  }

  @Get('/tags')
  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  selectTags(@Query() filter: SelectionFilterDto) {
    formatQuery(filter, {
      select: 'Array',
    });
    return this.homeService.selectTags(filter);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/categories')
  getCategoriesForAllUsers(@Query() filter: BaseFilterDto<Category>) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.categoryService.findCategories(filter, null);
  }

  @Get('/categories-list')
  @ApiBearerAuth()
  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  getCategoriesList(@GetUser() user?: AuthPayload) {
    return this.categoryService.getCategoriesList(user);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/categories/:slug')
  getCategory(@Param('slug') slug: string) {
    return this.categoryService.findCategoryBySlug(slug, null);
  }

  @Public()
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

  // moved to order.controller.ts
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS)
  @Post('/check-availability')
  @Roles(Role.CUSTOMER, Role.VENDOR, Role.ADMIN)
  @UseGuards(ActiveGuard)
  checkAvailabilty(@Body() checkoutOptions: CheckAvailabilityDto) {
    return this.checkoutService.checkAvailabilty(checkoutOptions);
  }

  //moved to order.controller.ts
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Order')
  @Post('/checkout')
  @Roles(Role.CUSTOMER, Role.VENDOR, Role.ADMIN)
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createCheckout(
    @GetUser() user: AuthPayload,
    @Body() createCheckout: CheckoutDto,
  ) {
    return this.checkoutService.checkout(user, createCheckout);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/organization-types')
  getOrganizationTypes() {
    return OrganizationTypeList;
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/business-industries')
  getBusinessIndustries() {
    return this.homeService.getBusinessIndustries();
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/date-range')
  getDateRange() {
    return {
      bookingRange: BookingDateRangeList,
      scheduleRange: ScheduleDateRangeList,
    };
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/tax-slabs')
  getTaxSlab() {
    return this.homeService.getTaxSlabs();
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/search-tags')
  getTags(@Query() filter: TagSearch) {
    return this.homeService.searchTags(filter);
  }
}
