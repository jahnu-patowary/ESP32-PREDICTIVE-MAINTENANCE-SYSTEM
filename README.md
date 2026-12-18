# ESP32-Predictive-Maintenance

AI-based predictive maintenance system using ESP32, sensor fusion, TinyML and CAN communication.

**TinyML-Based Predictive Maintenance System Using ESP32, Sensor Fusion and CAN Communication**
B.Tech Final Year Project, Department of Electronics and Telecommunication Engineering, Assam Engineering College, Guwahati.

## Team
- Deepjyoti Dutta
- Dipjyoti Bhuyan
- Jahnu Patowary
- Pragyanbrat Kalita
- Princhi Kashyap

**Guides:** Niranjan Jyoti Borah, Swapna Bharali (Assistant Professors, Dept. of ETE)

## Overview
Two ESP32 nodes monitor the health of a 12V DC motor using vibration (ADXL345) and acoustic (INMP441) sensing. A TinyML decision tree classifies the motor state on-device. Motor protection is **autonomous** and does not depend on internet connectivity.

## System Architecture
```
Transmitter ESP32 --CAN--> Receiver ESP32 --UART--> Python Gateway --HTTPS--> PULSE Dashboard (Vercel)
```

- **Transmitter ESP32:** ADXL345 + INMP441 acquisition, 16-feature DSP, decision tree inference, Health Index and fault severity, latched relay protection, 16x2 LCD, CAN telemetry.
- **Receiver ESP32:** receives CAN frames, forwards over UART (115200 baud).
- **Python gateway:** reads serial telemetry, sends authenticated HTTPS updates, relays Arm/Stop/Reset commands.
- **PULSE dashboard:** web dashboard showing motor health, with remote Arm, Stop and Reset.

## Hardware
- 2x ESP32 DevKit
- ADXL345 3-axis accelerometer (+/-4g, ~407.7 Hz via I2C FIFO)
- INMP441 I2S MEMS microphone (16 kHz, 24-bit PCM)
- 2x SN65HVD230 CAN transceivers (120 ohm termination)
- 16x2 I2C LCD (address 0x27)
- 5V optocoupled relay (active-LOW, normally-open contacts used)
- LM2596 buck converter (12V to 5V)
- 2x interchangeable 12V DC motors (RS-555 series)

### Transmitter pin map
| Peripheral | ESP32 GPIO |
|---|---|
| ADXL345 SDA / SCL | 21 / 22 |
| LCD SDA / SCL (shared I2C) | 21 / 22 |
| INMP441 SCK / WS / SD | 14 / 15 / 32 |
| CAN (TWAI) TX / RX | 5 / 4 |
| Relay IN | 26 |

## Dataset
- 3,000 feature vectors, 3 classes (IDLE, NORMAL, ABNORMAL), balanced (1,000 each)
- 30 sessions in 5 collection rounds; split by round to avoid leakage

| Split | Rounds | Vectors |
|---|---|---|
| Train | 1-3 | 1,800 |
| Validation | 4 | 600 |
| Test | 5 | 600 |

- Non-overlapping 2-second windows; accelerometer ~407.7 Hz; audio 16 kHz 24-bit
- 16 features (10 vibration + 6 acoustic), Hann window + FFT (512-pt vibration, 1024-pt audio)

## Machine Learning
- 21 configurations benchmarked (7 algorithms x 3 modalities)
- Selected model: **5-node depth-2 sensor-fusion decision tree (DT_d2_l5)** using `RMS_X` and `Audio_RMS`

```cpp
int predict_motor_state(float rms_x, float audio_rms) {
    if (rms_x <= 0.125446f) return STATE_IDLE;
    if (audio_rms <= 0.072550f) return STATE_NORMAL;
    return STATE_ABNORMAL;
}
```

| Metric (Round 5) | Decision Tree | Sensor-Fusion ANN |
|---|---|---|
| Accuracy | 100% (600/600) | 94.67% (568/600) |
| Macro F1 | 1.000 | 0.946 |
| Abnormal recall | 100% | 84% |
| Inference time | ~9-11 us | higher |
| Firmware size | ~329.3 KiB (full firmware) | needs ML runtime |

## Health Monitoring and Protection
- Health Index smoothed with EMA (alpha = 0.25); Fault Severity = 100 - HI
- Critical threshold: HI <= 30% for 3 consecutive 2-second windows
- Relay trip is **latched**; cleared locally or by an authenticated remote reset
- RUL (remaining useful life) is **experimental** and not validated on run-to-failure data

## CAN Telemetry Frame (8 bytes)
| Byte | Description |
|---|---|
| 0 | Node state and relay flags |
| 1 | Health Index (0-100) |
| 2 | Fault severity (100 - HI) |
| 3 | Reliability / performance index |
| 4-5 | Vibration RMS x 1000 |
| 6-7 | Audio RMS x 10000 |

## Limitations
- The dataset was collected with only **two physical motors**, so motor identity and condition may be confounded. The 100% test accuracy must **not** be taken as proof of general industrial performance.
- Further validation is needed with more motors, fault types, speeds and loads.
- RUL estimation is experimental.

## Repository Structure
```
Dataset/              Prepared dataset and model comparison files
Machine_Learning/     Selected model details and results
ESP32_Firmware/       Transmitter and Receiver firmware
Python_Gateway/       Serial-to-HTTPS gateway
Dashboard/            PULSE web dashboard
Documentation/        Project report
```

## Security
No credentials are stored in this repository. Copy `Python_Gateway/.env.example` to `.env` and fill in your own values. Never commit `.env`, Wi-Fi credentials, API keys or `RELAY_CONTROL_TOKEN`.

## Future Work
RPM and current sensing, more motors and fault types, validated run-to-failure RUL, improved CAN reliability, multi-node scaling.