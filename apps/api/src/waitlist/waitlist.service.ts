import { Injectable, Logger } from '@nestjs/common';
import { Role } from '@prisma/client';
import { WaitlistRepository } from './waitlist.repository';
import { CreateWaitlistDto } from './dto/create-waitlist.dto';

@Injectable()
export class WaitlistService {
  private readonly logger = new Logger(WaitlistService.name);

  constructor(private readonly repo: WaitlistRepository) {}

  async join(dto: CreateWaitlistDto): Promise<{ message: string; position: number }> {
    await this.repo.create(dto);
    const position = await this.repo.count();

    // TODO: when WHATSAPP_ENABLED=true, trigger a confirmation message via
    // Twilio / Africa's Talking here (fire-and-forget, must not block the response).
    this.logger.log(`Waitlist signup #${position} (${dto.role}, ${dto.city})`);

    return { message: `You're #${position} on the waitlist`, position };
  }

  async count(): Promise<number> {
    return this.repo.count();
  }

  async findAll(filters?: { role?: Role; city?: string }) {
    return this.repo.findAll(filters);
  }

  /** Called from AuthService when a waitlisted lead registers for real. */
  async markConvertedIfPresent(whatsapp: string, userId: string): Promise<void> {
    await this.repo.markConverted(whatsapp, userId);
  }
}
