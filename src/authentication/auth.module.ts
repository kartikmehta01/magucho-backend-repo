import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from '../modules/user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth.guard';
import { JwtStrategy } from './jwt.strategy';
import { RolesGuard } from './roles.guard';
import { UserService } from 'src/modules/user/users.service';
import { HttpModule } from '@nestjs/axios';
import { VendorModule } from 'src/modules/vendor/vendor.module';
import { VendorService } from 'src/modules/vendor/vendor.service';
import { RecaptchaConfigModule } from 'src/config/recaptcha/config.module';

@Module({
  imports: [
    ConfigModule,
    UserModule,
    VendorModule,
    HttpModule,
    RecaptchaConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        return {
          secret: configService.get<string>('jwt.secret'),
          signOptions: {
            expiresIn: configService.get<string>('jwt.expiresIn'),
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [
    //  CurrentUserProvider,
    JwtStrategy,
    {
      provide: 'AuthServiceInterface',
      useClass: AuthService,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
  controllers: [AuthController],
})
export class AuthModule {}
