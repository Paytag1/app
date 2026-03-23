import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, Clipboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { CustomerStackParamList } from '../../navigation/types';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { HDWalletService } from '../../services/wallet/hdWallet.service';
import { BiometricService } from '../../services/auth/biometric.service';
import { useToast } from '../../components/ui/Toast';

const CustomerBackupWalletScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
    const { showToast } = useToast();
    const [mnemonic, setMnemonic] = useState<string[]>([]);
    const [isRevealed, setIsRevealed] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleReveal = async () => {
        try {
            setIsLoading(true);
            const authenticated = await BiometricService.authenticate('Verify identity to reveal recovery phrase');

            if (authenticated) {
                const phrase = await HDWalletService.getMnemonic();
                if (phrase) {
                    setMnemonic(phrase.split(' '));
                    setIsRevealed(true);
                } else {
                    showToast('No recovery phrase found', 'error');
                }
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to authenticate');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = () => {
        const phrase = mnemonic.join(' ');
        Clipboard.setString(phrase);
        showToast('Recovery phrase copied to clipboard', 'success');
    };

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <View className="flex-row items-center px-6 py-4 border-b border-slate-100 bg-white">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900">Backup Wallet</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6" contentContainerStyle={{ paddingBottom: 40 }}>
                <View className="mb-8">
                    <View className="w-16 h-16 bg-warning/10 rounded-full items-center justify-center mb-4">
                        <Text className="text-3xl">⚠️</Text>
                    </View>
                    <Text className="text-2xl font-bold text-slate-900 mb-2">Your Recovery Phrase</Text>
                    <Text className="text-slate-500 leading-6">
                        Write down these 24 words in the correct order and keep them in a safe, offline place.
                        Do not share this with anyone! If you lose this, you lose your funds.
                    </Text>
                </View>

                {!isRevealed ? (
                    <Card variant="outline" className="items-center py-12 bg-white">
                        <Text className="text-3xl mb-4">🔒</Text>
                        <Text className="text-slate-900 font-bold text-lg text-center mb-6">
                            Tap to Reveal Phrase
                        </Text>
                        <Button
                            label={isLoading ? "Authenticating..." : "Reveal Recovery Phrase"}
                            onPress={handleReveal}
                            disabled={isLoading}
                        />
                    </Card>
                ) : (
                    <View>
                        <View className="flex-row flex-wrap justify-between">
                            {mnemonic.map((word, index) => (
                                <View
                                    key={index}
                                    className="w-[31%] bg-white border border-slate-100 rounded-xl p-3 mb-3 flex-row items-center"
                                >
                                    <Text className="text-slate-400 text-[10px] mr-2 w-4">{index + 1}</Text>
                                    <Text className="text-slate-900 font-bold text-sm" numberOfLines={1}>{word}</Text>
                                </View>
                            ))}
                        </View>

                        <TouchableOpacity
                            onPress={handleCopy}
                            className="flex-row items-center justify-center bg-primary/10 py-4 rounded-2xl border border-primary/20 mt-4"
                        >
                            <Ionicons name="copy-outline" size={20} color="#3B82F6" style={{ marginRight: 8 }} />
                            <Text className="text-primary font-bold">Copy to Clipboard</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => setIsRevealed(false)}
                            className="mt-4 p-4 items-center"
                        >
                            <Text className="text-slate-400 font-medium">Hide Phrase</Text>
                        </TouchableOpacity>

                        <View className="mt-8">
                            <Button
                                label="I've Written It Down"
                                onPress={() => {
                                    showToast('Wallet backed up successfully', 'success');
                                    navigation.goBack();
                                }}
                                size="lg"
                            />
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default CustomerBackupWalletScreen;
