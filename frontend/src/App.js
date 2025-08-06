import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement
);

function App() {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('analytics');

  useEffect(() => {
    loadReceipts();
  }, []);

  const loadReceipts = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://127.0.0.1:8000/api/receipts/');
      if (response.ok) {
        const data = await response.json();
        setReceipts(data.results || data);
        setError(null);
      } else {
        setError(`HTTP Error: ${response.status}`);
      }
    } catch (err) {
      setError('Network Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/upload/', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        alert('✅ Receipt uploaded successfully!');
        loadReceipts();
        event.target.value = '';
      } else {
        const errorData = await response.json();
        alert('❌ Upload failed: ' + (errorData.error || 'Unknown error'));
      }
    } catch (err) {
      alert('❌ Upload error: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  // Analytics calculations
  const analytics = {
    totalSpend: receipts.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0),
    totalReceipts: receipts.length,
    averageSpend: receipts.length > 0 ? receipts.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0) / receipts.length : 0,
    categoryBreakdown: receipts.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + parseFloat(r.amount || 0);
      return acc;
    }, {}),
    vendorBreakdown: receipts.reduce((acc, r) => {
      acc[r.vendor_name] = (acc[r.vendor_name] || 0) + parseFloat(r.amount || 0);
      return acc;
    }, {}),
    monthlyData: receipts.reduce((acc, r) => {
      const month = new Date(r.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      acc[month] = (acc[month] || 0) + parseFloat(r.amount || 0);
      return acc;
    }, {})
  };

  // Chart configurations
  const categoryChartData = {
    labels: Object.keys(analytics.categoryBreakdown),
    datasets: [
      {
        data: Object.values(analytics.categoryBreakdown),
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', 
          '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      },
    ],
  };

  const vendorChartData = {
    labels: Object.keys(analytics.vendorBreakdown),
    datasets: [
      {
        label: 'Amount Spent ($)',
        data: Object.values(analytics.vendorBreakdown),
        backgroundColor: 'rgba(54, 162, 235, 0.8)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const monthlyChartData = {
    labels: Object.keys(analytics.monthlyData),
    datasets: [
      {
        label: 'Monthly Spending ($)',
        data: Object.values(analytics.monthlyData),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        font: {
          size: 16
        }
      },
    },
  };

  const TabButton = ({ id, icon, label, active, onClick }) => (
    <button 
      onClick={() => onClick(id)}
      style={{
        padding: '12px 20px',
        margin: '0 5px',
        border: 'none',
        backgroundColor: active ? '#007bff' : '#f8f9fa',
        color: active ? 'white' : '#666',
        borderRadius: '8px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        fontWeight: active ? 'bold' : 'normal',
        transition: 'all 0.3s ease'
      }}
    >
      <span>{icon}</span>
      {label}
    </button>
  );

  const StatCard = ({ icon, label, value, color }) => (
    <div style={{
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      textAlign: 'center',
      border: `3px solid ${color}`
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{icon}</div>
      <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '5px' }}>{label}</div>
      <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: color }}>{value}</div>
    </div>
  );

  const ChartCard = ({ title, children, height = '300px' }) => (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '25px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      height: height
    }}>
      <h3 style={{ marginBottom: '20px', color: '#333', textAlign: 'center' }}>{title}</h3>
      <div style={{ height: 'calc(100% - 60px)' }}>
        {children}
      </div>
    </div>
  );

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#f5f7fa', minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '30px 0', 
        color: 'white',
        marginBottom: '20px'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px', textAlign: 'center' }}>
          <h1 style={{ margin: '0', fontSize: '2.5rem', fontWeight: 'bold' }}>📊 Receipt Analytics Dashboard</h1>
          <p style={{ margin: '10px 0 0 0', fontSize: '1.1rem', opacity: 0.9 }}>
            Advanced Receipt Analysis with Visual Charts & Insights
          </p>
        </div>
      </header>

      {/* Navigation */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap' }}>
          <TabButton 
            id="analytics" 
            icon="📊" 
            label="Analytics Dashboard" 
            active={activeTab === 'analytics'} 
            onClick={setActiveTab} 
          />
          <TabButton 
            id="upload" 
            icon="📤" 
            label="Upload Receipts" 
            active={activeTab === 'upload'} 
            onClick={setActiveTab} 
          />
          <TabButton 
            id="list" 
            icon="📋" 
            label="Receipt List" 
            active={activeTab === 'list'} 
            onClick={setActiveTab} 
          />
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        
        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            {/* Stats Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '30px'
            }}>
              <StatCard 
                icon="💰" 
                label="Total Spend" 
                value={`$${analytics.totalSpend.toFixed(2)}`} 
                color="#007bff" 
              />
              <StatCard 
                icon="📊" 
                label="Average Spend" 
                value={`$${analytics.averageSpend.toFixed(2)}`} 
                color="#28a745" 
              />
              <StatCard 
                icon="📄" 
                label="Total Receipts" 
                value={analytics.totalReceipts} 
                color="#ffc107" 
              />
              <StatCard 
                icon="🏪" 
                label="Unique Vendors" 
                value={Object.keys(analytics.vendorBreakdown).length} 
                color="#dc3545" 
              />
            </div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              
              {/* Category Pie Chart */}
              <ChartCard title="📊 Spending by Category">
                {Object.keys(analytics.categoryBreakdown).length > 0 ? (
                  <Doughnut 
                    data={categoryChartData} 
                    options={{
                      ...chartOptions,
                      plugins: {
                        ...chartOptions.plugins,
                        legend: {
                          position: 'bottom',
                        }
                      }
                    }} 
                  />
                ) : (
                  <div style={{ textAlign: 'center', paddingTop: '50px', color: '#666' }}>
                    <p>📄 No data available</p>
                    <p>Upload receipts to see category breakdown</p>
                  </div>
                )}
              </ChartCard>

              {/* Vendor Bar Chart */}
              <ChartCard title="🏪 Top Vendors">
                {Object.keys(analytics.vendorBreakdown).length > 0 ? (
                  <Bar 
                    data={vendorChartData} 
                    options={{
                      ...chartOptions,
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            callback: function(value) {
                              return '$' + value;
                            }
                          }
                        }
                      }
                    }} 
                  />
                ) : (
                  <div style={{ textAlign: 'center', paddingTop: '50px', color: '#666' }}>
                    <p>🏪 No vendor data</p>
                    <p>Upload receipts to see top vendors</p>
                  </div>
                )}
              </ChartCard>
            </div>

            {/* Monthly Trends Line Chart */}
            <ChartCard title="📈 Monthly Spending Trends" height="400px">
              {Object.keys(analytics.monthlyData).length > 0 ? (
                <Line 
                  data={monthlyChartData} 
                  options={{
                    ...chartOptions,
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: function(value) {
                            return '$' + value;
                          }
                        }
                      }
                    }
                  }} 
                />
              ) : (
                <div style={{ textAlign: 'center', paddingTop: '100px', color: '#666' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📈</div>
                  <p style={{ fontSize: '1.1rem' }}>No monthly data available</p>
                  <p>Upload more receipts to see spending trends over time</p>
                </div>
              )}
            </ChartCard>
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '40px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ marginBottom: '20px', color: '#333' }}>📤 Upload Receipts</h2>
            
            <div style={{
              border: '2px dashed #007bff',
              borderRadius: '12px',
              padding: '40px',
              backgroundColor: '#f8f9ff',
              marginBottom: '20px'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📁</div>
              <p style={{ fontSize: '1.1rem', marginBottom: '20px', color: '#666' }}>
                Drop your receipts here, or click to browse
              </p>
              
              <input 
                type="file" 
                accept=".jpg,.jpeg,.png,.pdf,.txt"
                onChange={handleFileUpload}
                disabled={uploading}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              />
              
              {uploading && (
                <div style={{ marginTop: '20px', color: '#007bff' }}>
                  🔄 Uploading and processing...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Receipt List Tab */}
        {activeTab === 'list' && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: '0', color: '#333' }}>📋 Receipt List ({receipts.length})</h2>
              <button 
                onClick={loadReceipts}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                🔄 Refresh
              </button>
            </div>

            {!loading && receipts.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📄</div>
                <p>No receipts found. Upload some receipts to get started!</p>
              </div>
            )}

            {!loading && receipts.length > 0 && (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8f9fa' }}>
                      <th style={{ padding: '15px', border: '1px solid #dee2e6', textAlign: 'left' }}>Date</th>
                      <th style={{ padding: '15px', border: '1px solid #dee2e6', textAlign: 'left' }}>Vendor</th>
                      <th style={{ padding: '15px', border: '1px solid #dee2e6', textAlign: 'left' }}>Amount</th>
                      <th style={{ padding: '15px', border: '1px solid #dee2e6', textAlign: 'left' }}>Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {receipts.map((receipt, index) => (
                      <tr key={receipt.id} style={{ backgroundColor: index % 2 === 0 ? 'white' : '#f9f9f9' }}>
                        <td style={{ padding: '15px', border: '1px solid #dee2e6' }}>{receipt.date}</td>
                        <td style={{ padding: '15px', border: '1px solid #dee2e6' }}>{receipt.vendor_name}</td>
                        <td style={{ padding: '15px', border: '1px solid #dee2e6', fontWeight: 'bold', color: '#007bff' }}>
                          ${parseFloat(receipt.amount).toFixed(2)}
                        </td>
                        <td style={{ padding: '15px', border: '1px solid #dee2e6' }}>{receipt.category}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
