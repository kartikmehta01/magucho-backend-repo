import {
  Controller,
  Post,
  Body,
  Inject,
  Get,
  Query,
  Patch,
  Param,
  Delete,
  ForbiddenException,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from 'src/common/decorators/public.decorator';
import { CreateCompanyDto } from './dto/create-company.dto';
import { CompanyServiceInterface } from './interfaces/company.service.interface';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { Company } from './entities/company.entity';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { GetUser } from 'src/authentication/get-user.decorator';
import { formatQuery } from 'src/common/utility';
import { AddressDto } from 'src/common/dtos/address.dto';
import { ContactDto } from './dto/contact.dto';
import { BankAccountDto } from 'src/common/dtos/bank-account.dto';
import { TransactionInterceptor } from 'src/common/interceptors/transaction.interceptor';
import { ActiveGuard } from 'src/authentication/active.guard';
import { CompanyStatusDto } from './dto/company-status.dto';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

@ApiTags('Company')
@Controller('companies')
export class CompanyController {
  constructor(
    @Inject('CompanyServiceInterface')
    private readonly companyService: CompanyServiceInterface,
  ) {}

  @Post()
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Company')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  create(
    @Body() createCompanyDto: CreateCompanyDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.companyService.create(createCompanyDto, user.id);
  }

  @Post('/set-ratings')
  @Public()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS)
  @UseInterceptors(TransactionInterceptor)
  setRatings(@Body() data: SecretAuthDto) {
    return this.companyService.setRatings(data);
  }

  @Get()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  findAll(@Query() filter: BaseFilterDto<Company>) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.companyService.findAll(filter);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Company')
  @Patch('/:id')
  @ApiBody({ type: CreateCompanyDto })
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  update(
    @Param('id') id: string,
    @Body() companyDto: CreateCompanyDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.companyService.update(
      id,
      companyDto,
      user.id,
      user.active_role,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Company Status')
  @Patch('/:id/change-status')
  @UseGuards(ActiveGuard)
  updateCompanyStatus(
    @Param('id') companyId: string,
    @Body() updateCompanyStatusDto: CompanyStatusDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.companyService.updateCompanyStatus(
      companyId,
      updateCompanyStatusDto,
      user,
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Company')
  @Delete('/:id')
  @UseGuards(ActiveGuard)
  remove(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.companyService.remove(id, user.id);
  }

  // Company Dashboard
  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/dashboard')
  @ApiQuery({ name: 'companyId', required: false })
  getDashboardData(
    @GetUser() user: AuthPayload,
    @Query('companyId') companyId?: string,
  ) {
    if (user.active_role === Role.VENDOR) {
      companyId = user.active_companyId;
    }
    return this.companyService.getDashboardData(companyId, user.active_role);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN, Role.VENDOR)
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:slug')
  getCompany(@Param('slug') slug: string) {
    return this.companyService.find(slug);
  }

  @Public()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:slug/profile')
  getProfile(@Param('slug') slug: string) {
    return this.companyService.getProfile(slug);
  }

  // Company Addresses

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id/addresses')
  getAddresses(@Param('id') id: string, @GetUser() user: AuthPayload) {
    if (user.active_role === Role.VENDOR && id !== user.active_companyId) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    return this.companyService.getAddresses(id);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/addresses/:id')
  getAddress(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.companyService.getAddress(id);
  }

  @Roles(Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Address')
  @Post('/addresses')
  @UseGuards(ActiveGuard)
  createAddress(@Body() data: AddressDto, @GetUser() user: AuthPayload) {
    return this.companyService.createAddress(data, user);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Address')
  @Patch('/addresses/:id')
  @UseGuards(ActiveGuard)
  updateAddress(
    @Param('id') id: string,
    @Body() data: AddressDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.companyService.updateAddress(data, id, user);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Address')
  @Delete('/addresses/:id')
  @UseGuards(ActiveGuard)
  removeAddress(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.companyService.removeAddress(id, user);
  }

  // Company Contacts

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id/contacts')
  getContacts(@Param('id') id: string, @GetUser() user: AuthPayload) {
    if (user.active_role === Role.VENDOR && id !== user.active_companyId) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    return this.companyService.getContacts(id);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/contacts/:id')
  getContact(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.companyService.getContact(id);
  }

  @Roles(Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Contact')
  @Post('/contacts')
  @UseGuards(ActiveGuard)
  createContact(@Body() data: ContactDto, @GetUser() user: AuthPayload) {
    return this.companyService.createContact(data, user);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Contact')
  @Patch('/contacts/:id')
  @UseGuards(ActiveGuard)
  updateContact(
    @Param('id') id: string,
    @Body() data: ContactDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.companyService.updateContact(data, id, user);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Contact')
  @Delete('/contacts/:id')
  @UseGuards(ActiveGuard)
  removeContact(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.companyService.removeContact(id, user);
  }

  // Company Bank Accounts

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/:id/bank-accounts')
  getBankAccounts(@Param('id') id: string, @GetUser() user: AuthPayload) {
    if (user.active_role === Role.VENDOR && id !== user.active_companyId) {
      throw new ForbiddenException(MESSAGE.FORBIDDEN);
    }
    return this.companyService.getBankAccounts(id);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Get('/bank-accounts/:id')
  getBankAccount(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.companyService.getBankAccount(id, user);
  }

  @Roles(Role.VENDOR)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'Bank Account')
  @Post('/bank-accounts')
  @UseGuards(ActiveGuard)
  @UseInterceptors(TransactionInterceptor)
  createBankAccount(
    @Body() data: BankAccountDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.companyService.createBankAccount(data, user);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'Bank Account')
  @Patch('/bank-accounts/:id')
  @UseGuards(ActiveGuard)
  updateBankAccount(
    @Param('id') id: string,
    @Body() data: BankAccountDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.companyService.updateBankAccount(data, id, user);
  }

  @Roles(Role.VENDOR, Role.ADMIN)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'Bank Account')
  @Delete('/bank-accounts/:id')
  @UseGuards(ActiveGuard)
  removeBankAccount(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.companyService.removeBankAccount(id, user);
  }
}
