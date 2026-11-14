import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:local_auth/local_auth.dart';

enum PinAuthState { initial, lockedOut, authenticated, requiresPinChange }

class PinAuthManager {
  final LocalAuthentication localAuth;
  final FlutterSecureStorage secureStorage;

  int _failedAttempts = 0;
  DateTime? _lockoutUntil;

  PinAuthManager({
    LocalAuthentication? auth,
    FlutterSecureStorage? storage,
  })  : localAuth = auth ?? LocalAuthentication(),
        secureStorage = storage ?? const FlutterSecureStorage();

  bool get isLockedOut {
    if (_lockoutUntil == null) return false;
    return DateTime.now().isBefore(_lockoutUntil!);
  }

  int get remainingLockoutSeconds {
    if (!isLockedOut) return 0;
    return _lockoutUntil!.difference(DateTime.now()).inSeconds;
  }

  /// Validates PIN compliance per PRD SEC-05:
  /// - 4 to 6 numeric digits
  /// - Non-repetitive (e.g. not 1111)
  /// - Non-sequential (e.g. not 1234 or 4321)
  bool validatePinComplexity(String pin) {
    if (!RegExp(r'^\d{4,6}$').hasMatch(pin)) return false;

    // Check repetitive digits (e.g., 1111, 0000)
    final allSame = pin.split('').every((char) => char == pin[0]);
    if (allSame) return false;

    // Check sequential ascending (e.g., 1234)
    bool isAsc = true;
    for (int i = 0; i < pin.length - 1; i++) {
      if (int.parse(pin[i + 1]) - int.parse(pin[i]) != 1) {
        isAsc = false;
        break;
      }
    }
    if (isAsc) return false;

    // Check sequential descending (e.g., 4321)
    bool isDesc = true;
    for (int i = 0; i < pin.length - 1; i++) {
      if (int.parse(pin[i]) - int.parse(pin[i + 1]) != 1) {
        isDesc = false;
        break;
      }
    }
    if (isDesc) return false;

    return true;
  }

  /// Verifies PIN with attempt rate limiting (5 failures = 15m lockout)
  Future<bool> verifyPin(String enteredPin) async {
    if (isLockedOut) return false;

    final storedPin = await secureStorage.read(key: 'user_pin');
    if (storedPin == null) return false;

    if (enteredPin == storedPin) {
      _failedAttempts = 0;
      _lockoutUntil = null;
      return true;
    } else {
      _failedAttempts++;
      if (_failedAttempts >= 5) {
        _lockoutUntil = DateTime.now().add(const Duration(minutes: 15));
      }
      return false;
    }
  }

  /// Biometric authentication prompt (Face ID / Fingerprint)
  Future<bool> authenticateWithBiometrics() async {
    if (isLockedOut) return false;

    final canCheck = await localAuth.canCheckBiometrics;
    final isDeviceSupported = await localAuth.isDeviceSupported();

    if (!canCheck || !isDeviceSupported) return false;

    try {
      return await localAuth.authenticate(
        localizedReason: 'Authenticate to access Dream Solutions Field App',
        options: const AuthenticationOptions(
          stickyAuth: true,
          biometricOnly: true,
        ),
      );
    } catch (_) {
      return false;
    }
  }
}
