import React, { useState } from 'react';
import { Search, TrendingUp, TrendingDown, Info, Loader2, BarChart3, Calendar } from 'lucide-react';
import { analyzeStock } from '../services/geminiService';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from '../lib/utils';

export default function StockAgent() {
  const [symbol, setSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol) return;

    setLoading(true);
    setError(null);
    try {
      const result = await analyzeStock(symbol);
      setData(result);
    } catch (err) {
      setError('Could not fetch stock data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#141414] pb-6">
          <div>
            <h1 className="text-5xl font-serif italic tracking-tight leading-none">
              Stock Agent <span className="text-sm not-italic font-mono opacity-50 block mt-2 uppercase tracking-widest">v1.0 / CPR Analysis</span>
            </h1>
          </div>
          
          <form onSubmit={handleSearch} className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="ENTER TICKER (e.g. NVDA, AAPL)"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              className="w-full bg-transparent border-b-2 border-[#141414] py-2 px-1 font-mono focus:outline-none focus:border-opacity-50 transition-all placeholder:opacity-30"
            />
            <button 
              type="submit" 
              disabled={loading}
              className="absolute right-0 bottom-2 hover:opacity-50 transition-opacity disabled:opacity-20"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
            </button>
          </form>
        </header>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded font-mono text-sm">
            {error}
          </div>
        )}

        {data ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* CPR Metrics */}
            <div className="lg:col-span-1 space-y-6">
              <section className="border border-[#141414] p-6 bg-white shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 size={18} />
                  <h2 className="font-serif italic text-xl">CPR Indicators</h2>
                </div>
                
                <div className="space-y-4 font-mono">
                  <div className="flex justify-between border-b border-[#141414] border-opacity-10 pb-2">
                    <span className="opacity-50 text-xs uppercase">Top Central (TC)</span>
                    <span className="font-bold">{data.cpr.tc.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#141414] border-opacity-10 pb-2">
                    <span className="opacity-50 text-xs uppercase">Pivot Point</span>
                    <span className="font-bold">{data.cpr.pivot.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#141414] border-opacity-10 pb-2">
                    <span className="opacity-50 text-xs uppercase">Bottom Central (BC)</span>
                    <span className="font-bold">{data.cpr.bc.toFixed(2)}</span>
                  </div>
                  <div className="pt-2">
                    <div className="flex justify-between items-center">
                      <span className="opacity-50 text-xs uppercase">Trend Width</span>
                      <span className={cn(
                        "px-2 py-0.5 text-[10px] uppercase font-bold text-white",
                        data.cpr.trend === 'narrow' ? "bg-green-600" : 
                        data.cpr.trend === 'wide' ? "bg-red-600" : "bg-blue-600"
                      )}>
                        {data.cpr.trend}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="border border-[#141414] p-6 bg-[#141414] text-white">
                <div className="flex items-center gap-2 mb-4">
                  <Info size={18} className="text-[#E4E3E0]" />
                  <h2 className="font-serif italic text-xl">AI Analysis</h2>
                </div>
                <p className="text-sm leading-relaxed opacity-80 font-light">
                  {data.analysis}
                </p>
              </section>
            </div>

            {/* Prediction Chart */}
            <div className="lg:col-span-2 space-y-6">
              <section className="border border-[#141414] p-6 bg-white h-[400px] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Calendar size={18} />
                    <h2 className="font-serif italic text-xl">30-Day Prediction</h2>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] font-mono uppercase opacity-50">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-[#141414]" />
                      <span>Predicted Price</span>
                    </div>
                  </div>
                </div>

                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.predictions}>
                      <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#141414" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#141414" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#141414" strokeOpacity={0.1} />
                      <XAxis 
                        dataKey="date" 
                        stroke="#141414" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      />
                      <YAxis 
                        stroke="#141414" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        domain={['auto', 'auto']}
                        tickFormatter={(val) => `$${val}`}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#141414', 
                          border: 'none', 
                          color: '#fff',
                          fontFamily: 'monospace',
                          fontSize: '12px'
                        }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="predictedPrice" 
                        stroke="#141414" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorPrice)" 
                        animationDuration={1500}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <div className="grid grid-cols-2 gap-4">
                <div className="border border-[#141414] p-4 bg-white flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase opacity-50">Current Price</span>
                  <span className="text-2xl font-bold font-mono">${data.currentPrice.toFixed(2)}</span>
                </div>
                <div className="border border-[#141414] p-4 bg-white flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase opacity-50">30D Target</span>
                  <span className="text-2xl font-bold font-mono text-green-600">
                    ${data.predictions[data.predictions.length - 1].predictedPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : !loading && (
          <div className="flex flex-col items-center justify-center py-20 opacity-20">
            <BarChart3 size={64} strokeWidth={1} />
            <p className="font-mono mt-4 uppercase tracking-widest text-sm">Awaiting Ticker Input</p>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin mb-4" size={32} />
            <p className="font-mono uppercase tracking-widest text-sm animate-pulse">Analyzing Live Market Data...</p>
          </div>
        )}
      </div>
    </div>
  );
}
