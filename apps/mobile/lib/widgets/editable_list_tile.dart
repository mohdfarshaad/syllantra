import 'package:flutter/material.dart';

class EditableListTile extends StatelessWidget {
  const EditableListTile({super.key});

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(Icons.person),
      title: Text('User Name'),
      subtitle: Text('User Email'),
      trailing: Icon(Icons.arrow_forward_ios),
      onTap: () {
        /* Handle tap */
      },
    );
  }
}
