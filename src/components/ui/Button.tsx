import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
    label: string;
    onPress: () => void;
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    disabled?: boolean;
    icon?: React.ReactNode;
    fullWidth?: boolean;
    className?: string;
}

const Button: React.FC<ButtonProps> = ({
    label,
    onPress,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    icon,
    fullWidth = true,
    className = '',
}) => {
    const getVariantStyles = () => {
        switch (variant) {
            case 'primary': return 'bg-primary';
            case 'secondary': return 'bg-slate-100';
            case 'ghost': return 'bg-transparent';
            case 'danger': return 'bg-danger';
            default: return 'bg-primary';
        }
    };

    const getTextStyles = () => {
        switch (variant) {
            case 'secondary': return 'text-slate-900';
            case 'ghost': return 'text-primary';
            case 'primary':
            case 'danger': return 'text-white';
            default: return 'text-white';
        }
    };

    const getSizeStyles = () => {
        switch (size) {
            case 'sm': return 'py-2 px-4';
            case 'md': return 'py-3 px-6';
            case 'lg': return 'py-4 px-8';
            default: return 'py-3 px-6';
        }
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            className={`rounded-xl flex-row justify-center items-center ${getVariantStyles()} ${getSizeStyles()} ${fullWidth ? 'w-full' : ''} ${disabled ? 'opacity-50' : 'active:opacity-80'} ${className}`}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'secondary' || variant === 'ghost' ? '#1A56DB' : '#FFFFFF'} />
            ) : (
                <>
                    {icon && <View className="mr-2">{icon}</View>}
                    <Text className={`font-bold ${getTextStyles()} ${size === 'lg' ? 'text-lg' : 'text-base'}`}>
                        {label}
                    </Text>
                </>
            )}
        </TouchableOpacity>
    );
};

export default Button;
