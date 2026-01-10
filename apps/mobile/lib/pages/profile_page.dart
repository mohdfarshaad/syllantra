import 'package:flutter/material.dart';
import 'package:mobile/widgets/button.dart';
import 'package:mobile/widgets/editable_list_tile.dart';

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(12),
      child: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            // Circle Avatar

            // Editable Personal Informaton
            EditableListTile(),

            // Sign Out button bottom
            AuthButton(title: "Sign Out", onClick: () {}),
          ],
        ),
      ),
    );
  }
}
