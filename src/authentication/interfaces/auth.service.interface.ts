import { CreateUserDto } from 'src/modules/user/dto/create-user.dto';
import { LoginDto, SocialLoginDto } from '../dto/auth-data';
import { VerifyAccountDto } from '../dto/verify.dto';
import {
  ResetPasswordDto,
  ResetPasswordRequestDto,
  ResetPasswordVerifyTokenDto,
} from '../dto/reset-password.dto';

export interface AuthServiceInterface {
  signIn(signInDto: LoginDto): Promise<any>;
  signup(user: CreateUserDto);
  socialLogin(socialLoginDto: SocialLoginDto);
  sendVerificationLink(email: string);
  verifyAccount(data: VerifyAccountDto);
  resetPasswordLink(request: ResetPasswordRequestDto);
  verifyResetPasswordLink(data: ResetPasswordVerifyTokenDto);
  resetPassword(data: ResetPasswordDto);
  logout(userId: string);
  refreshToken(refreshToken: string);
}
