import { createStyles } from '@ant-design/cssinjs';
import { Button, Card, Input, Space, Tag, Typography, theme } from 'antd';
import type React from 'react';
import { Enums } from '@uni-localization/shared';
import { RestApi } from '../api';
import { useThemeMode } from '../app/theme/theme-context';
import { useCallPromise } from '../hooks/use-call-promise';
import { I18n } from '../i18n';

const useStyles = createStyles(({ token, css }) => ({
  page: css`
    min-height: 100vh;
    padding: ${token.paddingLG}px;
    background: ${token.colorBgLayout};
  `,
  container: css`
    max-width: 960px;
    margin: 0 auto;
  `,
  section: css`
    margin-top: ${token.marginXL}px;
  `,
  result: css`
    margin-top: ${token.margin}px;
    padding: ${token.padding}px;
    border-radius: ${token.borderRadius}px;
    background: ${token.colorBgContainer};
  `,
}));

export function DesignSystemPage(): React.JSX.Element {
  const { styles } = useStyles();
  const { token } = theme.useToken();
  const { mode, toggle } = useThemeMode();
  const health = useCallPromise(RestApi.Health.get);

  const handleRequest = (): void => {
    void health.commit();
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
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

          <div className={styles.section}>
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

          <div className={styles.result} style={{ color: token.colorText }}>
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
