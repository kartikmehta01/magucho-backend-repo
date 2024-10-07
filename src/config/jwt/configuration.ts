import { registerAs } from '@nestjs/config';
import { jwtConstants } from 'src/common/constants';
export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET,
  expiresIn: jwtConstants.accessTokenExpiresIn,
}));
