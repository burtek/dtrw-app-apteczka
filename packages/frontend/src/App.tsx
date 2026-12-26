import { Layout, Tabs } from 'antd';

import styles from './App.module.scss';
import ExpirationSummary from './views/expiration-summary';
import { MainTableView } from './views/main';
import Management from './views/management';


function App() {
    return (
        <Layout className={styles.layout}>
            <Tabs
                defaultActiveKey="main"
                tabPlacement="bottom"
                classNames={{
                    root: styles.tabsRoot,
                    header: styles.tabs,
                    item: styles.tab,
                    body: styles.tabsBody,
                    content: styles.tabsContent
                }}
                items={[
                    {
                        label: 'Główny widok',
                        key: 'main',
                        children:
                            <MainTableView />

                    },
                    {
                        label: 'W użyciu',
                        key: 'main/in-use',
                        children: 'TODO'
                    },
                    {
                        label: 'Bliska data ważności',
                        key: 'main/expiring',
                        children: <ExpirationSummary />
                    },
                    {
                        label: '',
                        key: 'separator',
                        disabled: true
                    },
                    {
                        label: 'Zarządzanie',
                        key: 'management',
                        children: <Management />
                    }
                ]}
            />
        </Layout>
    );
}
App.displayName = 'App';

export default App;
