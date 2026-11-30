const BYTES_PER_KB = 1024;
const BYTES_PER_MB = 1024 * 1024;
const BYTES_PER_GB = 1024 * 1024 * 1024;

function roundTo(value, decimals = 4) {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function bytesToGB(bytes) {
  return roundTo((Number(bytes) || 0) / BYTES_PER_GB, 6);
}

function bytesToMB(bytes) {
  return roundTo((Number(bytes) || 0) / BYTES_PER_MB, 4);
}

function gbToBytes(gb) {
  return Math.round((Number(gb) || 0) * BYTES_PER_GB);
}

/**
 * Computes capacity metrics comparing real MongoDB storage consumption
 * against the administrator-configured total display capacity.
 */
function calculateCapacityMetrics(actualUsedBytes, configuredCapacityGB, thresholds = {}) {
  const safeUsedBytes = Math.max(0, Number(actualUsedBytes) || 0);
  const safeCapacityGB = Math.max(0.01, Number(configuredCapacityGB) || 10);
  const configuredCapacityBytes = gbToBytes(safeCapacityGB);

  const actualUsedGB = bytesToGB(safeUsedBytes);
  const remainingBytes = Math.max(0, configuredCapacityBytes - safeUsedBytes);
  const remainingGB = bytesToGB(remainingBytes);
  const overageBytes = Math.max(0, safeUsedBytes - configuredCapacityBytes);
  const overageGB = bytesToGB(overageBytes);

  const rawPercent =
    configuredCapacityBytes > 0 ? (safeUsedBytes / configuredCapacityBytes) * 100 : 0;
  const usagePercent = roundTo(rawPercent, 2);
  const clampedUsagePercent = roundTo(Math.min(100, rawPercent), 2);

  const warningThreshold = Number(thresholds.warningThresholdPercent) || 75;
  const criticalThreshold = Number(thresholds.criticalThresholdPercent) || 90;

  let healthStatus = 'healthy';
  if (rawPercent >= 100) {
    healthStatus = 'exceeded';
  } else if (rawPercent >= criticalThreshold) {
    healthStatus = 'critical';
  } else if (rawPercent >= warningThreshold) {
    healthStatus = 'warning';
  }

  return {
    configuredCapacityGB: roundTo(safeCapacityGB, 4),
    configuredCapacityBytes,
    actualUsedBytes: safeUsedBytes,
    actualUsedGB,
    remainingBytes,
    remainingGB,
    overageBytes,
    overageGB,
    usagePercent,
    clampedUsagePercent,
    healthStatus,
    isExceeded: rawPercent > 100,
  };
}

module.exports = {
  BYTES_PER_KB,
  BYTES_PER_MB,
  BYTES_PER_GB,
  roundTo,
  bytesToGB,
  bytesToMB,
  gbToBytes,
  calculateCapacityMetrics,
};
