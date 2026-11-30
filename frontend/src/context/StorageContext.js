import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  fetchAdminStats,
  regeneratePublicShareLink,
  setStoredAdminKey,
  updateAdminConfig,
  updateCapacityLimit,
  verifyAdminKey,
} from '../services/apiClient';

const StorageContext = createContext(null);

export function StorageProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const [adminAuthRequired, setAdminAuthRequired] = useState(false);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);

  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [database, setDatabase] = useState(null);
  const [collections, setCollections] = useState([]);
  const [capacity, setCapacity] = useState(null);
  const [config, setConfig] = useState({
    totalCapacityGB: 10,
    refreshIntervalSeconds: 30,
    warningThresholdPercent: 75,
    criticalThresholdPercent: 90,
    publicShare: {
      enabled: false,
      token: '',
      displayTitle: 'MongoDB Storage Analytics',
      showDatabaseName: false,
      showCollectionBreakdown: true,
      showDocumentCounts: true,
      showIndexStorage: true,
      showStorageCharts: true,
    },
  });

  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadStats = useCallback(async ({ forceRefresh = false, silent = false } = {}) => {
    if (!silent) {
      setRefreshing(true);
    }

    try {
      const data = await fetchAdminStats(forceRefresh);
      if (!isMountedRef.current) return;

      setConnected(Boolean(data.connected));
      setDatabase(data.database || null);
      setCollections(Array.isArray(data.collections) ? data.collections : []);
      setCapacity(data.capacity || null);
      if (data.config) {
        setConfig(data.config);
      }
      setLastSyncedAt(data.lastSyncedAt || new Date().toISOString());
      setError(null);
      setAdminAuthRequired(false);
    } catch (err) {
      if (!isMountedRef.current) return;

      if (err.adminAuthRequired || err.status === 401 || err.status === 403) {
        setAdminAuthRequired(true);
        setError(err.message);
      } else {
        setConnected(false);
        setError(err.message || 'Failed to load MongoDB storage statistics.');
        if (err.payload && err.payload.config) {
          setConfig(err.payload.config);
        }
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    loadStats({ forceRefresh: false, silent: false });
  }, [loadStats]);

  useEffect(() => {
    if (!autoRefreshEnabled || adminAuthRequired) {
      return undefined;
    }
    const intervalMs = Math.max(5, Number(config.refreshIntervalSeconds) || 30) * 1000;
    const timerId = setInterval(() => {
      loadStats({ forceRefresh: true, silent: true });
    }, intervalMs);

    return () => clearInterval(timerId);
  }, [autoRefreshEnabled, adminAuthRequired, config.refreshIntervalSeconds, loadStats]);

  async function refreshNow() {
    await loadStats({ forceRefresh: true, silent: false });
  }

  async function updateCapacity(totalCapacityGB) {
    setSaving(true);
    try {
      const response = await updateCapacityLimit(totalCapacityGB);
      if (response.config) {
        setConfig(response.config);
      }
      if (response.capacity) {
        setCapacity(response.capacity);
      }
      setError(null);
      return response;
    } finally {
      setSaving(false);
    }
  }

  async function saveConfig(updates) {
    setSaving(true);
    try {
      const response = await updateAdminConfig(updates);
      if (response.config) {
        setConfig(response.config);
      }
      if (response.capacity) {
        setCapacity(response.capacity);
      }
      setError(null);
      return response;
    } finally {
      setSaving(false);
    }
  }

  async function regenerateShareUrl() {
    setSaving(true);
    try {
      const response = await regeneratePublicShareLink();
      if (response.config) {
        setConfig(response.config);
      }
      return response;
    } finally {
      setSaving(false);
    }
  }

  async function unlockAdmin(key) {
    await verifyAdminKey(key);
    setStoredAdminKey(key);
    setAdminAuthRequired(false);
    await loadStats({ forceRefresh: true, silent: false });
  }

  function logoutAdmin() {
    setStoredAdminKey('');
    setAdminAuthRequired(true);
  }

  return (
    <StorageContext.Provider
      value={{
        loading,
        refreshing,
        saving,
        error,
        connected,
        adminAuthRequired,
        autoRefreshEnabled,
        setAutoRefreshEnabled,
        lastSyncedAt,
        database,
        collections,
        capacity,
        config,
        refreshNow,
        updateCapacity,
        saveConfig,
        regenerateShareUrl,
        unlockAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </StorageContext.Provider>
  );
}

export function useStorage() {
  const context = useContext(StorageContext);
  if (!context) {
    throw new Error('useStorage must be used within a StorageProvider');
  }
  return context;
}

export default StorageContext;
