import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score
from sklearn.preprocessing import LabelEncoder
import pickle
import os

SYMPTOMS_LIST = [
    'chest_pain', 'shortness_of_breath', 'high_fever', 'cough',
    'headache', 'dizziness', 'nausea', 'fatigue', 'body_ache',
    'sore_throat', 'runny_nose', 'abdominal_pain', 'blurred_vision',
    'numbness', 'rapid_heartbeat', 'sweating', 'confusion',
    'vomiting', 'rash', 'joint_pain'
]

DISEASES = [
    'Heart Attack', 'Stroke', 'Pneumonia', 'Diabetes Crisis',
    'Hypertensive Crisis', 'Common Cold', 'Flu', 'Gastritis',
    'Migraine', 'Allergic Reaction'
]

RISK_MAPPING = {
    'Heart Attack': 0.95, 'Stroke': 0.93, 'Pneumonia': 0.7,
    'Diabetes Crisis': 0.8, 'Hypertensive Crisis': 0.85,
    'Common Cold': 0.15, 'Flu': 0.3, 'Gastritis': 0.35,
    'Migraine': 0.25, 'Allergic Reaction': 0.5
}

TRIAGE_THRESHOLDS = {'Emergency': 0.7, 'Urgent': 0.4}


def generate_synthetic_data(n_samples=5000):
    np.random.seed(42)
    X, y = [], []

    disease_symptoms = {
        'Heart Attack': ['chest_pain', 'shortness_of_breath', 'sweating', 'nausea', 'rapid_heartbeat'],
        'Stroke': ['headache', 'dizziness', 'numbness', 'confusion', 'blurred_vision'],
        'Pneumonia': ['cough', 'high_fever', 'shortness_of_breath', 'chest_pain', 'fatigue'],
        'Diabetes Crisis': ['fatigue', 'blurred_vision', 'nausea', 'confusion', 'rapid_heartbeat'],
        'Hypertensive Crisis': ['headache', 'chest_pain', 'blurred_vision', 'shortness_of_breath', 'dizziness'],
        'Common Cold': ['runny_nose', 'sore_throat', 'cough', 'headache', 'body_ache'],
        'Flu': ['high_fever', 'body_ache', 'fatigue', 'cough', 'headache'],
        'Gastritis': ['abdominal_pain', 'nausea', 'vomiting', 'fatigue', 'body_ache'],
        'Migraine': ['headache', 'nausea', 'blurred_vision', 'dizziness', 'fatigue'],
        'Allergic Reaction': ['rash', 'shortness_of_breath', 'nausea', 'dizziness', 'fatigue']
    }

    vital_ranges = {
        'Heart Attack':         {'hr': (110, 20), 'bps': (160, 20), 'bpd': (95, 10), 'temp': (37.2, 0.5), 'spo2': (93, 3), 'age': (40, 85)},
        'Stroke':               {'hr': (90, 15),  'bps': (170, 25), 'bpd': (100, 12), 'temp': (37.0, 0.5), 'spo2': (95, 2), 'age': (45, 85)},
        'Pneumonia':            {'hr': (95, 15),  'bps': (125, 15), 'bpd': (80, 10),  'temp': (39.0, 0.8), 'spo2': (92, 3), 'age': (18, 85)},
        'Diabetes Crisis':      {'hr': (100, 15), 'bps': (130, 15), 'bpd': (85, 10),  'temp': (37.0, 0.5), 'spo2': (96, 2), 'age': (30, 80)},
        'Hypertensive Crisis':  {'hr': (85, 10),  'bps': (190, 15), 'bpd': (120, 10), 'temp': (37.0, 0.3), 'spo2': (96, 2), 'age': (35, 80)},
        'Common Cold':          {'hr': (75, 10),  'bps': (120, 10), 'bpd': (80, 8),   'temp': (37.5, 0.3), 'spo2': (97, 1), 'age': (18, 70)},
        'Flu':                  {'hr': (85, 12),  'bps': (118, 10), 'bpd': (78, 8),   'temp': (38.5, 0.5), 'spo2': (96, 2), 'age': (18, 70)},
        'Gastritis':            {'hr': (78, 10),  'bps': (122, 10), 'bpd': (80, 8),   'temp': (37.2, 0.3), 'spo2': (97, 1), 'age': (18, 65)},
        'Migraine':             {'hr': (72, 8),   'bps': (125, 12), 'bpd': (82, 8),   'temp': (37.0, 0.3), 'spo2': (98, 1), 'age': (18, 60)},
        'Allergic Reaction':    {'hr': (90, 15),  'bps': (115, 15), 'bpd': (75, 10),  'temp': (37.3, 0.4), 'spo2': (95, 3), 'age': (18, 70)},
    }

    for _ in range(n_samples):
        disease_idx = np.random.randint(0, len(DISEASES))
        disease = DISEASES[disease_idx]
        symptoms = np.zeros(len(SYMPTOMS_LIST))

        # Set disease-specific symptoms with high probability
        for s in disease_symptoms[disease]:
            if s in SYMPTOMS_LIST:
                symptoms[SYMPTOMS_LIST.index(s)] = np.random.choice([0, 1], p=[0.1, 0.9])

        # Add random noise symptoms
        noise_count = np.random.randint(0, 3)
        for idx in np.random.choice(len(SYMPTOMS_LIST), noise_count, replace=False):
            symptoms[idx] = np.random.choice([0, 1], p=[0.7, 0.3])

        # Generate vitals from disease-specific ranges
        vr = vital_ranges[disease]
        heart_rate = np.random.normal(*vr['hr'])
        bp_systolic = np.random.normal(*vr['bps'])
        bp_diastolic = np.random.normal(*vr['bpd'])
        temperature = np.random.normal(*vr['temp'])
        spo2 = np.clip(np.random.normal(*vr['spo2']), 70, 100)
        age = np.random.randint(*vr['age'])

        features = np.concatenate([symptoms, [heart_rate, bp_systolic, bp_diastolic, temperature, spo2, age]])
        X.append(features)
        y.append(disease_idx)

    return np.array(X), np.array(y)


def train_and_save():
    X, y = generate_synthetic_data(5000)

    # Random Forest with 100 estimators — much better than single Decision Tree
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X, y)

    # Cross-validation accuracy
    cv_scores = cross_val_score(model, X, y, cv=5, scoring='accuracy')

    model_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(model_dir, 'disease_model.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)

    print(f"Model trained and saved to {model_path}")
    print(f"Training accuracy: {model.score(X, y):.4f}")
    print(f"Cross-validation: {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")
    return model


def load_model():
    model_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(model_dir, 'disease_model.pkl')
    if not os.path.exists(model_path):
        print("No saved model found. Training new model...")
        return train_and_save()
    with open(model_path, 'rb') as f:
        return pickle.load(f)


def predict(symptoms, heart_rate, bp_systolic, bp_diastolic, temperature, spo2, age):
    model = load_model()

    symptom_vector = np.zeros(len(SYMPTOMS_LIST))
    for s in symptoms:
        if s in SYMPTOMS_LIST:
            symptom_vector[SYMPTOMS_LIST.index(s)] = 1

    features = np.concatenate([
        symptom_vector,
        [heart_rate, bp_systolic, bp_diastolic, temperature, spo2, age]
    ]).reshape(1, -1)

    prediction_idx = model.predict(features)[0]
    probabilities = model.predict_proba(features)[0]
    disease = DISEASES[prediction_idx]
    confidence = float(probabilities[prediction_idx])

    base_risk = RISK_MAPPING[disease]
    vital_risk = 0
    if heart_rate > 100: vital_risk += 0.1
    if bp_systolic > 140: vital_risk += 0.1
    if temperature > 38.5: vital_risk += 0.05
    if spo2 < 94: vital_risk += 0.15
    risk_score = min(1.0, base_risk * 0.7 + vital_risk + confidence * 0.2)

    if risk_score >= TRIAGE_THRESHOLDS['Emergency']:
        risk_level = 'Emergency'
    elif risk_score >= TRIAGE_THRESHOLDS['Urgent']:
        risk_level = 'Urgent'
    else:
        risk_level = 'Routine'

    feature_names = SYMPTOMS_LIST + ['heart_rate', 'bp_systolic', 'bp_diastolic', 'temperature', 'spo2', 'age']
    importances = model.feature_importances_
    explanation = []
    for i, imp in enumerate(importances):
        if imp > 0.01:
            explanation.append({
                'feature': feature_names[i],
                'importance': round(float(imp), 4),
                'value': float(features[0][i])
            })
    explanation.sort(key=lambda x: x['importance'], reverse=True)

    return {
        'prediction': disease,
        'confidence': round(confidence, 4),
        'risk_score': round(risk_score, 4),
        'risk_level': risk_level,
        'explanation': explanation[:10],
        'all_probabilities': {DISEASES[i]: round(float(p), 4) for i, p in enumerate(probabilities)}
    }


if __name__ == '__main__':
    train_and_save()
