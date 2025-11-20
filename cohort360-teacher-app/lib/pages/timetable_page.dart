import 'package:flutter/material.dart';
import 'package:mobile/components/timetable.dart';

class TimeTablePage extends StatelessWidget {
  const TimeTablePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text("Timetable", style: TextStyle(fontSize: 25))),
      body: Padding(
        padding: const EdgeInsets.only(left: 20, right: 20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            TimeTable(),

            Text("Events", style: TextStyle(fontSize: 20)),
            SizedBox(height: 20),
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
    );
  }
}
