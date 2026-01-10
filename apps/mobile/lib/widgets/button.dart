import 'package:flutter/material.dart';

class AuthButton extends StatelessWidget {
  final String title;
  final VoidCallback onClick;
  const AuthButton({super.key, required this.title, required this.onClick});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 50,
      width: 100,
      decoration: BoxDecoration(
        color: Colors.amber,
        borderRadius: BorderRadius.circular(20),
      ),
      child: GestureDetector(
        onTap: onClick,
        child: Center(child: Text(title)),
      ),
    );
  }
}
