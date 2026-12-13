import 'package:flutter/material.dart';

/// Semantic Design System Tokens for Dream Solutions Mobile
/// Mirrors Figma `Visual foundation` (Midnight Glass / Cyan Signal / Pearl Workspace)
/// and `styles/tokens.css`.
class AppTokens {
  // Brand Primary & Accents
  static const Color primaryLight = Color(0xFF137B70); // Operational Teal
  static const Color primaryDark = Color(0xFF64EAD3);  // Cyan Signal
  static const Color onPrimaryLight = Color(0xFFFFFFFF);
  static const Color onPrimaryDark = Color(0xFF06211F);

  static const Color secondaryLight = Color(0xFF0E6E64);
  static const Color secondaryDark = Color(0xFF8CF2DF);

  // Backgrounds & Surfaces
  static const Color bgLight = Color(0xFFEDF2F1); // Pearl Workspace
  static const Color bgDark = Color(0xFF060F15);  // Midnight Canvas

  static const Color surfaceLight = Color(0xFFFFFFFF);
  static const Color surfaceDark = Color(0xFF10242E); // Midnight Glass

  static const Color surface2Light = Color(0xFFE2EAE8);
  static const Color surface2Dark = Color(0xFF162D32);

  static const Color surfaceCardLight = Color(0xFFFFFFFF);
  static const Color surfaceCardDark = Color(0xFF16323F);

  // Text & Typography
  static const Color textPrimaryLight = Color(0xFF162D32); // Ink
  static const Color textPrimaryDark = Color(0xFFEEF8F9);

  static const Color textSecondaryLight = Color(0xFF41595E);
  static const Color textSecondaryDark = Color(0xFFA3BAC3);

  // Semantic Status Badges
  static const Color successTextLight = Color(0xFF0F7B3F);
  static const Color successBgLight = Color(0xFFE3F5EA);
  static const Color successTextDark = Color(0xFF4ADE80);
  static const Color successBgDark = Color(0xFF0F2A1B);

  static const Color warningTextLight = Color(0xFF8A5300);
  static const Color warningBgLight = Color(0xFFFFF1D6);
  static const Color warningTextDark = Color(0xFFFBBF24);
  static const Color warningBgDark = Color(0xFF33270A);

  static const Color dangerTextLight = Color(0xFFC0262D);
  static const Color dangerBgLight = Color(0xFFFDE8E9);
  static const Color dangerTextDark = Color(0xFFFF7B7B);
  static const Color dangerBgDark = Color(0xFF3A1517);

  // Borders & Dividers
  static const Color borderLight = Color(0xFF6D8286);
  static const Color borderDark = Color(0xFF598190);

  static const Color borderSubtleLight = Color(0xFFC5D3D1);
  static const Color borderSubtleDark = Color(0xFF26434E);

  static const Color borderActiveLight = Color(0xFF137B70);
  static const Color borderActiveDark = Color(0xFF64EAD3);

  // Spacing Scale (4px base)
  static const double spaceXs = 4.0;
  static const double spaceSm = 8.0;
  static const double spaceMd = 16.0;
  static const double spaceLg = 24.0;
  static const double spaceXl = 32.0;

  // Radii (Figma Card 18px, Button 14px, Field 12px)
  static const double radiusSm = 8.0;
  static const double radiusMd = 12.0;
  static const double radiusBtn = 14.0;
  static const double radiusLg = 18.0;
}
