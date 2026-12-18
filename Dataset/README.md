Dataset – TinyML-Based Predictive Maintenance System

1. Overview

This folder contains the datasets used for training, validation, testing, and comparison of machine learning models for the project TinyML-Based Predictive Maintenance System Using ESP32, Sensor Fusion and CAN Communication.

The dataset combines vibration and acoustic sensor features to identify the operating condition of a motor.

2. Dataset Description

The prepared dataset contains 3,000 feature vectors divided into three operating-condition classes:

- IDLE: Motor is not operating.
- NORMAL: Motor is operating under normal conditions.
- ABNORMAL: Motor exhibits abnormal operating behaviour.

3. Dataset Split

The dataset was collected across five rounds.

Dataset| Collection round| Samples
Training| Rounds 1–3| 1,800
Validation| Round 4| 600
Testing| Round 5| 600
Total| 5 rounds| 3,000

4. Sensor Data and Feature Extraction

The project uses two sensors:

- ADXL345: Vibration measurement.
- INMP441: Acoustic/audio measurement.

Sensor signals are divided into non-overlapping windows of 2 seconds. Features are extracted from vibration and acoustic signals using time-domain and frequency-domain processing.

The prepared dataset contains 16 extracted features, including vibration and audio characteristics.

5. Model Development

The prepared dataset was used to train and evaluate multiple machine learning algorithms under different sensor-input configurations.

A total of 21 model configurations were compared.

The selected model is a five-node, depth-2 Sensor Fusion Decision Tree ("DT_d2_l5"), using:

- Vibration RMS (X-axis)
- Audio RMS

6. Dataset Usage

The dataset supports:

1. Machine learning model training.
2. Model validation and performance comparison.
3. Final model testing.
4. Selection of a lightweight model for ESP32 deployment.

7. Folder Contents

Place the original dataset and model-comparison files in the following folders:

Dataset/
│
├── README.md
│
├── Step_07_Prepared_Dataset/
│   └── Original prepared dataset files
│
└── Step_08_Model_Comparison/
    └── Model comparison results

8. Important Note

The dataset and evaluation results represent the experimental conditions used in this project. The reported model performance should not be interpreted as proof of generalisation to all industrial motors or operating environments.