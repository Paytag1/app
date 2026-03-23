import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Clipboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../store';
import { MerchantStackParamList } from '../../navigation/types';
import { markAsRead, markAllAsRead } from '../../store/slices/notificationSlice';
import { Card } from '../../components/ui/Card';
import { formatRelativeTime } from '../../utils/formatters';


const NotificationScreen = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation<NativeStackNavigationProp<MerchantStackParamList>>();
    const { items } = useSelector((state: RootState) => state.notifications);

    const getIcon = (type: string) => {
        switch (type) {
            case 'transaction': return 'cash-outline';
            case 'security': return 'shield-checkmark-outline';
            default: return 'notifications-outline';
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <View className="flex-row items-center px-6 py-4 bg-white border-b border-slate-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-slate-900 flex-1">Notifications</Text>
                <TouchableOpacity onPress={() => dispatch(markAllAsRead())}>
                    <Text className="text-primary font-bold">Mark all read</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 24 }}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => {
                            dispatch(markAsRead(item.id));
                            navigation.navigate('NotificationDetails', { notification: item });
                        }}
                        className="mb-4"
                    >
                        <Card
                            variant="outline"
                            className={`flex-row items-center border-l-4 ${item.read ? 'bg-slate-50 border-slate-200' : 'bg-white border-primary'}`}
                        >
                            <View className="w-12 h-12 bg-slate-100 rounded-full items-center justify-center mr-4">
                                <Ionicons name={getIcon(item.type) as any} size={24} color="#3B82F6" />
                            </View>
                            <View className="flex-1">
                                <View className="flex-row justify-between items-start">
                                    <Text className={`text-lg transition-all ${item.read ? 'font-medium text-slate-600' : 'font-bold text-slate-900'}`}>
                                        {item.title}
                                    </Text>
                                    <Text className="text-xs text-slate-400 mt-1">{formatRelativeTime(item.timestamp)}</Text>

                                </View>
                                <Text className="text-slate-500 mt-1" numberOfLines={2}>{item.message}</Text>
                            </View>
                        </Card>
                    </TouchableOpacity>
                )}
            />
        </SafeAreaView>
    );
};

export default NotificationScreen;
