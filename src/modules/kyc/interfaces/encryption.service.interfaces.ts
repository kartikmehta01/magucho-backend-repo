import { PartialWithEncrypted } from 'src/common/types/common.type';

export interface EncryptionServiceInterface {
  encryptMetadata<T>(
    data: T,
    keys: Array<[keyof T, boolean]>,
  ): Promise<PartialWithEncrypted<T>>;

  decryptMetadata<T>(
    data: PartialWithEncrypted<T>,
    keys: Array<[keyof T, boolean]>,
  ): Promise<Partial<T>>;
}
