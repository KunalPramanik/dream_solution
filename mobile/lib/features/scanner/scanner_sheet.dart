import 'package:flutter/material.dart';
import '../../core/tokens.dart';

enum ScannerState {
  permissionRequired,
  scanning,
  codeDetected,
  unrecognizedCode,
  cameraUnavailable,
}

/// Figma Frames:
/// - `Scanner sheet · Permission required` (3:7532)
/// - `Scanner sheet · Scanning` (3:7542)
/// - `Scanner sheet · Code detected` (3:7552)
/// - `Scanner sheet · Unrecognized code` (3:7562)
/// - `Scanner sheet · Camera unavailable` (3:7572)
class ScannerSheet extends StatefulWidget {
  const ScannerSheet({super.key});

  @override
  State<ScannerSheet> createState() => _ScannerSheetState();
}

class _ScannerSheetState extends State<ScannerSheet> {
  ScannerState _state = ScannerState.scanning;
  String _detectedCode = 'DS-ASSET-CAM-042';

  String get _stateLabel {
    switch (_state) {
      case ScannerState.permissionRequired:
        return 'Permission required';
      case ScannerState.scanning:
        return 'Scanning';
      case ScannerState.codeDetected:
        return 'Code detected';
      case ScannerState.unrecognizedCode:
        return 'Unrecognized code';
      case ScannerState.cameraUnavailable:
        return 'Camera unavailable';
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final bg = isDark ? AppTokens.bgDark : AppTokens.bgLight;
    final surface = isDark ? AppTokens.surfaceDark : AppTokens.surfaceLight;
    final border = isDark ? AppTokens.borderSubtleDark : AppTokens.borderSubtleLight;
    final primary = isDark ? AppTokens.primaryDark : AppTokens.primaryLight;
    final onPrimary = isDark ? AppTokens.onPrimaryDark : AppTokens.onPrimaryLight;
    final textPrimary = isDark ? AppTokens.textPrimaryDark : AppTokens.textPrimaryLight;
    final textMuted = isDark ? AppTokens.textSecondaryDark : AppTokens.textSecondaryLight;

    return Container(
      decoration: BoxDecoration(
        color: bg,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
      ),
      padding: const EdgeInsets.fromLTRB(24, 20, 24, 32),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'SCANNER SHEET',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 1.4,
                  color: primary,
                ),
              ),
              TextButton(
                onPressed: () => Navigator.of(context).pop(),
                child: Text('Close ×', style: TextStyle(color: textMuted)),
              ),
            ],
          ),
          Text(
            'Scan asset or staff ID',
            style: TextStyle(
              fontSize: 26,
              fontWeight: FontWeight.w700,
              color: textPrimary,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            _stateLabel,
            style: TextStyle(fontSize: 14, color: textMuted),
          ),
          const SizedBox(height: 18),
          Container(
            width: double.infinity,
            height: 240,
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: surface,
              borderRadius: BorderRadius.circular(AppTokens.radiusLg),
              border: Border.all(color: border),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                if (_state == ScannerState.scanning) ...[
                  Icon(Icons.qr_code_2, size: 72, color: primary),
                  const SizedBox(height: 12),
                  Text(
                    'Keep the code inside the framing guide.',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 14, color: textMuted),
                  ),
                ] else if (_state == ScannerState.codeDetected) ...[
                  Text('✓', style: TextStyle(fontSize: 44, color: primary)),
                  const SizedBox(height: 8),
                  Text(
                    _detectedCode,
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: textPrimary,
                    ),
                  ),
                ] else if (_state == ScannerState.permissionRequired) ...[
                  Text(
                    'Camera permission needed',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: textPrimary),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Allow camera access to scan an asset tag or staff ID.',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 13, color: textMuted),
                  ),
                ] else if (_state == ScannerState.unrecognizedCode) ...[
                  Text(
                    'Code not recognized',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: textPrimary),
                  ),
                ] else ...[
                  Text(
                    'Camera unavailable',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: textPrimary),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 18),
          SizedBox(
            width: double.infinity,
            height: 52,
            child: ElevatedButton(
              onPressed: () {
                if (_state == ScannerState.codeDetected) {
                  Navigator.of(context).pop(_detectedCode);
                } else if (_state == ScannerState.scanning) {
                  setState(() => _state = ScannerState.codeDetected);
                } else {
                  setState(() => _state = ScannerState.scanning);
                }
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: primary,
                foregroundColor: onPrimary,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(AppTokens.radiusBtn),
                ),
              ),
              child: Text(
                _state == ScannerState.permissionRequired
                    ? 'Allow camera'
                    : _state == ScannerState.codeDetected
                        ? 'Continue'
                        : _state == ScannerState.scanning
                            ? 'Confirm scan'
                            : 'Try again',
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
