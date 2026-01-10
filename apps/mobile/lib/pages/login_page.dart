import 'package:flutter/material.dart';
import 'package:mobile/widgets/login_form.dart';

class LoginPage extends StatelessWidget {
  const LoginPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(body: Column(children: [LoginForm()]));
  }
}
