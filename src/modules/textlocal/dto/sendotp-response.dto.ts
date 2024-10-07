export class SendotpResponseDto {
    balance: number;
    batch_id: number;
    cost: number;
    num_messages: number;
    message: TextlocalMessage;
    receipt_url: string;
    custom: string;
    status: string;
}

export class TextlocalMessage {
    num_parts: number;
    sender: string;
    content: string;
}