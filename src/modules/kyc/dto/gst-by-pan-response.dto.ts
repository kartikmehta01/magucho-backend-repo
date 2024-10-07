export class GstByPanResponseDto {
  client_id: string;
  pan_number: string;
  gstin_list: GstItem[];
}

export class GstItem {
  gstin: string;
  state_code: string;
  state: string;
  active_status: string;
}
