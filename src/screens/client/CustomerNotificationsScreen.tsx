import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { CustomerStackParamList } from '../../navigation/types';
import { markAsRead, markAllAsRead } from '../../store/slices/notificationSlice';
import { Card } from '../../components/ui/Card';
import { formatRelativeTime } from '../../utils/formatters';
import EmptyState from '../../components/ui/EmptyState';

const CustomerNotificationsScreen = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation<NativeStackNavigationProp<CustomerStackParamList>>();
    const { items } = useSelector((state: RootState) => state.notifications);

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
                <Text className="text-xl font-bold text-slate-900 flex-1">Notifications</Text>
                {items.length > 0 && (
                    <TouchableOpacity onPress={() => dispatch(markAllAsRead())}>
                        <Text className="text-primary font-bold">Mark all read</Text>
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 24, flexGrow: 1 }}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => {
                            dispatch(markAsRead(item.id));
                            navigation.navigate('CustomerNotificationDetails', { notification: item });
                        }}
                        className="mb-4"
                    >
                        <Card
                            variant="outline"
                            className={`flex-row items-start border-l-4 ${
                                item.read ? 'bg-slate-50 border-slate-200' : 'bg-white border-primary'
                            }`}
                        >
                            <View
                                className="w-12 h-12 rounded-full items-center justify-center mr-4"
                                style={{ backgroundColor: `${getIconColor(item.type)}15` }}
                            >
                                <Ionicons
                                    name={getIcon(item.type) as any}
                                    size={24}
                                    color={getIconColor(item.type)}
                                />
                            </View>
                            <View className="flex-1">
                                <View className="flex-row justify-between items-start mb-1">
                                    <Text
                                        className={`text-base flex-1 ${
                                            item.read ? 'font-medium text-slate-600' : 'font-bold text-slate-900'
                                        }`}
                                    >
                                        {item.title}
                                    </Text>
                                    <Text className="text-xs text-slate-400 ml-2">
                                        {formatRelativeTime(item.timestamp)}
                                    </Text>
                                </View>
                                <Text className="text-slate-500 text-sm" numberOfLines={2}>
                                    {item.message}
                                </Text>
                            </View>
                        </Card>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <EmptyState
                        title="No Notifications"
                        description="You'll receive notifications about your payments and account activity here."
                        icon="🔔"
                    />
                }
            />
        </SafeAreaView>
    );
};

export default CustomerNotificationsScreen;
