import {
  BadRequestException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { AadharGenerateOtpResponseDto } from './dto/aadhar-generate-otp-response.dto';
import { AadharSubmitOtpResponseDto } from './dto/aadhar-submit-otp-response.dto';
import { HttpService } from '@nestjs/axios';
import { ValidationResponse } from 'src/common/types/kyc.type';
import { AppConfigService } from 'src/config/app/config.service';
import { BaseResponseDto } from '../kyc/dto/base-response.dto';
import { BankVerificationResponse } from './dto/bank-verification-response.dto';
import { PanDetailsDto } from './dto/pan-details.dto';
import { GstDetailsResponseDto } from '../kyc/dto/gst-detail.dto';

@Injectable()
// implements SurepassServiceInterface
export class SignzyAppService {
  constructor(
    private readonly httpService: HttpService,
    private readonly config: AppConfigService,
  ) {}

  async panDetails(panNumber: string) {
    try {
      const response = await this.httpService.axiosRef.post<
        BaseResponseDto<PanDetailsDto>
      >(`/api/v3/pan/fetchV2`, {
        number: panNumber,
        returnIndividualTaxComplianceInfo: 'true',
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

  //TODO: Add Retry logic
  async generateAadharOtp(
    adharNumber: string,
  ): Promise<AadharGenerateOtpResponseDto> {
    // try {
    const response = await this.httpService.axiosRef.post<
      BaseResponseDto<AadharGenerateOtpResponseDto>
    >('/api/v3/getOkycOtp', { aadhaarNumber: adharNumber });
    console.log('generateAadharOtp', response);
    const result = this.ensureSuccessStatusCode(response);
    return result;
    // } catch (error) {
    //   console.log('Generate Adhar Otp Error', error);
    //   throw new BadRequestException(
    //     error.response?.data?.message ??
    //       error.response?.data?.error?.message ??
    //       error.message,
    //   );
    // }
  }

  //TODO: Add Retry logic
  async submitAadharOtp(client_id: string, otp: string) {
    // try {
    const response = await this.httpService.axiosRef.post<
      BaseResponseDto<AadharSubmitOtpResponseDto>
    >('/api/v3/fetchOkycData', { requestId: client_id, otp: otp });
    console.log('submitAadharOtp', response);
    return this.ensureSuccessStatusCode(response);
    // } catch (error) {
    //   console.log('Submit Adhar Otp Error', error);
    //   throw new BadRequestException(
    //     error.response?.data?.message ??
    //       error.response?.data?.error?.message ??
    //       error.message,
    //   );
    // }
  }

  async verifyBankAccount(
    accountNumber: string,
    ifscCode: string,
    accountHolderName: string,
  ) {
    try {
      const response = await this.httpService.axiosRef.post<
        BaseResponseDto<BankVerificationResponse>
      >('/api/v3/bankaccountverifications/pennyless', {
        beneficiaryAccount: accountNumber,
        beneficiaryIFSC: ifscCode,
        beneficiaryName: accountHolderName,
        nameFuzzy: false,
      });
      console.log('bank verification', response);
      return this.ensureSuccessStatusCode(response);
    } catch (error) {
      console.log('bank verification', error);
      throw new BadRequestException(
        error.response?.data?.error.message ?? error.message,
      );
    }
  }

  async gstDetails(gstNumber: string) {
    try {
      const response = await this.httpService.axiosRef.post<
        BaseResponseDto<GstDetailsResponseDto>
      >(`api/v3/gstn/gstndetailed`, {
        gstin: gstNumber,
        returnFilingFrequency: false,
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
  ): T {
    if (
      response.status >= 200 &&
      response.status < 300 &&
      ((response.data.data && response.data.statusCode === 200) ||
        response.data.result)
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
