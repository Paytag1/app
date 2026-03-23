import React from 'react';
import { View, Text } from 'react-native';
import Button from './Button';

interface EmptyStateProps {
    title: string;
    description: string;
    icon?: string;
    actionLabel?: string;
    onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
    title,
    description,
    icon = '📂',
    actionLabel,
    onAction,
}) => {
    return (
        <View className="flex-1 items-center justify-center p-8 mt-12">
            <View className="w-20 h-20 bg-slate-50 rounded-full items-center justify-center mb-6">
                <Text className="text-4xl">{icon}</Text>
            </View>
            <Text className="text-xl font-bold text-slate-900 text-center mb-2">{title}</Text>
            <Text className="text-slate-500 text-base text-center mb-8">{description}</Text>
            {actionLabel && onAction && (
                <Button label={actionLabel} onPress={onAction} variant="secondary" />
            )}
        </View>
    );
};

export default EmptyState;
