import 'package:flutter/material.dart';
import '../../core/tokens.dart';
import '../expenses/expense_capture_screen.dart';
import 'pin_auth.dart';

/// Figma Frame: `Mobile companion · PIN authentication` (3:7316),
/// `Mobile companion · PIN invalid` (3:7375),
/// `Mobile companion · PIN authentication · Light` (3:7473).
class PinAuthScreen extends StatefulWidget {
  final VoidCallback onToggleTheme;

  const PinAuthScreen({super.key, required this.onToggleTheme});

  @override
  State<PinAuthScreen> createState() => _PinAuthScreenState();
}

class _PinAuthScreenState extends State<PinAuthScreen> {
  final PinAuthManager _authManager = PinAuthManager();
  String _pin = '';
  String? _errorText;
  bool _isSubmitting = false;

  void _appendDigit(String digit) {
    if (_pin.length >= 6 || _isSubmitting) return;
    setState(() {
      _pin += digit;
      _errorText = null;
    });
  }

  void _backspace() {
    if (_pin.isEmpty || _isSubmitting) return;
    setState(() {
      _pin = _pin.substring(0, _pin.length - 1);
      _errorText = null;
    });
  }

  Future<void> _unlock() async {
    if (_pin.length < 4) {
      setState(() {
        _errorText = 'PIN not recognized. Check your entry.';
      });
      return;
    }

    setState(() {
      _isSubmitting = true;
      _errorText = null;
    });

    final ok = await _authManager.verifyPin(_pin);
    if (!mounted) return;

    if (ok) {
      setState(() => _isSubmitting = false);
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(
          builder: (_) => ExpenseCaptureScreen(onToggleTheme: widget.onToggleTheme),
        ),
      );
      return;
    }

    setState(() {
      _isSubmitting = false;
      _pin = '';
      _errorText = _authManager.isLockedOut
          ? 'Too many attempts. Locked for ${_authManager.remainingLockoutSeconds}s.'
          : 'PIN not recognized. Check your entry.';
    });
  }

  Future<void> _unlockBiometric() async {
    final ok = await _authManager.authenticateWithBiometrics();
    if (!mounted) return;
    if (ok) {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(
          builder: (_) => ExpenseCaptureScreen(onToggleTheme: widget.onToggleTheme),
        ),
      );
    } else {
      setState(() {
        _errorText = 'Biometric authentication unavailable. Enter PIN.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final primary = isDark ? AppTokens.primaryDark : AppTokens.primaryLight;
    final onPrimary = isDark ? AppTokens.onPrimaryDark : AppTokens.onPrimaryLight;
    final surface = isDark ? AppTokens.surfaceDark : AppTokens.surfaceLight;
    final border = isDark ? AppTokens.borderSubtleDark : AppTokens.borderSubtleLight;
    final textPrimary = isDark ? AppTokens.textPrimaryDark : AppTokens.textPrimaryLight;
    final textMuted = isDark ? AppTokens.textSecondaryDark : AppTokens.textSecondaryLight;
    final dangerText = isDark ? AppTokens.dangerTextDark : AppTokens.dangerTextLight;

    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      Icon(Icons.radio_button_checked, size: 18, color: primary),
                      const SizedBox(width: 8),
                      Text(
                        'Dream Solutions',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: textPrimary,
                        ),
                      ),
                    ],
                  ),
                  IconButton(
                    onPressed: widget.onToggleTheme,
                    tooltip: 'Toggle theme',
                    icon: Icon(Icons.contrast, color: textPrimary),
                  ),
                ],
              ),
              const SizedBox(height: 20),
              Text(
                'SECURE MOBILE ACCESS',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 1.4,
                  color: primary,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                'Your workspace.\nWithin reach.',
                style: TextStyle(
                  fontSize: 34,
                  height: 1.12,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -0.6,
                  color: textPrimary,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                'Enter your PIN to continue.',
                style: TextStyle(fontSize: 15, color: textMuted),
              ),
              const SizedBox(height: 24),
              Container(
                width: double.infinity,
                height: 74,
                padding: const EdgeInsets.symmetric(horizontal: 20),
                decoration: BoxDecoration(
                  color: surface,
                  borderRadius: BorderRadius.circular(AppTokens.radiusLg),
                  border: Border.all(
                    color: _errorText != null ? dangerText : border,
                  ),
                ),
                alignment: Alignment.centerLeft,
                child: Text(
                  _pin.isEmpty
                      ? '○    ○    ○    ○'
                      : List.generate(_pin.length, (_) => '●').join('    '),
                  style: TextStyle(
                    fontSize: 22,
                    letterSpacing: 4,
                    fontWeight: FontWeight.w700,
                    color: _pin.isEmpty ? textMuted : textPrimary,
                  ),
                ),
              ),
              if (_errorText != null) ...[
                const SizedBox(height: 12),
                Text(
                  _errorText!,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: dangerText,
                  ),
                ),
              ],
              const SizedBox(height: 24),
              _buildKeypadRow(['1', '2', '3'], surface, border, textPrimary),
              const SizedBox(height: 12),
              _buildKeypadRow(['4', '5', '6'], surface, border, textPrimary),
              const SizedBox(height: 12),
              _buildKeypadRow(['7', '8', '9'], surface, border, textPrimary),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: SizedBox(
                      height: 64,
                      child: OutlinedButton(
                        onPressed: _unlockBiometric,
                        style: OutlinedButton.styleFrom(
                          side: BorderSide(color: border),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(AppTokens.radiusLg),
                          ),
                        ),
                        child: Icon(Icons.fingerprint, color: primary),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(child: _buildKeyButton('0', surface, border, textPrimary)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: SizedBox(
                      height: 64,
                      child: OutlinedButton(
                        onPressed: _backspace,
                        style: OutlinedButton.styleFrom(
                          backgroundColor: surface,
                          side: BorderSide(color: border),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(AppTokens.radiusLg),
                          ),
                        ),
                        child: Text(
                          '⌫',
                          style: TextStyle(fontSize: 22, color: textPrimary),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                height: 54,
                child: ElevatedButton(
                  onPressed: _isSubmitting ? null : _unlock,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: primary,
                    foregroundColor: onPrimary,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(AppTokens.radiusBtn),
                    ),
                  ),
                  child: Text(
                    _isSubmitting ? 'Verifying…' : 'Unlock ↗',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildKeypadRow(
    List<String> keys,
    Color surface,
    Color border,
    Color textPrimary,
  ) {
    return Row(
      children: [
        Expanded(child: _buildKeyButton(keys[0], surface, border, textPrimary)),
        const SizedBox(width: 12),
        Expanded(child: _buildKeyButton(keys[1], surface, border, textPrimary)),
        const SizedBox(width: 12),
        Expanded(child: _buildKeyButton(keys[2], surface, border, textPrimary)),
      ],
    );
  }

  Widget _buildKeyButton(
    String digit,
    Color surface,
    Color border,
    Color textPrimary,
  ) {
    return SizedBox(
      height: 64,
      child: OutlinedButton(
        onPressed: () => _appendDigit(digit),
        style: OutlinedButton.styleFrom(
          backgroundColor: surface,
          side: BorderSide(color: border),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppTokens.radiusLg),
          ),
        ),
        child: Text(
          digit,
          style: TextStyle(
            fontSize: 22,
            fontWeight: FontWeight.w600,
            color: textPrimary,
          ),
        ),
      ),
    );
  }
}
