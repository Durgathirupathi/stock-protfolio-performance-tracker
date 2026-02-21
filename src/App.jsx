import React, { useState, useEffect } from 'react';
import useLocalStorage from './hooks/useLocalStorage';
import { calculatePortfolioMetrics } from './utils/financeUtils';
import { fetchCurrentPrice, fetchMultiplePrices } from './services/stockService';
import Dashboard from './components/Dashboard';
import StockTable from './components/StockTable';
import StockForm from './components/StockForm';
import { Layout, Wallet, RefreshCw } from 'lucide-react';

function App() {
  const [stocks, setStocks] = useLocalStorage('portfolio-stocks', []);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const fetchPricesForStocks = async (currentStocks) => {
    if (!currentStocks || currentStocks.length === 0) return;
    setIsRefreshing(true);

    // Extract simply the array of symbols
    const symbols = currentStocks.map(stock => stock.symbol);

    // Fetch all prices in a single batch call from the backend
    const priceMap = await fetchMultiplePrices(symbols);

    // Update state using the price map
    const updatedStocks = currentStocks.map(stock => {
      const newPrice = priceMap[stock.symbol];
      return newPrice ? { ...stock, currentPrice: newPrice } : stock;
    });

    setStocks(updatedStocks);
    setIsRefreshing(false);
  };

  useEffect(() => {
    // Initial fetch on load
    const storedStocks = window.localStorage.getItem('portfolio-stocks');
    if (storedStocks) {
      const parsedStocks = JSON.parse(storedStocks);
      if (parsedStocks.length > 0) {
        fetchPricesForStocks(parsedStocks);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshPrices = () => fetchPricesForStocks(stocks);

  const handleAddStock = (newStock) => {
    const stockWithId = { ...newStock, id: Date.now().toString(), currentPrice: newStock.purchasePrice };
    const newStocks = [...stocks, stockWithId];
    setStocks(newStocks);
    setIsFormOpen(false);
    fetchPricesForStocks(newStocks);
  };

  const handleEditStock = (updatedStock) => {
    const newStocks = stocks.map(s => s.id === updatedStock.id ? updatedStock : s);
    setStocks(newStocks);
    setEditingStock(null);
    setIsFormOpen(false);
    fetchPricesForStocks(newStocks);
  };

  const handleDeleteStock = (id) => {
    if (window.confirm('Are you sure you want to delete this stock?')) {
      setStocks(stocks.filter(s => s.id !== id));
    }
  };

  const metrics = calculatePortfolioMetrics(stocks);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-3">
              <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <Wallet size={24} />
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                FolioTrack
              </h1>
            </div>

            <button
              onClick={refreshPrices}
              disabled={isRefreshing}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
            >
              <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
              <span>{isRefreshing ? 'Updating...' : 'Refresh Prices'}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-10">
          {/* Dashboard Section */}
          <section>
            <div className="flex items-center space-x-2 mb-6">
              <Layout size={20} className="text-indigo-600" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">Portfolio Overview</h2>
            </div>
            <Dashboard stocks={stocks} metrics={metrics} />
          </section>

          {/* Table Section */}
          <section>
            <StockTable
              stocks={stocks}
              onEdit={(stock) => { setEditingStock(stock); setIsFormOpen(true); }}
              onDelete={handleDeleteStock}
              onAdd={() => { setEditingStock(null); setIsFormOpen(true); }}
            />
          </section>
        </div>
      </main>

      {/* Form Modal */}
      <StockForm
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingStock(null); }}
        onSubmit={editingStock ? handleEditStock : handleAddStock}
        initialData={editingStock}
      />

      {/* Footer */}
      <footer className="mt-20 py-8 border-t border-gray-100 text-center text-gray-400 text-sm">
        <p>© 2026 FolioTrack • Built for Beginner Investors</p>
      </footer>
    </div>
  );
}

export default App;
