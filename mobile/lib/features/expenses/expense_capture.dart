import 'dart:convert';
import 'package:crypto/crypto.dart';

class ExpenseCaptureModel {
  final String staffId;
  final String category;
  final int amountPaise;
  final String? receiptPath;
  final int? odometerStart;
  final int? odometerEnd;
  final double? petrolLitres;
  final String? notes;
  final DateTime expenseDate;

  ExpenseCaptureModel({
    required this.staffId,
    required this.category,
    required this.amountPaise,
    this.receiptPath,
    this.odometerStart,
    this.odometerEnd,
    this.petrolLitres,
    this.notes,
    DateTime? date,
  }) : expenseDate = date ?? DateTime.now();

  /// Validates odometer constraints for petrol claims
  bool validatePetrolClaim() {
    if (category != 'PETROL_BIKE') return true;
    if (odometerStart == null || odometerEnd == null) return false;
    return odometerEnd! > odometerStart!;
  }

  /// Computes distance traveled in km
  int get distanceKm {
    if (odometerStart == null || odometerEnd == null) return 0;
    return (odometerEnd! - odometerStart!).clamp(0, 100000);
  }

  /// Generates duplicate detection hash over date, amount, and staff
  String generateDuplicateHash() {
    final dateStr = expenseDate.toIso8601String().split('T')[0];
    final raw = '$staffId|$category|$amountPaise|$dateStr';
    return sha256.convert(utf8.encode(raw)).toString();
  }

  Map<String, dynamic> toJson() {
    return {
      'staffId': staffId,
      'category': category,
      'amountPaise': amountPaise,
      'receiptPath': receiptPath,
      'odometerStart': odometerStart,
      'odometerEnd': odometerEnd,
      'petrolLitres': petrolLitres,
      'distanceKm': distanceKm,
      'notes': notes,
      'expenseDate': expenseDate.toIso8601String(),
      'duplicateHash': generateDuplicateHash(),
    };
  }
}
