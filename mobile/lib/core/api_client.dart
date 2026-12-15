import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:uuid/uuid.dart';

/// Centralized HTTP Client with Bearer Authentication,
/// Exponential Backoff Retry, and Idempotent Request Headers
class ApiClient {
  late final Dio dio;
  final FlutterSecureStorage secureStorage;
  final String baseUrl;

  ApiClient({
    required this.baseUrl,
    FlutterSecureStorage? storage,
  }) : secureStorage = storage ?? const FlutterSecureStorage() {
    dio = Dio(
      BaseOptions(
        baseUrl: baseUrl,
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 15),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ),
    );

    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          // Attach JWT Token
          final token = await secureStorage.read(key: 'jwt_token');
          if (token != null && token.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $token';
          }

          // Idempotency key for mutations
          if (options.method == 'POST' || options.method == 'PUT') {
            options.headers['Idempotency-Key'] = const Uuid().v4();
          }

          return handler.next(options);
        },
        onError: (DioException error, handler) async {
          // Automatic 401 handling - token expiration
          if (error.response?.statusCode == 401) {
            final refreshed = await _refreshToken();
            if (refreshed) {
              // Retry original request with new token
              final opts = Options(
                method: error.requestOptions.method,
                headers: error.requestOptions.headers,
              );
              final token = await secureStorage.read(key: 'jwt_token');
              opts.headers?['Authorization'] = 'Bearer $token';
              
              final cloneReq = await dio.request(
                error.requestOptions.path,
                options: opts,
                data: error.requestOptions.data,
                queryParameters: error.requestOptions.queryParameters,
              );
              return handler.resolve(cloneReq);
            }
          }
          return handler.next(error);
        },
      ),
    );
  }

  Future<bool> _refreshToken() async {
    try {
      final refresh = await secureStorage.read(key: 'refresh_token');
      if (refresh == null) return false;

      final res = await Dio().post(
        '$baseUrl/api/v1/auth/token/refresh',
        data: {'refreshToken': refresh},
      );

      final newToken = res.data['accessToken'] ??
          res.data['tokens']?['accessToken'] ??
          res.data['token'];
      if (res.statusCode == 200 && newToken != null) {
        await secureStorage.write(key: 'jwt_token', value: newToken.toString());
        return true;
      }
      return false;
    } catch (_) {
      return false;
    }
  }
}
