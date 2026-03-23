import React, { useEffect } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

interface SkeletonProps {
    width?: number | string;
    height?: number | string;
    variant?: 'rect' | 'circle' | 'text';
    className?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({
    width = '100%',
    height = 20,
    variant = 'rect',
    className = ''
}) => {
    const opacity = new Animated.Value(0.3);

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.7,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const borderRadius = variant === 'circle' ? (typeof height === 'number' ? height / 2 : 50) : variant === 'text' ? 4 : 12;

    return (
        <Animated.View
            style={[
                {
                    width: width as any,
                    height: height as any,
                    borderRadius,
                    backgroundColor: '#F1F5F9',
                    opacity,
                },
            ]}
            className={className}
        />
    );
};

export default Skeleton;
