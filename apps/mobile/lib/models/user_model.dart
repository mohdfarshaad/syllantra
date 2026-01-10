enum UserRole { superAdmin, orgAdmin, teacher }

class User {
  final String id;
  final String fullName;
  final String email;
  final String username;
  final Enum role;
  String? avatarUrl;
  String? organizationId;

  User({
    required this.id,
    required this.fullName,
    required this.email,
    required this.username,
    required this.role,
    this.avatarUrl,
    this.organizationId,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['_id'] ?? json['id'] ?? '',
      email: json['email'] ?? '',
      username: json['username'],
      fullName: json['fullName'],
      role: json['role'],
      avatarUrl: json['avatarUrl'],
      organizationId: json['organizationId'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'username': username,
      'fullName': fullName,
      'role': role,
      'avatarUrl': avatarUrl,
      'organizationId': organizationId,
    };
  }
}
