import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:mobile/pages/home_page.dart';
import 'package:mobile/pages/profile_page.dart';
import 'package:mobile/pages/reports_page.dart';
import 'package:mobile/pages/schedules_page.dart';
import 'package:mobile/widgets/bottom_navigation_bar.dart';

class CohortApp extends StatefulWidget {
  const CohortApp({super.key});

  @override
  State<CohortApp> createState() => _AppState();
}

class _AppState extends State<CohortApp> {
  int _currentIndex = 0;

  final List<Widget> _pages = [
    const HomePage(),
    const SchedulesPage(),
    const ReportsPage(),
    const ProfilePage(),
  ];

  @override
  Widget build(BuildContext context) {
    SystemChrome.setSystemUIOverlayStyle(
      const SystemUiOverlayStyle(
        statusBarColor: Colors.transparent,
        // statusBarIconBrightness: Brightness.light,
      ),
    );
    return SafeArea(
      top: true,
      bottom: false,
      left: false,
      right: false,
      child: Scaffold(
        bottomNavigationBar: CustomBottomNavigationBar(
          currentIndex: _currentIndex,
          onTap: (index) {
            setState(() {
              _currentIndex = index;
            });
          },
        ),
        body: _pages[_currentIndex],
      ),
    );
  }
}
