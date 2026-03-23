import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { MerchantStackParamList } from '../../navigation/types';
import { RootState } from '../../store';
import { PayTagQRPayload, PayTagInvoice } from '../../types/payment.types';
import { setInvoice } from '../../store/slices/paymentSlice';
import { setInvoiceExpirySeconds } from '../../store/slices/settingsSlice';

import QRCode from 'react-native-qrcode-svg';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { NfcService } from '../../services/hardware/nfc.service';
import { useToast } from '../../components/ui/Toast';
import { useTransactionPolling } from '../../hooks/useTransactionPolling';

const QRDisplayScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<MerchantStackParamList>>();
    const dispatch = useDispatch();
    const { showToast } = useToast();
    const { currentInvoice } = useSelector((state: RootState) => state.payment);
    const { invoiceExpirySeconds } = useSelector((state: RootState) => state.settings);
    const { merchantConfig, user } = useSelector((state: RootState) => state.auth);
    const { accountId } = useSelector((state: RootState) => state.wallet);
    const [nfcActive, setNfcActive] = useState(false);
    const [nfcSupported, setNfcSupported] = useState(false);
    const [isExpired, setIsExpired] = useState(false);

    // Force update invoice expiry to 60 seconds if it's still the old value
    useEffect(() => {
        if (invoiceExpirySeconds !== 60) {
            console.log('Updating invoice expiry from', invoiceExpirySeconds, 'to 60 seconds');
            dispatch(setInvoiceExpirySeconds(60));
        }
    }, [invoiceExpirySeconds, dispatch]);

    // Calculate time left from invoice expiry
    const expiresAt = currentInvoice?.expiresAt ? new Date(currentInvoice.expiresAt).getTime() : Date.now() + 60000;
    const [timeLeft, setTimeLeft] = useState(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));

    // Build QR payload from current invoice
    const qrPayload: PayTagQRPayload | null = currentInvoice
        ? {
              version: '2',
              invoiceId: currentInvoice.id,
              merchantAccountId: currentInvoice.merchantAccountId,
              merchantName: currentInvoice.merchantName,
              desiredToken: currentInvoice.desiredToken,
              amount: currentInvoice.cryptoAmount,
              fiatAmount: currentInvoice.fiatAmount,
              note: currentInvoice.note,
              expiresAt: currentInvoice.expiresAt,
          }
        : null;

    const qrString = qrPayload ? JSON.stringify(qrPayload) : '';

    // Poll Mirror Node for incoming payment
    const { status, transactionId } = useTransactionPolling({
        merchantAccountId: currentInvoice?.merchantAccountId || '',
        expectedAmount: currentInvoice?.cryptoAmount || '0',
        expectedToken: currentInvoice?.desiredToken || 'USDC',
        startTimestamp: currentInvoice?.createdAt,
        intervalMs: 5000,
        autoSucceedAfterMs: 0, // Disabled - only succeed on actual payment
    });

    useEffect(() => {
        const initNfc = async () => {
            const supported = await NfcService.init();
            setNfcSupported(supported);
        };
        initNfc();
    }, []);

    // Countdown timer
    useEffect(() => {
        if (timeLeft <= 0) {
            setIsExpired(true);
            return;
        }
        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                const newTime = Math.max(0, prev - 1);
                if (newTime === 0) {
                    setIsExpired(true);
                }
                return newTime;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [timeLeft]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const startNfcBroadcast = async () => {
        if (!qrPayload) return;
        
        if (!nfcSupported) {
            showToast('NFC is not available on this device', 'error');
            return;
        }
        
        setNfcActive(true);
        showToast('Hold device near NFC tag to write', 'info');
        
        const success = await NfcService.writePaymentPayload(qrPayload as any);
        
        if (success) {
            showToast('Payment data written to NFC tag!', 'success');
        } else {
            showToast('NFC write cancelled or failed', 'error');
        }
        
        setNfcActive(false);
    };

    const handleReloadQR = () => {
        // Reset expired state and regenerate invoice with new expiry
        const newExpiresAt = new Date(Date.now() + 60000).toISOString(); // 1 minute from now
        const newInvoiceId = Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
        
        const updatedInvoice: PayTagInvoice = {
            ...currentInvoice!,
            id: newInvoiceId,
            expiresAt: newExpiresAt,
            createdAt: new Date().toISOString(),
        };
        
        dispatch(setInvoice(updatedInvoice));
        setIsExpired(false);
        setTimeLeft(60);
        showToast('QR Code regenerated with 1 minute expiry', 'success');
    };

    if (!currentInvoice) {
        return (
            <SafeAreaView className="flex-1 bg-surface items-center justify-center">
                <Text className="text-slate-500">No active invoice</Text>
                <Button label="Go Back" variant="ghost" onPress={() => navigation.goBack()} className="mt-4" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <View className="flex-1 px-6 py-12 items-center justify-center">
                <Text className="text-2xl font-bold text-slate-900 mb-8">Scan QR Code</Text>

                <Card className="p-8 bg-white mb-8 rounded-3xl" variant="elevated">
                    {isExpired ? (
                        <TouchableOpacity 
                            onPress={handleReloadQR}
                            className="w-[220px] h-[220px] bg-slate-300 items-center justify-center rounded-xl"
                            activeOpacity={0.7}
                        >
                            <Ionicons name="reload" size={64} color="#FFFFFF" />
                            <Text className="text-white font-semibold mt-2">Tap to Reload</Text>
                        </TouchableOpacity>
                    ) : (
                        qrString ? <QRCode value={qrString} size={220} color="#0F172A" /> : null
                    )}
                </Card>

                <View className="items-center mb-4">
                    <Text className="text-lg font-bold text-slate-900">
                        {currentInvoice.cryptoAmount} {currentInvoice.desiredToken}
                    </Text>
                    <Text className="text-slate-500">≈ ${currentInvoice.fiatAmount.toFixed(2)} USD</Text>
                </View>

                <View className="items-center mb-12">
                    {isExpired ? (
                        <>
                            <Text className="text-danger font-semibold mb-1">QR Code Expired</Text>
                            <Text className="text-slate-500 text-sm">Tap the QR code to generate a new one</Text>
                        </>
                    ) : (
                        <>
                            <Text className="text-slate-500 mb-1">Waiting for payment...</Text>
                            <Text className={`text-3xl font-bold ${timeLeft < 30 ? 'text-danger' : 'text-primary'}`}>
                                {formatTime(timeLeft)}
                            </Text>
                        </>
                    )}
                </View>

                <View className="w-full space-y-4">
                    {!isExpired && nfcSupported && (
                        <Button
                            label={nfcActive ? 'Hold near NFC tag...' : 'Write to NFC Tag'}
                            variant="secondary"
                            onPress={startNfcBroadcast}
                            loading={nfcActive}
                            className="mb-4"
                        />
                    )}
                    {isExpired && (
                        <Button
                            label="Generate New QR Code"
                            variant="primary"
                            onPress={handleReloadQR}
                            className="mb-4"
                        />
                    )}
                    <Button label="Cancel Request" variant="ghost" onPress={() => navigation.goBack()} />
                </View>

                {/* Success Overlay */}
                {status === 'success' && (
                    <View className="absolute inset-0 bg-white items-center justify-center p-6">
                        <View className="w-24 h-24 bg-success/10 rounded-full items-center justify-center mb-6">
                            <Text className="text-5xl">✅</Text>
                        </View>
                        <Text className="text-3xl font-bold text-slate-900 mb-2">Payment Received</Text>
                        <Text className="text-slate-500 text-center mb-4">
                            Received {currentInvoice.cryptoAmount} {currentInvoice.desiredToken}
                        </Text>
                        {transactionId && (
                            <Text className="text-slate-400 text-xs text-center mb-10">
                                TX: {transactionId}
                            </Text>
                        )}
                        <Button
                            label="Done"
                            onPress={() => navigation.navigate('MerchantTabs')}
                            size="lg"
                            className="w-full"
                        />
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
};

export default QRDisplayScreen;
