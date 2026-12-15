import 'package:flutter/material.dart';
import '../../core/tokens.dart';
import '../scanner/scanner_sheet.dart';
import 'expense_capture.dart';

/// Figma Frames:
/// - `Mobile companion · Expense capture` (3:7354)
/// - `Mobile companion · Expense offline` (3:7414)
/// - `Mobile companion · Receipt upload failed` (3:7438)
/// - `Mobile companion · Expense submitted` (3:7461)
/// - `Mobile companion · Expense capture · Light` (3:7511)
class ExpenseCaptureScreen extends StatefulWidget {
  final VoidCallback onToggleTheme;

  const ExpenseCaptureScreen({super.key, required this.onToggleTheme});

  @override
  State<ExpenseCaptureScreen> createState() => _ExpenseCaptureScreenState();
}

class _ExpenseCaptureScreenState extends State<ExpenseCaptureScreen> {
  final _amountCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  String _category = 'Cash voucher / Petrol claim';
  bool _isOffline = false;
  bool _receiptFailed = false;
  bool _submitted = false;
  String? _receiptPath;

  static const _categories = <String>[
    'Cash voucher / Petrol claim',
    'Food / Tea allowance',
    'Local conveyance',
    'Site hardware / consumables',
  ];

  @override
  void dispose() {
    _amountCtrl.dispose();
    _descCtrl.dispose();
    super.dispose();
  }

  void _openScanner() {
    showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => const ScannerSheet(),
    ).then((scannedCode) {
      if (scannedCode != null && mounted) {
        setState(() {
          _descCtrl.text =
              '${_descCtrl.text.isEmpty ? '' : '${_descCtrl.text} · '}Asset: $scannedCode';
        });
      }
    });
  }

  void _submit() {
    final amountValue = double.tryParse(_amountCtrl.text.trim()) ?? 0;
    if (amountValue <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid expense amount.')),
      );
      return;
    }

    final model = ExpenseCaptureModel(
      staffId: 'FIELD-TECH',
      category: _category,
      amountPaise: (amountValue * 100).round(),
      receiptPath: _receiptPath,
      notes: _descCtrl.text.trim(),
    );

    // Trigger duplicate hash generation & validation
    model.generateDuplicateHash();
    setState(() {
      _submitted = true;
    });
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
    final warnBg = isDark ? AppTokens.warningBgDark : AppTokens.warningBgLight;
    final warnText = isDark ? AppTokens.warningTextDark : AppTokens.warningTextLight;
    final dangerBg = isDark ? AppTokens.dangerBgDark : AppTokens.dangerBgLight;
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
                  Row(
                    children: [
                      IconButton(
                        onPressed: _openScanner,
                        tooltip: 'Scan asset or staff ID',
                        icon: Icon(Icons.qr_code_scanner, color: primary),
                      ),
                      IconButton(
                        onPressed: () => setState(() => _isOffline = !_isOffline),
                        tooltip: 'Toggle offline preview',
                        icon: Icon(
                          _isOffline ? Icons.cloud_off : Icons.cloud_done_outlined,
                          color: _isOffline ? warnText : textMuted,
                        ),
                      ),
                      IconButton(
                        onPressed: widget.onToggleTheme,
                        tooltip: 'Toggle theme',
                        icon: Icon(Icons.contrast, color: textPrimary),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 18),
              Text(
                'EXPENSES / FIELD CAPTURE',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 1.4,
                  color: primary,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                _submitted ? 'Claim submitted.' : 'Capture an expense.',
                style: TextStyle(
                  fontSize: 30,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -0.5,
                  color: textPrimary,
                ),
              ),
              const SizedBox(height: 20),
              if (_submitted) ...[
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: surface,
                    borderRadius: BorderRadius.circular(AppTokens.radiusLg),
                    border: Border.all(color: border),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('✓', style: TextStyle(fontSize: 42, color: primary)),
                      const SizedBox(height: 12),
                      Text(
                        'Ready for the approval workflow.',
                        style: TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.w700,
                          color: textPrimary,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        'Claim queued with duplicate protection hash and timestamp verification.',
                        style: TextStyle(fontSize: 14, color: textMuted),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: OutlinedButton(
                    onPressed: () {
                      setState(() {
                        _submitted = false;
                        _amountCtrl.clear();
                        _descCtrl.clear();
                        _receiptPath = null;
                      });
                    },
                    style: OutlinedButton.styleFrom(
                      side: BorderSide(color: border),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(AppTokens.radiusBtn),
                      ),
                    ),
                    child: Text(
                      'Back to expenses',
                      style: TextStyle(fontWeight: FontWeight.w700, color: textPrimary),
                    ),
                  ),
                ),
              ] else ...[
                if (_isOffline) ...[
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(16),
                    margin: const EdgeInsets.only(bottom: 18),
                    decoration: BoxDecoration(
                      color: warnBg,
                      borderRadius: BorderRadius.circular(AppTokens.radiusMd),
                      border: Border.all(color: warnText.withOpacity(0.4)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'OFFLINE / Pending sync',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                            color: warnText,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Claims are stored in the local encrypted outbox and sync automatically.',
                          style: TextStyle(fontSize: 12, color: textPrimary),
                        ),
                      ],
                    ),
                  ),
                ],
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: surface,
                    borderRadius: BorderRadius.circular(AppTokens.radiusLg),
                    border: Border.all(color: border),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Category', style: TextStyle(fontWeight: FontWeight.w600, color: textPrimary)),
                      const SizedBox(height: 8),
                      DropdownButtonFormField<String>(
                        value: _category,
                        dropdownColor: surface,
                        decoration: InputDecoration(
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(AppTokens.radiusMd),
                          ),
                        ),
                        items: _categories
                            .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                            .toList(),
                        onChanged: (val) => setState(() => _category = val ?? _category),
                      ),
                      const SizedBox(height: 16),
                      Text('Amount', style: TextStyle(fontWeight: FontWeight.w600, color: textPrimary)),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _amountCtrl,
                        keyboardType: const TextInputType.numberWithOptions(decimal: true),
                        decoration: InputDecoration(
                          hintText: 'Enter amount',
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(AppTokens.radiusMd),
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),
                      Text('Description', style: TextStyle(fontWeight: FontWeight.w600, color: textPrimary)),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _descCtrl,
                        decoration: InputDecoration(
                          hintText: 'Add claim details',
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(AppTokens.radiusMd),
                          ),
                        ),
                      ),
                      const SizedBox(height: 18),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: _receiptFailed ? dangerBg : Colors.transparent,
                          borderRadius: BorderRadius.circular(AppTokens.radiusMd),
                          border: Border.all(
                            color: _receiptFailed ? dangerText : border,
                          ),
                        ),
                        child: _receiptFailed
                            ? Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Receipt upload failed',
                                    style: TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.w700,
                                      color: dangerText,
                                    ),
                                  ),
                                  const SizedBox(height: 6),
                                  Text(
                                    'Check the connection and try again.',
                                    style: TextStyle(fontSize: 13, color: textMuted),
                                  ),
                                  const SizedBox(height: 12),
                                  SizedBox(
                                    width: double.infinity,
                                    height: 46,
                                    child: OutlinedButton(
                                      onPressed: () => setState(() {
                                        _receiptFailed = false;
                                        _receiptPath = 'receipt_captured.jpg';
                                      }),
                                      child: const Text('Retry upload'),
                                    ),
                                  ),
                                ],
                              )
                            : InkWell(
                                onTap: () => setState(() {
                                  _receiptPath = 'receipt_${DateTime.now().millisecondsSinceEpoch}.jpg';
                                }),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      _receiptPath == null
                                          ? '↑  Add a receipt'
                                          : '✓  Receipt attached',
                                      style: TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w700,
                                        color: textPrimary,
                                      ),
                                    ),
                                    const SizedBox(height: 6),
                                    Text(
                                      _receiptPath ??
                                          'Capture or attach a clear voucher/bill image.',
                                      style: TextStyle(fontSize: 13, color: textMuted),
                                    ),
                                  ],
                                ),
                              ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                SizedBox(
                  width: double.infinity,
                  height: 54,
                  child: ElevatedButton(
                    onPressed: _submit,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: primary,
                      foregroundColor: onPrimary,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(AppTokens.radiusBtn),
                      ),
                    ),
                    child: const Text(
                      'Submit expense ↗',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
