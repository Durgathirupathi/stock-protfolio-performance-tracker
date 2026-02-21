export const calculateInvestedAmount = (quantity, purchasePrice) => {
    return quantity * purchasePrice;
};

export const calculateCurrentValue = (quantity, currentPrice) => {
    return quantity * (currentPrice || 0);
};

export const calculateReturn = (currentValue, investedAmount) => {
    if (investedAmount === 0) return 0;
    return ((currentValue - investedAmount) / investedAmount) * 100;
};

export const calculateCAGR = (finalValue, initialInvestment, purchaseDate) => {
    if (initialInvestment <= 0 || finalValue <= 0) return 0;

    const today = new Date();
    const start = new Date(purchaseDate);
    const diffTime = Math.abs(today - start);
    const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);

    if (diffYears <= 0) return 0;

    return (Math.pow(finalValue / initialInvestment, 1 / diffYears) - 1) * 100;
};

export const calculatePortfolioMetrics = (stocks) => {
    const totalInvestment = stocks.reduce((acc, stock) => acc + calculateInvestedAmount(stock.quantity, stock.purchasePrice), 0);
    const totalCurrentValue = stocks.reduce((acc, stock) => acc + calculateCurrentValue(stock.quantity, stock.currentPrice), 0);
    const totalProfitLoss = totalCurrentValue - totalInvestment;
    const totalReturnPercentage = totalInvestment > 0 ? (totalProfitLoss / totalInvestment) * 100 : 0;

    // For portfolio CAGR, we'd ideally need a weighted average or track total equity over time.
    // Simple approach: calculate CAGR based on the earliest purchase date for the whole portfolio.
    const earliestDate = stocks.length > 0 ? new Date(Math.min(...stocks.map(s => new Date(s.purchaseDate)))) : null;
    const portfolioCAGR = earliestDate ? calculateCAGR(totalCurrentValue, totalInvestment, earliestDate) : 0;

    return {
        totalInvestment,
        totalCurrentValue,
        totalProfitLoss,
        totalReturnPercentage,
        portfolioCAGR
    };
};
