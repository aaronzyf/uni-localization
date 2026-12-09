import { Button, Card, Descriptions, Empty, Space, Statistic, Table, Tag, Typography, theme } from 'antd';
import type { TableProps } from 'antd';
import { useState } from 'react';
import type React from 'react';
import { Enums } from '@uni-localization/shared';
import { useThemeMode } from '../app/theme/theme-context';
import { I18n } from '../i18n';

/** Design System 示例行，不对应任何业务实体。 */
interface DemoRow {
  key: string;
  name: string;
  status: Enums.ServiceStatus;
  updatedAt: string;
}

/** 仅用于展示组件状态的静态示例数据。 */
const demoRows: readonly DemoRow[] = [
  { key: '1', name: 'Entry A', status: Enums.ServiceStatus.Ok, updatedAt: '2026-12-09 10:00' },
  { key: '2', name: 'Entry B', status: Enums.ServiceStatus.Degraded, updatedAt: '2026-12-09 11:00' },
];

/** 第二个 Design System 示例页：数据展示、统计与空状态。 */
export function DataDisplayDesignPage(): React.JSX.Element {
  const { token } = theme.useToken();
  const { mode } = useThemeMode();
  const [showEmpty, setShowEmpty] = useState(false);

  /** 组件专属样式与实现共置，样式值来自当前主题 token。 */
  const styles = {
    container: {
      maxWidth: 960,
      margin: '0 auto',
    },
    header: {
      marginBottom: token.marginLG,
    },
    section: {
      marginTop: token.marginXL,
    },
    stats: {
      display: 'flex',
      gap: token.paddingLG,
      flexWrap: 'wrap' as const,
    },
  } satisfies Record<string, React.CSSProperties>;

  /** 示例表格列定义；状态列复用共享枚举的类型。 */
  const columns: TableProps<DemoRow>['columns'] = [
    { title: I18n.t('designSystem.data.name'), dataIndex: 'name', key: 'name' },
    {
      title: I18n.t('designSystem.data.status'),
      dataIndex: 'status',
      key: 'status',
      render: (value: Enums.ServiceStatus): React.ReactNode => (
        <Tag color={value === Enums.ServiceStatus.Ok ? 'green' : 'orange'}>{value}</Tag>
      ),
    },
    { title: I18n.t('designSystem.data.updatedAt'), dataIndex: 'updatedAt', key: 'updatedAt' },
  ];

  /** 在示例数据与空状态之间切换，供确认空态样式。 */
  const handleToggleEmpty = (): void => {
    setShowEmpty((current) => !current);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Typography.Title level={4}>{I18n.t('designSystem.data.title')}</Typography.Title>
        <Typography.Paragraph type="secondary">{I18n.t('designSystem.data.description')}</Typography.Paragraph>
        <Tag color="blue">{I18n.t('designSystem.theme')}: {mode}</Tag>
      </div>

      <Card title={I18n.t('designSystem.data.overview')}>
        <div style={styles.stats}>
          <Statistic title={I18n.t('designSystem.data.count')} value={demoRows.length} />
          <Statistic title={I18n.t('designSystem.data.statusCount')} value={Object.values(Enums.ServiceStatus).length} />
        </div>
        <Descriptions style={styles.section} column={1} size="small" bordered>
          <Descriptions.Item label={I18n.t('designSystem.data.themeModes')}>
            {`${Enums.ThemeMode.Light} / ${Enums.ThemeMode.Dark}`}
          </Descriptions.Item>
          <Descriptions.Item label={I18n.t('designSystem.data.locale')}>{Enums.LocaleCode.ZhCN}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title={I18n.t('designSystem.data.table')} style={{ marginTop: token.marginLG }}>
        <Space style={styles.header}>
          <Button onClick={handleToggleEmpty}>
            {showEmpty ? I18n.t('designSystem.data.restore') : I18n.t('designSystem.data.showEmpty')}
          </Button>
        </Space>
        <Table<DemoRow>
          columns={columns}
          dataSource={showEmpty ? [] : [...demoRows]}
          pagination={false}
          locale={{ emptyText: <Empty description={I18n.t('designSystem.data.empty')} /> }}
          size="middle"
        />
      </Card>
    </div>
  );
}
