import { MainTableView } from './views/main';
import AddStockModal from './views/modals/add-stock';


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
