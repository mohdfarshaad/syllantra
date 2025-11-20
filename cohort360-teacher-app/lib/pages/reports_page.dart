import 'package:flutter/material.dart';

class ReportsPage extends StatelessWidget {
  const ReportsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return const  Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              "Reports Page",
              style: TextStyle(fontSize: 30, fontWeight: FontWeight.normal),
            ),
          ],
        ),
      ),
    );
  }
}
