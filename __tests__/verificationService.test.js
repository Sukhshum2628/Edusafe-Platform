const { verifyMotionPattern } = require('../services/verificationService');
const validDrop = require('./fixtures/motion_valid_drop_hold.json');
const bump = require('./fixtures/motion_table_bump.json');

describe('Senior Sensor Verification Logic', () => {

    test('PASSED: Detects valid Drop-Cover-Hold with RMS analysis', () => {
        const result = verifyMotionPattern(validDrop);

        if (result.verdict !== 'PASS') console.log("DEBUG FAILURE:", JSON.stringify(result, null, 2));

        // Assert Verdict
        expect(result.verdict).toBe('PASS');

        // Assert Confidences
        expect(result.confidence_score).toBeGreaterThan(0.9);

        // Assert Reason Code
        expect(result.reason_code).toBe('MOTION_VERIFIED');

        // Assert Diagnostics exist
        expect(result.diagnostics).toHaveProperty('peak_rms');
        expect(result.diagnostics).toHaveProperty('stability');
    });

    test('FAILED: Rejects transient table bump (High G, Low Duration)', () => {
        const result = verifyMotionPattern(bump);

        // Assert Verdict
        expect(result.verdict).toBe('FAIL');

        // Why? It might fail on NO_IMPACT (if smoothed RMS is low) or HOLD_TOO_SHORT
        const acceptedFailures = ['MOTION_NO_IMPACT', 'MOTION_HOLD_TOO_SHORT'];
        expect(acceptedFailures).toContain(result.reason_code);

        // Assert low confidence
        expect(result.confidence_score).toBeLessThan(0.8);
    });

    test('FAILED: Rejects empty or insufficient data', () => {
        const result = verifyMotionPattern([]);
        expect(result.verdict).toBe('FAIL');
        expect(result.reason_code).toBe('DATA_INSUFFICIENT');
    });

});
