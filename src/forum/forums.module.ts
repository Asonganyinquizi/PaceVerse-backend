import { Module } from "@nestjs/common";
import { ForumsService } from "./forums.service";
import { ForumsController } from "./forums.controller";
import { ForumsGateway } from "./forums.gateway";
import { DirectMessagesController } from "./direct-messages.controller";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma.service";

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>("JWT_SECRET") || 'your-secret-key',
        signOptions: { expiresIn: '1d' },
      }),
    }),
  ],
  controllers: [ForumsController, DirectMessagesController],
  providers: [ForumsService, ForumsGateway, PrismaService],
  exports: [ForumsService],
})
export class ForumsModule {}