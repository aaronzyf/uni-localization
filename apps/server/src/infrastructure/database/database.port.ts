/** 持久化能力端口：上层只依赖该接口，不直接依赖 Prisma。 */
export interface DatabasePort {
  readonly connected: boolean;
  checkConnection(): Promise<boolean>;
}

export const DATABASE_PORT = Symbol('DATABASE_PORT');
