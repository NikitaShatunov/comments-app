import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PortfoliosModule } from './portfolios/portfolios.module';
import { CacheModule } from '@nestjs/cache-manager';
import { UsersModule } from './users/users.module';
import { LocalAuthModule } from './local-auth/local-auth.module';
import { CommentsModule } from './comments/comments.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LogsRecordsModule } from './logs-records/logs-records.module';
import { redisStore } from 'cache-manager-redis-store';
import { EmailsModule } from './emails/emails.module';
import { BullModule } from '@nestjs/bull';
import { ProfilesModule } from './profiles/profiles.module';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule.forRoot({ isGlobal: true }),
    PortfoliosModule,
    UsersModule,
    LocalAuthModule,
    // Configure cache manager with redis store using ConfigService
    CacheModule.registerAsync({
      useFactory: async (configService: ConfigService) => ({
        store: await redisStore({
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
          ttl: configService.get<number>('CACHE_TTL', 5),
        }),
      }),
      isGlobal: true,
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      useFactory: async (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
        },
      }),
      inject: [ConfigService],
    }),
    CommentsModule,
    EventEmitterModule.forRoot({}),
    LogsRecordsModule,
    EmailsModule,
    ProfilesModule,
  ],
})
export class AppModule {}
