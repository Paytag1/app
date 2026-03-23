import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Card } from '../ui/Card';

interface NetworkSwitcherProps {
    visible: boolean;
    onClose: () => void;
}

const NetworkSwitcher = ({ visible, onClose }: NetworkSwitcherProps) => {
    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View className="flex-1 justify-center items-center bg-black/60 px-6">
                <Card className="w-full bg-white p-6 rounded-3xl">
                    <Text className="text-2xl font-bold text-slate-900 mb-2">Network</Text>
                    <Text className="text-slate-500 mb-6">PayTag runs on Hedera Testnet.</Text>

                    <View
                        className="flex-row items-center p-4 rounded-2xl mb-8 border-2 border-warning bg-warning/5"
                    >
                        <View className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3 border-warning">
                            <View className="w-3 h-3 rounded-full bg-warning" />
                        </View>
                        <View>
                            <Text className="font-bold text-warning">Testnet</Text>
                            <Text className="text-slate-500 text-sm">Safe for testing and demos</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={onClose}
                        className="w-full py-4 items-center bg-slate-100 rounded-2xl"
                    >
                        <Text className="text-slate-700 font-bold">Close</Text>
                    </TouchableOpacity>
                </Card>
            </View>
        </Modal>
    );
};

export default NetworkSwitcher;
