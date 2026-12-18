/*
 * PULSE TELEMETRY ADAPTER
 *
 * Demo mode is enabled initially.
 * Replace the endpoint with your actual backend endpoint
 * after checking your Python gateway and API implementation.
 *
 * Never put API secrets or control tokens in frontend JavaScript.
 */

const PULSE_CONFIG = {
    demoMode: true,

    telemetryEndpoint: "/api/telemetry",

    controlEndpoint: "/api/control",

    pollIntervalMs: 3000
};


// Fetch machine telemetry
async function fetchTelemetry() {

    // Demonstration data
    if (PULSE_CONFIG.demoMode) {

        return {
            state: "NORMAL",

            health_index: 98.6,

            fault_severity: 1.4,

            vibration_rms_g: 0.082,

            audio_rms: 0.041,

            performance_index: 98,

            relay_armed: true,

            relay_tripped: false,

            timestamp: new Date().toISOString()
        };
    }

    // Live backend request
    const response = await fetch(
        PULSE_CONFIG.telemetryEndpoint,
        {
            method: "GET",

            headers: {
                "Accept": "application/json"
            },

            cache: "no-store"
        }
    );

    if (!response.ok) {
        throw new Error(
            `Telemetry request failed: HTTP ${response.status}`
        );
    }

    return response.json();
}


// Motor command placeholder
// Do not enable until authenticated backend is implemented.
async function sendMotorCommand(command) {

    throw new Error(
        `Motor command "${command}" is not enabled. ` +
        "Connect and verify the authenticated backend first."
    );

}