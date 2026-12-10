import AddStockModal from './modals/add-stock';
import { MainTableView } from './views/main';


function App() {
    return (
        <main>
            <MainTableView />

            <AddStockModal />
        </main>
    );
}
App.displayName = 'App';

export default App;
