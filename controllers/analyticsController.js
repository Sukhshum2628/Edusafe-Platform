const DrillEvent = require('../models/DrillEvent');
const DrillRun = require('../models/DrillRun');

/**
 * Aggregates high-risk events for heatmap visualization
 * Risk factors:
 * - 'error': Failed sensor checks (moved during earthquake, etc.)
 * - 'run.canceled': Student panicked/canceled
 * - 'step.completed' with high latency (optional future enhancement)
 */
exports.getRiskHeatmapData = async (req, res) => {
    try {
        const { drillId } = req.query;
        const filter = {
            type: { $in: ['error', 'run.canceled'] }
        };

        // Filter by specific drill if requested
        if (drillId) {
            // First find all runs for this drill
            const runs = await DrillRun.find({ drillId }).select('_id');
            filter.runId = { $in: runs.map(r => r._id) };
        }

        const events = await DrillEvent.find(filter)
            .select('client type payload userId ts')
            .lean();

        const points = events
            .filter(e => e.client && e.client.location && e.client.location.coords)
            .map(e => {
                const { latitude, longitude } = e.client.location.coords;
                // Intensity: Errors = 1.0 (High Risk), Canceled = 0.8
                const intensity = e.type === 'error' ? 1.0 : 0.8;

                return {
                    lat: latitude,
                    lng: longitude,
                    intensity,
                    reason: e.payload?.message || e.type,
                    ts: e.ts
                };
            });

        return res.json({ ok: true, points });
    } catch (e) {
        console.error("Heatmap data aggregation failed:", e);
        return res.status(500).json({ error: "Failed to generate heatmap data" });
    }
};
