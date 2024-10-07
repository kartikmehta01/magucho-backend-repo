import { ViewCertificateDto } from '../dtos/view-certificate.dto';
import { CertificateDto } from '../dtos/certificate.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { AssetType } from 'src/common/types/asset.type';
import { CertificateOptionsDto } from '../dtos/certificate-options.dto';

export interface CertificateServiceInterface {
  findAllAssetCertificates(assetId: string, assetType: AssetType): Promise<any>;

  getBookingCertificate(bookingId: string): Promise<any>;

  find(id: string, userId: string): Promise<ViewCertificateDto>;

  create(
    data: CertificateDto,
    createdByUser: AuthPayload,
  ): Promise<CertificateDto>;

  findAssetCertificateOptions(
    assetId: string,
    assetType: AssetType,
  ): Promise<any>;

  createCertificateOption(
    data: CertificateOptionsDto,
    createdByUser: AuthPayload,
  ): Promise<CertificateOptionsDto>;

  removeCertificateOption(
    id: string,
    assetType: AssetType,
    removedByUserId: string,
  ): Promise<DeleteResponse>;

  getCertificatePreview(
    slug: string,
    type: AssetType,
  ): Promise<ViewCertificateDto>;
}
