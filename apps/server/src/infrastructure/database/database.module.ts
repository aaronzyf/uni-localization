import { Module } from '@nestjs/common';
import { DATABASE_PORT } from './database.port';
import { PrismaDatabaseService } from './prisma-database.service';

@Module({
  providers: [{ provide: DATABASE_PORT, useClass: PrismaDatabaseService }],
  exports: [DATABASE_PORT],
})
export class DatabaseModule {}
