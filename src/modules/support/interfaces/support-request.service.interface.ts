import { AuthPayload } from 'src/authentication/dto/auth-data';
import { SupportRequest } from '../../entities';
import { ConciergeRequestDto } from '../dto/concierge-request.dto';
import { SupportRequestDto } from '../dto/support-request.dto';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { ConciergeRequest } from '../entities/concierge-request.entity';
import { UpdateConciergeRequestDto } from '../dto/update-concierge-request.dto';

export interface SupportRequestServiceInterface {
  create(supportRequestDto: SupportRequestDto): Promise<SupportRequest>;

  addConciergeRequest(
    conciergeRequestDto: ConciergeRequestDto,
  ): Promise<ConciergeRequestDto>;

  updateConciergeRequestStatus(
    requestId: string,
    updateRequestStatusDto: UpdateConciergeRequestDto,
    user: AuthPayload,
  ): Promise<string>;

  findConciergeRequests(
    filter: BaseFilterDto<ConciergeRequest>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ConciergeRequestDto>>;

  getConciergeRequestDetails(
    id: string,
    user: AuthPayload,
  ): Promise<ConciergeRequestDto>;
}
