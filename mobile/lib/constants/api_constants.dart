class ApiConstants {
  static const String baseUrl = 'http://localhost:8000';

  // Auth endpoints
  static const String register = '/auth/register';
  static const String loginWeb = '/auth/login';
  static const String loginMobile = '/auth/login/mobile';
  static const String getMe = '/auth/me';
  static const String refresh = '/auth/refresh';
  static const String logout = '/auth/logout';

  // Timeout duration
  static const Duration timeout = Duration(seconds: 30);
}
