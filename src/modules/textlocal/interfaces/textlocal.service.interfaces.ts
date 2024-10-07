import { SendotpResponseDto } from "../dto/sendotp-response.dto";

export interface TextlocalServiceInterface {
  sendOtp(to: string, otp: string): Promise<SendotpResponseDto>;
}
