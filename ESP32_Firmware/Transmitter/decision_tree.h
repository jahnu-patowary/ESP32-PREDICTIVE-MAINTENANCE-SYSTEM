// Excerpt from project report, Listing 5.1.
// Depth-2 sensor-fusion decision tree + latched protection logic.
// This is NOT the full transmitter firmware; integrate it into your .ino.
#pragma once
#if __has_include(<Arduino.h>)
  #include <Arduino.h>
#else
  // Editor-only stubs so VS Code shows no errors.
  // The real Arduino build uses Arduino.h above.
  #define HIGH 1
  inline void digitalWrite(int, int) {}
#endif

enum MachineState {
  STATE_IDLE = 0,
  STATE_NORMAL = 1,
  STATE_ABNORMAL = 2
};

int predict_motor_state(float rms_x, float audio_rms) {
  if (rms_x <= 0.125446f) return STATE_IDLE;
  if (audio_rms <= 0.072550f) return STATE_NORMAL;
  return STATE_ABNORMAL;
}

const int   RELAY_PIN        = 26;     // Active-LOW, normally-open (NO) contacts
const float EMA_ALPHA        = 0.25f;
const float CRITICAL_HI_PCT  = 30.0f;
const int   CONFIRM_WINDOWS  = 3;

float smooth_hi = 100.0f;
int   critical_streak = 0;
bool  relay_latched_trip = false;

void update_protection_state(int pred_class, float raw_hi) {
  smooth_hi = EMA_ALPHA * raw_hi + (1.0f - EMA_ALPHA) * smooth_hi;

  if (pred_class == STATE_IDLE) {
    critical_streak = 0;
    return;  // relay disarmed during standby
  }

  if (smooth_hi <= CRITICAL_HI_PCT) {
    critical_streak++;
    if (critical_streak >= CONFIRM_WINDOWS) {
      relay_latched_trip = true;
      digitalWrite(RELAY_PIN, HIGH);  // de-energize NO relay -> cut 12V motor power
    }
  } else {
    critical_streak = 0;
  }
}