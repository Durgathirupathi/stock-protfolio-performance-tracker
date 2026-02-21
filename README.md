# FolioTrack - Stock Portfolio Performance Tracker

FolioTrack is a premium web application designed for beginner investors and finance students to track their stock investments, analyze performance metrics, and visualize portfolio allocation.

## 🚀 How It Works: Technical Analysis

The application is built with a focus on **modular architecture**, **data persistence**, and **financial accuracy**. Below is a brief analysis of the core systems:

### 1. State Management & Persistence
- **Client-Side Storage**: The app uses a custom `useLocalStorage` hook to persist your portfolio data. This ensures that even without a backend or database, your investments are saved across browser sessions.
- **Reactive Updates**: React state is synchronized with LocalStorage, allowing for immediate UI updates when stocks are added, edited, or deleted.

### 2. Financial Logic Engine
All mathematical computations are centralized in `src/utils/financeUtils.js` to ensure consistency:
- **CAGR (Compound Annual Growth Rate)**: Calculates the annualized return based on the purchase date and current value, providing a realistic growth metric over time.
- **Weighted Returns**: The portfolio-wide return is calculated by weighing individual holdings, giving users an accurate view of their overall wealth growth.
- **Allocation Percentages**: Dynamically computed for the pie chart to show risk distribution across the portfolio.

### 3. Modular UI Components
- **Dashboard-Centric Design**: The `Dashboard.jsx` component acts as the analytical hub, processing raw stock data into visual insights using `recharts`.
- **Atomic Components**: `StockTable` and `StockForm` are decoupled from global state logic, making them highly reusable and easy to maintain.
- **Lucide-Icons**: Integrated for a clean, professional financial UI.

### 4. Real-Time Data Flow
- **Service Layer**: `src/services/stockService.js` handles API communication. It's designed with an extensible pattern to support multiple financial data providers (currently optimized for Finnhub).
- **Fallback Mechanism**: Since real-time APIs have rate limits, the app includes a fallback to the last known price or manual entry to ensure uninterrupted usability.

## 🛠 Tech Stack
- **Frontend**: React (Vite)
- **Visualization**: Recharts
- **Icons**: Lucide React
- **Styling**: Custom CSS Utility System (Tailwind-compatible logic)
- **Data**: LocalStorage API

---

## 🏃 How to Run Locally

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```

3. **Open Browser**:
   Navigate to `http://localhost:5173`.
