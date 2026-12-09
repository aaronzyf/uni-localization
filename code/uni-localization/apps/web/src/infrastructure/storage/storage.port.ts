/** 键值存储能力抽象，避免直接依赖 localStorage 等环境 API。 */
export interface KeyValueStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}
