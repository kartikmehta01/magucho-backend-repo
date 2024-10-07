export class AadharSubmitOtpResponseDto {
  client_id: string;
  full_name: string;
  aadhaar_number: number;
  dob: Date;
  gender: string;
  address: AadharAddress;
  face_status: boolean;
  face_score: number;
  zip: string;
  profile_image: string;
  zip_data: string;
  care_of: string;
  raw_xml: string;
  share_code: string;
}

export class AadharAddress {
  country: string;
  dist: string;
  state: string;
  loc: string;
  house: string;
  subdist: string;
  vtc: string;
  po: string;
  street: string;
  landmark: string;
}
