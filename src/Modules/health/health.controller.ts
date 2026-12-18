import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly configService: ConfigService) {}

  @Get()
  check() {
    return {
      success: true,
      status: 'ok',
      service: this.configService.get<string>('APP_NAME') || 'Sparquill Stock',
      timestamp: new Date().toISOString(),
    };
  }
}
