import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { FiatCurrency, TokenSymbol } from '../../types/blockchain.types';
import { usePriceConversion } from '../../hooks/usePriceConversion';

interface AmountInputProps {
    fiatCurrency: FiatCurrency;
    tokenSymbol: TokenSymbol;
    onAmountChange: (fiat: number, crypto: string) => void;
    defaultMode?: 'fiat' | 'crypto';
}

const AmountInput: React.FC<AmountInputProps> = ({
    fiatCurrency,
    tokenSymbol,
    onAmountChange,
    defaultMode = 'fiat',
}) => {
    const [mode, setMode] = useState<'fiat' | 'crypto'>(defaultMode);
    const [inputValue, setInputValue] = useState('');

    const { convertFiatToCrypto, convertCryptoToFiat } = usePriceConversion();

    const handleInputChange = (text: string) => {
        // Keep only numbers and one decimal point
        const cleaned = text.replace(/[^0-9.]/g, '');
        const parts = cleaned.split('.');
        if (parts.length > 2) return;

        setInputValue(cleaned);

        if (mode === 'fiat') {
            const fiat = parseFloat(cleaned) || 0;
            const crypto = convertFiatToCrypto(fiat, tokenSymbol);
            onAmountChange(fiat, crypto);
        } else {
            const crypto = cleaned;
            const fiat = convertCryptoToFiat(cleaned, tokenSymbol);
            onAmountChange(fiat, crypto);
        }
    };

    const secondaryValue = mode === 'fiat'
        ? convertFiatToCrypto(parseFloat(inputValue) || 0, tokenSymbol)
        : convertCryptoToFiat(inputValue, tokenSymbol).toFixed(2);

    return (
        <View className="items-center py-6">
            <View className="flex-row items-center mb-2">
                <Text className="text-5xl font-bold text-slate-900">
                    {mode === 'fiat' ? '$' : ''}
                </Text>
                <TextInput
                    className="text-5xl font-bold text-slate-900 min-w-[100px] text-center"
                    value={inputValue}
                    onChangeText={handleInputChange}
                    placeholder="0.00"
                    keyboardType="numeric"
                    autoFocus
                />
                <Text className="text-5xl font-bold text-slate-900 ml-2">
                    {mode === 'crypto' ? tokenSymbol : ''}
                </Text>
            </View>

            <TouchableOpacity
                className="bg-slate-100 px-4 py-2 rounded-full flex-row items-center"
                onPress={() => setMode(mode === 'fiat' ? 'crypto' : 'fiat')}
            >
                <Text className="text-slate-500 font-medium mr-2">
                    ≈ {secondaryValue} {mode === 'fiat' ? tokenSymbol : fiatCurrency}
                </Text>
                <Text className="text-primary font-bold">⇅</Text>
            </TouchableOpacity>
        </View>
    );
};

export default AmountInput;
