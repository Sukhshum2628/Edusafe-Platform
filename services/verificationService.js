/**
 * VerificationService.js
 * Senior Engineering Upgrade: Robust, Explainable, Session-Based Verification
 */

/**
 * HELPER: Calculates Root Mean Square (RMS) "Energy" of a vector set.
 * Standard deviation from 0. Used to detect impacts.
 */
function calculateRMS(samples) {
    if (!samples || samples.length === 0) return 0;
    const sumSquares = samples.reduce((acc, s) => {
        const mag = Math.sqrt(s.x ** 2 + s.y ** 2 + s.z ** 2);
        return acc + (mag ** 2);
    }, 0);
    return Math.sqrt(sumSquares / samples.length);
}

/**
 * HELPER: Sliding Window Maximum Energy Search.
 * Returns the highest RMS value found in any window of `windowSize` duration.
 */
function getMaxEnergyWindow(history, windowSize) {
    let maxRMS = 0;
    let impactIndex = -1;

    // limit loop to avoid out of bounds
    for (let i = 0; i <= history.length - windowSize; i++) {
        const window = history.slice(i, i + windowSize);
        const rms = calculateRMS(window);
        if (rms > maxRMS) {
            maxRMS = rms;
            impactIndex = i + windowSize; // mark end of window
        }
    }
    return { maxRMS, impactIndex };
}

/**
 * HELPER: Calculates Stability (Variance from 1.0G).
 * Used to verify "Hold" phase.
 */
function calculateStability(samples) {
    if (!samples || samples.length === 0) return 999; // unstable
    const sumDeviations = samples.reduce((acc, s) => {
        const mag = Math.sqrt(s.x ** 2 + s.y ** 2 + s.z ** 2);
        return acc + Math.abs(mag - 1.0);
    }, 0);
    return sumDeviations / samples.length;
}

/**
 * Verifies "Drop, Cover, Hold" logic using RMS/Energy.
 */
exports.verifyMotionPattern = (history, config = {}) => {
    // 1. SAFE DEFAULTS (Defensible parameters)
    const IMPACT_THRESHOLD_G = config.impactThreshold || 1.5;
    const QUIET_VARIANCE_LIMIT = config.quietThreshold || 0.4;
    const REQUIRED_QUIET_MS = config.quietDuration || 1500;

    // 2. DATA HEALTH
    if (!Array.isArray(history) || history.length < 5) {
        return {
            verdict: "FAIL",
            confidence_score: 0.0,
            reason_code: "DATA_INSUFFICIENT",
            human_readable: "Insufficient sensor data.",
            diagnostics: { count: history ? history.length : 0 }
        };
    }

    // 3. PHASE 1: IMPACT
    // Assume 10Hz sampling (100ms per sample). Window 5 = 500ms.
    const WIN_SIZE = 5;
    const { maxRMS, impactIndex } = getMaxEnergyWindow(history, WIN_SIZE);

    if (maxRMS < IMPACT_THRESHOLD_G) {
        return {
            verdict: "FAIL",
            confidence_score: parseFloat((maxRMS / IMPACT_THRESHOLD_G).toFixed(2)),
            reason_code: "MOTION_NO_IMPACT",
            human_readable: "No significant drop impact detected.",
            diagnostics: { peak_rms: maxRMS.toFixed(2), required: IMPACT_THRESHOLD_G }
        };
    }

    // 4. PHASE 2: QUIET PERIOD (HOLD)
    const quietSamples = history.slice(impactIndex);
    const durationMs = quietSamples.length * 100; // approx

    if (durationMs < REQUIRED_QUIET_MS) {
        return {
            verdict: "FAIL",
            confidence_score: 0.5,
            reason_code: "MOTION_HOLD_TOO_SHORT",
            human_readable: "Hold duration too short.",
            diagnostics: { duration_ms: durationMs, required: REQUIRED_QUIET_MS }
        };
    }

    // 5. PHASE 3: STABILITY
    const stability = calculateStability(quietSamples);
    if (stability > QUIET_VARIANCE_LIMIT) {
        return {
            verdict: "FAIL",
            confidence_score: 0.6,
            reason_code: "MOTION_UNSTABLE_HOLD",
            human_readable: "Too much movement during Hold.",
            diagnostics: { stability: stability.toFixed(2), limit: QUIET_VARIANCE_LIMIT }
        };
    }

    // 6. SUCCESS
    return {
        verdict: "PASS",
        confidence_score: 0.95,
        reason_code: "MOTION_VERIFIED",
        human_readable: "Perfect Drop & Hold detected.",
        diagnostics: {
            peak_rms: maxRMS.toFixed(2),
            stability: stability.toFixed(2),
            duration_ms: durationMs
        }
    };
};

// Re-export helpers for testing (if needed, but verifyMotionPattern is the public API)
// We keep verifyingDisplacement simple for now as per instructions unless asked to refactor
exports.verifyDisplacement = (startLoc, endLoc, config = {}) => {
    // ... [Same refined logic as before] ...
    const MIN_DIST_METERS = config.minDistance || 10;
    const MAX_SPEED_MPS = config.maxSpeed || 8.0;

    if (!startLoc || !endLoc || !startLoc.latitude) return { verdict: "FAIL", reason_code: "GPS_MISSING" };

    const R = 6371e3;
    const φ1 = startLoc.latitude * Math.PI / 180;
    const φ2 = endLoc.latitude * Math.PI / 180;
    const Δφ = (endLoc.latitude - startLoc.latitude) * Math.PI / 180;
    const Δλ = (endLoc.longitude - startLoc.longitude) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const dist = R * c;

    if (dist < MIN_DIST_METERS) {
        return {
            verdict: "FAIL",
            confidence_score: parseFloat((dist / MIN_DIST_METERS).toFixed(2)),
            reason_code: "GPS_INSUFFICIENT_DISTANCE",
            human_readable: `Moved only ${dist.toFixed(1)}m.`,
            diagnostics: { dist, required: MIN_DIST_METERS }
        };
    }

    // Speed check
    const t1 = startLoc.timestamp ? new Date(startLoc.timestamp) : new Date();
    const t2 = endLoc.timestamp ? new Date(endLoc.timestamp) : new Date();
    const timeDiff = Math.abs((t2 - t1) / 1000); // seconds
    let speed = 0;

    if (timeDiff > 1.0) {
        speed = dist / timeDiff;
        if (speed > MAX_SPEED_MPS) {
            return {
                verdict: "FAIL",
                confidence_score: 0.1,
                reason_code: "GPS_IMPOSSIBLE_SPEED",
                human_readable: "Speed too high (Possible Spoofing).",
                diagnostics: { speed, limit: MAX_SPEED_MPS }
            };
        }
    }

    return {
        verdict: "PASS",
        confidence_score: 0.9,
        reason_code: "GPS_VERIFIED",
        human_readable: "Evacuation Verified.",
        diagnostics: { dist, speed }
    };
};
