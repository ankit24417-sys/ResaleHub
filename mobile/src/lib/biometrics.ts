import * as LocalAuthentication from 'expo-local-authentication';

export interface BiometricGateResult {
  verified: boolean;
  usedBiometrics: boolean;
  hardwareUnavailable?: boolean;
  message?: string;
}

/**
 * Prompts native FaceID / Fingerprint verification before legally executing
 * confidential M&A actions. Fails closed when hardware biometrics are unavailable
 * or canceled so callers can fall back to explicit password confirmation.
 */
export async function promptBiometricVerification(
  promptMessage = 'Verify identity to execute legally binding NDA'
): Promise<BiometricGateResult> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      return {
        verified: false,
        usedBiometrics: false,
        hardwareUnavailable: true,
        message: 'Biometrics not configured on this device. Confirm with your account password.',
      };
    }

    const res = await LocalAuthentication.authenticateAsync({
      promptMessage,
      fallbackLabel: 'Use Device Passcode',
      cancelLabel: 'Cancel',
    });

    if (res.success) {
      return { verified: true, usedBiometrics: true };
    }

    return {
      verified: false,
      usedBiometrics: true,
      message: 'Biometric verification was canceled or did not match.',
    };
  } catch {
    return {
      verified: false,
      usedBiometrics: false,
      hardwareUnavailable: true,
      message: 'Biometric verification unavailable. Confirm with your account password.',
    };
  }
}
