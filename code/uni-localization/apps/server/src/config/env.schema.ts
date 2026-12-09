import { z } from 'zod';

/** 所有进入系统的外部配置先经过 schema 校验，再映射为内部类型。 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().max(65535).default(3000),
  DATABASE_URL: z.string().min(1).default('postgresql://postgres:postgres@localhost:5432/uni_localization?schema=public'),
  JWT_SECRET: z.string().min(32).default('development-only-secret-change-before-production-0000'),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
});

export type Env = z.infer<typeof envSchema>;
