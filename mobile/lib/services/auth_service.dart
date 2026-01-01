import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:mobile/constants/api_constants.dart';
import 'package:mobile/models/auth_response.dart';
import 'package:mobile/models/user_model.dart';

import 'storage_service.dart';

class AuthService {
  final StorageService _storage = StorageService();

  // Login with mobile endpoint
  Future<AuthResponse> login({
    required String email,
    required String password,
  }) async {
    try {
      final url = Uri.parse(
        '${ApiConstants.baseUrl}${ApiConstants.loginMobile}',
      );

      final response = await http
          .post(
            url,
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'email': email, 'password': password}),
          )
          .timeout(ApiConstants.timeout);

      final data = jsonDecode(response.body);

      if (response.statusCode == 200 || response.statusCode == 201) {
        final authResponse = AuthResponse.fromJson(data);

        // Save tokens if login successful
        if (authResponse.success && authResponse.accessToken != null) {
          await _storage.saveTokens(
            accessToken: authResponse.accessToken!,
            refreshToken: authResponse.refreshToken,
          );

          if (authResponse.user != null) {
            await _storage.saveUserId(authResponse.user!.id);
          }
        }

        return authResponse;
      } else {
        return AuthResponse(
          success: false,
          message: data['message'] ?? 'Login failed',
        );
      }
    } catch (e) {
      return AuthResponse(
        success: false,
        message: 'Network error: ${e.toString()}',
      );
    }
  }

  // Get current user
  Future<User?> getCurrentUser() async {
    try {
      final token = await _storage.getAccessToken();

      if (token == null) return null;

      final url = Uri.parse('${ApiConstants.baseUrl}${ApiConstants.getMe}');

      final response = await http
          .get(
            url,
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer $token',
            },
          )
          .timeout(ApiConstants.timeout);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return User.fromJson(data['user'] ?? data);
      }

      return null;
    } catch (e) {
      return null;
    }
  }

  // Refresh token
  Future<bool> refreshToken() async {
    try {
      final refreshToken = await _storage.getRefreshToken();

      if (refreshToken == null) return false;

      final url = Uri.parse('${ApiConstants.baseUrl}${ApiConstants.refresh}');

      final response = await http
          .post(
            url,
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'refreshToken': refreshToken}),
          )
          .timeout(ApiConstants.timeout);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final authResponse = AuthResponse.fromJson(data);

        if (authResponse.accessToken != null) {
          await _storage.saveTokens(
            accessToken: authResponse.accessToken!,
            refreshToken: authResponse.refreshToken,
          );
          return true;
        }
      }

      return false;
    } catch (e) {
      return false;
    }
  }

  // Logout
  Future<bool> logout() async {
    try {
      final token = await _storage.getAccessToken();

      if (token != null) {
        final url = Uri.parse('${ApiConstants.baseUrl}${ApiConstants.logout}');

        await http
            .post(
              url,
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer $token',
              },
            )
            .timeout(ApiConstants.timeout);
      }

      // Clear local storage regardless of API response
      await _storage.clearAll();
      return true;
    } catch (e) {
      // Clear local storage even if API call fails
      await _storage.clearAll();
      return true;
    }
  }

  // Check if user is logged in
  Future<bool> isLoggedIn() async {
    return await _storage.hasToken();
  }
}
