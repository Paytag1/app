import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { MerchantStackParamList } from '../../navigation/types';
import { setBiometricsEnabled } from '../../store/slices/settingsSlice';
import { logout } from '../../store/slices/authSlice';
import { BiometricService } from '../../services/auth/biometric.service';
import { Card } from '../../components/ui/Card';

const SettingsScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<MerchantStackParamList>>();
    const dispatch = useDispatch();

    const { biometricsEnabled } = useSelector((state: RootState) => state.settings);
    const { user, merchantConfig } = useSelector((state: RootState) => state.auth);
    const { accountId } = useSelector((state: RootState) => state.wallet);

    const toggleBiometrics = async (value: boolean) => {
        if (value) {
            const success = await BiometricService.authenticate('Enable biometrics for secure access');
            if (success) {
                dispatch(setBiometricsEnabled(true));
            } else {
                Alert.alert('Verification Failed', 'Could not verify your identity.');
            }
        } else {
            dispatch(setBiometricsEnabled(false));
        }
    };

    const menuItems = [
        { label: 'Network Settings', icon: 'globe-outline' },
        { label: 'Merchant Profile', icon: 'storefront-outline' },
        {
            label: 'Backup Wallet',
            icon: 'shield-checkmark-outline',
            onPress: () => navigation.navigate('BackupWallet'),
        },
        { label: 'Security & PIN', icon: 'lock-closed-outline' },
    ];

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <ScrollView className="flex-1 px-6 py-4">
                <View className="mb-8">
                    <Text className="text-3xl font-bold text-slate-900">Settings</Text>
                </View>

                {/* Profile Card */}
                <View className="flex-row items-center mb-8 p-6 bg-primary rounded-2xl">
                    <View className="w-16 h-16 bg-white/20 rounded-full items-center justify-center mr-4">
                        <Text className="text-white text-2xl font-bold">{user?.displayName?.[0] || merchantConfig?.businessName?.[0] || 'U'}</Text>
                    </View>
                    <View>
                        <Text className="text-white text-xl font-bold">{merchantConfig?.businessName || user?.displayName || 'User'}</Text>
                        <Text className="text-white/80">{accountId || 'No account'}</Text>
                    </View>
                </View>

                {/* Security Section */}
                <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 ml-1">Security</Text>
                <Card variant="outline" className="mb-8 p-0 overflow-hidden bg-white">
                    <View className="flex-row items-center justify-between p-4 border-b border-slate-50">
                        <View className="flex-row items-center">
                            <Ionicons name="finger-print-outline" size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                            <Text className="text-slate-900 font-medium">Biometric Unlock</Text>
                        </View>
                        <Switch
                            value={biometricsEnabled}
                            onValueChange={toggleBiometrics}
                            trackColor={{ false: '#CBD5E1', true: '#3B82F6' }}
                        />
                    </View>
                    <TouchableOpacity className="flex-row items-center justify-between p-4">
                        <View className="flex-row items-center">
                            <Ionicons name="key-outline" size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                            <Text className="text-slate-900 font-medium">Change Security PIN</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>
                </Card>

                {/* General Settings */}
                <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 ml-1">General</Text>
                <Card variant="outline" className="mb-10 p-0 overflow-hidden bg-white">
                    {menuItems.map((item, idx) => (
                        <TouchableOpacity
                            key={item.label}
                            onPress={item.onPress}
                            className={`flex-row items-center justify-between p-4 ${idx !== menuItems.length - 1 ? 'border-b border-slate-50' : ''}`}
                        >
                            <View className="flex-row items-center">
                                <Ionicons name={item.icon as any} size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                                <Text className="text-slate-900 font-medium">{item.label}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                        </TouchableOpacity>
                    ))}
                </Card>

                {/* Wallet Info */}
                <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 ml-1">Wallet</Text>
                <Card variant="outline" className="mb-10 p-4 bg-white">
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-slate-500">Account ID</Text>
                        <Text className="text-slate-900 font-bold">{accountId || 'N/A'}</Text>
                    </View>
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-slate-500">Network</Text>
                        <Text className="text-slate-900 font-bold">Testnet</Text>
                    </View>
                    {merchantConfig && (
                        <View className="flex-row justify-between">
                            <Text className="text-slate-500">Settlement Token</Text>
                            <Text className="text-slate-900 font-bold">{merchantConfig.desiredToken}</Text>
                        </View>
                    )}
                </Card>

                <TouchableOpacity
                    className="mb-12 py-4 items-center bg-danger/10 rounded-2xl border border-danger/20"
                    onPress={() => dispatch(logout())}
                >
                    <Text className="text-danger font-bold">Sign Out</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default SettingsScreen;
