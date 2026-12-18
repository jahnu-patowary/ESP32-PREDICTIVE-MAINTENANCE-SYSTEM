// PULSE DASHBOARD APPLICATION


const byId = (id) => document.getElementById(id);


function setText(id, value) {

    const element = byId(id);

    if (element) {
        element.textContent = value;
    }

}


function clamp(value, min, max) {

    return Number.isFinite(value)
        ? Math.min(max, Math.max(min, value))
        : min;

}


// Update dashboard using telemetry data
function updateDashboard(data, demo = false) {

    const state = String(
        data.state || data.machine_state || "UNKNOWN"
    ).toUpperCase();


    const health = clamp(
        Number(data.health_index ?? 0),
        0,
        100
    );


    const severity = clamp(
        Number(data.fault_severity ?? (100 - health)),
        0,
        100
    );


    const vibration = Number(
        data.vibration_rms_g ?? data.vibration_rms ?? 0
    );


    const audio = Number(data.audio_rms ?? 0);


    const performance = clamp(
        Number(data.performance_index ?? data.rel_perf_index ?? 0),
        0,
        100
    );


    const relayTripped = Boolean(data.relay_tripped);

    const relayArmed = Boolean(data.relay_armed);


    // Machine condition
    setText("machineState", state);

    setText("nodeState", state);


    let description = "Waiting for a recognized machine state";

    if (state === "NORMAL") {
        description = "Machine operating within expected limits";
    }

    else if (state === "IDLE") {
        description = "Machine is currently idle";
    }

    else if (state === "ABNORMAL") {
        description = "Abnormal condition detected — inspect machine";
    }


    setText("stateDescription", description);


    // Status symbol
    const symbol = byId("stateSymbol");

    if (symbol) {

        symbol.textContent =
            state === "NORMAL" ? "✓" :
            state === "IDLE" ? "Ⅱ" : "!";

        symbol.style.color =
            state === "ABNORMAL"
                ? "var(--danger)"
                : "var(--accent)";
    }


    const stateValue = byId("machineState");

    if (stateValue) {

        stateValue.style.color =
            state === "ABNORMAL"
                ? "var(--danger)"
                : state === "IDLE"
                    ? "var(--warning)"
                    : "var(--accent)";
    }


    // Health Index
    setText("healthValue", `${health.toFixed(1)}%`);


    let healthLabel = "Healthy";

    if (health <= 30) {
        healthLabel = "Critical";
    }

    else if (health < 60) {
        healthLabel = "Degraded";
    }


    setText("healthLabel", healthLabel);


    const ring = byId("healthRing");

    if (ring) {
        ring.style.setProperty("--health", health);
    }


    const bar = byId("healthBar");

    if (bar) {
        bar.style.width = `${health}%`;
    }


    // Other parameters
    setText("severityValue", `${severity.toFixed(1)}%`);

    setText("vibrationValue", `${vibration.toFixed(3)} g`);

    setText("audioValue", audio.toFixed(5));

    setText("performanceValue", `${performance.toFixed(0)}%`);


    // Sensor readings
    setText("vibrationReading", `${vibration.toFixed(3)} g`);

    setText("audioReading", audio.toFixed(5));


    // Relay status
    setText(
        "relayStatus",
        relayTripped
            ? "TRIPPED"
            : relayArmed
                ? "ARMED"
                : "DISARMED"
    );


    // Connection status
    setText(
        "modePill",
        demo ? "DEMO DATA" : "LIVE TELEMETRY"
    );


    setText(
        "lastUpdated",
        `Updated ${new Date(
            data.timestamp || Date.now()
        ).toLocaleTimeString()}`
    );


    setText(
        "connectionText",
        demo ? "Demo mode" : "Connected"
    );


    const dot = byId("connectionDot");

    if (dot) {
        dot.style.background = demo
            ? "var(--warning)"
            : "var(--accent)";
    }

}


// Retrieve telemetry periodically
async function refreshTelemetry() {

    try {

        const data = await fetchTelemetry();

        updateDashboard(
            data,
            PULSE_CONFIG.demoMode
        );

    }

    catch (error) {

        setText("connectionText", "Connection error");

        setText("lastUpdated", error.message);

        const dot = byId("connectionDot");

        if (dot) {
            dot.style.background = "var(--danger)";
        }

        console.error("PULSE telemetry:", error);

    }

}


// Initialize dashboard
document.addEventListener("DOMContentLoaded", () => {

    refreshTelemetry();

    window.setInterval(
        refreshTelemetry,
        PULSE_CONFIG.pollIntervalMs
    );

});