import pandas as pd
import numpy as np

# Generate synthetic demonstration data
# These are NOT original experimental sensor readings.

np.random.seed(42)

features = [
    "RMS_X", "RMS_Y", "RMS_Z",
    "Vibration_Peak_X", "Vibration_Peak_Y",
    "Vibration_Peak_Z",
    "Vibration_STD_X", "Vibration_STD_Y",
    "Vibration_STD_Z",
    "Vibration_Crest_Factor",
    "Vibration_Kurtosis",
    "Audio_RMS", "Audio_Peak", "Audio_STD",
    "Audio_Crest_Factor",
    "Audio_Spectral_Centroid"
]

def generate_samples(label, count):
    rows = []

    for _ in range(count):
        if label == "IDLE":
            rms = np.random.uniform(0.025, 0.105)
            audio = np.random.uniform(0.008, 0.045)

        elif label == "NORMAL":
            rms = np.random.uniform(0.145, 0.23)
            audio = np.random.uniform(0.025, 0.068)

        else:
            rms = np.random.uniform(0.24, 0.48)
            audio = np.random.uniform(0.078, 0.19)

        row = [
            rms,
            rms * np.random.uniform(0.65, 1.15),
            rms * np.random.uniform(0.55, 1.05),
            rms * np.random.uniform(2, 4.5),
            rms * np.random.uniform(2, 4.5),
            rms * np.random.uniform(2, 4.5),
            rms * np.random.uniform(0.75, 1.25),
            rms * np.random.uniform(0.75, 1.25),
            rms * np.random.uniform(0.75, 1.25),
            np.random.uniform(1.8, 5.5),
            np.random.uniform(2, 6),
            audio,
            audio * np.random.uniform(2, 5),
            audio * np.random.uniform(0.7, 1.2),
            np.random.uniform(2, 6),
            np.random.uniform(500, 6500)
        ]

        rows.append(row)

    df = pd.DataFrame(rows, columns=features)
    df["label"] = label

    return df


# 3,000 synthetic records
data = pd.concat([
    generate_samples("IDLE", 600),
    generate_samples("NORMAL", 1800),
    generate_samples("ABNORMAL", 600)
], ignore_index=True)

data = data.sample(frac=1, random_state=42).reset_index(drop=True)

# Five illustrative rounds
data["round"] = np.repeat([1, 2, 3, 4, 5], 600)

# Split by round
train = data[data["round"].isin([1, 2, 3])]
validation = data[data["round"] == 4]
test = data[data["round"] == 5]

# Save CSV files
data.to_csv("Dataset/synthetic_prepared_dataset_3000.csv", index=False)

train.to_csv("Dataset/train_rounds_1_3_1800.csv", index=False)

validation.to_csv("Dataset/validation_round_4_600.csv", index=False)

test.to_csv("Dataset/test_round_5_600.csv", index=False)

print("Synthetic dataset generated successfully!")
print("Total records:", len(data))
print("Training records:", len(train))
print("Validation records:", len(validation))
print("Testing records:", len(test))
print("\nClass distribution:")
print(data["label"].value_counts())