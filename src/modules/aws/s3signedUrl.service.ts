import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import { S3SignedUrlDto } from './dto/s3signedurl.dto';
import {
  OperationType,
  UploadCategory,
  isUploadCategoryAllowedForRole,
} from 'src/common/types/upload-category';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { AWSModuleOptions } from './interfaces/awsOptions.interface';
import { MODULE_OPTIONS_TOKEN } from './aws.module-definition';

@Injectable()
export class S3SignedUrlService {
  private readonly s3: AWS.S3;
  private readonly privateBucketName: string;
  private readonly publicBucketName: string;

  constructor(@Inject(MODULE_OPTIONS_TOKEN) private options: AWSModuleOptions) {
    this.privateBucketName = this.options.privateBucketName;
    this.publicBucketName = this.options.publicBucketName;
    AWS.config.update({
      region: this.options.region, // aws region
      accessKeyId: this.options.keyId, // aws access key id
      secretAccessKey: this.options.keySecret, // aws secret access key
    });
    this.s3 = new AWS.S3();
  }

  async generateSignedURL(
    data: S3SignedUrlDto,
    user: AuthPayload,
  ): Promise<string> {
    // Check if the user is allowed to upload the file
    if (
      data.operationType === OperationType.putObject &&
      !isUploadCategoryAllowedForRole(user.active_role, data.uploadCategory)
    ) {
      throw new ForbiddenException('You are not allowed to upload this file');
    }

    const bucketDetails = this.getBucketDetails(data.uploadCategory, user);

    if (data.basePath) {
      bucketDetails.folderPath = data.basePath;
      bucketDetails.bucketName = this.privateBucketName;
    }

    const params = {
      Bucket: bucketDetails.bucketName,
      Key: bucketDetails.folderPath + data.fileName, // Path to the folder where the file will be uploaded
      Expires: 900, // URL expiration time in seconds (adjust as needed)
    };

    const signedUrl = this.s3.getSignedUrl(data.operationType, params);
    return signedUrl;
  }

  async deleteObject(data: S3SignedUrlDto, user: AuthPayload): Promise<any> {
    const bucketDetails = this.getBucketDetails(data.uploadCategory, user);

    const params = {
      Bucket: bucketDetails.bucketName,
      Key: bucketDetails.folderPath + data.fileName, // Path to the folder where the file will be deleted
    };

    try {
      const deleteObject = await this.s3.deleteObject(params).promise();
      console.log('deleteObject', deleteObject);

      return 'File deleted successfully';
    } catch (error) {
      console.log('error', error);

      return error;
    }
  }

  private getBucketDetails(
    uploadCategory: UploadCategory,
    user: AuthPayload,
  ): any {
    switch (uploadCategory) {
      // TODO: ADD case for CATEGORY IMAGE
      case UploadCategory.CATEGORY_IMAGE: {
        return {
          bucketName: this.publicBucketName,
          folderPath: `admin/category-images/`,
        };
      }
      case UploadCategory.HERO_SECTION_IMAGE: {
        return {
          bucketName: this.publicBucketName,
          folderPath: `admin/hero-section-images/`,
        };
      }
      case UploadCategory.PROFILE_IMAGE: {
        return {
          bucketName: this.publicBucketName,
          folderPath: `user/${user.id}/profile-images/`,
        };
      }
      case UploadCategory.COMPANY_LOGO: {
        return {
          bucketName: this.publicBucketName,
          folderPath: `company/${user.active_companyId}/logo/`,
        };
      }
      case UploadCategory.COMPANY_SIGNATURE: {
        return {
          bucketName: this.privateBucketName,
          folderPath: `company/${user.active_companyId}/signature/`,
        };
      }
      case UploadCategory.ASSET_IMAGE: {
        return {
          bucketName: this.publicBucketName,
          folderPath: `company/${user.active_companyId}/asset-images/`,
        };
      }
      case UploadCategory.ASSET_DOCS: {
        return {
          bucketName: this.publicBucketName,
          folderPath: `company/${user.active_companyId}/asset-docs/`,
        };
      }
      case UploadCategory.CERTIFICATE_LOGO: {
        return {
          bucketName: this.publicBucketName,
          folderPath: `company/${user.active_companyId}/certificate-logo/`,
        };
      }
      default: {
        return {
          bucketName: '',
          folderPath: '',
        };
      }
    }
  }

  async uploadPDF(path: string, fileBody: Buffer): Promise<any> {
    const uploadParams = {
      Bucket: this.privateBucketName,
      Key: path,
      Body: fileBody,
      ContentType: 'application/pdf',
    };

    try {
      const s3UploadResult = await this.s3.upload(uploadParams).promise();
      console.log('PDF uploaded to S3:', s3UploadResult.Location);
      return s3UploadResult.Location;
    } catch (error) {
      console.log('Error uploading PDF to S3', error);
      return error;
    }
  }

  async readFileFromS3(path: string): Promise<AWS.S3.GetObjectOutput> {
    const params = {
      Bucket: this.privateBucketName,
      Key: path,
    };

    try {
      const s3Object = await this.s3.getObject(params).promise();
      return s3Object;
    } catch (error) {
      console.log('Error reading file from S3', error);
      return error;
    }
  }
}
