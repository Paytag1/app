import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CustomerStackParamList } from '../../navigation/types';
import Button from '../../components/ui/Button';
import { NfcService } from '../../services/hardware/nfc.service';
import { useToast } from '../../components/ui/Toast';
import { PayTagQRPayload } from '../../types/payment.types';

const ScanScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [nfcReading, setNfcReading] = useState(false);
    const { showToast } = useToast();

    useEffect(() => {
        NfcService.init();
    }, []);

    const validatePayload = (payload: any): payload is PayTagQRPayload => {
        return (
            payload &&
            payload.version === '2' &&
            typeof payload.invoiceId === 'string' &&
            typeof payload.merchantAccountId === 'string' &&
            typeof payload.desiredToken === 'string' &&
            typeof payload.amount === 'string'
        );
    };

    const startNfcRead = async () => {
        setNfcReading(true);
        showToast('NFC active: Tap merchant device', 'info');
        const payload = await NfcService.readPaymentPayload();
        if (payload && validatePayload(payload)) {
            showToast('Payment detected!', 'success');
            navigation.navigate('PaymentReview', {
                qrPayload: payload,
            });
        } else if (payload) {
            showToast('Invalid payment data', 'error');
        }
        setNfcReading(false);
    };

    const handleBarCodeScanned = ({ data }: { data: string }) => {
        if (scanned) return;
        setScanned(true);

        try {
            const payload = JSON.parse(data);

            if (validatePayload(payload)) {
                navigation.navigate('PaymentReview', { qrPayload: payload });
            } else {
                Alert.alert('Invalid QR Code', 'This QR code is not a valid PayTag invoice.', [
                    { text: 'OK', onPress: () => setScanned(false) },
                ]);
            }
        } catch (e) {
            Alert.alert('Error', 'Invalid QR Code. Please try again.', [
                { text: 'OK', onPress: () => setScanned(false) },
            ]);
        }
    };

    if (!permission) {
        return <View />;
    }

    if (!permission.granted) {
        return (
            <SafeAreaView className="flex-1 bg-surface justify-center items-center px-6">
                <View className="w-20 h-20 bg-primary/10 rounded-full items-center justify-center mb-6">
                    <Text className="text-4xl text-primary">📷</Text>
                </View>
                <Text className="text-2xl font-bold text-center mb-2">Camera Permission</Text>
                <Text className="text-slate-500 text-center mb-8">
                    We need access to your camera to scan payment QR codes.
                </Text>
                <Button label="Enable Camera" onPress={requestPermission} />
            </SafeAreaView>
        );
    }

    return (
        <View className="flex-1 bg-black">
            <CameraView
                style={StyleSheet.absoluteFillObject}
                onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                barcodeScannerSettings={{
                    barcodeTypes: ['qr'],
                }}
            />

            <SafeAreaView className="flex-1">
                <View className="flex-1 justify-between items-center py-12">
                    <View className="items-center bg-black/40 p-4 rounded-2xl border border-white/10">
                        <Text className="text-white text-xl font-bold">Ready to Scan</Text>
                        <Text className="text-slate-300 mt-1">Center the PayTag QR code in the frame</Text>
                    </View>

                    <View className="w-64 h-64 border-2 border-primary rounded-3xl" />

                    <View className="w-full px-6 space-y-4">
                        <Button
                            label={nfcReading ? 'Waiting for Tap...' : 'Tap to Pay (NFC)'}
                            variant="secondary"
                            onPress={startNfcRead}
                            loading={nfcReading}
                            className="mb-4"
                        />
                        <TouchableOpacity onPress={() => navigation.goBack()} className="py-3 items-center">
                            <Text className="text-white font-bold">Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        </View>
    );
};

export default ScanScreen;
