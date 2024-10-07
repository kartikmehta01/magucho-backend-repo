import {
  Inject,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { BaseResponseDto } from '../kyc/dto/base-response.dto';
import { HttpService } from '@nestjs/axios';
import { TextlocalServiceInterface } from './interfaces/textlocal.service.interfaces';
import { SendotpResponseDto } from './dto/sendotp-response.dto';

@Injectable()
export class TextlocalServiceMock implements TextlocalServiceInterface {
  constructor() {}

  async sendOtp(to: string, otp: string) {
    return <SendotpResponseDto>{
      balance: 5,
      batch_id: 3445602172,
      cost: 1,
      num_messages: 1,
      message: {
        num_parts: 1,
        sender: '600010',
        content:
          'Hi there, thank you for sending your first test message from Textlocal. See how you can send effective SMS campaigns here: https://tx.gl/r/2nGVj/',
      },
      receipt_url: '',
      custom: '',
      messages: [
        {
          id: '14718067544',
          recipient: to,
        },
      ],
      status: 'success',
    };
  }
}
