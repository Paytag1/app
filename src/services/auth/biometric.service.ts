import * as LocalAuthentication from 'expo-local-authentication';

const checkHardwareSupport = async (): Promise<boolean> => {
    return await LocalAuthentication.hasHardwareAsync();
};

const checkEnrolled = async (): Promise<boolean> => {
    return await LocalAuthentication.isEnrolledAsync();
};

const authenticate = async (reason: string = 'Authenticate to continue'): Promise<boolean> => {
    const hasHardware = await checkHardwareSupport();
    const isEnrolled = await checkEnrolled();

    if (!hasHardware || !isEnrolled) {
        return false;
    }

    const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: false,
        cancelLabel: 'Cancel',
    });

    return result.success;
};

export const BiometricService = {
    checkHardwareSupport,
    checkEnrolled,
    authenticate,
};
