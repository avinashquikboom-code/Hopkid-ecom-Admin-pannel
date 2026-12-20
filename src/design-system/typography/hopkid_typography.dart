import 'package:flutter/material.dart';

/// Centralized HOPKID Brand Typography System.
/// - Fredoka: Brand headings, page titles, hero banners, empty-state headings.
/// - Inter: Body text, forms, tables, prices, navigation, technical/admin data.
class HopkidTypography {
  HopkidTypography._();

  static const String brandFont = 'Fredoka';
  static const String bodyFont = 'Inter';

  static const List<String> brandFallback = <String>['Inter', 'sans-serif'];
  static const List<String> bodyFallback = <String>['sans-serif'];

  static TextTheme buildTextTheme({
    required Color primaryText,
    required Color secondaryText,
  }) {
    return TextTheme(
      displayLarge: TextStyle(
        fontFamily: brandFont,
        fontFamilyFallback: brandFallback,
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.15,
        letterSpacing: -0.4,
        color: primaryText,
      ),
      displayMedium: TextStyle(
        fontFamily: brandFont,
        fontFamilyFallback: brandFallback,
        fontSize: 26,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: -0.3,
        color: primaryText,
      ),
      headlineLarge: TextStyle(
        fontFamily: brandFont,
        fontFamilyFallback: brandFallback,
        fontSize: 22,
        fontWeight: FontWeight.w600,
        height: 1.25,
        color: primaryText,
      ),
      headlineMedium: TextStyle(
        fontFamily: brandFont,
        fontFamilyFallback: brandFallback,
        fontSize: 18,
        fontWeight: FontWeight.w600,
        height: 1.3,
        color: primaryText,
      ),
      titleLarge: TextStyle(
        fontFamily: brandFont,
        fontFamilyFallback: brandFallback,
        fontSize: 16,
        fontWeight: FontWeight.w600,
        height: 1.35,
        color: primaryText,
      ),
      titleMedium: TextStyle(
        fontFamily: bodyFont,
        fontFamilyFallback: bodyFallback,
        fontSize: 15,
        fontWeight: FontWeight.w600,
        height: 1.35,
        color: primaryText,
      ),
      titleSmall: TextStyle(
        fontFamily: bodyFont,
        fontFamilyFallback: bodyFallback,
        fontSize: 13,
        fontWeight: FontWeight.w600,
        height: 1.35,
        color: primaryText,
      ),
      bodyLarge: TextStyle(
        fontFamily: bodyFont,
        fontFamilyFallback: bodyFallback,
        fontSize: 15,
        fontWeight: FontWeight.w400,
        height: 1.5,
        color: primaryText,
      ),
      bodyMedium: TextStyle(
        fontFamily: bodyFont,
        fontFamilyFallback: bodyFallback,
        fontSize: 13,
        fontWeight: FontWeight.w400,
        height: 1.45,
        color: secondaryText,
      ),
      bodySmall: TextStyle(
        fontFamily: bodyFont,
        fontFamilyFallback: bodyFallback,
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.4,
        color: secondaryText,
      ),
      labelLarge: TextStyle(
        fontFamily: bodyFont,
        fontFamilyFallback: bodyFallback,
        fontSize: 14,
        fontWeight: FontWeight.w600,
        height: 1.2,
        color: primaryText,
      ),
      labelMedium: TextStyle(
        fontFamily: bodyFont,
        fontFamilyFallback: bodyFallback,
        fontSize: 12,
        fontWeight: FontWeight.w600,
        height: 1.2,
        color: secondaryText,
      ),
      labelSmall: TextStyle(
        fontFamily: bodyFont,
        fontFamilyFallback: bodyFallback,
        fontSize: 11,
        fontWeight: FontWeight.w500,
        height: 1.2,
        color: secondaryText,
      ),
    );
  }
}
