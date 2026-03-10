import { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext();

export function useAccessibility() {
    return useContext(AccessibilityContext);
}

// ===== TRANSLATIONS =====
const translations = {
    en: {
        dashboard: 'Dashboard',
        symptomCheck: 'Symptom Check',
        healthTrends: 'Health Trends',
        healthView: '3D Health View',
        whatSymptoms: 'What are your symptoms?',
        selectOrSpeak: 'Select, type, or speak',
        typeSymptoms: 'Type symptoms like "chest pain and dizziness"...',
        listening: 'Listening... speak your symptoms now',
        next: 'Next',
        back: 'Back',
        review: 'Review',
        submit: 'Submit',
        enterVitals: 'Enter Your Vitals',
        provideReadings: 'Provide your current health readings',
        reviewSubmit: 'Review & Submit',
        confirmData: 'Confirm your health data for AI analysis',
        getAIDiagnosis: 'Get AI Diagnosis',
        analyzing: 'Analyzing...',
        selectedSymptoms: 'Selected Symptoms',
        vitals: 'Vitals',
        stepOf: 'Step {step} of 3',
        selectSymptoms: 'Select Symptoms',
        enterVitalsStep: 'Enter Vitals',
        reviewAndSubmit: 'Review & Submit',
        symptomsSelected: '{count} symptom(s) selected',
        voiceGuidanceText: 'Please select your symptoms from the list, or click the microphone button to describe them using your voice.',
        emergencyActive: 'Emergency Response Active',
        hospitalAssigned: 'Hospital Assigned',
        doctorAssigned: 'Doctor Assigned',
        bedReserved: 'Bed Reserved',
        ambulanceDispatched: 'Ambulance Dispatched',
        liveTracking: 'Live GPS Tracking',
        estimatedArrival: 'Estimated Arrival',
        arrived: 'Ambulance Has Arrived!',
        emergency108: 'Emergency 108',
        online: 'Online',
        offline: 'Offline',
        lowBandwidth: 'Low Bandwidth',
        voiceGuide: 'Voice Guide',
        language: 'Language',
        accessibility: 'Accessibility',
        signOut: 'Sign Out',
    },
    hi: {
        dashboard: 'डैशबोर्ड',
        symptomCheck: 'लक्षण जांच',
        healthTrends: 'स्वास्थ्य रुझान',
        healthView: '3D स्वास्थ्य दृश्य',
        whatSymptoms: 'आपके लक्षण क्या हैं?',
        selectOrSpeak: 'चुनें, टाइप करें, या बोलें',
        typeSymptoms: 'लक्षण टाइप करें जैसे "सीने में दर्द और चक्कर"...',
        listening: 'सुन रहा हूँ... अब अपने लक्षण बोलें',
        next: 'अगला',
        back: 'पीछे',
        review: 'समीक्षा',
        submit: 'जमा करें',
        enterVitals: 'अपने स्वास्थ्य आंकड़े दर्ज करें',
        provideReadings: 'अपनी वर्तमान स्वास्थ्य रीडिंग दें',
        reviewSubmit: 'समीक्षा और जमा करें',
        confirmData: 'AI विश्लेषण के लिए अपने स्वास्थ्य डेटा की पुष्टि करें',
        getAIDiagnosis: 'AI निदान प्राप्त करें',
        analyzing: 'विश्लेषण हो रहा है...',
        selectedSymptoms: 'चयनित लक्षण',
        vitals: 'स्वास्थ्य आंकड़े',
        stepOf: 'चरण {step} / 3',
        selectSymptoms: 'लक्षण चुनें',
        enterVitalsStep: 'आंकड़े दर्ज करें',
        reviewAndSubmit: 'समीक्षा और जमा करें',
        symptomsSelected: '{count} लक्षण चुने गए',
        voiceGuidanceText: 'कृपया सूची से अपने लक्षण चुनें, या माइक्रोफ़ोन बटन दबाकर बोलें।',
        emergencyActive: 'आपातकालीन प्रतिक्रिया सक्रिय',
        hospitalAssigned: 'अस्पताल नियुक्त',
        doctorAssigned: 'डॉक्टर नियुक्त',
        bedReserved: 'बेड आरक्षित',
        ambulanceDispatched: 'एम्बुलेंस भेजी गई',
        liveTracking: 'लाइव GPS ट्रैकिंग',
        estimatedArrival: 'अनुमानित आगमन',
        arrived: 'एम्बुलेंस पहुँच गई!',
        emergency108: 'आपातकालीन 108',
        online: 'ऑनलाइन',
        offline: 'ऑफ़लाइन',
        lowBandwidth: 'कम बैंडविड्थ',
        voiceGuide: 'वॉइस गाइड',
        language: 'भाषा',
        accessibility: 'सुलभता',
        signOut: 'साइन आउट',
    },
    te: {
        dashboard: 'డాష్‌బోర్డ్',
        symptomCheck: 'లక్షణ తనిఖీ',
        healthTrends: 'ఆరోగ్య ధోరణులు',
        healthView: '3D ఆరోగ్య వీక్షణ',
        whatSymptoms: 'మీ లక్షణాలు ఏమిటి?',
        selectOrSpeak: 'ఎంచుకోండి, టైప్ చేయండి లేదా మాట్లాడండి',
        typeSymptoms: 'లక్షణాలు టైప్ చేయండి "ఛాతీ నొప్పి మరియు తలతిరగడం"...',
        listening: 'వింటున్నాను... ఇప్పుడు మీ లక్షణాలు చెప్పండి',
        next: 'తదుపరి',
        back: 'వెనుకకు',
        review: 'సమీక్ష',
        submit: 'సమర్పించు',
        enterVitals: 'మీ ఆరోగ్య వివరాలు నమోదు చేయండి',
        provideReadings: 'మీ ప్రస్తుత ఆరోగ్య రీడింగ్‌లు ఇవ్వండి',
        reviewSubmit: 'సమీక్ష & సమర్పించు',
        confirmData: 'AI విశ్లేషణ కోసం మీ ఆరోగ్య డేటాను ధృవీకరించండి',
        getAIDiagnosis: 'AI రోగనిర్ధారణ పొందండి',
        analyzing: 'విశ్లేషిస్తోంది...',
        selectedSymptoms: 'ఎంచుకున్న లక్షణాలు',
        vitals: 'ఆరోగ్య వివరాలు',
        stepOf: 'దశ {step} / 3',
        selectSymptoms: 'లక్షణాలు ఎంచుకోండి',
        enterVitalsStep: 'వివరాలు నమోదు',
        reviewAndSubmit: 'సమీక్ష & సమర్పించు',
        symptomsSelected: '{count} లక్షణాలు ఎంచుకున్నారు',
        voiceGuidanceText: 'దయచేసి జాబితా నుండి మీ లక్షణాలను ఎంచుకోండి, లేదా మైక్రోఫోన్ బటన్ నొక్కి మాట్లాడండి.',
        emergencyActive: 'అత్యవసర ప్రతిస్పందన సక్రియం',
        hospitalAssigned: 'ఆసుపత్రి నియమించబడింది',
        doctorAssigned: 'డాక్టర్ నియమించబడ్డారు',
        bedReserved: 'బెడ్ రిజర్వ్',
        ambulanceDispatched: 'అంబులెన్స్ పంపబడింది',
        liveTracking: 'లైవ్ GPS ట్రాకింగ్',
        estimatedArrival: 'అంచనా వేసిన రాక',
        arrived: 'అంబులెన్స్ వచ్చేసింది!',
        emergency108: 'అత్యవసరం 108',
        online: 'ఆన్‌లైన్',
        offline: 'ఆఫ్‌లైన్',
        lowBandwidth: 'తక్కువ బ్యాండ్‌విడ్త్',
        voiceGuide: 'వాయిస్ గైడ్',
        language: 'భాష',
        accessibility: 'అందుబాటు',
        signOut: 'సైన్ అవుట్',
    }
};

export default function AccessibilityProvider({ children }) {
    const [settings, setSettings] = useState(() => {
        const saved = localStorage.getItem('accessibility');
        return saved ? JSON.parse(saved) : {
            lowBandwidth: false,
            simplifiedUI: false,
            voiceGuidance: false,
            language: 'en',
            offlineMode: false,
        };
    });

    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [offlineQueue, setOfflineQueue] = useState(() => {
        const q = localStorage.getItem('offlineQueue');
        return q ? JSON.parse(q) : [];
    });

    // Translation function
    const t = (key, replacements = {}) => {
        const lang = settings.language || 'en';
        let text = translations[lang]?.[key] || translations.en[key] || key;
        Object.entries(replacements).forEach(([k, v]) => {
            text = text.replace(`{${k}}`, v);
        });
        return text;
    };

    // Persist settings
    useEffect(() => {
        localStorage.setItem('accessibility', JSON.stringify(settings));
    }, [settings]);

    // Persist offline queue
    useEffect(() => {
        localStorage.setItem('offlineQueue', JSON.stringify(offlineQueue));
    }, [offlineQueue]);

    // Online/offline detection
    useEffect(() => {
        const goOnline = () => {
            setIsOnline(true);
            syncOfflineQueue();
        };
        const goOffline = () => setIsOnline(false);
        window.addEventListener('online', goOnline);
        window.addEventListener('offline', goOffline);
        return () => {
            window.removeEventListener('online', goOnline);
            window.removeEventListener('offline', goOffline);
        };
    }, []);

    // Sync offline symptom captures when network returns
    const syncOfflineQueue = async () => {
        const queue = JSON.parse(localStorage.getItem('offlineQueue') || '[]');
        if (queue.length === 0) return;
        console.log(`📡 Syncing ${queue.length} offline entries...`);
        for (const item of queue) {
            try {
                const api = (await import('../utils/api')).default;
                await api.post('/diagnosis', item);
                console.log('✓ Synced offline entry');
            } catch (e) {
                console.error('Sync failed for item:', e.message);
            }
        }
        localStorage.setItem('offlineQueue', '[]');
        setOfflineQueue([]);
    };

    // Save symptoms offline
    const saveOffline = (data) => {
        setOfflineQueue(prev => [...prev, { ...data, savedAt: new Date().toISOString() }]);
    };

    // Text-to-speech
    const speak = (text) => {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const langMap = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN' };
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = langMap[settings.language] || 'en-IN';
        utter.rate = 0.9;
        window.speechSynthesis.speak(utter);
    };

    const updateSetting = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    return (
        <AccessibilityContext.Provider value={{
            settings,
            updateSetting,
            isOnline,
            offlineQueue,
            saveOffline,
            speak,
            syncOfflineQueue,
            t
        }}>
            {children}
        </AccessibilityContext.Provider>
    );
}
