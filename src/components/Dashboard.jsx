import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, PieChart as PieIcon, Briefcase } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function Dashboard({ stocks, metrics }) {
    const allocationData = stocks.map(stock => ({
        name: stock.symbol,
        value: stock.quantity * (stock.currentPrice || stock.purchasePrice)
    }));

    const performanceData = stocks.map(stock => ({
        name: stock.symbol,
        return: (((stock.currentPrice || stock.purchasePrice) - stock.purchasePrice) / stock.purchasePrice) * 100
    }));

    const StatCard = ({ title, value, icon: Icon, color, trend }) => (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
                {trend !== undefined && (
                    <p className={`text-sm mt-2 flex items-center ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {trend >= 0 ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
                        {Math.abs(trend).toFixed(2)}%
                    </p>
                )}
            </div>
            <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
                <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Investment"
                    value={`$${metrics.totalInvestment.toLocaleString()}`}
                    icon={DollarSign}
                    color="bg-blue-600"
                />
                <StatCard
                    title="Current Value"
                    value={`$${metrics.totalCurrentValue.toLocaleString()}`}
                    icon={Briefcase}
                    color="bg-indigo-600"
                />
                <StatCard
                    title="Total Profit/Loss"
                    value={`$${metrics.totalProfitLoss.toLocaleString()}`}
                    icon={TrendingUp}
                    color={metrics.totalProfitLoss >= 0 ? "bg-green-600" : "bg-red-600"}
                    trend={metrics.totalReturnPercentage}
                />
                <StatCard
                    title="Portfolio CAGR"
                    value={`${metrics.portfolioCAGR.toFixed(2)}%`}
                    icon={PieIcon}
                    color="bg-purple-600"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-6">Portfolio Allocation</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={allocationData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {allocationData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-6">Stock Performance (%)</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={performanceData}>
                                <XAxis dataKey="name" />
                                <YAxis unit="%" />
                                <Tooltip formatter={(value) => `${value.toFixed(2)}%`} />
                                <Bar dataKey="return">
                                    {performanceData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.return >= 0 ? '#10b981' : '#ef4444'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
