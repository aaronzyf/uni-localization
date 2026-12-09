import type { ComponentType } from 'react';

/** 业务组件模块的公共结构；Vite 会 eager 扫描本目录下的 tsx 文件。 */
interface BusinessComponentModule {
  default?: ComponentType;
}

const modules = import.meta.glob<BusinessComponentModule>('./**/*.tsx', { eager: true });

/** 业务组件注册表：新增组件只需新增文件，不需要维护手写清单。 */
export const BusinessComponents: Readonly<Record<string, ComponentType>> = Object.freeze(
  Object.fromEntries(
    Object.entries(modules).flatMap(([path, module]) => {
      const component = module.default;
      if (component === undefined) {
        return [];
      }
      const name = path.replace(/^\.\//, '').replace(/\.tsx$/, '').replace(/\/index$/, '');
      return [[name, component] as const];
    }),
  ),
);
