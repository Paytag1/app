import React from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
    label: string;
    error?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({
    label,
    error,
    leftIcon,
    rightIcon,
    className = '',
    ...props
}) => {
    return (
        <View className={`mb-4 ${className}`}>
            <Text className="text-slate-700 font-medium mb-1.5 ml-1">{label}</Text>
            <View className={`flex-row items-center bg-slate-50 border ${error ? 'border-danger' : 'border-slate-200'} rounded-xl px-4 h-14`}>
                {leftIcon && <View className="mr-3">{leftIcon}</View>}
                <TextInput
                    className="flex-1 text-slate-900 text-base"
                    placeholderTextColor="#94A3B8"
                    {...props}
                />
                {rightIcon && <View className="ml-3">{rightIcon}</View>}
            </View>
            {error && (
                <Text className="text-danger text-sm mt-1 ml-1">{error}</Text>
            )}
        </View>
    );
};

export default Input;
