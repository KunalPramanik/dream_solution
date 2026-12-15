import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/tokens.dart';
import 'features/auth/pin_auth_screen.dart';

enum AppFlavor { dev, prod }

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  // Production security configuration:
  // In native Android MainActivity: getWindow().setFlags(FLAG_SECURE, FLAG_SECURE)
  // In native iOS AppDelegate: overlay privacy snapshot on applicationWillResignActive
  runApp(
    const ProviderScope(
      child: DreamSolutionsMobileApp(flavor: AppFlavor.prod),
    ),
  );
}

class DreamSolutionsMobileApp extends StatefulWidget {
  final AppFlavor flavor;

  const DreamSolutionsMobileApp({super.key, required this.flavor});

  @override
  State<DreamSolutionsMobileApp> createState() => _DreamSolutionsMobileAppState();
}

class _DreamSolutionsMobileAppState extends State<DreamSolutionsMobileApp> {
  ThemeMode _themeMode = ThemeMode.dark;

  void _toggleTheme() {
    setState(() {
      _themeMode =
          _themeMode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Dream Solutions Field Hub',
      debugShowCheckedModeBanner: widget.flavor == AppFlavor.dev,
      themeMode: _themeMode,
      theme: ThemeData(
        brightness: Brightness.light,
        scaffoldBackgroundColor: AppTokens.bgLight,
        primaryColor: AppTokens.primaryLight,
        cardColor: AppTokens.surfaceCardLight,
        colorScheme: const ColorScheme.light(
          primary: AppTokens.primaryLight,
          onPrimary: AppTokens.onPrimaryLight,
          secondary: AppTokens.secondaryLight,
          surface: AppTokens.surfaceLight,
        ),
      ),
      darkTheme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: AppTokens.bgDark,
        primaryColor: AppTokens.primaryDark,
        cardColor: AppTokens.surfaceCardDark,
        colorScheme: const ColorScheme.dark(
          primary: AppTokens.primaryDark,
          onPrimary: AppTokens.onPrimaryDark,
          secondary: AppTokens.secondaryDark,
          surface: AppTokens.surfaceDark,
        ),
      ),
      home: PinAuthScreen(onToggleTheme: _toggleTheme),
    );
  }
}
