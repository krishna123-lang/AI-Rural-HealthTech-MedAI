"""
Diagnosis Explainer — Generates human-readable explanations for AI predictions.
Uses template-based generation with medical knowledge — no external API keys.
"""

DISEASE_INFO = {
    'Heart Attack': {
        'description': 'A heart attack (myocardial infarction) occurs when blood flow to the heart muscle is blocked, usually by a blood clot.',
        'key_symptoms': ['chest pain', 'shortness of breath', 'sweating', 'rapid heartbeat'],
        'action': 'Call emergency services immediately. Chew an aspirin if available. Do not exert yourself.',
        'severity': 'CRITICAL',
        'department': 'Cardiology / Emergency Medicine'
    },
    'Stroke': {
        'description': 'A stroke occurs when blood supply to part of the brain is interrupted, causing brain cells to die.',
        'key_symptoms': ['numbness', 'confusion', 'headache', 'dizziness', 'blurred vision'],
        'action': 'Use F.A.S.T. method: Face drooping, Arm weakness, Speech difficulty, Time to call emergency.',
        'severity': 'CRITICAL',
        'department': 'Neurology / Emergency Medicine'
    },
    'Pneumonia': {
        'description': 'Pneumonia is an infection that inflames the air sacs in the lungs, which may fill with fluid.',
        'key_symptoms': ['cough', 'high fever', 'shortness of breath', 'chest pain'],
        'action': 'Seek medical attention promptly. Antibiotics may be needed. Rest and stay hydrated.',
        'severity': 'HIGH',
        'department': 'Pulmonology'
    },
    'Diabetes Crisis': {
        'description': 'A diabetic emergency occurs when blood sugar levels become dangerously high or low.',
        'key_symptoms': ['fatigue', 'confusion', 'rapid heartbeat', 'blurred vision'],
        'action': 'Check blood sugar immediately. If hypoglycemic, consume sugar. Seek medical help.',
        'severity': 'HIGH',
        'department': 'Endocrinology'
    },
    'Hypertensive Crisis': {
        'description': 'A hypertensive crisis is a severe increase in blood pressure that can lead to organ damage.',
        'key_symptoms': ['severe headache', 'chest pain', 'blurred vision', 'shortness of breath'],
        'action': 'Go to emergency room immediately. Do not take extra blood pressure medication without guidance.',
        'severity': 'HIGH',
        'department': 'Cardiology / Internal Medicine'
    },
    'Common Cold': {
        'description': 'The common cold is a viral infection of the upper respiratory tract.',
        'key_symptoms': ['runny nose', 'sore throat', 'cough', 'mild headache'],
        'action': 'Rest, drink plenty of fluids, and take over-the-counter medications for symptom relief.',
        'severity': 'LOW',
        'department': 'General Medicine'
    },
    'Flu': {
        'description': 'Influenza (flu) is a respiratory illness caused by influenza viruses.',
        'key_symptoms': ['high fever', 'body ache', 'fatigue', 'cough'],
        'action': 'Rest and hydrate. Antiviral medication may help if started within 48 hours.',
        'severity': 'MODERATE',
        'department': 'General Medicine'
    },
    'Gastritis': {
        'description': 'Gastritis is inflammation of the stomach lining, often causing pain and discomfort.',
        'key_symptoms': ['abdominal pain', 'nausea', 'vomiting'],
        'action': 'Avoid spicy/acidic foods. Take antacids. See a doctor if symptoms persist.',
        'severity': 'MODERATE',
        'department': 'Gastroenterology'
    },
    'Migraine': {
        'description': 'Migraine is a neurological condition causing intense headaches, often with sensitivity to light and sound.',
        'key_symptoms': ['severe headache', 'nausea', 'blurred vision', 'light sensitivity'],
        'action': 'Rest in a dark, quiet room. Take prescribed migraine medication. Stay hydrated.',
        'severity': 'MODERATE',
        'department': 'Neurology'
    },
    'Allergic Reaction': {
        'description': 'An allergic reaction occurs when the immune system overreacts to a substance.',
        'key_symptoms': ['rash', 'shortness of breath', 'swelling', 'dizziness'],
        'action': 'Take antihistamines. If breathing difficulty occurs, use epinephrine and call emergency.',
        'severity': 'MODERATE to HIGH',
        'department': 'Allergy & Immunology'
    }
}


def generate_explanation(prediction, symptoms, risk_score, confidence, risk_level, explanation_data=None):
    """
    Generate a comprehensive human-readable medical explanation.
    """
    info = DISEASE_INFO.get(prediction, {
        'description': f'{prediction} has been identified based on the symptoms provided.',
        'key_symptoms': symptoms[:4],
        'action': 'Please consult a medical professional for proper diagnosis and treatment.',
        'severity': 'UNKNOWN',
        'department': 'General Medicine'
    })

    risk_percent = round(risk_score * 100)
    conf_percent = round(confidence * 100)

    # Build symptom narrative
    symptom_names = [s.replace('_', ' ') for s in symptoms]
    if len(symptom_names) > 2:
        symptom_text = ', '.join(symptom_names[:-1]) + f', and {symptom_names[-1]}'
    elif len(symptom_names) == 2:
        symptom_text = ' and '.join(symptom_names)
    else:
        symptom_text = symptom_names[0] if symptom_names else 'the reported symptoms'

    # Risk context
    if risk_level == 'Emergency':
        risk_context = '⚠️ This is classified as an EMERGENCY case requiring immediate medical intervention.'
        urgency = 'IMMEDIATE — Do not delay medical care.'
    elif risk_level == 'Urgent':
        risk_context = '⚡ This case is classified as URGENT. Please seek medical attention as soon as possible.'
        urgency = 'Within 1-2 hours.'
    else:
        risk_context = 'This assessment indicates a routine medical case. Schedule a consultation when convenient.'
        urgency = 'Non-urgent — schedule appointment.'

    # Top contributing factors
    factors_text = ''
    if explanation_data:
        top = explanation_data[:5]
        factors_text = '\n\n**Top Contributing Factors:**\n'
        for f in top:
            name = f['feature'].replace('_', ' ').title()
            pct = round(f['importance'] * 100, 1)
            factors_text += f'- {name}: {pct}% contribution\n'

    explanation_text = f"""## Possible Condition: {prediction}

**Severity Level:** {info['severity']}
**Risk Score:** {risk_percent}% | **AI Confidence:** {conf_percent}%
**Department:** {info['department']}

---

### Medical Analysis

{info['description']}

Based on symptoms including **{symptom_text}**, the AI model predicts a {conf_percent}% likelihood of {prediction} with a risk score of {risk_percent}%.

{risk_context}

### Matching Symptoms
Your reported symptoms closely align with the known indicators of {prediction}, which typically include: {', '.join(info['key_symptoms'])}.
{factors_text}
### Recommended Action
{info['action']}

**Time Sensitivity:** {urgency}

---

> ⚕️ *This is an AI-assisted preliminary assessment. It is NOT a substitute for professional medical diagnosis. Please consult a qualified healthcare provider.*"""

    return {
        'explanation_text': explanation_text,
        'condition': prediction,
        'severity': info['severity'],
        'department': info['department'],
        'recommended_action': info['action'],
        'urgency': urgency,
        'risk_context': risk_context,
        'matching_symptoms': info['key_symptoms']
    }
