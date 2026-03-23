import NfcManager, { NfcTech, Ndef } from 'react-native-nfc-manager';
import { Platform, Alert } from 'react-native';

const init = async () => {
    try {
        const supported = await NfcManager.isSupported();
        if (!supported) {
            console.warn('NFC is not supported on this device');
            return false;
        }
        
        await NfcManager.start();
        console.log('NFC initialized successfully');
        return true;
    } catch (ex) {
        console.warn('NFC initialization failed:', ex);
        return false;
    }
};

const writePaymentPayload = async (payload: any) => {
    try {
        // Check if NFC is available
        const supported = await NfcManager.isSupported();
        if (!supported) {
            console.warn('NFC not supported');
            return false;
        }

        // Request NFC Tech
        await NfcManager.requestTechnology(NfcTech.Ndef, {
            alertMessage: 'Hold your device near an NFC tag',
        });

        const bytes = Ndef.encodeMessage([
            Ndef.textRecord(JSON.stringify(payload)),
        ]);

        if (bytes) {
            await NfcManager.ndefHandler.writeNdefMessage(bytes);
            return true;
        }
        
        return false;
    } catch (ex: any) {
        console.warn('NFC writing failed:', ex?.message || ex);
        return false;
    } finally {
        try {
            await NfcManager.cancelTechnologyRequest();
        } catch (e) {
            // Ignore cleanup errors
        }
    }
};

const readPaymentPayload = async () => {
    try {
        const supported = await NfcManager.isSupported();
        if (!supported) {
            return null;
        }

        await NfcManager.requestTechnology(NfcTech.Ndef);
        const tag = await NfcManager.getTag();

        if (tag?.ndefMessage && tag.ndefMessage.length > 0) {
            const text = Ndef.text.decodePayload(tag.ndefMessage[0].payload as any);
            return JSON.parse(text);
        }
        return null;
    } catch (ex: any) {
        console.warn('NFC reading failed:', ex?.message || ex);
        return null;
    } finally {
        try {
            await NfcManager.cancelTechnologyRequest();
        } catch (e) {
            // Ignore cleanup errors
        }
    }
};

export const NfcService = {
    init,
    writePaymentPayload,
    readPaymentPayload,
};
