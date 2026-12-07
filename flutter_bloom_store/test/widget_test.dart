import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_bloom_store/main.dart';

void main() {
  testWidgets('Bloom Store app renders', (WidgetTester tester) async {
    await tester.pumpWidget(const BloomStoreApp());
    expect(find.byType(MaterialApp), findsOneWidget);
  });
}
