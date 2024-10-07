import {
  Controller,
  Post,
  Body,
  Inject,
  UseGuards,
  Get,
  Query,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Public } from 'src/common/decorators/public.decorator';
import { CreateFaqDto } from './dto/create-faq.dto';
import { FaqServiceInterface } from './interfaces/faq.service.interface';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/types/role';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { Faq } from './entities/faq.entity';
import { CreateFaqCategoryDto } from './dto/create-faq-category.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { GetUser } from 'src/authentication/get-user.decorator';
import { formatQuery } from 'src/common/utility';
import { ActiveGuard } from 'src/authentication/active.guard';
import { FaqCategory } from './entities/faq-category.entity';

@ApiTags('Faqs')
@Controller('faqs')
export class FaqController {
  constructor(
    @Inject('FaqServiceInterface')
    private readonly faqService: FaqServiceInterface,
  ) {}

  @Post()
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'FAQ')
  @UseGuards(ActiveGuard)
  create(@Body() createFaqDto: CreateFaqDto, @GetUser() user: AuthPayload) {
    return this.faqService.create(createFaqDto, user.id);
  }

  @Post('/categories')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.CREATE_SUCCESS, 'FAQ Category')
  @UseGuards(ActiveGuard)
  createFaqCategory(
    @Body() createFaqCatgoryDto: CreateFaqCategoryDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.faqService.createCategory(createFaqCatgoryDto, user.id);
  }

  @Get('/categories')
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @ApiBearerAuth()
  getAllCategories(@Query() filter: BaseFilterDto<FaqCategory>) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.faqService.getAllCategories(filter);
  }

  @Get()
  @ResponseMessage(MESSAGE.FETCH_SUCCESS)
  @Public()
  findAll(@Query() filter: BaseFilterDto<Faq>) {
    formatQuery(filter, {
      where: 'JSON',
      sort: 'JSON',
    });
    return this.faqService.findAll(filter);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'FAQ Category')
  @Patch('/categories/:id')
  @ApiBody({ type: CreateFaqCategoryDto })
  @UseGuards(ActiveGuard)
  updateCategory(
    @Param('id') id: string,
    @Body() categoryDto: CreateFaqCategoryDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.faqService.updateCategory(id, categoryDto, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.UPDATE_SUCCESS, 'FAQ')
  @Patch('/:id')
  @ApiBody({ type: CreateFaqDto })
  @UseGuards(ActiveGuard)
  update(
    @Param('id') id: string,
    @Body() faqDto: CreateFaqDto,
    @GetUser() user: AuthPayload,
  ) {
    return this.faqService.update(id, faqDto, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'FAQ')
  @Delete('/:id')
  @UseGuards(ActiveGuard)
  remove(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.faqService.remove(id, user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @ResponseMessage(MESSAGE.DELETE_SUCCESS, 'FAQ Category')
  @Delete('/categories/:id')
  @UseGuards(ActiveGuard)
  removeCategory(@Param('id') id: string, @GetUser() user: AuthPayload) {
    return this.faqService.removeCategory(id, user.id);
  }
}
