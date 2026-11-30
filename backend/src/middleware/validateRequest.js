function validateCapacityUpdate(req, res, next) {
  const { totalCapacityGB } = req.body || {};
  const parsed = Number(totalCapacityGB);

  if (totalCapacityGB === undefined || totalCapacityGB === null || totalCapacityGB === '') {
    return res.status(400).json({
      success: false,
      error: 'totalCapacityGB is required.',
    });
  }

  if (!Number.isFinite(parsed) || parsed < 0.01 || parsed > 1000000) {
    return res.status(400).json({
      success: false,
      error: 'totalCapacityGB must be a valid number between 0.01 GB and 1,000,000 GB.',
    });
  }

  req.body.totalCapacityGB = parsed;
  return next();
}

function validateConfigUpdate(req, res, next) {
  const body = req.body || {};

  if (body.totalCapacityGB !== undefined) {
    const capacity = Number(body.totalCapacityGB);
    if (!Number.isFinite(capacity) || capacity < 0.01 || capacity > 1000000) {
      return res.status(400).json({
        success: false,
        error: 'totalCapacityGB must be between 0.01 and 1,000,000.',
      });
    }
    body.totalCapacityGB = capacity;
  }

  if (body.refreshIntervalSeconds !== undefined) {
    const interval = Number(body.refreshIntervalSeconds);
    if (!Number.isFinite(interval) || interval < 5 || interval > 3600) {
      return res.status(400).json({
        success: false,
        error: 'refreshIntervalSeconds must be between 5 and 3600 seconds.',
      });
    }
    body.refreshIntervalSeconds = Math.round(interval);
  }

  if (body.warningThresholdPercent !== undefined) {
    const warn = Number(body.warningThresholdPercent);
    if (!Number.isFinite(warn) || warn < 1 || warn > 98) {
      return res.status(400).json({
        success: false,
        error: 'warningThresholdPercent must be between 1 and 98.',
      });
    }
    body.warningThresholdPercent = Math.round(warn);
  }

  if (body.criticalThresholdPercent !== undefined) {
    const crit = Number(body.criticalThresholdPercent);
    if (!Number.isFinite(crit) || crit < 2 || crit > 100) {
      return res.status(400).json({
        success: false,
        error: 'criticalThresholdPercent must be between 2 and 100.',
      });
    }
    body.criticalThresholdPercent = Math.round(crit);
  }

  if (body.publicShare !== undefined) {
    if (typeof body.publicShare !== 'object' || body.publicShare === null) {
      return res.status(400).json({
        success: false,
        error: 'publicShare must be an object.',
      });
    }

    const allowedShareKeys = [
      'enabled',
      'displayTitle',
      'showDatabaseName',
      'showCollectionBreakdown',
      'showDocumentCounts',
      'showIndexStorage',
      'showStorageCharts',
    ];
    const sanitizedShare = {};
    for (const key of allowedShareKeys) {
      if (body.publicShare[key] !== undefined) {
        if (key === 'displayTitle') {
          const title = String(body.publicShare[key]).trim().slice(0, 120);
          sanitizedShare.displayTitle = title || 'MongoDB Storage Analytics';
        } else {
          sanitizedShare[key] = Boolean(body.publicShare[key]);
        }
      }
    }
    body.publicShare = sanitizedShare;
  }

  return next();
}

function validatePublicTokenParam(req, res, next) {
  const { token } = req.params;
  if (!token || !/^[a-f0-9]{16,128}$/i.test(token)) {
    return res.status(404).json({
      success: false,
      error: 'Public dashboard link is invalid or has been revoked.',
    });
  }
  return next();
}

module.exports = {
  validateCapacityUpdate,
  validateConfigUpdate,
  validatePublicTokenParam,
};
