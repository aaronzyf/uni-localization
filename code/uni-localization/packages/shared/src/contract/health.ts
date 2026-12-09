import { z } from 'zod';
import { ServiceStatus } from '../enums';

/**
 * 健康检查契约：路径与响应 schema 由前后端共用。
 * 响应类型从 schema 推导，状态字段类型从响应类型再次推导。
 */
export const healthContract = {
  path: '/health',
  responseSchema: z.object({
    status: z.enum([ServiceStatus.Ok, ServiceStatus.Degraded]),
    uptimeMs: z.number().int().nonnegative(),
    timestamp: z.string().datetime(),
    service: z.literal('server'),
  }),
} as const;

export type HealthResponse = z.infer<typeof healthContract.responseSchema>;
export type HealthStatus = HealthResponse['status'];
