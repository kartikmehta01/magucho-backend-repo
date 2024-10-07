import { AutoMap } from '@automapper/classes';

export class ViewCertificateDto {
  @AutoMap()
  certificate: string;

  @AutoMap()
  isPublic: boolean;

  @AutoMap()
  isDownloadable: boolean;
}
