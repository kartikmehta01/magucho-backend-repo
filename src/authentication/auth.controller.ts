import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Inject,
  UseGuards,
} from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthPayload, LoginDto, SocialLoginDto } from './dto/auth-data';
import { CreateUserDto } from 'src/modules/user/dto/create-user.dto';
import { VerifyAccountDto, VerifyAccountRequestDto } from './dto/verify.dto';
import {
  ResetPasswordDto,
  ResetPasswordRequestDto,
  ResetPasswordVerifyTokenDto,
} from './dto/reset-password.dto';
import { GetUser } from './get-user.decorator';
import { AuthServiceInterface } from './interfaces/auth.service.interface';
import { ResponseMessage } from 'src/common/decorators/response.decorator';
import { MESSAGE } from 'src/common/constants';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RecaptchaGuard } from './recaptcha.guard';

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(
    @Inject('AuthServiceInterface')
    private readonly authService: AuthServiceInterface,
  ) {}

  @HttpCode(HttpStatus.OK)
  @Public()
  @ResponseMessage(MESSAGE.LOGIN_SUCCESS)
  @Post('login')
  signIn(@Body() signInDto: LoginDto) {
    return this.authService.signIn(signInDto);
  }

  @Public()
  @ResponseMessage(MESSAGE.LOGIN_SUCCESS)
  @Post('/refresh')
  refreshToken(@Body() data: RefreshTokenDto) {
    return this.authService.refreshToken(data.refreshToken);
  }

  @Post('sign-up')
  @ResponseMessage(MESSAGE.USER_SIGNUP)
  @Public()
  @UseGuards(RecaptchaGuard)
  signUp(@Body() user: CreateUserDto) {
    return this.authService.signup(user);
  }

  @HttpCode(200)
  @Public()
  @ResponseMessage(MESSAGE.LOGIN_SUCCESS)
  @Post('social-login')
  async socialLogin(@Body() signInDto: SocialLoginDto) {
    return this.authService.socialLogin(signInDto);
  }

  @HttpCode(200)
  @Public()
  @Post('/send-verificationLink-link')
  async sendVerificationLink(@Body() data: VerifyAccountRequestDto) {
    return this.authService.sendVerificationLink(data.email);
  }

  @HttpCode(200)
  @Public()
  @Post('/verify-account')
  async verifyAccount(@Body() data: VerifyAccountDto) {
    return this.authService.verifyAccount(data);
  }

  @HttpCode(200)
  @Public()
  @Post('reset-password-link')
  @UseGuards(RecaptchaGuard)
  async resetPasswordLink(
    @Body() resetPasswordRequestDto: ResetPasswordRequestDto,
  ) {
    return this.authService.resetPasswordLink(resetPasswordRequestDto);
  }

  @HttpCode(200)
  @Public()
  @Post('verify-reset-password-link')
  async verifyResetPasswordLink(
    @Body() resetPasswordVerifyTokenDto: ResetPasswordVerifyTokenDto,
  ) {
    return this.authService.verifyResetPasswordLink(
      resetPasswordVerifyTokenDto,
    );
  }

  @HttpCode(200)
  @Public()
  @Post('reset-password')
  async resetPassword(@Body() data: ResetPasswordDto) {
    return this.authService.resetPassword(data);
  }

  @HttpCode(200)
  @ApiBearerAuth()
  @ResponseMessage(MESSAGE.LOGOUT_SUCCESS)
  @Post('logout')
  async logout(@GetUser() user: AuthPayload) {
    return this.authService.logout(user.id);
  }
}
