import React from 'react';
import { Edit2, Trash2, Plus } from 'lucide-react';

export default function StockTable({ stocks, onEdit, onDelete, onAdd }) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-semibold">Stock Holdings</h3>
                <button
                    onClick={onAdd}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                >
                    <Plus size={18} className="mr-2" />
                    Add Stock
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-medium">
                        <tr>
                            <th className="px-6 py-4">Symbol</th>
                            <th className="px-6 py-4">Qty</th>
                            <th className="px-6 py-4">Avg Price</th>
                            <th className="px-6 py-4">Current</th>
                            <th className="px-6 py-4">Invested</th>
                            <th className="px-6 py-4">Value</th>
                            <th className="px-6 py-4">P/L (%)</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {stocks.map((stock) => {
                            const invested = stock.quantity * stock.purchasePrice;
                            const currentVal = stock.quantity * (stock.currentPrice || stock.purchasePrice);
                            const pl = currentVal - invested;
                            const plPercent = (pl / invested) * 100;

                            return (
                                <tr key={stock.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-gray-900">{stock.symbol}</td>
                                    <td className="px-6 py-4">{stock.quantity}</td>
                                    <td className="px-6 py-4">${stock.purchasePrice.toLocaleString()}</td>
                                    <td className="px-6 py-4">${(stock.currentPrice || stock.purchasePrice).toLocaleString()}</td>
                                    <td className="px-6 py-4">${invested.toLocaleString()}</td>
                                    <td className="px-6 py-4">${currentVal.toLocaleString()}</td>
                                    <td className={`px-6 py-4 font-medium ${pl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        ${pl.toLocaleString()} ({plPercent.toFixed(2)}%)
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end space-x-2">
                                            <button
                                                onClick={() => onEdit(stock)}
                                                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => onDelete(stock.id)}
                                                className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {stocks.length === 0 && (
                            <tr>
                                <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                                    No stocks in your portfolio yet. Click "Add Stock" to begin.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
