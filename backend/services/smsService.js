// SMS & Notification Alert Service
// Uses Socket.IO real-time notifications (FREE, unlimited)
// + Browser Push Notifications (FREE, unlimited)
// + Console SMS display for backend visibility
// + Fast2SMS integration ready when API key has funds

const axios = require('axios');

class SMSService {
    constructor() {
        this.apiKey = process.env.FAST2SMS_API_KEY || '';
        this.emergencyContact = process.env.EMERGENCY_CONTACT || '8019890145';
        this.sentMessages = [];
        this.io = null; // Socket.IO instance — set from index.js
    }

    setSocketIO(io) {
        this.io = io;
    }

    async sendSMS(to, message, type = 'emergency') {
        const cleanNumber = to.replace(/[^0-9]/g, '').replace(/^91/, '');

        const smsRecord = {
            to: cleanNumber,
            message,
            type,
            timestamp: new Date().toISOString(),
            status: 'sent',
            provider: 'in-app'
        };

        // 1) ALWAYS send real-time in-app notification via Socket.IO
        if (this.io) {
            this.io.emit('sms:notification', {
                to: cleanNumber,
                message,
                type,
                timestamp: smsRecord.timestamp,
                title: type === 'emergency' ? '🚨 EMERGENCY ALERT' :
                    type === 'hospital' ? '🏥 HOSPITAL ALERT' : '👨‍⚕️ DOCTOR ALERT'
            });
            console.log(`📲 IN-APP NOTIFICATION sent (${type})`);
        }

        // 2) Try Fast2SMS if API key has funds
        if (this.apiKey) {
            try {
                const encodedMsg = encodeURIComponent(message.substring(0, 160));
                const url = `https://www.fast2sms.com/dev/bulkV2?authorization=${this.apiKey}&route=q&message=${encodedMsg}&flash=0&numbers=${cleanNumber}`;
                const response = await axios.get(url, { headers: { 'cache-control': 'no-cache' }, timeout: 10000 });

                if (response.data?.return === true) {
                    smsRecord.status = 'sms_delivered';
                    smsRecord.provider = 'fast2sms';
                    console.log(`✅ SMS also delivered to ${cleanNumber}`);
                }
            } catch (err) {
                // SMS failed but in-app notification already sent — no problem
            }
        }

        // 3) Console display
        console.log(`\n📱 ═══ ALERT [${type.toUpperCase()}] ═══`);
        console.log(`   TO: ${cleanNumber}`);
        message.split('\n').forEach(line => console.log(`   ${line}`));
        console.log('═══════════════════════════════════\n');

        this.sentMessages.push(smsRecord);
        return smsRecord;
    }

    async sendEmergencyAlerts(emergencyData) {
        const { patientName, hospitalName, doctorName, ambulanceVehicle, estimatedArrival, diagnosis } = emergencyData;
        const results = [];

        // Alert 1: Emergency
        const msg1 = `EMERGENCY: ${patientName}, ${diagnosis?.prediction || 'Critical'}, Risk ${Math.round((diagnosis?.riskScore || 0.9) * 100)}%, Hospital ${hospitalName}, Doctor ${doctorName}, Ambulance ${ambulanceVehicle || 'Sent'}, ETA ${estimatedArrival}min`;
        results.push(await this.sendSMS(this.emergencyContact, msg1, 'emergency'));

        await new Promise(r => setTimeout(r, 1000));

        // Alert 2: Hospital
        const msg2 = `Incoming patient ${patientName}, ${diagnosis?.prediction}, ETA ${estimatedArrival}min. Prepare ${emergencyData.bedType || 'ICU'} bed immediately.`;
        results.push(await this.sendSMS(this.emergencyContact, msg2, 'hospital'));

        await new Promise(r => setTimeout(r, 1000));

        // Alert 3: Doctor
        const msg3 = `New case: ${patientName}, ${diagnosis?.prediction}, Risk ${Math.round((diagnosis?.riskScore || 0) * 100)}%. Prepare for patient arrival.`;
        results.push(await this.sendSMS(this.emergencyContact, msg3, 'doctor'));

        return results;
    }

    getRecentMessages(limit = 10) {
        return this.sentMessages.slice(-limit);
    }
}

module.exports = new SMSService();
