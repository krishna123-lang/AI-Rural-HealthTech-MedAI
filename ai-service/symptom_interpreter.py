"""
Symptom Interpreter — Local NLP engine for free-text symptom understanding.
Uses synonym mapping, fuzzy matching, and medical terminology normalization.
No external API keys required.
"""

from difflib import SequenceMatcher

# Comprehensive synonym/alias mapping
SYMPTOM_SYNONYMS = {
    'chest_pain': ['chest pain', 'heart pain', 'chest ache', 'chest tightness', 'chest discomfort', 'pain in chest', 'chest hurts', 'heart ache', 'sternum pain'],
    'shortness_of_breath': ['shortness of breath', 'breath problem', 'breathing difficulty', 'breathlessness', 'cant breathe', 'hard to breathe', 'difficulty breathing', 'gasping', 'breathing trouble', 'saans nahi aa rahi'],
    'high_fever': ['high fever', 'fever', 'high temperature', 'burning up', 'feel hot', 'body hot', 'bukhar', 'temperature'],
    'cough': ['cough', 'coughing', 'dry cough', 'wet cough', 'persistent cough', 'khansi', 'hack'],
    'headache': ['headache', 'head pain', 'head ache', 'sir dard', 'migraine', 'head hurts', 'pounding head', 'head throbbing'],
    'dizziness': ['dizziness', 'dizzy', 'lightheaded', 'light headed', 'giddy', 'feeling faint', 'room spinning', 'vertigo', 'chakkar'],
    'nausea': ['nausea', 'nauseous', 'feel sick', 'queasy', 'want to vomit', 'ji machlana', 'feeling sick'],
    'fatigue': ['fatigue', 'tiredness', 'tired', 'exhaustion', 'exhausted', 'weakness', 'weak', 'no energy', 'thakan', 'kamzori'],
    'body_ache': ['body ache', 'body pain', 'muscle pain', 'aching all over', 'muscles hurt', 'badan dard', 'full body pain'],
    'sore_throat': ['sore throat', 'throat pain', 'throat ache', 'scratchy throat', 'gala dard', 'gale mein dard'],
    'runny_nose': ['runny nose', 'running nose', 'nasal drip', 'stuffy nose', 'blocked nose', 'congestion', 'naak behna'],
    'abdominal_pain': ['abdominal pain', 'stomach pain', 'stomach ache', 'tummy ache', 'belly pain', 'pet dard', 'abdomen pain', 'cramps'],
    'blurred_vision': ['blurred vision', 'blurry vision', 'cant see clearly', 'vision problems', 'double vision', 'fuzzy vision', 'eyes blurry', 'dhundla dikhna'],
    'numbness': ['numbness', 'tingling', 'pins and needles', 'numb', 'loss of feeling', 'sunn hona', 'prickling'],
    'rapid_heartbeat': ['rapid heartbeat', 'fast heartbeat', 'heart racing', 'palpitations', 'heart beating fast', 'tachycardia', 'dil ki dhadkan tez'],
    'sweating': ['sweating', 'excessive sweat', 'profuse sweating', 'perspiration', 'drenched in sweat', 'paseena', 'sweaty'],
    'confusion': ['confusion', 'confused', 'disoriented', 'cant think clearly', 'mental fog', 'brain fog', 'bewildered'],
    'vomiting': ['vomiting', 'vomit', 'throwing up', 'puking', 'ulti', 'emesis'],
    'rash': ['rash', 'skin rash', 'skin eruption', 'red spots', 'hives', 'itchy skin', 'allergic rash', 'daane'],
    'joint_pain': ['joint pain', 'joint ache', 'arthritis', 'joints hurt', 'knee pain', 'jodo mein dard']
}

# Build reverse lookup for fast matching
_REVERSE_MAP = {}
for symptom, aliases in SYMPTOM_SYNONYMS.items():
    for alias in aliases:
        _REVERSE_MAP[alias.lower()] = symptom


def fuzzy_match(text, threshold=0.65):
    """Find best matching symptom using fuzzy string matching"""
    text = text.lower().strip()
    best_match = None
    best_score = 0

    for alias, symptom in _REVERSE_MAP.items():
        score = SequenceMatcher(None, text, alias).ratio()
        if score > best_score and score >= threshold:
            best_score = score
            best_match = symptom

    return best_match, best_score


def interpret_symptoms(text):
    """
    Interpret free-text symptom description and extract normalized symptoms.
    Returns list of recognized symptom codes and metadata.
    """
    text = text.lower().strip()
    recognized = []
    unrecognized = []

    # First: try direct/exact matches
    for alias, symptom in sorted(_REVERSE_MAP.items(), key=lambda x: -len(x[0])):
        if alias in text:
            if symptom not in [r['code'] for r in recognized]:
                recognized.append({
                    'code': symptom,
                    'matched_text': alias,
                    'confidence': 1.0,
                    'method': 'exact'
                })
            text = text.replace(alias, ' ')

    # Second: split remaining text into phrases and try fuzzy matching
    remaining = [w.strip() for w in text.replace(',', ' ').replace('and', ' ').split() if len(w.strip()) > 2]

    # Try 2-word and 3-word combinations
    words = remaining
    i = 0
    while i < len(words):
        matched = False
        for window in [3, 2, 1]:
            if i + window <= len(words):
                phrase = ' '.join(words[i:i + window])
                match, score = fuzzy_match(phrase)
                if match and match not in [r['code'] for r in recognized]:
                    recognized.append({
                        'code': match,
                        'matched_text': phrase,
                        'confidence': round(score, 2),
                        'method': 'fuzzy'
                    })
                    matched = True
                    i += window
                    break
        if not matched:
            if words[i] not in ['i', 'am', 'have', 'having', 'feel', 'feeling', 'with', 'and', 'the', 'my', 'lot', 'of', 'very', 'too', 'also', 'some']:
                unrecognized.append(words[i])
            i += 1

    return {
        'symptoms': [r['code'] for r in recognized],
        'details': recognized,
        'unrecognized': unrecognized,
        'symptom_count': len(recognized)
    }


def autocomplete_symptoms(partial_text):
    """
    Suggest symptoms based on partial text input.
    Returns sorted list of matching symptom names.
    """
    partial = partial_text.lower().strip()
    if len(partial) < 2:
        return []

    suggestions = []
    seen = set()

    # Exact prefix matches first
    for alias, symptom in _REVERSE_MAP.items():
        if alias.startswith(partial) and symptom not in seen:
            seen.add(symptom)
            suggestions.append({
                'code': symptom,
                'label': alias.replace('_', ' ').title(),
                'score': 1.0
            })

    # Contains matches
    for alias, symptom in _REVERSE_MAP.items():
        if partial in alias and symptom not in seen:
            seen.add(symptom)
            suggestions.append({
                'code': symptom,
                'label': alias.replace('_', ' ').title(),
                'score': 0.8
            })

    # Fuzzy matches
    if len(suggestions) < 5:
        for alias, symptom in _REVERSE_MAP.items():
            if symptom not in seen:
                score = SequenceMatcher(None, partial, alias).ratio()
                if score > 0.5:
                    seen.add(symptom)
                    suggestions.append({
                        'code': symptom,
                        'label': alias.replace('_', ' ').title(),
                        'score': round(score, 2)
                    })

    suggestions.sort(key=lambda x: -x['score'])
    return suggestions[:8]
