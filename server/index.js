import express from 'express';
import cors from 'cors';
import https from 'https';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());

// Simple In-Memory Cache
const cache = new Map();
const CACHE_DURATION_MS = 60 * 1000; // 60 seconds

// Utility method to clean old cache entries
const getFromCache = (key) => {
    const cached = cache.get(key);
    if (!cached) return null;
    if (Date.now() - cached.timestamp > CACHE_DURATION_MS) {
        cache.delete(key);
        return null;
    }
    return cached.data;
};

const setCache = (key, data) => {
    cache.set(key, { timestamp: Date.now(), data });
};

// Utility method to make HTTPS requests 
// Utility method to make HTTPS requests 
const makeRequest = async (url) => {
    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate, br',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1',
                'Sec-Fetch-Dest': 'document',
                'Sec-Fetch-Mode': 'navigate',
                'Sec-Fetch-Site': 'none',
                'Sec-Fetch-User': '?1',
                'Cache-Control': 'max-age=0'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        throw error;
    }
};

// Validate and parse the incoming symbols for Yahoo format (ending in .NS or .BO required for Indian stocks)
const parseSymbol = (symbol) => {
    let cleanSymbol = symbol.toUpperCase().trim();
    // Assuming mostly NSE stocks for Indian users by default if no postfix is provided
    if (!cleanSymbol.includes('.')) {
        // Just as an example. User specifically stated they want to track Indian stocks. .NS is standard for NSE on Yahoo.
        cleanSymbol = `${cleanSymbol}.NS`;
    }
    return cleanSymbol;
};

// Maps a raw Yahoo Quote to our frontend's expected format
const mapYahooQuote = (quote) => {
    return {
        symbol: quote.symbol,
        name: quote.shortName || quote.longName,
        price: quote.regularMarketPrice,
        change: quote.regularMarketChange,
        percentChange: quote.regularMarketChangePercent
    };
};

/**
 * Endpoint: GET /api/stock?symbol=<symbol>
 * Fetches a single stock quote.
 */
app.get('/api/stock', async (req, res) => {
    try {
        const { symbol } = req.query;
        if (!symbol) return res.status(400).json({ error: 'Symbol parameter is required' });

        const formattedSymbol = parseSymbol(symbol);
        const cacheKey = `quote_${formattedSymbol}`;

        const cachedData = getFromCache(cacheKey);
        if (cachedData) return res.json(cachedData);

        // Switch to query2 and v8 to bypass recent Yahoo blocks
        const url = `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(formattedSymbol)}?interval=1d&range=1d`;
        const data = await makeRequest(url);

        if (!data.chart || !data.chart.result || data.chart.result.length === 0) {
            return res.status(404).json({ error: `Stock symbol ${formattedSymbol} not found.` });
        }

        const result = data.chart.result[0];
        const meta = result.meta;

        const quoteData = {
            symbol: meta.symbol,
            name: meta.shortName || meta.symbol,
            price: meta.regularMarketPrice,
            // Calculate change since v8 chart doesn't always provide it directly in the same format
            change: meta.regularMarketPrice - meta.chartPreviousClose,
            percentChange: ((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 100
        };

        setCache(cacheKey, quoteData);

        res.json(quoteData);
    } catch (error) {
        console.error('Error fetching single stock:', error.message);
        res.status(500).json({ error: 'Failed to fetch stock data', details: error.message });
    }
});

/**
 * Endpoint: GET /api/stock/list?symbols=RELIANCE.NS,TCS.NS
 * Fetches multiple stock quotes array.
 */
app.get('/api/stock/list', async (req, res) => {
    try {
        const { symbols } = req.query;
        if (!symbols) return res.status(400).json({ error: 'Symbols parameter is required (comma separated)' });

        const symbolArray = symbols.split(',').map(s => parseSymbol(s));

        // We will cache the entire batch response to keep it simple, or we could cache individually. 
        // For simplicity, let's just cache the batch url string.
        const cacheKey = `list_${symbolArray.join(',')}`;
        const cachedData = getFromCache(cacheKey);
        if (cachedData) return res.json(cachedData);

        // The v8/finance/spark endpoint is the most robust public endpoint right now that doesn't usually require crumb/cookie authentication for simple quotes.
        // It supports multiple symbols separated by commas naturally.
        const url = `https://query1.finance.yahoo.com/v8/finance/spark?symbols=${encodeURIComponent(symbolArray.join(','))}&range=1d&interval=1d`;

        const data = await makeRequest(url);
        const results = [];

        // Spark returns data per-symbol as keys
        if (data && typeof data === 'object') {
            for (const sym of symbolArray) {
                const sparkData = data[sym];
                if (sparkData && sparkData.meta) {
                    const meta = sparkData.meta;
                    results.push({
                        symbol: meta.symbol,
                        name: meta.shortName || meta.symbol,
                        price: meta.regularMarketPrice,
                        change: meta.regularMarketPrice - meta.chartPreviousClose,
                        percentChange: ((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 100
                    });
                }
            }
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'No data returned for those symbols.' });
        }

        setCache(cacheKey, results);

        res.json(results);
    } catch (error) {
        console.error('Error fetching multiple stocks:', error.message);
        res.status(500).json({ error: 'Failed to fetch stock list', details: error.message });
    }
});

/**
 * Endpoint: GET /api/search?q=<query>
 * Searches for a stock symbol
 */
app.get('/api/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(400).json({ error: 'Query parameter "q" is required' });

        const cacheKey = `search_${q.toLowerCase()}`;
        const cachedData = getFromCache(cacheKey);
        if (cachedData) return res.json(cachedData);

        const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=10&newsCount=0`;
        const data = await makeRequest(url);

        // Filter to mostly return equity and indian markets if possible, but returning raw is fine too
        const results = data.quotes || [];
        setCache(cacheKey, results);

        res.json(results);
    } catch (error) {
        console.error('Error searching stocks:', error.message);
        res.status(500).json({ error: 'Failed to search stocks', details: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Backend Proxy Server running on port ${PORT}`);
});
