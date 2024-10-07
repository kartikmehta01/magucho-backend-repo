import {
  BadRequestException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { HttpService } from '@nestjs/axios';
import { KycType, ValidationResponse } from 'src/common/types/kyc.type';
import { AppConfigService } from 'src/config/app/config.service';
import { BaseResponseDto } from '../kyc/dto/base-response.dto';
import { PanDetailsDto } from './dto/pan-details.dto';
import { KycConfigService } from 'src/config/kyc/config.service';
import { CinOrganizationsDto } from './dto/cin-organizations.dto';
import { CinCompanyDetailsResponseDto } from '../kyc/dto/cin-company-details-response.dto';
import { GstDetailsResponseDto } from '../kyc/dto/gst-detail.dto';

@Injectable()
// implements SurepassServiceInterface
export class SignzyTechService {
  constructor(
    private readonly httpService: HttpService,
    private readonly config: AppConfigService,
    private readonly kycConfig: KycConfigService,
  ) {}

  async panDetails(panNumber: string) {
    try {
      const response = await this.httpService.axiosRef.post<
        BaseResponseDto<PanDetailsDto>
      >(`/api/v2/patrons/${this.kycConfig.signzyPatronId}/panv2`, {
        task: ['1'],
        essentials: {
          number: panNumber,
          returnIndividualTaxComplianceInfo: true,
        },
      });
      console.log('panComprehensive', response);
      return this.ensureSuccessStatusCode(response);
    } catch (error) {
      console.log('panComprehensive Error', error);
      throw new BadRequestException(
        error.response?.data?.error?.message ?? error.message,
      );
    }
  }

  async cinCompanyDetails(
    cin_number: string,
  ): Promise<CinCompanyDetailsResponseDto> {
    try {
      const orgResponse = await this.httpService.axiosRef.post<
        BaseResponseDto<CinOrganizationsDto>
      >(`/api/v2/patrons/${this.kycConfig.signzyPatronId}/organizations`, {
        identifier: cin_number,
        service: 'roc',
        callbackUrl: 'https://www.google.com',
      });
      console.log('org', orgResponse);
      const orgResult = this.ensureSuccessStatusCode(orgResponse, KycType.CIN);
      const cinResponse = await this.httpService.axiosRef.post<
        BaseResponseDto<CinCompanyDetailsResponseDto>
      >(`api/v2/hunts`, {
        target: 'Organization',
        itemId: orgResult.id,
        accessToken: orgResult.accessToken,
        task: 'quickSearchByCin',
        essentials: { cin: cin_number },
      });
      const result = this.ensureSuccessStatusCode(cinResponse);
      return result;
    } catch (error) {
      console.log('cinCompanyDetails Error', error);
      throw new BadRequestException(
        `Error cinCompanyDetails: ${error.message}`,
      );
    }
  }

  async gstDetails(gstNumber: string) {
    try {
      const response = await this.httpService.axiosRef.post<
        BaseResponseDto<GstDetailsResponseDto>
      >(`/api/v2/patrons/${this.kycConfig.signzyPatronId}/gstns`, {
        task: 'detailedGstinSearch',
        essentials: {
          gstin: gstNumber,
          returnFilingFrequency: false,
        },
      });
      console.log('gstDetails', response);
      return this.ensureSuccessStatusCode(response);
    } catch (error) {
      console.log('gstDetails Error', error);
      throw new BadRequestException(`Error gstDetails: ${error.message}`);
    }
  }

  private ensureSuccessStatusCode<T>(
    response: AxiosResponse<BaseResponseDto<T>>,
    validationType?: KycType,
  ): T {
    if (
      response.status >= 200 &&
      response.status < 300 &&
      ((response.data.data && response.data.statusCode === 200) ||
        response.data.result ||
        (validationType && validationType === KycType.CIN))
    ) {
      return response.data.data ?? response.data.result ?? (response.data as T);
    } else {
      throw new AxiosError(
        `Request failed with status code: ${
          response.data?.error?.status ??
          response.data.statusCode ??
          response.status
        } & message: ${
          response.data.error?.message ??
          response.data?.message ??
          response.statusText
        } `,
        null,
        null,
        null,
        response,
      );
    }
  }

  validate<X, Y>(
    src: X,
    dest: Y,
    keys: Array<[keyof X, keyof Y]>,
  ): ValidationResponse<X, Y> {
    const matched: Partial<X> = {};
    const unmatched: Array<keyof X> = [];

    keys.forEach(([srcKey, destKey]) => {
      const expectedVal = String(src[srcKey]).trim().toLowerCase();
      const actualVal = String(dest[destKey]).trim().toLowerCase();
      if (
        expectedVal === actualVal ||
        (this.config.env === 'development' && expectedVal.includes('test'))
      ) {
        matched[srcKey] = src[srcKey];
      } else {
        unmatched.push(srcKey);
      }
    });

    return {
      isValidated: unmatched.length === 0,
      matched,
      unmatched,
    };
  }
}
