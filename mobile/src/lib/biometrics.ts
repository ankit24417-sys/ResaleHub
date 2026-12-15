import * as LocalAuthentication from 'expo-local-authentication';

export interface BiometricGateResult {
  verified: boolean;
  usedBiometrics: boolean;
  message?: string;
}

/**
 * Prompts native FaceID / Fingerprint verification before legally executing
 * confidential M&A actions when hardware + enrollment are available.
 * Falls back transparently in simulators or devices without biometrics configured.
 */
export async function promptBiometricVerification(
  promptMessage = 'Verify identity to execute legally binding NDA'
): Promise<BiometricGateResult> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      return { verified: true, usedBiometrics: false };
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
    // Allow execution via explicit typed signature if hardware module is unavailable
    return { verified: true, usedBiometrics: false };
  }
}
