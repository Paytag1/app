import React from 'react';
import { View, ScrollView, SafeAreaView } from 'react-native';
import Skeleton from './Skeleton';

const DashboardSkeleton = () => {
    return (
        <SafeAreaView className="flex-1 bg-surface">
            <ScrollView className="flex-1 px-6 py-6">
                <View className="flex-row justify-between items-center mb-8">
                    <View>
                        <Skeleton width={120} height={16} className="mb-2" />
                        <Skeleton width={160} height={32} />
                    </View>
                    <Skeleton width={80} height={32} variant="circle" />
                </View>

                <Skeleton height={220} className="mb-8" />

                <View className="flex-row space-x-4 mb-8">
                    <Skeleton height={100} className="flex-1" />
                    <Skeleton height={100} className="flex-1" />
                </View>

                <View className="flex-row justify-between mb-4">
                    <Skeleton width={150} height={24} />
                    <Skeleton width={60} height={24} />
                </View>

                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} height={70} className="mb-3" />
                ))}
            </ScrollView>
        </SafeAreaView>
    );
};

export default DashboardSkeleton;
