import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { AxiosError, AxiosResponse } from 'axios';
import { HttpService } from '@nestjs/axios';
import { TextlocalServiceInterface } from './interfaces/textlocal.service.interfaces';
import { TextlocalConfigService } from 'src/config/textlocal/config.service';
import { SendotpResponseDto } from './dto/sendotp-response.dto';

@Injectable()
export class TextlocalService implements TextlocalServiceInterface {
  private readonly otpTemplate: string = `Dear User,\nThe OTP for verifying your mobile number is {var}.\nIt is valid for the next 5 mins.\nTeam Magucho,\n(We Can Share It Technology and Services Pvt. Ltd.)`;
  private readonly sender: string = 'MGUCHO';

  constructor(
    private readonly httpService: HttpService,
    private readonly config: TextlocalConfigService,
  ) {}

  async sendOtp(to: string, otp: string) {
    try {
      const url = `/send/`;
      const messageparam = encodeURIComponent(
        `${this.otpTemplate.replace('{var}', otp)}`,
      );
      var bodyFormData = new FormData();
      bodyFormData.append(
        'apiKey',
        encodeURIComponent(this.config.accessToken),
      );
      bodyFormData.append('numbers', to);
      bodyFormData.append('message', messageparam);
      bodyFormData.append('sender', this.sender);

      const response = await this.httpService.axiosRef.post<SendotpResponseDto>(
        '/send/',
        bodyFormData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      console.log('sendOtp', response);
      return this.ensureSuccessStatusCode(response);
    } catch (error) {
      console.log('Send Otp Error', error);
      throw new UnprocessableEntityException(
        error.response?.data?.message ?? error.message,
      );
    }
  }

  private ensureSuccessStatusCode<T>(response: AxiosResponse<T>): T {
    if (response.status >= 200 && response.status < 300) {
      return response.data;
    } else {
      throw new AxiosError(
        `Request failed with status code: ${response.status} & message: ${response.statusText}`,
        null,
        null,
        null,
        response,
      );
    }
  }
}
