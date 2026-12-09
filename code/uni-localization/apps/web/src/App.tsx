import { Tabs, theme } from 'antd';
import type React from 'react';
import { I18n } from './i18n';
import { DataDisplayDesignPage } from './pages/data-display-design-page';
import { DesignSystemPage } from './pages/design-system-page';

/** 两个 Design System 示例页共用的外层容器。 */
export function App(): React.JSX.Element {
  const { token } = theme.useToken();

  return (
    <main style={{ minHeight: '100vh', padding: token.paddingLG, background: token.colorBgLayout }}>
      <Tabs
        defaultActiveKey="basic"
        items={[
          {
            key: 'basic',
            label: I18n.t('designSystem.tab.basic'),
            children: <DesignSystemPage />,
          },
          {
            key: 'data',
            label: I18n.t('designSystem.tab.data'),
            children: <DataDisplayDesignPage />,
          },
        ]}
      />
    </main>
  );
}
