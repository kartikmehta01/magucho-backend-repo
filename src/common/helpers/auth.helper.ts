import { AuthPayload } from 'src/authentication/dto/auth-data';
import { ALLOWED_ROLES, Role } from '../types/role';
import { getEnumKeyByValue } from '../utility';

export class AuthHelper {
  static IsUserAdmin(user: AuthPayload) {
    return user.active_role && user.active_role === Role.ADMIN;
  }

  static IsUserVendor(user: AuthPayload) {
    return user.active_role && user.active_role === Role.VENDOR;
  }

  static GetUserRoleInCurrentContext(user: AuthPayload) {
    return Role[user?.active_role ?? Role.CUSTOMER];
  }
}
