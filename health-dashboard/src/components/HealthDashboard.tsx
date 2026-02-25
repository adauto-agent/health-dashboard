import React, { useState, useEffect } from 'react';

interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime?: number;
  version?: string;
}

const HealthDashboard: React.FC = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [countdown, setCountdown] = useState<number>(30);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/health');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: HealthResponse = await response.json();
      setHealth(data);
      setLastUpdated(new Date());
      setCountdown(30);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch health status';
      setError(errorMessage);
      setHealth({ status: 'unhealthy', timestamp: new Date().toISOString() });
      setLastUpdated(new Date());
      setCountdown(30);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchHealth();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchHealth();
    }, 30000);

    // Countdown timer
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 30));
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(countdownInterval);
    };
  }, []);

  const getStatusBadge = () => {
    if (loading) {
      return (
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
          <span className="text-gray-600">Checking...</span>
        </div>
      );
    }

    if (health?.status === 'healthy') {
      return (
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-green-500"></span>
          <span className="text-green-600 font-semibold">Healthy</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-red-500"></span>
        <span className="text-red-600 font-semibold">Unhealthy</span>
      </div>
    );
  };

  const getStatusColor = () => {
    if (loading) return 'bg-gray-50';
    if (health?.status === 'healthy') return 'bg-green-50 border-green-200';
    return 'bg-red-50 border-red-200';
  };

  const getStatusIcon = () => {
    if (loading) return null;
    if (health?.status === 'healthy') {
      return (
        <svg className="w-16 h-16 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    return (
      <svg className="w-16 h-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  };

  // Loading skeleton
  if (loading && !health) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto border-2 ${getStatusColor()}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">System Health</h1>
          <p className="text-sm text-gray-500 mt-1">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge()}
          <button
            onClick={fetchHealth}
            className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors"
            disabled={loading}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Main Status */}
      <div className="flex flex-col items-center justify-center py-8">
        {getStatusIcon()}

        <div className="mt-6 text-center">
          <div className="text-3xl font-bold text-gray-800 mb-2">
            {health?.status === 'healthy' ? 'System Operational' : 'System Unhealthy'}
          </div>
          <p className="text-gray-600">
            {health?.status === 'healthy'
              ? 'All services are running normally'
              : 'One or more services are experiencing issues'}
          </p>
          {error && (
            <p className="text-red-600 text-sm mt-2">
              Error: {error}
            </p>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="mt-6 border-t border-gray-200 pt-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Status */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-500 mb-1">Status</div>
            <div className="text-lg font-semibold">
              {health?.status === 'healthy' ? (
                <span className="text-green-600">Healthy</span>
              ) : (
                <span className="text-red-600">Unhealthy</span>
              )}
            </div>
          </div>

          {/* Uptime */}
          {health?.uptime && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">Uptime</div>
              <div className="text-lg font-semibold text-gray-800">
                {Math.floor(health.uptime / 60)}m {health.uptime % 60}s
              </div>
            </div>
          )}

          {/* Version */}
          {health?.version && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">Version</div>
              <div className="text-lg font-semibold text-gray-800">
                {health.version}
              </div>
            </div>
          )}

          {/* Timestamp */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-500 mb-1">Timestamp</div>
            <div className="text-sm font-semibold text-gray-800">
              {health?.timestamp ? new Date(health.timestamp).toLocaleString() : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Countdown */}
      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Auto-refresh in {countdown}s</span>
      </div>
    </div>
  );
};

export default HealthDashboard;
