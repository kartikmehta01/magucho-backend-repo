import {
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthServiceInterface } from './interfaces/auth.service.interface';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuid } from 'uuid';
import {
  AuthPayload,
  AuthType,
  GoogleSignInDto,
  LoginDto,
  SocialLoginDto,
  SocialLoginInfo,
} from './dto/auth-data';
import { Role } from 'src/common/types/role';
import { password, randomString } from 'src/common/utility';
import { firstValueFrom, catchError } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { VerifyAccountDto, VerifyAccountTokenDto } from './dto/verify.dto';
import {
  ResetPasswordDto,
  ResetPasswordRequestDto,
  ResetPasswordVerifyTokenDto,
} from './dto/reset-password.dto';
import { ConfigService } from '@nestjs/config';
import { FRONTEND_URL } from 'src/config/app/application.config';
import { UserServiceInterface } from 'src/modules/user/interfaces/user.service.interface';
import { MESSAGE, jwtConstants } from 'src/common/constants';
import { User, VendorRequest } from '../modules/entities';
import { Mapper } from '@automapper/types';
import { InjectMapper } from '@automapper/nestjs';
import { UserInfoDto } from 'src/modules/user/dto/user-info.dto';
import { EmailHelper } from 'src/mails/email.helper';
import { CreateUserDto } from 'src/modules/user/dto/create-user.dto';
import { VendorServiceInterface } from 'src/modules/vendor/interfaces/vendor.service.interface';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';

@Injectable()
export class AuthService implements AuthServiceInterface {
  constructor(
    @Inject('UserServiceInterface')
    private readonly userService: UserServiceInterface,
    @Inject('VendorServiceInterface')
    private readonly vendorService: VendorServiceInterface,
    private jwtService: JwtService,
    private httpService: HttpService,
    private config: ConfigService,
    @InjectMapper() private readonly userMapper: Mapper,
  ) {}

  async signIn(data: LoginDto): Promise<any> {
    const user = await this.userService.findUserByEmailWithRole(data.email);

    if (!user || password(data.password) !== user.password) {
      throw new UnauthorizedException(MESSAGE.INVALID_CREDENTIALS);
    } else if (!user.isEmailVerified) {
      throw new UnauthorizedException(MESSAGE.EMAIL_NOT_VERIFIED);
    } else if (!user.isActive) {
      throw new UnauthorizedException(MESSAGE.ACCOUNT_DEACTIVATED);
    } else if (
      data.role &&
      !user.userRoleCompanies.some(
        (userRoleCompany) => userRoleCompany.role?.name == data.role,
      )
    ) {
      throw new UnauthorizedException(MESSAGE.UNAUTHORIZED);
    }
    const expiryIn = data.extendExpiry
      ? jwtConstants.refreshTokenExpiresInRememberMe
      : jwtConstants.refreshTokenExpiresIn;

    const { payload, vendorRequest, userInfo } = await this.authPayload(
      user,
      data.role ?? Role.CUSTOMER,
    );
    return {
      vendorRequest,
      user: userInfo,
      accessToken: await this.createAccessToken(payload),
      refreshToken: await this.createRefreshToken(
        user.id,
        user.email,
        data.role ?? Role.CUSTOMER,
        expiryIn,
      ),
    };
  }

  async refreshToken(refreshToken: string) {
    let data;
    try {
      data = this.jwtService.verify(refreshToken);
    } catch (e) {
      throw new UnauthorizedException(MESSAGE.INVALID_TOKEN);
    }
    const user = await this.userService.findUserByEmailWithRole(data.email);
    if (!user.isEmailVerified) {
      throw new UnauthorizedException(MESSAGE.EMAIL_NOT_VERIFIED);
    } else if (!user.isActive) {
      throw new UnauthorizedException(MESSAGE.ACCOUNT_DEACTIVATED);
    }
    const { payload, vendorRequest, userInfo } = await this.authPayload(
      user,
      data.role ?? Role.CUSTOMER,
    );
    return {
      accessToken: await this.createAccessToken(payload),
    };
  }

  async socialLogin(socialLoginDto: SocialLoginDto) {
    let data: SocialLoginInfo;
    if (socialLoginDto.authType === AuthType.Google) {
      data = await this.getGoogleAuth({
        idToken: socialLoginDto.authToken,
      }).catch((e) => {
        throw new UnauthorizedException();
      });
    } else if (socialLoginDto.authType === AuthType.Facebook) {
      data = await this.getFacebookAuth({
        idToken: socialLoginDto.authToken,
      }).catch((e) => {
        throw new UnauthorizedException();
      });
    }

    if (!data?.email) {
      throw new UnauthorizedException();
    }

    let user = await this.userService.findUserByEmailWithRole(data.email);
    if (!user) {
      await this.signup({
        firstName: data.firstName ?? data.name,
        lastName: data.lastName,
        email: data.email,
        isEmailVerified: true,
        authType: socialLoginDto.authType,
      });
      user = await this.userService.findUserByEmailWithRole(data.email);
    } else if (!user.isActive) {
      throw new UnauthorizedException(MESSAGE.ACCOUNT_DEACTIVATED);
    }

    const { payload, vendorRequest, userInfo } = await this.authPayload(
      user,
      Role.CUSTOMER,
    );

    return {
      vendorRequest,
      user: userInfo,
      accessToken: await this.createAccessToken(payload),
      refreshToken: await this.createRefreshToken(
        user.id,
        user.email,
        Role.CUSTOMER,
        jwtConstants.refreshTokenExpiresIn,
      ),
    };
  }

  async getGoogleAuth(signInDto: GoogleSignInDto) {
    const { data } = await firstValueFrom(
      this.httpService
        .get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${signInDto.idToken}` },
        })
        .pipe(
          catchError((error) => {
            Logger.debug(error);
            throw `Invalid access token`;
          }),
        ),
    );
    return {
      ...data,
      firstName: data.given_name,
      lastName: data.family_name,
    };
  }

  async getFacebookAuth(signInDto: GoogleSignInDto) {
    const { data } = await firstValueFrom(
      this.httpService
        .get(
          `https://graph.facebook.com/me?access_token=${signInDto.idToken}&
          fields=id,name,email,first_name,last_name`,
        )
        .pipe(
          catchError((error) => {
            Logger.debug(error);
            throw `Invalid access token`;
          }),
        ),
    );
    console.log('fb Data ', data);
    return {
      ...data,
      firstName: data.first_name,
      lastName: data.last_name,
    };
  }

  async signup(user: CreateUserDto) {
    const userInfo = await this.userService.create(user);
    if (!userInfo.isEmailVerified) {
      this.sendVerificationLink(userInfo.email);
    }
    return userInfo;
  }

  private async authPayload(user: Partial<User>, role?: Role) {
    const payload: AuthPayload = {
      id: user.id,
      email: user.email,
    };
    if (role) {
      payload.active_role = role;
    }
    if (role === Role.VENDOR) {
      let firstCompanyId: string | null;
      let isCompanyActive: boolean = true;
      payload.companies = [];
      user?.userRoleCompanies?.forEach((userRole) => {
        const role_ = userRole?.role?.name;
        if (userRole.company && userRole.company.id) {
          const companyId = userRole.company.id;
          const existingCompany = payload.companies.find(
            (itm) => itm.id === companyId,
          );
          if (existingCompany) {
            existingCompany.roles.push(role_);
          } else {
            payload.companies.push({
              id: companyId,
              name: userRole.company.name,
              roles: [role_],
              isApproved: userRole.company.isApproved,
            });
          }
          if (!firstCompanyId && role_ === role) {
            firstCompanyId = userRole.company.id;
            isCompanyActive = userRole.company.isActive;
          }
        }
      });
      payload.active_companyId = firstCompanyId;
      if (!isCompanyActive) {
        throw new UnauthorizedException(MESSAGE.ACCOUNT_DEACTIVATED);
      }
      const filter = new BaseFilterDto<VendorRequest>();
      filter.where = {
        vendorId: user.id,
        companyId: firstCompanyId,
      };
      const vendorRequest = await this.vendorService.findAllRequests(filter);
      return {
        payload,
        vendorRequest:
          vendorRequest.rows.length > 0 ? vendorRequest.rows[0] : null,
        userInfo: await this.userMapper.mapAsync(user, User, UserInfoDto),
      };
    }

    return {
      payload,
      vendorRequest: null,
      userInfo: await this.userMapper.mapAsync(user, User, UserInfoDto),
    };
  }

  async sendVerificationLink(email: string) {
    const user = await this.userService.findUserByEmail(email);
    if (!user?.isActive) {
      throw new UnauthorizedException(`Your account is not active`);
    }

    if (user?.isEmailVerified) {
      throw new UnauthorizedException(`Your account is already verified`);
    }
    const expireTime = 2 * 24 * 60 * 60; //2 days
    const token = await this.generateToken(
      {
        id: user.id,
        email: user.email,
        hash: randomString(),
      },
      expireTime,
    );
    try {
      await EmailHelper.getInstance().sendVerificationLinkMail({
        email: user.email,
        token,
        firstName: user.firstName,
      });
    } catch (e) {
      console.log(e.message);
    }
    return `Verification link successfully sent to your email address ${
      FRONTEND_URL + '/verify-email?token=' + token
    }`;
  }

  async logout(userId: string) {
    // logout action
    return MESSAGE.LOGOUT_SUCCESS;
  }

  async resetPasswordLink(request: ResetPasswordRequestDto) {
    const user = await this.userService.findUserByEmail(request.email);
    if (!user?.isActive) {
      throw new UnauthorizedException(`Your account is not active`);
    }
    let token = user.passwordResetToken;
    if (!token || (await this.isTokenExpired(token))) {
      const expireTime = 2 * 24 * 60 * 60; //2 days
      token = await this.generateToken(
        {
          id: user.id,
          email: user.email,
          hash: randomString(),
        },
        expireTime,
      );
      await this.userService.update(
        { id: user.id },
        { passwordResetToken: token },
      );
    }

    await EmailHelper.getInstance().sendResetPasswordLink(
      {
        email: user.email,
        firstName: user.firstName,
        token,
      },
      request.role ?? Role.CUSTOMER,
    );

    return `Reset link  successfully sent to your email address /api/v1/auth/verify-reset-password-link?tokent='${token}`;
  }

  async verifyResetPasswordLink(data: ResetPasswordVerifyTokenDto) {
    const tokenData = await this.decryptToken(data.token); // as ResetPasswordVerifyTokenDto;
    const user = await this.userService.findUserByEmail(tokenData.email);
    if (
      user &&
      tokenData &&
      user.passwordResetToken &&
      user.passwordResetToken === data.token
    ) {
      return `Valid token`;
    } else {
      throw new UnauthorizedException(`Invalid Token`);
    }
  }

  async resetPassword(data: ResetPasswordDto) {
    const tokenData = (await this.decryptToken(data.token)) as ResetPasswordDto;
    const user = await this.userService.findUserByEmail(tokenData.email);
    if (!user?.isActive) {
      throw new UnauthorizedException(`Your account is not active`);
    } else if (
      !user.passwordResetToken ||
      user.passwordResetToken !== data.token
    ) {
      throw new UnauthorizedException(
        'The reset password link has expired or already used.',
      );
    }

    this.userService.update(
      { id: user.id },
      {
        password: password(data.password),
        passwordResetToken: null,
      },
    );
    return `Your password has been successfully updated`;
  }

  async verifyAccount(data: VerifyAccountDto) {
    let tokenData: VerifyAccountTokenDto;
    try {
      tokenData = await this.decryptToken(data.token);
    } catch (e) {
      throw new UnauthorizedException(`Invalid verification link`);
    }

    const user = await this.userService.findUserByEmail(tokenData.email);
    if (!user?.isActive) {
      throw new UnauthorizedException(`Your acount is blocked`);
    } else if (user?.isEmailVerified) {
      throw new UnauthorizedException(`Acount is already verified`);
    }

    await this.userService.verifyUser(user.id);
    return `Your account is successfully verified`;
  }

  private async generateToken(
    data: { [key: string]: any },
    expiresIn = 6 * 60 * 60,
  ) {
    return this.jwtService.sign(data, { expiresIn });
  }

  private async decryptToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (e) {
      throw new Error(`Invalid token`);
    }
  }

  private async isTokenExpired(token: string) {
    const decodedToken = await this.jwtService.verify(token, {
      ignoreExpiration: true,
    });
    const currentTime = Math.floor(Date.now() / 1000);
    return decodedToken.exp <= currentTime;
  }

  private async createAccessToken(data: AuthPayload) {
    return this.jwtService.sign(data);
  }
  private async createRefreshToken(
    userId: string,
    email: string,
    role: Role,
    expiresIn: string,
  ) {
    return this.jwtService.sign(
      { userId, email, role, tokenId: uuid() },
      {
        expiresIn: expiresIn,
      },
    );
  }
}
