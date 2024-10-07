import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { SupportRequestDto } from './dto/support-request.dto';
import { SupportRequestServiceInterface } from './interfaces/support-request.service.interface';
import { SupportRequestRepository } from 'src/repositories/support-request.repository';
import { EmailHelper } from 'src/mails/email.helper';
import { ConciergeRequestDto } from './dto/concierge-request.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { ConciergeRequestRepository } from 'src/repositories/concierge-request.repository';
import { ConciergeRequest } from './entities/concierge-request.entity';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { ConciergeRequestHistory } from './entities/concierge-request-history.entity';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { PhoneVerificationRepository } from 'src/repositories/phone-verification.repository';
import { VerificationStatus } from 'src/common/types/kyc.type';
import { UpdateConciergeRequestDto } from './dto/update-concierge-request.dto';
import { isStatusAllowedForUpdate } from 'src/common/types/concierge-request-status';

@Injectable()
export class SupportRequestService implements SupportRequestServiceInterface {
  constructor(
    @Inject('SupportRequestRepositoryInterface')
    public readonly supportRequestRepository: SupportRequestRepository,
    public readonly conciergeRequestRepository: ConciergeRequestRepository,
    public readonly phoneVerificationRepository: PhoneVerificationRepository,
    @InjectMapper() private readonly supportMapper: Mapper,
  ) {}

  async create(data: SupportRequestDto) {
    const request = await this.supportRequestRepository.save(data);
    await EmailHelper.getInstance().sendSupportRequestMail(request, 'Support');
    return request;
  }

  async addConciergeRequest(
    conciergeRequestDto: ConciergeRequestDto,
  ): Promise<ConciergeRequestDto> {
    // validate user phone
    const phoneVerification = await this.phoneVerificationRepository.findOne({
      where: {
        id: conciergeRequestDto.verificationId,
      },
    });

    if (
      !phoneVerification ||
      phoneVerification.contactNumber !== conciergeRequestDto.contactNumber ||
      phoneVerification.verificationStatus !== VerificationStatus.APPROVED
    ) {
      throw new BadRequestException('Please verify your phone number first');
    }

    // create concierge request
    const conciergeRequest = this.supportMapper.map(
      conciergeRequestDto,
      ConciergeRequestDto,
      ConciergeRequest,
    );
    conciergeRequest.requestNumber = `CR-${Date.now()}`;

    // create concierge request history
    const history = new ConciergeRequestHistory();
    history.remarks = 'Request created by user';
    history.status = conciergeRequestDto.status;

    conciergeRequest.history = [history];

    const result = await this.conciergeRequestRepository.save(conciergeRequest);

    // Send emails in parallel Promise.all
    await Promise.all([
      //TODO: (To verify) removing Admin email as the below sendConciergeRequestMail()
      //is also emailing the Admin by bccing the original user email

      // send email to admin
      // EmailHelper.getInstance().sendSupportRequestMail(
      //   conciergeRequest,
      //   'Concierge',
      // ),
      // send email to user
      EmailHelper.getInstance().sendConciergeRequestMail(conciergeRequest),
    ]);

    return this.supportMapper.map(
      result,
      ConciergeRequest,
      ConciergeRequestDto,
    );
  }

  async updateConciergeRequestStatus(
    requestId: string,
    updateRequestStatusDto: UpdateConciergeRequestDto,
    user: AuthPayload,
  ): Promise<string> {
    const request = await this.conciergeRequestRepository.findOneOrThrowError({
      where: { id: requestId },
      relations: { history: true },
    });

    if (
      !isStatusAllowedForUpdate(request.status, updateRequestStatusDto.status)
    ) {
      {
        throw new BadRequestException(
          `Update to ${updateRequestStatusDto.status} not allowed.`,
        );
      }
    }

    // update request status
    request.status = updateRequestStatusDto.status;

    // create concierge request history
    const history = new ConciergeRequestHistory();
    history.remarks = updateRequestStatusDto.remarks;
    history.status = updateRequestStatusDto.status;
    history.createdById = user.id;

    request.history.push(history);

    await this.conciergeRequestRepository.save(request);

    // send email to user if notifyUser is true
    if (updateRequestStatusDto.notifyUser) {
      await EmailHelper.getInstance().sendUpdateConciergeRequestStatusMail(
        updateRequestStatusDto.status,
        request.subject,
        request.query,
        request.email,
        request.name,
        updateRequestStatusDto.remarks,
      );
    }

    return `Request status successfully updated to ${updateRequestStatusDto.status}`;
  }

  async findConciergeRequests(
    filter: BaseFilterDto<ConciergeRequest>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<ConciergeRequestDto>> {
    filter.searchColumns = [
      'name',
      'email',
      'contactNumber',
      'query',
      'subject',
    ];
    filter.sort = filter.sort ?? [{ updatedAt: 'DESC' }];

    const builder =
      this.conciergeRequestRepository.advanceFilterBuilder(filter);

    const totalCount = await builder.getCount();
    const requests = await builder.getMany();

    const mappedRequests = await this.supportMapper.mapArrayAsync(
      requests,
      ConciergeRequest,
      ConciergeRequestDto,
    );

    return {
      totalCount,
      page: filter.page,
      limit: filter.limit,
      rows: mappedRequests,
    };
  }

  async getConciergeRequestDetails(
    id: string,
    user: AuthPayload,
  ): Promise<ConciergeRequestDto> {
    const request = await this.conciergeRequestRepository.findOneOrThrowError({
      where: { id },
      relations: { history: true },
    });

    const mappedRequest = await this.supportMapper.mapAsync(
      request,
      ConciergeRequest,
      ConciergeRequestDto,
    );

    return mappedRequest;
  }
}
