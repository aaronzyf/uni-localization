/** 环境变量读取能力抽象，业务层不直接依赖具体环境 API。 */
export interface EnvProvider {
  get(name: string): string | undefined;
}

export class ProcessEnvProvider implements EnvProvider {
  public get(name: string): string | undefined {
    const value = process.env[name];
    return value === undefined ? undefined : value;
  }
}
