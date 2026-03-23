import React from 'react';
import { View, Text } from 'react-native';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    variant?: 'default' | 'elevated' | 'outline';
}

export const Card: React.FC<CardProps> = ({
    children,
    className = '',
    variant = 'default'
}) => {
    const getVariantStyles = () => {
        switch (variant) {
            case 'elevated': return 'bg-white shadow-sm';
            case 'outline': return 'bg-transparent border border-slate-200';
            default: return 'bg-slate-50';
        }
    };

    return (
        <View className={`p-4 rounded-2xl ${getVariantStyles()} ${className}`}>
            {children}
        </View>
    );
};

interface BadgeProps {
    label: string;
    variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
    label,
    variant = 'neutral',
    className = ''
}) => {
    const getVariantStyles = () => {
        switch (variant) {
            case 'success': return 'bg-success/10 text-success';
            case 'warning': return 'bg-warning/10 text-warning';
            case 'danger': return 'bg-danger/10 text-danger';
            case 'info': return 'bg-primary/10 text-primary';
            default: return 'bg-slate-100 text-slate-500';
        }
    };

    const getTextColor = () => {
        switch (variant) {
            case 'success': return 'text-success';
            case 'warning': return 'text-warning';
            case 'danger': return 'text-danger';
            case 'info': return 'text-primary';
            default: return 'text-slate-500';
        }
    };

    const getBgColor = () => {
        switch (variant) {
            case 'success': return 'bg-success/10';
            case 'warning': return 'bg-warning/10';
            case 'danger': return 'bg-danger/10';
            case 'info': return 'bg-primary/10';
            default: return 'bg-slate-100';
        }
    };

    return (
        <View className={`px-2.5 py-1 rounded-full ${getBgColor()} ${className}`}>
            <Text className={`text-xs font-bold uppercase tracking-wider ${getTextColor()}`}>
                {label}
            </Text>
        </View>
    );
};
