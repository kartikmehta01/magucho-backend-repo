import { Module, forwardRef } from '@nestjs/common';
import { UserService } from './users.service';
import { UserController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserRepository } from 'src/repositories/user.repository';
import { UserMapperProfile } from './user.mapper';
import { RoleRepository } from 'src/repositories/role.repository';
import { UserRoleCompanyRepository } from 'src/repositories/user-role-company.repository';
import {
  Role,
  UserDetails,
  UserRoleCompany,
  UserWishlistView,
} from '../entities';
import { UserWishlistViewRepository } from 'src/repositories/user-wishlist-view.repository';
import { TrainingModule } from '../training/training.module';
import { ExperienceModule } from '../experience/experience.module';
import { ProductModule } from '../product/product.module';
import { UserReview } from './entities/user-review.entity';
import { UserReviewRating } from './entities/user-review-rating.entity';
import { UserRatingAttribute } from './entities/user-rating-attribute.entity';
import { UserReviewRepository } from 'src/repositories/user-review.repository';
import { UserRatingAttributeRepository } from 'src/repositories/user-rating-attribute.repository';
import { UserDetailsRepository } from 'src/repositories/user-details.repository';
import { UserAddress } from './entities/user-address.entity';
import { UserVerification } from './entities/user-verification.entity';
import { UserAddressRepository } from 'src/repositories/user-address.repository';
import { UserVerificationRepository } from 'src/repositories/user-verification.repository';
import { BookingModule } from '../booking/booking.module';
import { VendorModule } from '../vendor/vendor.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserDetails,
      Role,
      UserRoleCompany,
      UserWishlistView,
      UserReview,
      UserReviewRating,
      UserRatingAttribute,
      UserAddress,
      UserVerification,
    ]),
    forwardRef(() => TrainingModule),
    forwardRef(() => ExperienceModule),
    forwardRef(() => ProductModule),
    forwardRef(() => BookingModule),
    forwardRef(() => VendorModule),
  ],
  controllers: [UserController],
  providers: [
    UserMapperProfile,
    { provide: 'UserRepositoryInterface', useClass: UserRepository },

    {
      provide: 'UserServiceInterface',
      useClass: UserService,
    },
    RoleRepository,
    UserRoleCompanyRepository,
    UserWishlistViewRepository,
    UserReviewRepository,
    UserRatingAttributeRepository,
    UserAddressRepository,
    UserVerificationRepository,
    UserDetailsRepository,
    UserRepository,
  ],
  exports: [
    {
      provide: 'UserServiceInterface',
      useClass: UserService,
    },
    { provide: 'UserRepositoryInterface', useClass: UserRepository },
    RoleRepository,
    UserRoleCompanyRepository,
    UserWishlistViewRepository,
    UserReviewRepository,
    UserRatingAttributeRepository,
    UserVerificationRepository,
    UserRepository,
  ],
})
export class UserModule {}
