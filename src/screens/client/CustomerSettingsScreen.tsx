import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { CustomerStackParamList } from '../../navigation/types';
import { setBiometricsEnabled, setNotificationsEnabled } from '../../store/slices/settingsSlice';
import { logout } from '../../store/slices/authSlice';
import { BiometricService } from '../../services/auth/biometric.service';
import { Card } from '../../components/ui/Card';

const CustomerSettingsScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
    const dispatch = useDispatch();

    const { biometricsEnabled, notificationsEnabled } = useSelector((state: RootState) => state.settings);
    const { user } = useSelector((state: RootState) => state.auth);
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

    const toggleNotifications = (value: boolean) => {
        dispatch(setNotificationsEnabled(value));
    };

    return (
        <SafeAreaView className="flex-1 bg-surface">
            {/* Header */}
            <View className="flex-row items-center px-6 py-4 bg-white border-b border-slate-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900">Settings</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-4">
                {/* Profile Card */}
                <View className="flex-row items-center mb-8 p-6 bg-primary rounded-2xl">
                    <View className="w-16 h-16 bg-white/20 rounded-full items-center justify-center mr-4">
                        <Text className="text-white text-2xl font-bold">
                            {user?.displayName?.[0]?.toUpperCase() || 'C'}
                        </Text>
                    </View>
                    <View>
                        <Text className="text-white text-xl font-bold">{user?.displayName || 'Customer'}</Text>
                        <Text className="text-white/80 text-sm">{accountId || 'No account'}</Text>
                    </View>
                </View>

                {/* Security Section */}
                <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 ml-1">
                    Security
                </Text>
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

                {/* Preferences Section */}
                <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 ml-1">
                    Preferences
                </Text>
                <Card variant="outline" className="mb-8 p-0 overflow-hidden bg-white">
                    <View className="flex-row items-center justify-between p-4 border-b border-slate-50">
                        <View className="flex-row items-center">
                            <Ionicons name="notifications-outline" size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                            <Text className="text-slate-900 font-medium">Push Notifications</Text>
                        </View>
                        <Switch
                            value={notificationsEnabled}
                            onValueChange={toggleNotifications}
                            trackColor={{ false: '#CBD5E1', true: '#3B82F6' }}
                        />
                    </View>
                    <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-slate-50">
                        <View className="flex-row items-center">
                            <Ionicons name="language-outline" size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                            <Text className="text-slate-900 font-medium">Language</Text>
                        </View>
                        <View className="flex-row items-center">
                            <Text className="text-slate-500 mr-2">English</Text>
                            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity className="flex-row items-center justify-between p-4">
                        <View className="flex-row items-center">
                            <Ionicons name="cash-outline" size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                            <Text className="text-slate-900 font-medium">Currency</Text>
                        </View>
                        <View className="flex-row items-center">
                            <Text className="text-slate-500 mr-2">USD</Text>
                            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                        </View>
                    </TouchableOpacity>
                </Card>

                {/* Wallet Info */}
                <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 ml-1">
                    Wallet
                </Text>
                <Card variant="outline" className="mb-8 p-4 bg-white">
                    <View className="flex-row justify-between mb-3">
                        <Text className="text-slate-500">Account ID</Text>
                        <Text className="text-slate-900 font-bold">{accountId || 'N/A'}</Text>
                    </View>
                    <View className="flex-row justify-between mb-3">
                        <Text className="text-slate-500">Network</Text>
                        <Text className="text-slate-900 font-bold">Hedera Testnet</Text>
                    </View>
                    <TouchableOpacity 
                        className="mt-2 py-3 items-center bg-slate-100 rounded-xl"
                        onPress={() => navigation.navigate('CustomerBackupWallet')}
                    >
                        <Text className="text-primary font-bold">View Private Key</Text>
                    </TouchableOpacity>
                </Card>

                {/* About Section */}
                <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 ml-1">
                    About
                </Text>
                <Card variant="outline" className="mb-8 p-0 overflow-hidden bg-white">
                    <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-slate-50">
                        <View className="flex-row items-center">
                            <Ionicons name="help-circle-outline" size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                            <Text className="text-slate-900 font-medium">Help & Support</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>
                    <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-slate-50">
                        <View className="flex-row items-center">
                            <Ionicons name="document-text-outline" size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                            <Text className="text-slate-900 font-medium">Terms of Service</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>
                    <TouchableOpacity className="flex-row items-center justify-between p-4">
                        <View className="flex-row items-center">
                            <Ionicons name="information-circle-outline" size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                            <Text className="text-slate-900 font-medium">App Version</Text>
                        </View>
                        <Text className="text-slate-500">2.0.0</Text>
                    </TouchableOpacity>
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

export default CustomerSettingsScreen;
