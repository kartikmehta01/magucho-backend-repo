import { Inject, Injectable } from '@nestjs/common';
import { ListItem, PartialWithEncrypted } from 'src/common/types/common.type';
import { EncryptionServiceInterface } from './interfaces/encryption.service.interfaces';
import { decrypt, encrypt } from 'src/common/helpers/encryption.helper';
import { EncryptionConfigService } from 'src/config/encryption/config.service';

@Injectable()
export class EncryptionService implements EncryptionServiceInterface {
  constructor(
    private readonly encryptionConfigService: EncryptionConfigService,
  ) {}

  async encryptMetadata<T>(
    data: T,
    keys: Array<[keyof T, boolean]>,
  ): Promise<PartialWithEncrypted<T>> {
    const metadata: PartialWithEncrypted<T> = {} as PartialWithEncrypted<T>;
    const toBeEncryptedData: Partial<T> = {};

    // TODO: Bring these keys from .env
    // const encryptionKey = genSecrHashUsingSecKey('ENCRYPTION KEY');
    // const hmacKey = genSecrHashUsingSecKey('RAM_IS_VALIDATING_DATA');
    const encryptionKey = this.encryptionConfigService.encryptionKey;
    const hmacKey = this.encryptionConfigService.hmacKey;

    keys.forEach(([srcKey, toEncrypt]) => {
      if (toEncrypt) {
        // Differentiate the secret data

        toBeEncryptedData[srcKey] = data[srcKey];
      } else {
        metadata[srcKey] = data[srcKey];
      }
    });

    if (Object.keys(toBeEncryptedData).length !== 0) {
      // Encrypt the Secret Data as whole

      const stringedData = JSON.stringify(toBeEncryptedData);

      const encryptedData = await encrypt(stringedData, encryptionKey, hmacKey);

      metadata.encryptedData = encryptedData;
    }

    return metadata;
  }

  async decryptMetadata<T>(
    data: PartialWithEncrypted<T>,
    keys: Array<[keyof T, boolean]>,
  ): Promise<Partial<T>> {
    let metadata: T = {} as T;
    let decryptedData: Partial<T>;

    // TODO: bring these keys from .env
    const encryptionKey = this.encryptionConfigService.encryptionKey;
    const hmacKey = this.encryptionConfigService.hmacKey;

    let count = 0;

    keys.forEach(([srcKey, toDecrypt]) => {
      if (toDecrypt) {
        // Differentiate the secret data
        count++;
      } else {
        metadata[srcKey] = data[srcKey];
      }
    });

    // Decrypt the Secret Data as whole
    if (count > 0) {
      const decryptedStringedData = await decrypt(
        data.encryptedData,
        encryptionKey,
        hmacKey,
      );

      decryptedData = JSON.parse(decryptedStringedData);

      metadata = {
        ...metadata,
        ...decryptedData,
      };
    }

    return metadata;
  }
}
