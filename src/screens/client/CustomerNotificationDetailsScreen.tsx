import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/ui/Card';
import { formatDate } from '../../utils/formatters';
import { CustomerStackParamList } from '../../navigation/types';

type CustomerNotificationDetailsRouteProp = RouteProp<CustomerStackParamList, 'CustomerNotificationDetails'>;

const CustomerNotificationDetailsScreen = () => {
    const route = useRoute<CustomerNotificationDetailsRouteProp>();
    const navigation = useNavigation();
    const { notification } = route.params;

    const getIcon = (type: string) => {
        switch (type) {
            case 'transaction':
                return 'checkmark-circle-outline';
            case 'security':
                return 'shield-checkmark-outline';
            case 'payment':
                return 'card-outline';
            default:
                return 'notifications-outline';
        }
    };

    const getIconColor = (type: string) => {
        switch (type) {
            case 'transaction':
                return '#10B981';
            case 'security':
                return '#F59E0B';
            case 'payment':
                return '#3B82F6';
            default:
                return '#6B7280';
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-surface">
            {/* Header */}
            <View className="flex-row items-center px-6 py-4 bg-white border-b border-slate-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900">Notification</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6">
                {/* Icon and Type */}
                <View className="items-center mb-6">
                    <View 
                        className="w-20 h-20 rounded-full items-center justify-center mb-4"
                        style={{ backgroundColor: `${getIconColor(notification.type)}15` }}
                    >
                        <Ionicons 
                            name={getIcon(notification.type) as any} 
                            size={40} 
                            color={getIconColor(notification.type)} 
                        />
                    </View>
                    <Text className="text-slate-500 text-sm uppercase tracking-wider font-bold">
                        {notification.type}
                    </Text>
                </View>

                {/* Title */}
                <Text className="text-2xl font-bold text-slate-900 mb-2 text-center">
                    {notification.title}
                </Text>

                {/* Timestamp */}
                <Text className="text-slate-400 text-sm mb-6 text-center">
                    {formatDate(notification.timestamp)}
                </Text>

                {/* Message */}
                <Card variant="outline" className="p-6 bg-white">
                    <Text className="text-slate-700 leading-6 text-base">
                        {notification.message}
                    </Text>
                </Card>

                {/* Additional Data if available */}
                {notification.data && (
                    <Card variant="outline" className="mt-4 p-4 bg-white">
                        <Text className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3">
                            Additional Information
                        </Text>
                        {Object.entries(notification.data).map(([key, value]) => (
                            <View key={key} className="flex-row justify-between py-2 border-b border-slate-50 last:border-b-0">
                                <Text className="text-slate-500 capitalize">{key.replace(/_/g, ' ')}</Text>
                                <Text className="text-slate-900 font-bold">{String(value)}</Text>
                            </View>
                        ))}
                    </Card>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default CustomerNotificationDetailsScreen;
