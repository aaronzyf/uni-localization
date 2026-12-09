import { Button, Card, Input, Space, Tag, Typography, theme } from 'antd';
import type React from 'react';
import { Enums } from '@uni-localization/shared';
import { RestApi } from '../api';
import { useThemeMode } from '../app/theme/theme-context';
import { useCallPromise } from '../hooks/use-call-promise';
import { I18n } from '../i18n';

export function DesignSystemPage(): React.JSX.Element {
  const { token } = theme.useToken();
  const { mode, toggle } = useThemeMode();
  const health = useCallPromise(RestApi.Health.get);

  /** 组件专属样式与实现共置，样式值来自当前主题 token。 */
  const styles = {
    page: {
      minHeight: '100vh',
      padding: token.paddingLG,
      background: token.colorBgLayout,
    },
    container: {
      maxWidth: 960,
      margin: '0 auto',
    },
    section: {
      marginTop: token.marginXL,
    },
    result: {
      marginTop: token.margin,
      padding: token.padding,
      borderRadius: token.borderRadius,
      background: token.colorBgContainer,
      color: token.colorText,
    },
  } satisfies Record<string, React.CSSProperties>;

  const handleRequest = (): void => {
    void health.commit();
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <Typography.Title level={2}>{I18n.t('app.title')}</Typography.Title>
        <Typography.Paragraph type="secondary">{I18n.t('designSystem.description')}</Typography.Paragraph>

        <Card title={I18n.t('designSystem.title')}>
          <Space wrap>
            <Tag color="blue">{I18n.t('designSystem.theme')}: {mode}</Tag>
            <Button type="primary" onClick={toggle}>
              {mode === Enums.ThemeMode.Dark ? I18n.t('designSystem.switchToLight') : I18n.t('designSystem.switchToDark')}
            </Button>
            <Button loading={health.loading} onClick={handleRequest}>
              {I18n.t('designSystem.request')}
            </Button>
          </Space>

          <div style={styles.section}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Input placeholder="Input" />
              <Space wrap>
                <Button>Default</Button>
                <Button type="dashed">Dashed</Button>
                <Button type="text">Text</Button>
                <Button disabled>Disabled</Button>
              </Space>
            </Space>
          </div>

          <div style={styles.result}>
            <Typography.Text strong>{I18n.t('designSystem.result')}</Typography.Text>
            <Typography.Paragraph code>
              {health.error !== null
                ? I18n.t('designSystem.failure')
                : health.result === null
                  ? '-'
                  : JSON.stringify(health.result)}
            </Typography.Paragraph>
          </div>
        </Card>
      </div>
    </main>
  );
}
