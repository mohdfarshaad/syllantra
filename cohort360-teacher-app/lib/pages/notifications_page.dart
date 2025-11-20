import 'package:flutter/material.dart';

class NotificationsPage extends StatelessWidget {
  const NotificationsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              "Notifications Page",
              style: TextStyle(fontSize: 30, fontWeight: FontWeight.normal),
            ),
          ],
        ),
      ),
    );
  }
}
