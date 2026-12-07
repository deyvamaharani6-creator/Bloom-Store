import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/product.dart';

class ApiService {
  // Flutter Web/Desktop lokal: localhost.
  // Android Emulator: ganti menjadi http://10.0.2.2:3000/api
  // HP fisik: ganti localhost dengan IP laptop.
  static const String baseUrl = 'http://localhost:3000/api';

  static String? token;

  static Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (token != null) 'Authorization': 'Bearer $token',
      };

  static dynamic _decode(http.Response response) {
    try {
      return jsonDecode(response.body);
    } catch (_) {
      throw Exception('Respons server tidak dapat dibaca.');
    }
  }

  static String _errorMessage(dynamic result, String fallback) {
    if (result is Map && result['message'] is String) {
      final message = result['message'] as String;
      final errors = result['errors'];
      if (errors is List && errors.isNotEmpty) {
        return '$message: ${errors.join(', ')}';
      }
      return message;
    }
    return fallback;
  }

  static Future<Map<String, dynamic>> register({
    required String name,
    String? phone,
    required String email,
    required String password,
  }) async {
    final response = await http
        .post(
          Uri.parse('$baseUrl/auth/register'),
          headers: _headers,
          body: jsonEncode({
            'name': name.trim(),
            'phone': phone == null || phone.trim().isEmpty ? null : phone.trim(),
            'email': email.trim(),
            'password': password,
          }),
        )
        .timeout(const Duration(seconds: 20));

    final result = _decode(response);
    if (response.statusCode == 201) {
      final data = Map<String, dynamic>.from(result['data'] ?? {});
      token = data['token'] as String?;
      return Map<String, dynamic>.from(result);
    }
    throw Exception(_errorMessage(result, 'Registrasi gagal.'));
  }

  static Future<Map<String, dynamic>> login(
    String email,
    String password,
  ) async {
    final response = await http
        .post(
          Uri.parse('$baseUrl/auth/login'),
          headers: _headers,
          body: jsonEncode({
            'email': email.trim(),
            'password': password,
          }),
        )
        .timeout(const Duration(seconds: 20));

    final result = _decode(response);
    if (response.statusCode == 200) {
      final data = Map<String, dynamic>.from(result['data'] ?? {});
      token = data['token'] as String?;
      return Map<String, dynamic>.from(result);
    }
    throw Exception(_errorMessage(result, 'Login gagal.'));
  }

  static Future<List<Product>> getProducts() async {
    final response = await http
        .get(Uri.parse('$baseUrl/products'))
        .timeout(const Duration(seconds: 20));
    final result = _decode(response);

    if (response.statusCode == 200) {
      final List<dynamic> products = result['data'] ?? [];
      return products
          .map((item) => Product.fromJson(Map<String, dynamic>.from(item)))
          .toList();
    }
    throw Exception(_errorMessage(result, 'Gagal mengambil produk.'));
  }

  static Future<List<Map<String, dynamic>>> getCategories() async {
    final response = await http
        .get(Uri.parse('$baseUrl/categories'))
        .timeout(const Duration(seconds: 20));
    final result = _decode(response);

    if (response.statusCode == 200) {
      return List<Map<String, dynamic>>.from(result['data'] ?? []);
    }
    throw Exception(_errorMessage(result, 'Gagal mengambil kategori.'));
  }

  static Future<Map<String, dynamic>> getMe() async {
    final response = await http
        .get(Uri.parse('$baseUrl/auth/me'), headers: _headers)
        .timeout(const Duration(seconds: 20));
    final result = _decode(response);

    if (response.statusCode == 200) {
      return Map<String, dynamic>.from(result['data'] ?? {});
    }
    throw Exception(_errorMessage(result, 'Gagal mengambil profil.'));
  }
}
