export const fetchCurrentPrice = async (symbol) => {
    if (!symbol) return null;

    try {
        const response = await fetch(`/api/stock?symbol=${encodeURIComponent(symbol)}`);

        if (!response.ok) {
            console.error(`Status error fetching price. Status: ${response.status}`);
            return null;
        }

        const data = await response.json();

        if (data && data.price) {
            return parseFloat(data.price);
        }

        return null;
    } catch (error) {
        console.error(`Error fetching price for ${symbol}:`, error);
        return null;
    }
};

export const fetchMultiplePrices = async (symbols) => {
    if (!symbols || symbols.length === 0) return {};

    try {
        const response = await fetch(`/api/stock/list?symbols=${encodeURIComponent(symbols.join(','))}`);

        if (!response.ok) {
            console.error(`Status error fetching multiple prices. Status: ${response.status}`);
            return {};
        }

        const data = await response.json();
        const priceMap = {};

        if (Array.isArray(data)) {
            data.forEach(item => {
                if (item && item.symbol && item.price) {
                    priceMap[item.symbol] = parseFloat(item.price);
                }
            });
        }

        return priceMap;
    } catch (error) {
        console.error(`Error fetching multiple prices:`, error);
        return {};
    }
};
