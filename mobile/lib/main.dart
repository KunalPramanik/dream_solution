import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/tokens.dart';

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

class DreamSolutionsMobileApp extends StatelessWidget {
  final AppFlavor flavor;

  const DreamSolutionsMobileApp({super.key, required this.flavor});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Dream Solutions Field Hub',
      debugShowCheckedModeBanner: flavor == AppFlavor.dev,
      themeMode: ThemeMode.system,
      theme: ThemeData(
        brightness: Brightness.light,
        scaffoldBackgroundColor: AppTokens.bgLight,
        primaryColor: AppTokens.primaryLight,
        cardColor: AppTokens.surfaceCardLight,
        colorScheme: const ColorScheme.light(
          primary: AppTokens.primaryLight,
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
          secondary: AppTokens.secondaryDark,
          surface: AppTokens.surfaceDark,
        ),
      ),
      home: const Scaffold(
        body: Center(
          child: Text(
            'Dream Solutions Mobile Field Hub',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AppTokens.textPrimaryLight,
            ),
          ),
        ),
      ),
    );
  }
}
