import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { MerchantStackParamList } from '../../navigation/types';
import Button from '../../components/ui/Button';
import NetworkSwitcher from '../../components/vendor/NetworkSwitcher';


const HomeScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<MerchantStackParamList>>();
    const { user, merchantConfig } = useSelector((state: RootState) => state.auth);
    const { unreadCount } = useSelector((state: RootState) => state.notifications);
    const [switcherVisible, setSwitcherVisible] = useState(false);


    return (
        <SafeAreaView className="flex-1 bg-surface">
            <View className="flex-1 px-6 py-4">
                {/* Header with Network Switcher */}
                <View className="flex-row justify-between items-center mb-10">
                    <View className="flex-1">
                        <Text className="text-3xl font-bold text-slate-900" numberOfLines={1}>Hello, {merchantConfig?.businessName || user?.displayName || 'Merchant'}</Text>
                        <Text className="text-slate-500 mt-1">Ready to accept payments?</Text>
                    </View>
                    <View className="flex-row items-center">
                        <TouchableOpacity
                            onPress={() => setSwitcherVisible(true)}
                            className="px-3 py-1.5 rounded-full border mr-3 bg-warning/10 border-warning"
                        >
                            <Text className="text-xs font-bold text-warning">TESTNET</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => navigation.navigate('Notifications')}
                            className="w-11 h-11 bg-white rounded-full items-center justify-center border border-slate-100 shadow-sm relative"
                        >
                            <Ionicons name="notifications-outline" size={22} color="#64748B" />
                            {unreadCount > 0 && (
                                <View className="absolute -top-1 -right-1 bg-danger w-5 h-5 rounded-full items-center justify-center border-2 border-white">
                                    <Text className="text-white text-[10px] font-bold">{unreadCount}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>


                {/* Quick Stats Card Placeholder */}
                <View className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 mb-8">
                    <Text className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-2">Settlement Token</Text>
                    <Text className="text-4xl font-bold text-slate-900">{merchantConfig?.desiredToken || 'USDC'}</Text>
                    <View className="flex-row items-center mt-3">
                        <View className="bg-success/20 px-2 py-1 rounded-md">
                            <Text className="text-success text-xs font-bold">Hedera Testnet</Text>
                        </View>
                        <Text className="text-slate-400 text-xs ml-2">~3s finality</Text>
                    </View>
                </View>

                {/* Main Action */}
                <Button
                    label="Create Payment Invoice"
                    onPress={() => navigation.navigate('CreateInvoice')}
                    size="lg"
                    className="shadow-lg shadow-primary/20"
                />

                <View className="mt-8 flex-row justify-between">
                    <TouchableOpacity
                        className="flex-1 mr-3 bg-white p-6 rounded-2xl items-center border border-slate-100"
                        onPress={() => navigation.navigate('MerchantTabs', { screen: 'Dashboard' } as any)}
                    >
                        <Ionicons name="stats-chart-outline" size={28} color="#3B82F6" style={{ marginBottom: 4 }} />
                        <Text className="text-slate-900 font-bold">Analytics</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        className="flex-1 ml-3 bg-white p-6 rounded-2xl items-center border border-slate-100"
                        onPress={() => navigation.navigate('MerchantTabs', { screen: 'Transactions' } as any)}
                    >
                        <Ionicons name="receipt-outline" size={28} color="#3B82F6" style={{ marginBottom: 4 }} />
                        <Text className="text-slate-900 font-bold">History</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <NetworkSwitcher
                visible={switcherVisible}
                onClose={() => setSwitcherVisible(false)}
            />
        </SafeAreaView>
    );
};

export default HomeScreen;
