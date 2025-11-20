import 'package:flutter/material.dart';

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              CircleAvatar(backgroundColor: Colors.black, radius: 80),

              SizedBox(height: 30),
              ListTile(
                title: Text("Full Name"),
                hoverColor: Colors.blueGrey,
                shape: Border.all(color: Colors.black12),
              ),

              SizedBox(height: 10),

              ListTile(
                title: Text("Email"),
                hoverColor: Colors.blueGrey,
                shape: Border.all(color: Colors.black12),
              ),

              SizedBox(height: 10),
              ListTile(
                title: Text("Username"),
                hoverColor: Colors.blueGrey,
                shape: Border.all(color: Colors.black12),
              ),

              SizedBox(height: 10),

              ListTile(
                title: Text("Phone"),
                hoverColor: Colors.blueGrey,
                shape: Border.all(color: Colors.black12),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
