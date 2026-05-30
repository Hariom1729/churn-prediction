import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Bell, User, Home, Activity, Sliders, MessageSquare, Users, Settings } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const COLORS = ['#22c55e', '#3b82f6', '#f97316']; // Green, Blue, Orange

export default function App() {
  const [stats, setStats] = useState(null);
  const [highRisk, setHighRisk] = useState([]);
  
  useEffect(() => {
    fetchStats();
    fetchHighRisk();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/dashboard-stats`);
      setStats(res.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchHighRisk = async () => {
    try {
      const res = await axios.get(`${API_URL}/high-risk-customers`);
      setHighRisk(res.data);
    } catch (err) {
      console.error('Error fetching high risk:', err);
    }
  };

  if (!stats) return <div className="flex h-screen items-center justify-center text-white">Loading Models & Data...</div>;

  const pieData = [
    { name: 'Low Risk', value: 60 },
    { name: 'Medium Risk', value: 21.6 },
    { name: 'High Risk', value: stats.overall_churn_rate * 100 }
  ];

  const barData = stats.shap_importance.map(s => ({
    name: s.feature,
    Importance: s.importance
  })).sort((a, b) => b.Importance - a.Importance);

  return (
    <div className="flex h-screen bg-slate-950 text-white font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col hidden md:flex">
        <h1 className="text-2xl font-bold tracking-wider mb-10 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">CHURN.AI</h1>
        <nav className="flex-1 space-y-4">
          <NavItem icon={<Home />} label="Dashboard" active />
          <NavItem icon={<Activity />} label="Model Performance" />
          <NavItem icon={<Sliders />} label="What-If Simulator" />
          <NavItem icon={<MessageSquare />} label="LLM Assistant" />
          <NavItem icon={<Users />} label="Segments" />
          <NavItem icon={<Settings />} label="Settings" />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto">
        {/* Header */}
        <header className="flex justify-between items-center p-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
          <h2 className="text-xl font-semibold tracking-wide">PREDICTIVE CHURN RISKS</h2>
          <div className="flex items-center space-x-6">
            <div className="relative cursor-pointer">
              <Bell className="text-slate-400 hover:text-white transition" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-orange-500 rounded-full border-2 border-slate-900"></span>
            </div>
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-green-500 rounded-full flex items-center justify-center cursor-pointer shadow-[0_0_15px_rgba(59,130,246,0.5)]">
              <User size={20} className="text-white" />
            </div>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Overall Churn Risk */}
          <div className="glass-card p-6 flex flex-col items-center justify-center relative">
            <h3 className="text-slate-400 text-sm uppercase tracking-wider mb-2">Overall Churn Risk</h3>
            <div className="text-4xl font-bold text-orange-500 mb-4 drop-shadow-[0_0_10px_rgba(249,115,22,0.3)]">
              High {(stats.overall_churn_rate * 100).toFixed(1)}%
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Churn Trend Forecasting */}
          <div className="glass-card p-6 md:col-span-2">
            <h3 className="text-slate-400 text-sm uppercase tracking-wider mb-4">Churn Trend Forecasting</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.forecast} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHist" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorFore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#475569" tick={{fill: '#94a3b8'}} />
                  <YAxis stroke="#475569" tick={{fill: '#94a3b8'}} />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="historical" stroke="#3b82f6" fillOpacity={1} fill="url(#colorHist)" />
                  <Area type="monotone" dataKey="forecast" stroke="#f97316" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorFore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Feature Importance (SHAP) */}
          <div className="glass-card p-6 md:col-span-2">
            <h3 className="text-slate-400 text-sm uppercase tracking-wider mb-4">Key Churn Drivers (SHAP)</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <XAxis type="number" stroke="#475569" tick={{fill: '#94a3b8'}} />
                  <YAxis dataKey="name" type="category" width={100} stroke="#475569" tick={{fill: '#94a3b8'}} />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <Tooltip cursor={{fill: '#1e293b'}} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }} />
                  <Bar dataKey="Importance" fill="#22c55e" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Active Models & Segments */}
          <div className="space-y-6 flex flex-col">
            <div className="glass-card p-6 flex-1">
              <h3 className="text-slate-400 text-sm uppercase tracking-wider mb-4">Active Models</h3>
              <div className="space-y-4">
                {stats.active_models.map(m => (
                  <div key={m.name} className={`p-4 rounded-xl border ${m.status === 'Active' ? 'bg-blue-900/20 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : 'bg-slate-800/50 border-slate-700'}`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-sm">{m.name}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${m.status === 'Active' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700 text-slate-400'}`}>{m.status}</span>
                    </div>
                    <div className="text-xs text-slate-400">Accuracy: {(m.accuracy * 100).toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass-card p-6 flex-1">
              <h3 className="text-slate-400 text-sm uppercase tracking-wider mb-4">Customer Segments at Risk</h3>
              <div className="space-y-3">
                <button className="w-full text-left p-3 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition flex justify-between items-center group">
                  <span className="text-sm font-medium">High Value / High Churn</span>
                  <span className="text-orange-500 group-hover:translate-x-1 transition-transform">→</span>
                </button>
                <button className="w-full text-left p-3 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition flex justify-between items-center group">
                  <span className="text-sm font-medium">At-Risk Segments</span>
                  <span className="text-blue-400 group-hover:translate-x-1 transition-transform">→</span>
                </button>
              </div>
            </div>
          </div>

          {/* High-Risk Customers Table */}
          <div className="glass-card p-6 md:col-span-3">
            <h3 className="text-slate-400 text-sm uppercase tracking-wider mb-4 flex justify-between items-center">
              <span>High-Risk Customers Action List</span>
              <button className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-md transition text-white">View All</button>
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-400 uppercase bg-slate-900/50">
                  <tr>
                    <th className="px-6 py-3 rounded-tl-xl">Customer ID</th>
                    <th className="px-6 py-3">Risk Score</th>
                    <th className="px-6 py-3">Tenure</th>
                    <th className="px-6 py-3">AI Recommendation</th>
                    <th className="px-6 py-3 rounded-tr-xl">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {highRisk.map((c, i) => (
                    <tr key={c.CustomerID} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition">
                      <td className="px-6 py-4 font-medium text-white">{c.CustomerID}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.RiskScore > 0.8 ? 'bg-orange-500/20 text-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.2)]' : 'bg-yellow-500/20 text-yellow-500'}`}>
                          {(c.RiskScore * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{c.TenureMonths} mo</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                          <span className="text-slate-300">{c.Recommendation}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-blue-400 hover:text-blue-300 mr-3 transition font-medium">Call</button>
                        <button className="text-green-400 hover:text-green-300 transition font-medium">Offer</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active }) {
  return (
    <a href="#" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600/20 text-blue-400 shadow-[inset_2px_0_0_rgba(59,130,246,1)]' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </a>
  );
}
