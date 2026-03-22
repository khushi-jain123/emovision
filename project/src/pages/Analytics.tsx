import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { LayoutDashboard, Camera, Upload, BarChart3, Settings, Menu, X, TrendingUp, Users, Activity, Loader, Heart, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Analytics() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dateRange, setDateRange] = useState('7d');
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [user, setUser] = useState<{ username: string; email: string } | null>(null);

  const [pieData, setPieData] = useState<any[]>([]);
  const [barData, setBarData] = useState<any[]>([]);
  const [lineData, setLineData] = useState<any[]>([]);
  const [mentalHealthScore, setMentalHealthScore] = useState<number>(0);
  const [radarData, setRadarData] = useState<any[]>([]);
  const [insights, setInsights] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No authentication token found');
        }

        // Calculate startDate based on dateRange
        const now = new Date();
        let startDate: Date;
        switch (dateRange) {
          case '7d':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case '30d':
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
          case '90d':
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
          case '1y':
            startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
            break;
          default:
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        }

        const response = await fetch(`/api/analytics?startDate=${startDate.toISOString()}&endDate=${now.toISOString()}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch analytics data');
        }

        const data = await response.json();

        // Process pie data
        const colors = {
          happy: '#F59E0B',
          sad: '#3B82F6',
          neutral: '#6B7280',
          angry: '#EF4444',
          surprised: '#8B5CF6',
          fear: '#F97316',
          disgust: '#10B981',
        };
        const processedPieData = data.pieChart.labels.map((label: string, index: number) => ({
          name: label.charAt(0).toUpperCase() + label.slice(1),
          value: data.pieChart.data[index],
          color: colors[label as keyof typeof colors] || '#6B7280',
        }));
        setPieData(processedPieData);

        // Process bar data (same as pie for now, but could be different aggregation)
        setBarData(processedPieData.map(item => ({
          emotion: item.name,
          count: item.value,
        })));

        // Process line data
        const processedLineData = data.lineChart.labels.map((date: string, index: number) => {
          const entry: any = { date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }) };
          data.lineChart.datasets.forEach((dataset: any) => {
            entry[dataset.label] = dataset.data[index];
          });
          return entry;
        });
        setLineData(processedLineData);

        // Calculate Mental Health Score
        const happy = pieData.find(d => d.name.toLowerCase() === 'happy')?.value || 0;
        const neutral = pieData.find(d => d.name.toLowerCase() === 'neutral')?.value || 0;
        const sad = pieData.find(d => d.name.toLowerCase() === 'sad')?.value || 0;
        const angry = pieData.find(d => d.name.toLowerCase() === 'angry')?.value || 0;
        const fear = pieData.find(d => d.name.toLowerCase() === 'fear')?.value || 0;
        const disgust = pieData.find(d => d.name.toLowerCase() === 'disgust')?.value || 0;
        const surprised = pieData.find(d => d.name.toLowerCase() === 'surprised')?.value || 0;

        const positiveEmotions = happy + neutral;
        const negativeEmotions = sad + angry + fear + disgust;
        const totalEmotions = positiveEmotions + negativeEmotions;
        const score = totalEmotions > 0 ? (positiveEmotions / totalEmotions) * 100 : 50; // Default to 50 if no data
        setMentalHealthScore(Math.round(score));

        // Radar Data for Emotional Balance
        setRadarData([
          { emotion: 'Happy', value: happy },
          { emotion: 'Sad', value: sad },
          { emotion: 'Angry', value: angry },
          { emotion: 'Fear', value: fear },
          { emotion: 'Neutral', value: neutral },
          { emotion: 'Surprised', value: surprised },
          { emotion: 'Disgust', value: disgust },
        ]);

        // Generate Insights
        const newInsights: string[] = [];
        if (score > 70) {
          newInsights.push("Your emotional well-being is strong! Keep up the positive habits.");
        } else if (score > 50) {
          newInsights.push("Your emotions are balanced, but there's room for improvement.");
        } else {
          newInsights.push("Your emotional well-being could use attention. Consider stress management techniques.");
        }

        if (angry > totalEmotions * 0.2) {
          newInsights.push("High anger levels detected. Practice mindfulness or seek professional help if needed.");
        }
        if (sad > totalEmotions * 0.3) {
          newInsights.push("Frequent sadness may indicate depression. Consider talking to a mental health professional.");
        }
        if (fear > totalEmotions * 0.15) {
          newInsights.push("Elevated fear responses. Anxiety management strategies might be beneficial.");
        }
        if (happy < totalEmotions * 0.1) {
          newInsights.push("Low happiness levels. Focus on activities that bring joy and positivity.");
        }

        setInsights(newInsights);

        // If no data, set default static data for demonstration
        if (processedPieData.length === 0) {
          setPieData([
            { name: 'Happy', value: 35, color: '#F59E0B' },
            { name: 'Sad', value: 15, color: '#3B82F6' },
            { name: 'Neutral', value: 25, color: '#6B7280' },
            { name: 'Angry', value: 10, color: '#EF4444' },
            { name: 'Surprised', value: 10, color: '#8B5CF6' },
            { name: 'Fear', value: 3, color: '#F97316' },
            { name: 'Disgust', value: 2, color: '#10B981' },
          ]);
          setBarData([
            { emotion: 'Happy', count: 145 },
            { emotion: 'Sad', count: 62 },
            { emotion: 'Neutral', count: 104 },
            { emotion: 'Angry', count: 41 },
            { emotion: 'Surprised', count: 42 },
            { emotion: 'Fear', count: 12 },
            { emotion: 'Disgust', count: 8 },
          ]);
          setLineData([
            { date: 'Mon', happy: 20, sad: 10, neutral: 15 },
            { date: 'Tue', happy: 25, sad: 8, neutral: 18 },
            { date: 'Wed', happy: 30, sad: 12, neutral: 20 },
            { date: 'Thu', happy: 28, sad: 15, neutral: 17 },
            { date: 'Fri', happy: 35, sad: 10, neutral: 22 },
            { date: 'Sat', happy: 32, sad: 14, neutral: 19 },
            { date: 'Sun', happy: 38, sad: 9, neutral: 25 },
          ]);
          setMentalHealthScore(65);
          setRadarData([
            { emotion: 'Happy', value: 35 },
            { emotion: 'Sad', value: 15 },
            { emotion: 'Angry', value: 10 },
            { emotion: 'Fear', value: 3 },
            { emotion: 'Neutral', value: 25 },
            { emotion: 'Surprised', value: 10 },
            { emotion: 'Disgust', value: 2 },
          ]);
          setInsights([
            "Your emotional well-being is balanced. Keep up the positive habits.",
            "Low happiness levels detected. Focus on activities that bring joy.",
            "Consider mindfulness practices to manage occasional stress."
          ]);
        }

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [dateRange]);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Overview', path: '/dashboard', active: false },
    { icon: Camera, label: 'Live Detection', path: '/live-detection', active: false },
    { icon: Upload, label: 'Upload', path: '/upload', active: false },
    { icon: BarChart3, label: 'Analytics', path: '/analytics', active: true },
    { icon: Settings, label: 'Settings', path: '/settings', active: false },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col"
      >
        <div className="p-6 flex items-center justify-between border-b border-gray-200 dark:border-gray-700">
          {sidebarOpen && (
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
            >
              EmoVision
            </motion.h2>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            ) : (
              <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path && item.active;
            return (
              <Link key={index} to={item.path}>
                <motion.div
                  whileHover={{ x: 5 }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="font-medium"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className={`flex items-center gap-3 ${!sidebarOpen && 'justify-center'}`}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
              {user?.username ? user.username.split(' ').map((part)=>part[0]?.toUpperCase()).join('') : 'JD'}
            </div>
            {sidebarOpen && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.username || 'John Doe'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email || 'john@example.com'}</p>
              </motion.div>
            )}
          </div>
        </div>
      </motion.aside>

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  Mental Health Analytics Dashboard
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Monitor your emotional well-being and gain insights for better mental health
                </p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                  <option value="1y">Last year</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600 dark:text-gray-400">Loading analytics data...</span>
              </div>
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-600 dark:text-red-400">Error loading analytics: {error}</p>
              </div>
            ) : (
              <>
                {/* Mental Health Score */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg mb-8"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <Heart className="w-6 h-6 text-red-500" />
                      Mental Health Score
                    </h3>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">{mentalHealthScore}%</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {mentalHealthScore >= 70 ? 'Excellent' : mentalHealthScore >= 50 ? 'Good' : 'Needs Attention'}
                      </p>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                    <div
                      className={`h-4 rounded-full transition-all duration-500 ${
                        mentalHealthScore >= 70 ? 'bg-green-500' : mentalHealthScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${mentalHealthScore}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Based on the ratio of positive to negative emotions detected in your interactions.
                  </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="text-sm font-semibold text-green-600">+12.5%</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{pieData.reduce((sum, item) => sum + item.value, 0)}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Detections</p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                        <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                      </div>
                      <span className="text-sm font-semibold text-green-600">+8.2%</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{new Set(pieData.map(item => item.name)).size}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Unique Emotions</p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                        <Activity className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-sm font-semibold text-green-600">+5.4%</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">99.8%</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Accuracy Rate</p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                        <BarChart3 className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                      </div>
                      <span className="text-sm font-semibold text-red-600">-2.1%</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">45ms</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg Response Time</p>
                  </motion.div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg"
                  >
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                      Emotion Distribution
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg"
                  >
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                      Emotion Frequency
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={barData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="emotion" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1F2937',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#fff'
                          }}
                        />
                        <Bar dataKey="count" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                        <defs>
                          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3B82F6" />
                            <stop offset="100%" stopColor="#8B5CF6" />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  </motion.div>
                </div>

                {/* Emotional Balance Radar */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg mb-6"
                >
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <Activity className="w-6 h-6 text-purple-500" />
                    Emotional Balance
                  </h3>
                  <ResponsiveContainer width="100%" height={350}>
                    <RadarChart data={radarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="emotion" />
                      <PolarRadiusAxis />
                      <Radar
                        name="Frequency"
                        dataKey="value"
                        stroke="#8884d8"
                        fill="#8884d8"
                        fillOpacity={0.6}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg"
                >
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                    Emotion Trends Over Time
                  </h3>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={lineData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1F2937',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                      <Legend />
                      {Object.keys(lineData[0] || {}).filter(key => key !== 'date').map((emotion, index) => {
                        const colors = ['#F59E0B', '#3B82F6', '#6B7280', '#EF4444', '#8B5CF6', '#F97316', '#10B981'];
                        return (
                          <Line
                            key={emotion}
                            type="monotone"
                            dataKey={emotion}
                            stroke={colors[index % colors.length]}
                            strokeWidth={3}
                            dot={{ fill: colors[index % colors.length], r: 5 }}
                            activeDot={{ r: 7 }}
                          />
                        );
                      })}
                    </LineChart>
                  </ResponsiveContainer>
                </motion.div>

                {/* Mental Health Insights */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg"
                >
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <Info className="w-6 h-6 text-blue-500" />
                    Mental Health Insights
                  </h3>
                  <div className="space-y-4">
                    {insights.map((insight, index) => (
                      <div key={index} className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        {insight.includes('strong') || insight.includes('Excellent') ? (
                          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                        ) : insight.includes('attention') || insight.includes('help') ? (
                          <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                        ) : (
                          <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                        )}
                        <p className="text-gray-700 dark:text-gray-300">{insight}</p>
                      </div>
                    ))}
                    {insights.length === 0 && (
                      <p className="text-gray-600 dark:text-gray-400">No specific insights available. Continue monitoring your emotions.</p>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}