import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { WaitlistServiceInterface } from './interfaces/waitlist.service.interface';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { ALIAS_KEY, MAGUCHO, MESSAGE } from 'src/common/constants';
import { Brackets, In } from 'typeorm';
import { TrainingWaitlistRepository } from 'src/repositories/training-waitlist.repository';
import { AssetType } from 'src/common/types/asset.type';
import { ExperienceWaitlistRepository } from 'src/repositories/experience-waitlist.repository';
import { PaginationFilterDto } from 'src/common/dtos/pagination-filter.dto';
import { ViewWaitlistDto } from './dtos/view-waitlist.dto';
import {
  ExperienceCustomSlot,
  ExperienceWaitlist,
  TrainingCustomSlot,
  TrainingWaitlist,
} from '../entities';
import { TrainingCustomSlotRepository } from 'src/repositories/training-custom-slot.repository';
import { ExperienceCustomSlotRepository } from 'src/repositories/experience-custom-slot.repository';
import { EmailHelper } from 'src/mails/email.helper';
import { WaitlistQueueMessageDto } from 'src/common/dtos/waitlist-queue-message.dto';
import { ProducerService } from 'src/providers/queue/producer/producer.service';
import { MailStatus } from 'src/common/types/mail-status.type';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class WaitlistService implements WaitlistServiceInterface {
  constructor(
    private readonly trainingWaitlistRepository: TrainingWaitlistRepository,
    private readonly experienceWaitlistRepository: ExperienceWaitlistRepository,
    private readonly trainingCustomSlotRepository: TrainingCustomSlotRepository,
    private readonly experienceCustomSlotRepository: ExperienceCustomSlotRepository,
    private readonly producerService: ProducerService,
    @InjectMapper() private readonly waitlistMapper: Mapper,
  ) {}

  async getWaitlist(
    slotId: string,
    type: AssetType,
    filter: PaginationFilterDto,
  ): Promise<PaginatedResponse<ViewWaitlistDto>> {
    const page = filter.page;
    const pageSize = filter.pageSize;

    let waitlist: TrainingWaitlist[] | ExperienceWaitlist[];
    let totalCount: number;
    let mappedWaitlist: ViewWaitlistDto[];

    switch (type) {
      case AssetType.TRAINING:
        [waitlist, totalCount] =
          await this.trainingWaitlistRepository.repo.findAndCount({
            where: {
              trainingSlotId: slotId,
            },
            select: { user: { firstName: true, lastName: true, email: true } },
            relations: { user: true },
            order: { createdAt: 'DESC' },
            skip: (page - 1) * pageSize,
            take: pageSize,
          });

        mappedWaitlist = await this.waitlistMapper.mapArrayAsync(
          waitlist,
          TrainingWaitlist,
          ViewWaitlistDto,
        );

        break;
      case AssetType.EXPERIENCE:
        [waitlist, totalCount] =
          await this.experienceWaitlistRepository.repo.findAndCount({
            where: {
              experienceSlotId: slotId,
            },
            select: { user: { firstName: true, lastName: true, email: true } },
            relations: { user: true },
            order: { createdAt: 'DESC' },
            skip: (page - 1) * pageSize,
            take: pageSize,
          });

        mappedWaitlist = await this.waitlistMapper.mapArrayAsync(
          waitlist,
          ExperienceWaitlist,
          ViewWaitlistDto,
        );

        break;
    }

    return {
      totalCount,
      page: page,
      limit: pageSize,
      rows: mappedWaitlist,
    };
  }

  async addUserToWaitlist(slotId: string, userId: string, type: AssetType) {
    switch (type) {
      case AssetType.TRAINING:
        await this.trainingWaitlistRepository.save({
          trainingSlotId: slotId,
          userId: userId,
        });
        break;
      case AssetType.EXPERIENCE:
        await this.experienceWaitlistRepository.save({
          experienceSlotId: slotId,
          userId: userId,
        });
        break;
    }

    return MESSAGE.WAITLIST_SUCCESS;
  }

  async removeUserFromWaitlist(
    slotId: string,
    userId: string,
    type: AssetType,
  ) {
    switch (type) {
      case AssetType.TRAINING:
        await this.trainingWaitlistRepository.deleteByCondition({
          trainingSlotId: slotId,
          userId: userId,
        });
        break;
      case AssetType.EXPERIENCE:
        await this.experienceWaitlistRepository.deleteByCondition({
          experienceSlotId: slotId,
          userId: userId,
        });
        break;
    }

    return MESSAGE.WAITLIST_REMOVE;
  }

  async sendEmailToAllWaitlistedSlots(slotIds: string[], assetType: AssetType) {
    let waitlistSlots: TrainingCustomSlot[] | ExperienceCustomSlot[];
    switch (assetType) {
      case AssetType.TRAINING:
        waitlistSlots = await this.trainingCustomSlotRepository.findAll({
          where: {
            id: In(slotIds),
          },
          select: {
            id: true,
            startTime: true,
            endTime: true,
            schedule: {
              id: true,
              startDate: true,
              endDate: true,
              training: { name: true, slug: true, companyId: true },
            },
            waitlist: { userId: true, user: { id: true, email: true } },
          },
          relations: {
            waitlist: { user: true },
            schedule: { training: true },
          },
        });

        break;

      case AssetType.EXPERIENCE:
        waitlistSlots = await this.experienceCustomSlotRepository.findAll({
          where: {
            id: In(slotIds),
          },
          select: {
            id: true,
            startTime: true,
            endTime: true,
            schedule: {
              id: true,
              startDate: true,
              endDate: true,
              experience: { name: true, slug: true, companyId: true },
            },
            waitlist: { userId: true, user: { id: true, email: true } },
          },
          relations: {
            waitlist: { user: true },
            schedule: { experience: true },
          },
        });

        break;
    }

    // Send Email for each slot in background
    // Use Queue
    await Promise.all(
      waitlistSlots.map(
        async (slot: TrainingCustomSlot | ExperienceCustomSlot) => {
          try {
            if (slot.waitlist.length == 0) {
              return;
            }

            const toEmail = slot.waitlist.map(
              (wl: TrainingWaitlist | ExperienceWaitlist) => wl.user.email,
            );
            const message = new WaitlistQueueMessageDto(
              JSON.stringify({
                slot,
                assetType,
                toEmail,
              }),
              slot.id,
              'waitlistMail',
              uuidv4(),
            );

            // Push in producer
            await this.producerService.sendMessage(
              message.body,
              message.emailType,
              message.slotId,
              message.groupId,
              message.duplicationId,
            );

            // Update Mail Status
            await this.updateWaitlistMailStatus(
              assetType,
              slot.id,
              MailStatus.QUEUED,
            );
          } catch (error) {
            // Update Mail Status on Error
            await this.updateWaitlistMailStatus(
              assetType,
              slot.id,
              MailStatus.QUEUED_FAILED,
              error.message,
            );
          }

          // Send Email to All Waitlisted Users of that slot
          // EmailHelper.getInstance().sendWaitlistMail(
          //   slot,
          //   assetType,
          //   slot.waitlist.map(
          //     (wl: TrainingWaitlist | ExperienceWaitlist) => wl.user.email,
          //   ),
          // );
        },
      ),
    );
  }

  private async updateWaitlistMailStatus(
    assetType: AssetType,
    slotId: string,
    status: MailStatus,
    error?: string,
  ) {
    switch (assetType) {
      case AssetType.TRAINING:
        await this.trainingWaitlistRepository.update(
          { trainingSlotId: slotId },
          {
            mailStatus: status,
            mailError: error,
          },
        );
        break;
      case AssetType.EXPERIENCE:
        await this.experienceWaitlistRepository.update(
          { experienceSlotId: slotId },
          {
            mailStatus: status,
            mailError: error,
          },
        );
        break;
    }
  }
}
