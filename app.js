/**
 * AXIONIX - DESKTOP SaaS PORTAL APPLICATION LOGIC
 * Pair programmed with Antigravity
 */

// 1. Data Store for 15 Screens (Specs, Flutter Code, REST API specs, and Desktop HTML views)
const screensData = {
    splash: {
        title: "Splash Screen",
        taskId: "Task #1",
        description: "App launch screen displaying the animated brand logo, loading indicator, and app metadata. Initializes dependencies, checks login tokens, and directs the routing sequence.",
        highlights: [
            "Smooth logo scale-up animation with a blur glow radial backdrop.",
            "Visual loading spinner indicating authentication and local cache verification.",
            "Riverpod provider checks shared preferences to determine if user should route to Onboarding, Login, or Home Dashboard."
        ],
        code: `// lib/screens/splash_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:AXIONIX/providers/auth_provider.dart';
import 'package:AXIONIX/screens/dashboard_screen.dart';
import 'package:AXIONIX/screens/login_screen.dart';
import 'package:AXIONIX/screens/onboarding_screen.dart';

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({Key? key}) : super(key: key);

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> {
  @override
  void initState() {
    super.initState();
    _bootstrapApp();
  }

  Future<void> _bootstrapApp() async {
    await Future.delayed(const Duration(seconds: 2));
    final authState = ref.read(authProvider);
    final isFirstRun = ref.read(firstRunProvider);

    if (isFirstRun) {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const OnboardingScreen())
      );
    } else if (authState.isAuthenticated) {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const DashboardScreen())
      );
    } else {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const LoginScreen())
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0F172A),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Image.asset('assets/images/logo.png', width: 100),
            const SizedBox(height: 16),
            const CircularProgressIndicator(
              valueColor: AlwaysStoppedAnimation<Color>(Color(0xFF6366F1)),
            ),
          ],
        ),
      ),
    );
  }
}`,
        api: {
            method: "GET",
            url: "/api/v1/auth/status",
            payload: `// Headers
{
  "Authorization": "Bearer token_from_local_storage"
}`,
            response: `{
  "status": "success",
  "authenticated": true,
  "user": {
    "uid": "adm_881297",
    "name": "Ricky",
    "role": "store_admin"
  }
}`
        },
        html: `
        <div class="splash-container">
            <div class="desktop-splash-logo">
                <img src="logo.png" alt="AXIONIX Logo">
            </div>
            <h1 class="desktop-splash-title">AXION<span>IX</span></h1>
            <p class="splash-tagline">Admin Companion System · Flutter + Firebase</p>
            <div class="splash-loader">
                <div class="spinner"></div>
                <span>Initializing local database caches & assets...</span>
            </div>
        </div>`
    },
    onboarding: {
        title: "Onboarding Flow",
        taskId: "Task #2",
        description: "Multi-step onboarding form for registering the administrator's profile, defining their store specifications, selecting product tags, and mapping store interests.",
        highlights: [
            "Progress bar displays step navigation visually.",
            "Validates user inputs in real-time before unlocking next step.",
            "Selectable product tag clouds allow custom interest mappings."
        ],
        code: `// lib/providers/onboarding_provider.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

class OnboardingData {
  final String adminName;
  final String storeName;
  final double latitude;
  final double longitude;
  final List<String> interests;

  OnboardingData({
    this.adminName = '',
    this.storeName = '',
    this.latitude = 0.0,
    this.longitude = 0.0,
    this.interests = const [],
  });

  OnboardingData copyWith({
    String? adminName,
    String? storeName,
    double? latitude,
    double? longitude,
    List<String>? interests,
  }) {
    return OnboardingData(
      adminName: adminName ?? this.adminName,
      storeName: storeName ?? this.storeName,
      latitude: latitude ?? this.latitude,
      longitude: longitude ?? this.longitude,
      interests: interests ?? this.interests,
    );
  }
}

class OnboardingNotifier extends StateNotifier<OnboardingData> {
  OnboardingNotifier() : super(OnboardingData());

  void setAdminInfo(String name) => state = state.copyWith(adminName: name);
  void setStoreInfo(String name, double lat, double lng) => 
      state = state.copyWith(storeName: name, latitude: lat, longitude: lng);
  
  void toggleInterest(String interest) {
    final list = List<String>.from(state.interests);
    if (list.contains(interest)) {
      list.remove(interest);
    } else {
      list.add(interest);
    }
    state = state.copyWith(interests: list);
  }
}

final onboardingProvider = StateNotifierProvider<OnboardingNotifier, OnboardingData>(
  (ref) => OnboardingNotifier()
);`,
        api: {
            method: "POST",
            url: "/api/v1/store/register",
            payload: `{
  "admin_name": "Ricky",
  "store_name": "Tech Emporium",
  "location": {
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "wifi_ssid": "FreeSaleWiFi",
  "interests": ["tech", "gadgets", "deals"]
}`,
            response: `{
  "status": "success",
  "store_id": "str_f928a81",
  "registered_at": "2026-07-03T13:32:00Z"
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Onboarding Wizard</h2>
                    <p>Setup your administrator credentials and store location variables</p>
                </div>
            </div>
            
            <div class="desktop-wizard-card">
                <div class="wizard-progress-section">
                    <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700;">
                        <span id="onboard-step-num">STEP 1 OF 3</span>
                        <span id="onboard-step-name">ADMIN PROFILE</span>
                    </div>
                    <div class="wizard-progress-bar-bg">
                        <div class="wizard-progress-bar-fill" id="onboard-prog" style="width: 33.3%;"></div>
                    </div>
                </div>

                <!-- STEP 1 -->
                <div class="onboarding-step active-step" id="onboard-step1">
                    <div class="form-group">
                        <label>ADMINISTRATOR FULL NAME</label>
                        <input type="text" class="form-input" id="onboard-input-name" placeholder="Reynold Ricky" value="Ricky">
                        <span class="validation-message" id="onboard-input-name-error"></span>
                    </div>
                    <div class="form-group">
                        <label>CONTACT EMAIL ADDRESS</label>
                        <input type="email" class="form-input" id="onboard-input-email" placeholder="ricky@example.com" value="ricky@AXIONIX.com">
                        <span class="validation-message" id="onboard-input-email-error"></span>
                    </div>
                    <div style="display:flex; justify-content:flex-end; margin-top:20px;">
                        <button class="btn-wizard-nav" onclick="nextOnboardingStep(2)">
                            Next Step <i data-lucide="arrow-right" style="width:14px; height:14px;"></i>
                        </button>
                    </div>
                </div>

                <!-- STEP 2 -->
                <div class="onboarding-step" id="onboard-step2">
                    <div class="form-group">
                        <label>STORE BRAND NAME</label>
                        <input type="text" class="form-input" id="onboard-input-store" placeholder="Tech Emporium" value="Tech Store">
                        <span class="validation-message" id="onboard-input-store-error"></span>
                    </div>
                    <div class="form-grid-2">
                        <div class="form-group">
                            <label>GPS LATITUDE</label>
                            <input type="text" class="form-input" id="onboard-input-lat" placeholder="37.7749" value="37.7749">
                            <span class="validation-message" id="onboard-input-lat-error"></span>
                        </div>
                        <div class="form-group">
                            <label>GPS LONGITUDE</label>
                            <input type="text" class="form-input" id="onboard-input-lng" placeholder="-122.4194" value="-122.4194">
                            <span class="validation-message" id="onboard-input-lng-error"></span>
                        </div>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-top:20px; gap:10px;">
                        <button class="btn-wizard-nav secondary" onclick="nextOnboardingStep(1)">Back</button>
                        <button class="btn-wizard-nav" onclick="nextOnboardingStep(3)">Next Step</button>
                    </div>
                </div>

                <!-- STEP 3 -->
                <div class="onboarding-step" id="onboard-step3">
                    <div class="form-group">
                        <label>INTEREST TARGET MAPPINGS</label>
                        <div class="tag-cloud">
                            <span class="clickable-tag selected" onclick="toggleTag(this)">Electronics</span>
                            <span class="clickable-tag selected" onclick="toggleTag(this)">Smart Devices</span>
                            <span class="clickable-tag" onclick="toggleTag(this)">Apparel</span>
                            <span class="clickable-tag" onclick="toggleTag(this)">Cosmetics</span>
                            <span class="clickable-tag selected" onclick="toggleTag(this)">Footwear</span>
                            <span class="clickable-tag" onclick="toggleTag(this)">Office Supplies</span>
                        </div>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-top:20px; gap:10px;">
                        <button class="btn-wizard-nav secondary" onclick="nextOnboardingStep(2)">Back</button>
                        <button class="btn-wizard-nav" style="background-color:var(--color-success);" onclick="completeOnboarding()">
                            Complete Setup <i data-lucide="check" style="width:14px; height:14px;"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>`
    },
    login: {
        title: "Login Screen",
        taskId: "Task #3",
        description: "Secure administrator authentication screen utilizing Firebase Auth for Email/Password input or OTP verification, combined with device biometric fallback.",
        highlights: [
            "Dual login tabs: Email Login vs Phone OTP Login.",
            "OTP request generates fake local terminal events.",
            "Clicking Biometrics scanner plays scan loop + authenticates directly to Dashboard."
        ],
        code: `// lib/providers/auth_provider.dart
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class AuthState {
  final bool isAuthenticated;
  final bool isLoading;
  final String? errorMessage;
  final User? firebaseUser;

  AuthState({
    this.isAuthenticated = false,
    this.isLoading = false,
    this.errorMessage,
    this.firebaseUser,
  });
}

class AuthNotifier extends StateNotifier<AuthState> {
  final FirebaseAuth _auth = FirebaseAuth.instance;

  AuthNotifier() : super(AuthState());

  Future<void> loginWithEmail(String email, String password) async {
    state = AuthState(isLoading: true);
    try {
      final credential = await _auth.signInWithEmailAndPassword(
        email: email, 
        password: password
      );
      state = AuthState(isAuthenticated: true, firebaseUser: credential.user);
    } on FirebaseAuthException catch (e) {
      state = AuthState(errorMessage: e.message);
    }
  }

  Future<void> loginWithBiometrics() async {
    // Local Authentication plugin interface
    state = AuthState(isAuthenticated: true);
  }
}`,
        api: {
            method: "POST",
            url: "/api/v1/auth/firebase-login",
            payload: `{
  "idToken": "firebase_auth_jwt_token_here"
}`,
            response: `{
  "status": "authenticated",
  "admin": {
    "email": "ricky@AXIONIX.com",
    "name": "Ricky",
    "token": "backend_session_jwt_token"
  }
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-login-wrapper">
                
                <!-- LEFT PANEL: LOGIN FORMS -->
                <div class="login-form-panel">
                    <div style="margin-bottom: 24px;">
                        <h2 style="font-size:20px; font-weight:800; color:white;">Welcome back</h2>
                        <p style="font-size:12px; color:var(--color-text-secondary);">Authenticate credentials to manage database</p>
                    </div>

                    <div class="login-tabs">
                        <button class="login-tab-btn active" id="tab-login-email" onclick="switchLoginTab('email')">Email Address</button>
                        <button class="login-tab-btn" id="tab-login-phone" onclick="switchLoginTab('phone')">Phone OTP</button>
                    </div>

                    <!-- Email Log In -->
                    <div id="form-login-email" style="display:flex; flex-direction:column; gap:12px;">
                        <div class="form-group">
                            <label>Email Address</label>
                            <input type="email" class="form-input" placeholder="ricky@AXIONIX.com" id="login-email-val" value="ricky@AXIONIX.com">
                            <span class="validation-message" id="login-email-error"></span>
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input type="password" class="form-input" placeholder="••••••••" id="login-pass-val" value="password123">
                            <span class="validation-message" id="login-pass-error"></span>
                        </div>
                        <button class="btn-wizard-nav" style="width:100%; justify-content:center;" onclick="simulateAuth('email')">
                            Sign In to Portal
                        </button>
                    </div>

                    <!-- Phone OTP Log In -->
                    <div id="form-login-phone" style="display:none; flex-direction:column; gap:12px;">
                        <div class="form-group">
                            <label>Registered Phone Number</label>
                            <input type="tel" class="form-input" placeholder="e.g. 9876543210 (10 digits)" id="login-phone-val">
                            <span class="validation-message" id="login-phone-error"></span>
                        </div>
                        <div class="form-grid-2">
                            <div class="form-group">
                                <input type="text" class="form-input" placeholder="6-digit OTP" id="login-otp-val">
                                <span class="validation-message" id="login-otp-error"></span>
                            </div>
                            <button class="btn-wizard-nav secondary" style="height:40px; justify-content:center;" onclick="sendOtpClick()">Send OTP</button>
                        </div>
                        <button class="btn-wizard-nav" style="width:100%; justify-content:center;" onclick="simulateAuth('phone')">
                            Verify & Sign In
                        </button>
                    </div>
                </div>

                <!-- RIGHT PANEL: BRAND & BIOMETRICS -->
                <div class="login-brand-panel">
                    <img src="logo.png" alt="Logo" style="width:64px; height:64px; margin-bottom:12px;">
                    <h3 style="font-family:var(--font-heading); font-size:22px; font-weight:800;">AXIONIX PORTAL</h3>
                    <p style="font-size:11px; color:var(--color-text-secondary); max-width:220px; line-height:1.4; margin-top:8px;">Fast, secure biometric entry fallback for recognized management devices.</p>
                    
                    <button class="login-biometric-circle pulse" onclick="simulateAuth('biometrics')">
                        <i data-lucide="fingerprint"></i>
                    </button>
                </div>
            </div>
        </div>`
    },
    dashboard: {
        title: "Home Dashboard",
        taskId: "Task #4",
        description: "Primary landing board summarizing real-time store performance, visits count, active geofence entries, conversion metric, and customer feeds.",
        highlights: [
            "Grid cards showing real-time store metrics.",
            "Dynamic feed simulator appending live customer arrivals.",
            "Trend badges matching standard metrics (+12.4% / -3.1%)."
        ],
        code: `// lib/providers/dashboard_provider.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:AXIONIX/models/dashboard_stats.dart';
import 'package:AXIONIX/services/api_service.dart';

final dashboardStatsProvider = FutureProvider<DashboardStats>((ref) async {
  final api = ref.read(apiServiceProvider);
  final response = await api.get('/api/v1/dashboard/stats');
  return DashboardStats.fromJson(response.data);
});`,
        api: {
            method: "GET",
            url: "/api/v1/dashboard/stats",
            payload: `// Headers
{
  "Authorization": "Bearer session_jwt_token"
}`,
            response: `{
  "visits_today": 128,
  "active_now": 4,
  "conversion_rate": 12.4,
  "recent_activity": [
    { "id": 1, "customer_name": "Emma Davis", "action": "entered geofence", "time": "2 min ago" },
    { "id": 2, "customer_name": "Bruce Wayne", "action": "connected FreeSaleWiFi", "time": "5 min ago" }
  ]
}`
        },
        html: `
        <div>
            <div class="workspace-page-header">
                <h2 class="workspace-page-title">Dashboard</h2>
                <div class="workspace-page-actions">
                    <button class="btn-secondary" style="font-size:12px;"><i data-lucide="filter"></i> Filter</button>
                    <div class="header-date-pill"><i data-lucide="calendar"></i> Jan 20, 2022 – Jul 3, 2026</div>
                    <button class="btn-primary" onclick="triggerNotification('Alice Carter arrived at Store!')"><i data-lucide="plus"></i> Add View</button>
                </div>
            </div>

            <div class="grid-2" style="margin-bottom:20px;">
                <!-- Axionix Plus -->
                <div class="stat-card">
                    <div class="card-header" style="padding-bottom:0;">
                        <span class="card-title">Axionix Plus</span>
                        <button class="card-actions-btn"><i data-lucide="more-horizontal"></i></button>
                    </div>
                    <div class="card-body" style="padding-top:8px;">
                        <div class="stat-card-label">SALES</div>
                        <div class="stat-card-row">
                            <div class="stat-card-value">$24,780</div>
                            <span class="badge-positive">+49%</span>
                        </div>
                        <div class="stat-card-chart">
                            <svg class="sparkline-svg" viewBox="0 0 300 70" preserveAspectRatio="none">
                                <defs>
                                    <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stop-color="#6366f1" stop-opacity="0.25"/>
                                        <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
                                    </linearGradient>
                                </defs>
                                <path d="M0,55 C20,50 40,40 60,38 C80,36 100,48 120,42 C140,36 160,20 180,22 C200,24 220,35 240,28 C260,21 280,15 300,12" stroke="#6366f1" stroke-width="2.5" fill="none"/>
                                <path d="M0,55 C20,50 40,40 60,38 C80,36 100,48 120,42 C140,36 160,20 180,22 C200,24 220,35 240,28 C260,21 280,15 300,12 L300,70 L0,70 Z" fill="url(#grad1)"/>
                                <path d="M0,45 C20,48 40,44 60,46 C80,48 100,42 120,44 C140,46 160,40 180,38 C200,36 220,40 240,36 C260,32 280,30 300,28" stroke="#c7d2fe" stroke-width="1.5" fill="none" stroke-dasharray="4,3" opacity="0.6"/>
                            </svg>
                        </div>
                    </div>
                </div>

                <!-- Axionix Advanced -->
                <div class="stat-card">
                    <div class="card-header" style="padding-bottom:0;">
                        <span class="card-title">Axionix Advanced</span>
                        <button class="card-actions-btn"><i data-lucide="more-horizontal"></i></button>
                    </div>
                    <div class="card-body" style="padding-top:8px;">
                        <div class="stat-card-label">SALES</div>
                        <div class="stat-card-row">
                            <div class="stat-card-value">$17,489</div>
                            <span class="badge-negative">-14%</span>
                        </div>
                        <div class="stat-card-chart">
                            <svg class="sparkline-svg" viewBox="0 0 300 70" preserveAspectRatio="none">
                                <defs>
                                    <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stop-color="#6366f1" stop-opacity="0.15"/>
                                        <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
                                    </linearGradient>
                                </defs>
                                <path d="M0,25 C20,28 40,35 60,40 C80,45 100,38 120,42 C140,46 160,50 180,45 C200,40 220,35 240,38 C260,41 280,45 300,48" stroke="#6366f1" stroke-width="2.5" fill="none"/>
                                <path d="M0,25 C20,28 40,35 60,40 C80,45 100,38 120,42 C140,46 160,50 180,45 C200,40 220,35 240,38 C260,41 280,45 300,48 L300,70 L0,70 Z" fill="url(#grad2)"/>
                                <path d="M0,35 C20,32 40,38 60,36 C80,34 100,40 120,38 C140,36 160,42 180,40 C200,38 220,43 240,41 C260,39 280,44 300,42" stroke="#c7d2fe" stroke-width="1.5" fill="none" stroke-dasharray="4,3" opacity="0.6"/>
                            </svg>
                        </div>
                    </div>
                </div>

                <!-- Axionix Professional -->
                <div class="stat-card">
                    <div class="card-header" style="padding-bottom:0;">
                        <span class="card-title">Axionix Professional</span>
                        <button class="card-actions-btn"><i data-lucide="more-horizontal"></i></button>
                    </div>
                    <div class="card-body" style="padding-top:8px;">
                        <div class="stat-card-label">SALES</div>
                        <div class="stat-card-row">
                            <div class="stat-card-value">$9,962</div>
                            <span class="badge-positive">+49%</span>
                        </div>
                        <div class="stat-card-chart">
                            <svg class="sparkline-svg" viewBox="0 0 300 70" preserveAspectRatio="none">
                                <defs>
                                    <linearGradient id="grad3" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stop-color="#10b981" stop-opacity="0.2"/>
                                        <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
                                    </linearGradient>
                                </defs>
                                <path d="M0,50 C20,52 40,48 60,44 C80,40 100,42 120,36 C140,30 160,24 180,20 C200,16 220,18 240,14 C260,10 280,8 300,5" stroke="#10b981" stroke-width="2.5" fill="none"/>
                                <path d="M0,50 C20,52 40,48 60,44 C80,40 100,42 120,36 C140,30 160,24 180,20 C200,16 220,18 240,14 C260,10 280,8 300,5 L300,70 L0,70 Z" fill="url(#grad3)"/>
                            </svg>
                        </div>
                    </div>
                </div>

                <!-- Direct VS Indirect -->
                <div class="stat-card">
                    <div class="card-header" style="padding-bottom:0;">
                        <span class="card-title">Direct VS Indirect</span>
                        <button class="card-actions-btn"><i data-lucide="more-horizontal"></i></button>
                    </div>
                    <div class="card-body" style="padding-top:8px;">
                        <div style="display:flex; gap:20px;">
                            <div>
                                <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
                                    <div style="width:8px;height:8px;border-radius:50%;background:#6366f1;"></div>
                                    <span style="font-size:10px; font-weight:600; color:var(--color-text-muted);">DIRECT</span>
                                </div>
                                <div class="stat-card-value" style="font-size:20px;">$8.25K</div>
                            </div>
                            <div>
                                <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
                                    <div style="width:8px;height:8px;border-radius:50%;background:#c7d2fe;"></div>
                                    <span style="font-size:10px; font-weight:600; color:var(--color-text-muted);">INDIRECT</span>
                                </div>
                                <div class="stat-card-value" style="font-size:20px; color:var(--color-text-secondary);">$37.7K</div>
                            </div>
                        </div>
                        <div class="stat-card-chart">
                            <svg class="sparkline-svg" viewBox="0 0 300 70" preserveAspectRatio="none">
                                <path d="M0,40 C30,38 60,35 90,32 C120,29 150,25 180,30 C210,35 240,28 270,20 C285,16 295,14 300,12" stroke="#6366f1" stroke-width="2.5" fill="none"/>
                                <path d="M0,55 C30,52 60,50 90,48 C120,46 150,48 180,44 C210,40 240,42 270,38 C285,36 295,35 300,34" stroke="#c7d2fe" stroke-width="2" fill="none"/>
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Activity Feed Row -->
            <div class="card">
                <div class="card-header">
                    <span class="card-title">Inbound Activity Feed</span>
                    <button class="btn-primary" style="font-size:12px; padding:6px 14px;" onclick="triggerNotification('Alice Carter arrived at Store!')"><i data-lucide="send"></i> Mock FCM</button>
                </div>
                <div class="card-body" style="display:flex; flex-direction:column; gap:8px;" id="dashboard-activity-list">
                    <div class="activity-item">
                        <div class="activity-dot" style="background-color:var(--color-success);"></div>
                        <div class="activity-info">
                            <div class="activity-msg">Emma Davis entered Geofence boundary</div>
                            <div class="activity-time">2 min ago</div>
                        </div>
                        <span class="status-badge active">Inside</span>
                    </div>
                    <div class="activity-item">
                        <div class="activity-dot" style="background-color:var(--color-primary);"></div>
                        <div class="activity-info">
                            <div class="activity-msg">Bruce Wayne connected to FreeSaleWiFi</div>
                            <div class="activity-time">5 min ago</div>
                        </div>
                        <span class="status-badge active">Connected</span>
                    </div>
                    <div class="activity-item">
                        <div class="activity-dot" style="background-color:var(--color-warning);"></div>
                        <div class="activity-info">
                            <div class="activity-msg">Peter Parker left geofence zone</div>
                            <div class="activity-time">12 min ago</div>
                        </div>
                        <span class="status-badge inactive">Exited</span>
                    </div>
                </div>
            </div>
        </div>`
    },
    geofence: {
        title: "Geofence Monitor",
        taskId: "Task #5",
        description: "Visual radar interface showing the store base location, mapping local customer tracking beacons, entry checkpoints, and configurable radius controls.",
        highlights: [
            "Interactive radar slider changes geofence boundaries on map overlay.",
            "Pins update state (Active Inside = Emerald pulse; Active Outside = Amber pulse).",
            "Responsive SVG map visualizes geofence radius live."
        ],
        code: `// lib/screens/geofence_screen.dart
import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';

class GeofenceMonitor extends StatefulWidget {
  final LatLng storeLocation;
  final double initialRadius;

  const GeofenceMonitor({
    Key? key,
    required this.storeLocation,
    required this.initialRadius
  }) : super(key: key);

  @override
  State<GeofenceMonitor> createState() => _GeofenceMonitorState();
}

class _GeofenceMonitorState extends State<GeofenceMonitor> {
  late double _currentRadius;
  Set<Circle> _circles = {};

  @override
  void initState() {
    super.initState();
    _currentRadius = widget.initialRadius;
    _updateGeofenceCircle();
  }

  void _updateGeofenceCircle() {
    setState(() {
      _circles = {
        Circle(
          circleId: const CircleId('store_radius'),
          center: widget.storeLocation,
          radius: _currentRadius,
          fillColor: const Color(0x226366F1),
          strokeColor: const Color(0xFF6366F1),
          strokeWidth: 2,
        )
      };
    });
  }

  @override
  Widget build(BuildContext context) {
    return GoogleMap(
      initialCameraPosition: CameraPosition(
        target: widget.storeLocation,
        zoom: 16.0,
      ),
      circles: _circles,
      markers: {
        Marker(
          markerId: const MarkerId('store'),
          position: widget.storeLocation,
          icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueIndigo),
        )
      },
    );
  }
}`,
        api: {
            method: "GET",
            url: "/api/v1/geofence/config",
            payload: `// Headers
{
  "Authorization": "Bearer session_jwt_token"
}`,
            response: `{
  "store_latitude": 37.7749,
  "store_longitude": -122.4194,
  "radius_meters": 120.0,
  "customers_in_radius": 3
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Geofence Boundary Map</h2>
                    <p>Track store perimeter entries and configure detection threshold radius</p>
                </div>
            </div>

            <div class="desktop-workspace-grid" style="grid-template-columns: 1.5fr 1fr;">
                <!-- MAP MODULE -->
                <div class="desktop-card" style="display:flex; flex-direction:column; gap:16px;">
                    <div class="desktop-map-container">
                        <div class="map-sweep-radar"></div>
                        <div class="map-radar-boundary" id="radar-circle-element" style="width: 160px; height: 160px;"></div>
                        <div class="map-marker-store"></div>
                        
                        <!-- Customer Pins -->
                        <div class="map-dot-customer in-range" style="top: 45%; left: 48%;">
                            <div class="map-customer-pulse" style="border-color:var(--color-success);"></div>
                        </div>
                        <div class="map-dot-customer in-range" style="top: 55%; left: 52%;">
                            <div class="map-customer-pulse" style="border-color:var(--color-success);"></div>
                        </div>
                        <div class="map-dot-customer out-range" style="top: 25%; left: 65%;">
                            <div class="map-customer-pulse" style="border-color:var(--color-warning);"></div>
                        </div>
                        <div class="map-dot-customer out-range" style="top: 75%; left: 35%;">
                            <div class="map-customer-pulse" style="border-color:var(--color-warning);"></div>
                        </div>
                    </div>
                </div>

                <!-- CONTROLS & RANGE LIST -->
                <div class="geofence-controls-panel">
                    <div class="desktop-card">
                        <div class="card-header-row">
                            <h3>Boundary Settings</h3>
                            <button class="btn-inspector-toggle" style="padding:2px 8px; font-size:10px;" onclick="restartGeofence()">Reset</button>
                        </div>
                        <div class="form-group" style="margin-bottom:0;">
                            <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; margin-bottom:8px;">
                                <span>RADIUS THRESHOLD</span>
                                <span id="radius-val-display" style="color:var(--color-primary);">100m</span>
                            </div>
                            <input type="range" class="radius-slider" id="geofence-range-slider" min="30" max="150" value="100" oninput="updateGeofenceRadius(this.value)">
                        </div>
                    </div>

                    <div class="desktop-card">
                        <div class="card-header-row">
                            <h3>Active Detections</h3>
                        </div>
                        <div style="display:flex; flex-direction:column; gap:8px;">
                            <div class="activity-item" style="padding:8px 12px; font-size:12px;">
                                <span class="platform-badge android" style="margin-right:6px;">Inside</span>
                                <div>
                                    <strong>John Doe</strong>
                                    <span style="display:block; font-size:9px; color:var(--color-text-secondary);">Detected 2m ago via Android Geofence Client</span>
                                </div>
                            </div>
                            <div class="activity-item" style="padding:8px 12px; font-size:12px;">
                                <span class="platform-badge android" style="margin-right:6px;">Inside</span>
                                <div>
                                    <strong>Sarah Connor</strong>
                                    <span style="display:block; font-size:9px; color:var(--color-text-secondary);">Detected 5m ago via iOS Geofence Client</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>`
    },
    "push-handler": {
        title: "Push Handler",
        taskId: "Task #6",
        description: "Background system notification receiver interface that integrates Firebase Messaging (FCM), captures telemetry triggers, displays in-app overlays, and triggers deep-linking routing.",
        highlights: [
            "FCM Messaging initialization setup.",
            "Display in-app system toast overlays.",
            "Deep-link simulation: Clicking notification automatically redirects to Customer Details."
        ],
        code: `// lib/services/notification_service.dart
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/material.dart';

class NotificationService {
  final FirebaseMessaging _fcm = FirebaseMessaging.instance;

  Future<void> initNotifications(BuildContext context) async {
    await _fcm.requestPermission();

    FirebaseMessaging.onMessageOpenedApp.listen((RemoteMessage message) {
      _handleDeepLink(context, message.data);
    });

    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      _showLocalBanner(context, message);
    });
  }

  void _handleDeepLink(BuildContext context, Map<String, dynamic> data) {
    if (data['customer_id'] != null) {
      Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => CustomerDetailScreen(id: data['customer_id']))
      );
    }
  }

  void _showLocalBanner(BuildContext context, RemoteMessage message) {
    // Show in-app banner UI alert
  }
}`,
        api: {
            method: "POST",
            url: "/api/v1/notifications/send",
            payload: `{
  "to": "device_registration_token",
  "notification": {
    "title": "Customer Alert",
    "body": "VIP Customer Bruce Wayne arrived!"
  },
  "data": {
    "customer_id": "cust_bruce",
    "click_action": "FLUTTER_NOTIFICATION_CLICK"
  }
}`,
            response: `{
  "multicast_id": 90182390812903,
  "success": 1,
  "failure": 0
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Push Notification Broker</h2>
                    <p>FCM Gateway connections and outbound transaction channels</p>
                </div>
            </div>

            <div class="desktop-workspace-grid" style="grid-template-columns:1.2fr 1fr;">
                <div class="desktop-card" style="display:flex; flex-direction:column; gap:16px;">
                    <div style="display:flex; align-items:center; gap:16px; background-color:rgba(16, 185, 129, 0.05); border:1px solid var(--color-success); border-radius:var(--border-radius-md); padding:16px;">
                        <div class="status-indicator-circle" id="push-broker-dot" style="width:12px; height:12px;"></div>
                        <div>
                            <h4 style="font-size:14px; font-weight:700;">FCM Message Daemon</h4>
                            <p style="font-size:11px; color:var(--color-text-secondary);" id="push-broker-desc">Listening to topic subscriptions: online</p>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>ACTIVE FCM CHANNEL PUBSUB TOPICS</label>
                        <div class="tag-cloud" style="margin-top:4px;">
                            <span class="clickable-tag selected">/topics/store_entries</span>
                            <span class="clickable-tag selected">/topics/wifi_logins</span>
                            <span class="clickable-tag">/topics/system_alerts</span>
                            <span class="clickable-tag">/topics/developer_debug</span>
                        </div>
                    </div>
                </div>

                <div class="desktop-card" style="display:flex; flex-direction:column; justify-content:center; text-align:center; gap:16px;">
                    <i data-lucide="bell" style="width:48px; height:48px; color:var(--color-primary); margin:0 auto; animation:radarBlink 1.5s infinite alternate;"></i>
                    <div>
                        <h4 style="font-size:14px; font-weight:700;">Broadcast Pipeline Test</h4>
                        <p style="font-size:11px; color:var(--color-text-secondary); max-width:280px; margin:6px auto 14px auto;">Simulate an API arrival webhook which sends a FCM payload to this portal device.</p>
                    </div>
                    <button class="btn-wizard-nav" style="justify-content:center; width:fit-content; margin:0 auto;" onclick="triggerNotification('Bruce Wayne checked into FreeSaleWiFi!')">
                        Send Mock Alert
                    </button>
                </div>
            </div>
        </div>`
    },
    "customer-list": {
        title: "Customer List Screen",
        taskId: "Task #7",
        description: "Full directory dashboard containing custom filters (Platform, Date), live search box, sorting tags, and direct detail click items.",
        highlights: [
            "Working search input filters lists in real-time.",
            "Selectable filter buttons display Android vs iOS vs Today items.",
            "Clean layout with customer details, platform badges, and LTV."
        ],
        code: `// lib/screens/customer_list_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:AXIONIX/providers/customer_provider.dart';

class CustomerListScreen extends ConsumerWidget {
  const CustomerListScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final search = ref.watch(customerSearchProvider);
    final filter = ref.watch(customerFilterProvider);
    final listAsync = ref.watch(filteredCustomersProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Customer Directory')),
      body: Column(
        children: [
          SearchBar(
            onChanged: (val) => ref.read(customerSearchProvider.notifier).state = val,
          ),
          Expanded(
            child: listAsync.when(
              data: (list) => ListView.builder(
                itemCount: list.length,
                itemBuilder: (_, index) => CustomerCard(customer: list[index]),
              ),
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (err, _) => Center(child: Text('Error: $err')),
            ),
          )
        ],
      ),
    );
  }
}`,
        api: {
            method: "GET",
            url: "/api/v1/customers",
            payload: `// Query parameters
{
  "search": "john",
  "filter_platform": "android",
  "sort_by": "last_visit"
}`,
            response: `[
  {
    "id": "cust_1",
    "name": "John Doe",
    "platform": "Android",
    "ltv": 450.0,
    "last_visit": "Today"
  },
  {
    "id": "cust_2",
    "name": "Sarah Connor",
    "platform": "iOS",
    "ltv": 890.0,
    "last_visit": "Yesterday"
  }
]`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Customer Directory</h2>
                    <p>Browse, search, and audit customer tracking accounts</p>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="table-filter-bar">
                <div class="table-search-wrapper">
                    <i data-lucide="search"></i>
                    <input type="text" class="form-input" id="customer-search-input" placeholder="Search accounts by name..." oninput="filterCustomerList()">
                </div>
                <div class="tag-cloud" style="margin:0;">
                    <span class="clickable-tag selected" onclick="toggleFilterTag(this, 'all')">All Platform</span>
                    <span class="clickable-tag" onclick="toggleFilterTag(this, 'today')">Checked-in Today</span>
                    <span class="clickable-tag" onclick="toggleFilterTag(this, 'ios')">iOS Client</span>
                    <span class="clickable-tag" onclick="toggleFilterTag(this, 'android')">Android Client</span>
                </div>
            </div>

            <!-- CUSTOMERS TABLE -->
            <div class="desktop-table-card">
                <table class="desktop-data-table">
                    <thead>
                        <tr>
                            <th style="width: 50px;">AVATAR</th>
                            <th>NAME</th>
                            <th>PLATFORM</th>
                            <th>LAST VISIT</th>
                            <th>LIFETIME VALUE</th>
                        </tr>
                    </thead>
                    <tbody id="list-container-element">
                        <!-- Dynamic desktop table rows injected by app.js -->
                    </tbody>
                </table>
            </div>
        </div>`
    },
    "customer-detail": {
        title: "Customer Detail Screen",
        taskId: "Task #8",
        description: "Comprehensive customer dashboard profile displaying visit timestamps, interests mapped tags, total Lifetime Value (LTV), and customizable administrator note forms.",
        highlights: [
            "LTV display highlights key customers.",
            "Interactive notes module adds notes dynamically to profile.",
            "Vertical line timeline shows visitor path entry points."
        ],
        code: `// lib/screens/customer_detail_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class CustomerDetailScreen extends ConsumerStatefulWidget {
  final String customerId;
  const CustomerDetailScreen({Key? key, required this.customerId}) : super(key: key);

  @override
  ConsumerState<CustomerDetailScreen> createState() => _CustomerDetailState();
}

class _CustomerDetailState extends ConsumerState<CustomerDetailScreen> {
  final _noteController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        children: [
          const CustomerHeader(name: 'Bruce Wayne', ltv: 2400.0),
          const TimelineWidget(),
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Row(
              children: [
                Expanded(
                  child: TextField(controller: _noteController),
                ),
                IconButton(
                  icon: const Icon(Icons.send),
                  onPressed: () {
                    ref.read(customerNotesProvider.notifier).addNote(
                      widget.customerId,
                      _noteController.text
                    );
                    _noteController.clear();
                  },
                )
              ],
            ),
          )
        ],
      ),
    );
  }
}`,
        api: {
            method: "POST",
            url: "/api/v1/customers/notes",
            payload: `{
  "customer_id": "cust_bruce",
  "note_text": "Requires VIP tables on checkout."
}`,
            response: `{
  "status": "success",
  "note_id": "not_9021",
  "added_at": "2026-07-03T13:32:00Z"
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <button class="btn-wizard-nav secondary" style="padding:4px 10px; margin-bottom:8px; display:inline-flex; font-size:11px;" onclick="navigateToScreen('customer-list')">
                        <i data-lucide="arrow-left" style="width:12px; height:12px;"></i> Back to Directory
                    </button>
                    <h2>Customer Profile Audit</h2>
                </div>
            </div>

            <div class="profile-grid">
                <!-- Profile Left Card -->
                <div class="profile-card-left">
                    <div class="large-profile-avatar" id="detail-avatar">BW</div>
                    <h3 style="font-size:18px; font-weight:800;" id="detail-name">Bruce Wayne</h3>
                    <p style="font-size:12px; color:var(--color-text-secondary); margin-bottom:12px;" id="detail-email">bruce@waynecorp.com</p>
                    
                    <span class="platform-badge ios" id="detail-platform-badge" style="margin-bottom:16px;">iOS Client</span>
                    
                    <div style="background-color:rgba(99,102,241,0.06); border:1px solid var(--color-primary); padding:10px 24px; border-radius:20px; font-weight:700; color:#a5b4fc; font-size:13px;" id="detail-ltv">
                        LTV: $2,400.00
                    </div>
                </div>

                <!-- Profile Right workspace -->
                <div style="display:flex; flex-direction:column; gap:20px;">
                    <!-- Activity timeline -->
                    <div class="desktop-card">
                        <h3 style="font-size:13px; text-transform:uppercase; color:var(--color-text-secondary); margin-bottom:16px; letter-spacing:0.5px;">Visit Check-in Path</h3>
                        <div class="timeline-feed">
                            <div class="timeline-feed-line"></div>
                            <div class="timeline-feed-item">
                                <div class="timeline-feed-dot"></div>
                                <strong style="font-size:12px;">Store WiFi Node Autoconnect</strong>
                                <span style="display:block; font-size:10px; color:var(--color-text-secondary);">Connected to SSID "FreeSaleWiFi" - dBm Strength: -45</span>
                                <span style="display:block; font-size:9px; color:var(--color-primary); font-weight:600; margin-top:2px;">Today, 12:16 PM</span>
                            </div>
                            <div class="timeline-feed-item">
                                <div class="timeline-feed-dot" style="background-color:var(--color-success);"></div>
                                <strong style="font-size:12px;">Store Geofence Radius Crossed</strong>
                                <span style="display:block; font-size:10px; color:var(--color-text-secondary);">Crossed store boundary (lat: 37.7749, lng: -122.4194)</span>
                                <span style="display:block; font-size:9px; color:var(--color-primary); font-weight:600; margin-top:2px;">Today, 12:15 PM</span>
                            </div>
                        </div>
                    </div>

                    <!-- Notes Section -->
                    <div class="desktop-card">
                        <h3 style="font-size:13px; text-transform:uppercase; color:var(--color-text-secondary); margin-bottom:12px; letter-spacing:0.5px;">Store Staff Memo Notes</h3>
                        <div style="display:flex; flex-direction:column; gap:8px;" id="detail-notes-list">
                            <!-- Notes items populated here -->
                        </div>
                        
                        <div style="display:flex; gap:10px; margin-top:16px;">
                            <input type="text" class="form-input" id="detail-note-input" placeholder="Append transaction or behavioral memo note..." style="flex:1;">
                            <button class="btn-wizard-nav" onclick="addCustomerNote()">
                                Save Note <i data-lucide="send" style="width:14px; height:14px;"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>`
    },
    "wifi-scanner": {
        title: "WiFi Scanner (Android)",
        taskId: "Task #9",
        description: "Android platform-specific WiFi scanning simulator that captures local SSIDs, reads dBm signal levels, detects FreeSaleWiFi hotspots, and connects automatically.",
        highlights: [
            "Concentric scan wave simulation animation.",
            "Connect triggers local loading connection state details.",
            "Lists scanned WiFi nodes alongside dBm signal strengths."
        ],
        code: `// lib/services/wifi_scanner.dart
import 'package:flutter/services.dart';
import 'package:layrz_wifi/layrz_wifi.dart';
import 'package:permission_handler/permission_handler.dart';

class WifiScanService {
  static const MethodChannel _channel = MethodChannel('com.AXIONIX.wifi/scanner');

  Future<List<WifiNetwork>> scanNetworks() async {
    if (await Permission.location.request().isGranted) {
      final List<dynamic> results = await _channel.invokeMethod('scanWifi');
      return results.map((item) => WifiNetwork.fromMap(item)).toList();
    }
    return [];
  }
}`,
        api: {
            method: "POST",
            url: "/api/v1/wifi/log-scan",
            payload: `{
  "ssid": "FreeSaleWiFi",
  "signal_strength": -45,
  "mac_address": "00:0a:95:9d:68:16"
}`,
            response: `{
  "status": "logged",
  "recognized_hotspot": true
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>WiFi Telemetry Scanner</h2>
                    <p>Detect SSID wireless broadcasts and connect telemetry hooks</p>
                </div>
            </div>

            <div class="desktop-workspace-grid" style="grid-template-columns:1fr 1.5fr;">
                <!-- Scan sweep -->
                <div class="desktop-card" style="display:flex; flex-direction:column; gap:16px; justify-content:center; text-align:center;">
                    <div class="desktop-wifi-radar">
                        <div class="radar-wave-circle scanning"></div>
                        <div class="radar-wave-circle scanning"></div>
                        <div class="radar-wave-circle scanning"></div>
                        <i data-lucide="wifi" class="wifi-radar-center-icon" style="width:28px; height:28px;"></i>
                    </div>
                    <button class="btn-wizard-nav" id="wifi-scan-button" style="justify-content:center;" onclick="triggerWifiScan()">
                        Start Network Discovery Scan
                    </button>
                </div>

                <!-- Network List -->
                <div class="desktop-card">
                    <div class="card-header-row">
                        <h3>Scanned Hotspots</h3>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:10px;" id="wifi-network-list">
                        <div style="font-size:12px; color:var(--color-text-secondary); text-align:center; padding:30px;">Initialize discovery scan to sweep local frequency bands</div>
                    </div>
                </div>
            </div>
        </div>`
    },
    "manual-push": {
        title: "Manual Push Trigger",
        taskId: "Task #10",
        description: "Developer testing dashboard tool enabling administrators to send mock FCM push alerts to target tokens to test deep links and check notification payloads.",
        highlights: [
            "Configurable target inputs for testing variables.",
            "Simulated CLI outputs execution logs step by step.",
            "Successfully triggers local FCM push notifications when activated."
        ],
        code: `// lib/screens/developer_test_screen.dart
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class ManualPushTrigger extends StatelessWidget {
  final String targetFcmToken;

  const ManualPushTrigger({Key? key, required this.targetFcmToken}) : super(key: key);

  Future<void> _triggerNotification() async {
    final response = await http.post(
      Uri.parse('https://api.AXIONIX.com/api/v1/notifications/send'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'token': targetFcmToken,
        'title': 'Developer Test',
        'body': 'This is a test notification from admin panel'
      }),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: _triggerNotification,
      child: const Text('Fire Push Alert'),
    );
  }
}`,
        api: {
            method: "POST",
            url: "/api/v1/debug/trigger-fcm",
            payload: `{
  "target_token": "fcm_token_abcdef12345",
  "title": "Debug Alert",
  "message": "FCM pipeline working!"
}`,
            response: `{
  "status": "delivered",
  "message_id": "msg_901231"
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Manual Notification Dispatcher</h2>
                    <p>Developer CLI test gateway to queue manual FCM notification tests</p>
                </div>
            </div>

            <div class="desktop-workspace-grid">
                <!-- Payload Creator -->
                <div class="desktop-card" style="display:flex; flex-direction:column; gap:12px;">
                    <div class="form-group">
                        <label>DEVICE REGISTRATION TOKEN (FCM)</label>
                        <input type="text" class="form-input" style="font-family:var(--font-code); font-size:11px;" value="fcm_token_broker_admin_881a">
                    </div>
                    <div class="form-group">
                        <label>BROADCAST TEXT MESSAGE BODY</label>
                        <input type="text" class="form-input" id="manual-push-msg" value="VIP Customer Bruce Wayne checked in at the Front Entrance!">
                    </div>
                    <button class="btn-wizard-nav" style="justify-content:center; margin-top:8px;" onclick="triggerManualPush()">
                        Fire Webhook Outbound <i data-lucide="zap" style="width:14px; height:14px;"></i>
                    </button>
                </div>

                <!-- CLI Terminal output -->
                <div class="desktop-card">
                    <div class="card-header-row">
                        <h3>Broker API Terminal logs</h3>
                    </div>
                    <div class="desktop-dev-console" id="push-console-element">
                        <div class="console-line">[idle] Diagnostic listener waiting...</div>
                    </div>
                </div>
            </div>
        </div>`
    },
    "store-config": {
        title: "Store Configuration",
        taskId: "Task #11",
        description: "Administration interface enabling managers to change Store details, locate GPS Coordinates, bind WiFi SSIDs, add product tags, and save configurations.",
        highlights: [
            "Allows setting targeted GPS locations and WiFi SSIDs.",
            "Adds customizable tag lists.",
            "Saves parameters locally and syncs backend states."
        ],
        code: `// lib/providers/store_config_provider.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

class StoreConfig {
  final String storeName;
  final String boundSsid;
  final List<String> products;

  StoreConfig({
    required this.storeName,
    required this.boundSsid,
    required this.products
  });
}

class StoreConfigNotifier extends StateNotifier<StoreConfig> {
  StoreConfigNotifier() : super(StoreConfig(
    storeName: "Central Outlet",
    boundSsid: "FreeSaleWiFi",
    products: ["Electronics", "Fashion"]
  ));

  void updateConfig(String name, String ssid) {
    state = StoreConfig(storeName: name, boundSsid: ssid, products: state.products);
  }
}`,
        api: {
            method: "PUT",
            url: "/api/v1/store/config",
            payload: `{
  "store_name": "Mega Mall Tech",
  "bound_ssid": "FreeSaleWiFi",
  "products": ["Electronics", "Home Appliances"]
}`,
            response: `{
  "status": "success",
  "updated_at": "2026-07-03T13:32:00Z"
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Store profile configurations</h2>
                    <p>Set active SSIDs, coordinate points, and catalog tag filters</p>
                </div>
            </div>

            <div class="desktop-card" style="max-width:800px;">
                <div class="form-grid-2">
                    <div class="form-group">
                        <label>STORE BRAND NAME</label>
                        <input type="text" class="form-input" id="store-conf-name" value="Tech Emporium Outlet">
                        <span class="validation-message" id="store-conf-name-error"></span>
                    </div>
                    <div class="form-group">
                        <label>SSID TO BIND TO SCANNER</label>
                        <input type="text" class="form-input" id="store-conf-ssid" value="FreeSaleWiFi">
                        <span class="validation-message" id="store-conf-ssid-error"></span>
                    </div>
                </div>

                <div class="form-group" style="margin-top:10px;">
                    <label>CATALOG PRODUCT CATEGORIES</label>
                    <div class="tag-cloud">
                        <span class="clickable-tag selected">Electronics</span>
                        <span class="clickable-tag selected">Mobile Accessories</span>
                        <span class="clickable-tag">Apparel</span>
                        <span class="clickable-tag">Cosmetics</span>
                        <span class="clickable-tag">Home Decor</span>
                    </div>
                </div>

                <button class="btn-wizard-nav" style="margin-top:20px;" onclick="saveStoreConfig()">
                    Commit configurations
                </button>
            </div>
        </div>`
    },
    "live-view": {
        title: "Live Dashboard View",
        taskId: "Task #12",
        description: "WebView frame dashboard rendering custom graphics showing visitor ratios, check-in channels, and product categories.",
        highlights: [
            "WebView layout replicates HTML/CSS dashboards.",
            "Dynamic graphs update customer visits metrics.",
            "Displays interactive channel metrics: Wifi vs GPS."
        ],
        code: `// lib/screens/webview_dashboard.dart
import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

class LiveDashboardView extends StatefulWidget {
  const LiveDashboardView({Key? key}) : super(key: key);

  @override
  State<LiveDashboardView> createState() => _LiveDashboardViewState();
}

class _LiveDashboardViewState extends State<LiveDashboardView> {
  late final WebViewController _controller;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..loadRequest(Uri.parse('https://AXIONIX.onrender.com/dashboard-ui'));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Live WebView')),
      body: WebViewWidget(controller: _controller),
    );
  }
}`,
        api: {
            method: "GET",
            url: "/api/v1/dashboard-ui/data",
            payload: `// WebView cookies/auth header
{
  "Cookie": "session_cookie_token_id"
}`,
            response: `{
  "traffic": [
    {"label": "Wifi", "count": 86},
    {"label": "GPS", "count": 42}
  ]
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Live WebView Portal</h2>
                    <p>Embedded layout linking direct analytics dashboard frames</p>
                </div>
            </div>

            <div class="desktop-webview-wrapper">
                <div class="webview-header-bar">
                    <i data-lucide="globe" style="width:14px; height:14px;"></i>
                    <div class="webview-address-field">https://AXIONIX.onrender.com/dashboard-ui</div>
                    <i data-lucide="rotate-cw" style="width:12px; height:12px; cursor:pointer;" onclick="reloadWebViewChart()"></i>
                </div>
                <div class="webview-body">
                    <h3 style="font-size:16px; font-weight:800; color:white;">Analytics Engine 101</h3>
                    
                    <div class="desktop-workspace-grid" style="gap:16px;">
                        <div class="desktop-card">
                            <h4 style="font-size:11px; color:var(--color-text-secondary); margin-bottom:12px; text-transform:uppercase;">Outbound Checkin channel distributions</h4>
                            <div style="display:flex; flex-direction:column; gap:16px;">
                                <div>
                                    <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;">
                                        <span>WiFi Connections</span>
                                        <strong id="webchart-wifi-val">70%</strong>
                                    </div>
                                    <div style="height:8px; background-color:var(--color-border); border-radius:4px; overflow:hidden;">
                                        <div id="webchart-wifi" style="height:100%; width:70%; background-color:var(--color-success); border-radius:4px;"></div>
                                    </div>
                                </div>
                                <div>
                                    <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;">
                                        <span>GPS Beacons</span>
                                        <strong id="webchart-gps-val">30%</strong>
                                    </div>
                                    <div style="height:8px; background-color:var(--color-border); border-radius:4px; overflow:hidden;">
                                        <div id="webchart-gps" style="height:100%; width:30%; background-color:var(--color-primary); border-radius:4px;"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="desktop-card" style="display:flex; flex-direction:column; gap:12px; justify-content:center; text-align:center;">
                            <span style="font-size:11px; color:var(--color-text-secondary); text-transform:uppercase;">Aggregated category metrics</span>
                            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px;">
                                <div>
                                    <strong style="font-size:18px; color:var(--color-primary); font-family:var(--font-heading);">62%</strong>
                                    <span style="display:block; font-size:9px; color:var(--color-text-secondary);">Tech</span>
                                </div>
                                <div>
                                    <strong style="font-size:18px; color:var(--color-warning); font-family:var(--font-heading);">24%</strong>
                                    <span style="display:block; font-size:9px; color:var(--color-text-secondary);">Apparel</span>
                                </div>
                                <div>
                                    <strong style="font-size:18px; color:var(--color-success); font-family:var(--font-heading);">14%</strong>
                                    <span style="display:block; font-size:9px; color:var(--color-text-secondary);">Home</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>`
    },
    "offline-mode": {
        title: "Offline Mode",
        taskId: "Task #13",
        description: "Local data synchronization and offline cache pipeline. Caches visitor telemetry when offline, queued logs, and synchronizes items on reconnect.",
        highlights: [
            "Network toggle simulates network status inside device.",
            "Offline state triggers a pending cache sync badge in status bar.",
            "Reconnecting runs synchronization spinners and synchronizes cache queue."
        ],
        code: `// lib/services/database_service.dart
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';

class LocalCacheService {
  static const String _offlineQueueKey = 'offline_queue';

  Future<void> cacheCheckin(Map<String, dynamic> checkinData) async {
    final prefs = await SharedPreferences.getInstance();
    final String? queueStr = prefs.getString(_offlineQueueKey);
    List<dynamic> queue = queueStr != null ? jsonDecode(queueStr) : [];
    
    queue.add(checkinData);
    await prefs.setString(_offlineQueueKey, jsonEncode(queue));
  }

  Future<void> syncCachedDataToServer() async {
    final prefs = await SharedPreferences.getInstance();
    final String? queueStr = prefs.getString(_offlineQueueKey);
    if (queueStr == null) return;

    List<dynamic> queue = jsonDecode(queueStr);
    for (var item in queue) {
      // POST item to server API
    }
    await prefs.remove(_offlineQueueKey);
  }
}`,
        api: {
            method: "POST",
            url: "/api/v1/sync/offline-batch",
            payload: `[
  {
    "type": "geofence_entry",
    "customer_id": "cust_12",
    "timestamp": "2026-07-03T13:10:00Z"
  },
  {
    "type": "wifi_connect",
    "customer_id": "cust_88",
    "timestamp": "2026-07-03T13:20:00Z"
  }
]`,
            response: `{
  "status": "synced",
  "processed_records": 2
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Database Synchronization Hub</h2>
                    <p>Manage pending cache data registers and database transactions</p>
                </div>
            </div>

            <div class="desktop-workspace-grid">
                <!-- Sync status card -->
                <div class="desktop-card" style="display:flex; align-items:center; justify-content:space-between;">
                    <div>
                        <h4 style="font-size:15px; font-weight:800;" id="sync-h4-title">Synchronizer Active</h4>
                        <p style="font-size:11px; color:var(--color-text-secondary); margin-top:4px;" id="sync-card-status">Status: connected and synced</p>
                    </div>
                    <div class="sync-progress-circle" id="offline-sync-indicator-wheel">
                        <i data-lucide="check" style="width:16px; height:16px; color:var(--color-success);"></i>
                    </div>
                </div>

                <!-- Sync command actions -->
                <div class="desktop-card" style="display:flex; flex-direction:column; gap:12px;">
                    <h3 style="font-size:12px; text-transform:uppercase; color:var(--color-text-secondary); letter-spacing:0.5px;">Simulated cache queue</h3>
                    <ul style="padding-left:16px; color:var(--color-text-secondary); font-size:12px; display:flex; flex-direction:column; gap:6px;" id="offline-queue-list">
                        <li>Queue synchronized. No pending check-in caches.</li>
                    </ul>
                    
                    <button class="btn-wizard-nav secondary" style="border-color:var(--color-warning); color:var(--color-warning); justify-content:center; margin-top:8px;" onclick="simulateOfflineAction()">
                        Trigger Offline check-in cache
                    </button>
                </div>
            </div>
        </div>`
    },
    settings: {
        title: "Settings Screen",
        taskId: "Task #14",
        description: "Primary configuration portal. Allows settings profile updates, sound configuration settings, interface theme changes, and logout.",
        highlights: [
            "Includes sound configuration alerts toggle.",
            "Sound alert and logging options available.",
            "Log Out button routes back to splash screen."
        ],
        code: `// lib/screens/settings_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:AXIONIX/providers/auth_provider.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ListView(
      children: [
        SwitchListTile(
          title: const Text('Sound Alerts'),
          value: ref.watch(soundAlertsProvider),
          onChanged: (val) => ref.read(soundAlertsProvider.notifier).state = val,
        ),
        ListTile(
          leading: const Icon(Icons.logout, color: Colors.red),
          title: const Text('Logout'),
          onTap: () {
            ref.read(authProvider.notifier).logout();
          },
        )
      ],
    );
  }
}`,
        api: {
            method: "POST",
            url: "/api/v1/auth/logout",
            payload: `// Headers
{
  "Authorization": "Bearer session_jwt_token"
}`,
            response: `{
  "status": "logged_out"
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Portal settings</h2>
                    <p>Configure telemetry monitors, notifications, and profile mappings</p>
                </div>
            </div>

            <div class="desktop-card" style="max-width:600px;">
                <div style="display:flex; align-items:center; gap:16px; margin-bottom:24px;">
                    <div style="width:52px; height:52px; border-radius:50%; background-color:var(--color-primary); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:18px; color:white;">R</div>
                    <div>
                        <h3 style="font-size:16px; font-weight:800;">Ricky Administrator</h3>
                        <span style="font-size:11px; color:var(--color-text-secondary);">Tech Emporium Outlet Manager</span>
                    </div>
                </div>

                <div style="display:flex; flex-direction:column; gap:1px; background-color:var(--color-border); border-radius:var(--border-radius-sm); overflow:hidden; border:1px solid var(--color-border);">
                    <div style="background-color:var(--color-surface); padding:14px 20px; display:flex; align-items:center; justify-content:space-between;">
                        <span style="display:inline-flex; align-items:center; gap:10px; font-weight:600;"><i data-lucide="bell" style="width:16px; height:16px; color:var(--color-primary);"></i> Sound Alerts</span>
                        <label class="toggle-switch">
                            <input type="checkbox" checked>
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div style="background-color:var(--color-surface); padding:14px 20px; display:flex; align-items:center; justify-content:space-between;">
                        <span style="display:inline-flex; align-items:center; gap:10px; font-weight:600;"><i data-lucide="moon" style="width:16px; height:16px; color:var(--color-primary);"></i> Dark Mode Only</span>
                        <label class="toggle-switch">
                            <input type="checkbox" checked onchange="togglePhoneTheme(this)">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div style="background-color:var(--color-surface); padding:14px 20px; display:flex; align-items:center; justify-content:space-between; cursor:pointer;" onclick="alert('Notification config saved!')">
                        <span style="display:inline-flex; align-items:center; gap:10px; font-weight:600;"><i data-lucide="shield" style="width:16px; height:16px; color:var(--color-primary);"></i> Security Access Token</span>
                        <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--color-text-secondary);"></i>
                    </div>
                    <div style="background-color:var(--color-surface); padding:14px 20px; display:flex; align-items:center; justify-content:space-between; cursor:pointer; color:var(--color-error);" onclick="simulateLogout()">
                        <span style="display:inline-flex; align-items:center; gap:10px; font-weight:600;"><i data-lucide="log-out" style="width:16px; height:16px; color:var(--color-error);"></i> Log Out System Session</span>
                        <i data-lucide="chevron-right" style="width:14px; height:14px; color:var(--color-error);"></i>
                    </div>
                </div>
            </div>
        </div>`
    },
    help: {
        title: "Help & Support",
        taskId: "Task #15",
        description: "App troubleshooting dashboard showing collapsible accordion widgets for FAQ instructions, feedback ticket inputs, and links.",
        highlights: [
            "Accordion FAQ list collapses and expands smoothly.",
            "Functional support input validates text content.",
            "Provides redirecting support resource options."
        ],
        code: `// lib/screens/help_screen.dart
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

class HelpScreen extends StatelessWidget {
  const HelpScreen({Key? key}) : super(key: key);

  void _launchDocs() async {
    final url = Uri.parse('https://AXIONIX.onrender.com/documentation');
    if (await canLaunchUrl(url)) {
      await launchUrl(url);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: ListView(
        children: [
          ExpansionTile(
            title: const Text('FCM notifications failing?'),
            children: [
              const Text('Check permission configurations under settings.')
            ],
          ),
          ElevatedButton(
            onPressed: _launchDocs,
            child: const Text('Open Docs Online'),
          )
        ],
      ),
    );
  }
}`,
        api: {
            method: "POST",
            url: "/api/v1/support/ticket",
            payload: `{
  "subject": "FCM Token Error",
  "message": "Token not registering under Android 14."
}`,
            response: `{
  "status": "submitted",
  "ticket_id": "tkt_812903"
}`
        },
        html: `
        <div class="desktop-view-container">
            <div class="desktop-view-header">
                <div class="desktop-view-title">
                    <h2>Helpdesk & Diagnostics</h2>
                    <p>Find diagnostic FAQs and submit help support reports</p>
                </div>
            </div>

            <div class="desktop-workspace-grid">
                <!-- FAQs Accordion -->
                <div class="faq-grid">
                    <div class="faq-card" onclick="toggleFaq(this)">
                        <div class="faq-card-header">
                            <span>How is fine location geofencing configured?</span>
                            <i data-lucide="chevron-down"></i>
                        </div>
                        <div class="faq-card-body">
                            The system binds a background service listener with fine precision radius parameters, mapping entry triggers to FCM push webhooks. Location services must be toggled on device options.
                        </div>
                    </div>
                    <div class="faq-card" onclick="toggleFaq(this)">
                        <div class="faq-card-header">
                            <span>WiFi scans failing to yield FreeSaleWiFi?</span>
                            <i data-lucide="chevron-down"></i>
                        </div>
                        <div class="faq-card-body">
                            Double check that your local WiFi module matches the SSID mappings configured under Store configuration. Ensure location permissions are granted under Android 10+.
                        </div>
                    </div>
                </div>

                <!-- Support Form -->
                <div class="desktop-card">
                    <div class="card-header-row">
                        <h3>Submit support ticket</h3>
                    </div>
                    <div class="form-group">
                        <label>ISSUE SPECIFICATION</label>
                        <textarea class="form-input" id="support-ticket-text" placeholder="Detail hardware or connectivity bug..." style="height:100px; resize:none; font-family:var(--font-body);"></textarea>
                    </div>
                    <button class="btn-wizard-nav" style="width:100%; justify-content:center;" onclick="submitSupportTicket()">
                        Submit Issue Report <i data-lucide="mail" style="width:14px; height:14px;"></i>
                    </button>
                </div>
            </div>
        </div>`
    }
};

// 2. Local State Management & Custom Screen Logic Variables
let activeScreen = 'splash';
let activeTab = 'specs-desc';
let onboardingStep = 1;
let offlinePendingCount = 3;
let isOffline = false;

// Bilingual translations dictionary
let activeLang = 'en';

const translations = {
    en: {
        name_empty: "Please input administrator name.",
        name_invalid: "Name must be at least 2 characters and contain no numbers.",
        email_invalid: "Please enter a valid email address.",
        phone_empty: "Please input registered phone number.",
        phone_invalid: "Phone number must be exactly 10 digits for India.",
        otp_empty: "Please enter the verification OTP.",
        otp_invalid: "OTP must be exactly 6 digits.",
        password_empty: "Please enter your password.",
        password_invalid: "Password must be at least 6 characters.",
        store_empty: "Please input store name.",
        ssid_empty: "Please input WiFi SSID.",
        lat_empty: "Please input GPS Latitude.",
        lat_invalid: "Latitude must be a valid number.",
        lng_empty: "Please input GPS Longitude.",
        lng_invalid: "Longitude must be a valid number.",
        ticket_empty: "Please enter ticket details.",
        note_empty: "Note content cannot be empty.",
        loading_stats: "Querying Firebase Auth brokers...",
        retry: "Retry Connection",
        network_error: "Network Connection Failed",
        network_error_desc: "We are unable to establish a secure database channel. Please verify your network status and connection parameters.",
        dashboard_loading: "Retrieving dashboard metrics & transaction telemetry...",
        offline_retry_msg: "Please check your network connection and try again."
    },
    hi: {
        name_empty: "कृपया प्रशासक का नाम दर्ज करें।",
        name_invalid: "नाम कम से कम 2 अक्षरों का होना चाहिए और इसमें कोई संख्या नहीं होनी चाहिए।",
        email_invalid: "कृपया एक वैध ईमेल पता दर्ज करें।",
        phone_empty: "कृपया पंजीकृत फोन नंबर दर्ज करें।",
        phone_invalid: "फ़ोन नंबर भारत के लिए ठीक 10 अंकों का होना चाहिए।",
        otp_empty: "कृपया सत्यापन ओटीपी दर्ज करें।",
        otp_invalid: "ओटीपी ठीक 6 अंकों का होना चाहिए।",
        password_empty: "कृपया अपना पासवर्ड दर्ज करें।",
        password_invalid: "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।",
        store_empty: "कृपया स्टोर का नाम दर्ज करें।",
        ssid_empty: "कृपया वाईफाई एसएसआईडी दर्ज करें।",
        lat_empty: "कृपया जीपीएस अक्षांश दर्ज करें।",
        lat_invalid: "अक्षांश एक वैध संख्या होनी चाहिए।",
        lng_empty: "कृपया जीपीएस देशांतर दर्ज करें।",
        lng_invalid: "देशांतर एक वैध संख्या होनी चाहिए।",
        ticket_empty: "कृपया टिकट विवरण दर्ज करें।",
        note_empty: "नोट की सामग्री खाली नहीं हो सकती।",
        loading_stats: "फ़ायरबेस प्रमाणीकरण दलालों से पूछताछ की जा रही है...",
        retry: "कनेक्शन पुन: प्रयास करें",
        network_error: "नेटवर्क कनेक्शन विफल",
        network_error_desc: "हम एक सुरक्षित डेटाबेस चैनल स्थापित करने में असमर्थ हैं। कृपया अपनी नेटवर्क स्थिति और कनेक्शन मापदंडों को सत्यापित करें।",
        dashboard_loading: "डैशबोर्ड मेट्रिक्स और लेनदेन टेलीमेट्री प्राप्त की जा रही है...",
        offline_retry_msg: "कृपया अपना नेटवर्क कनेक्शन जांचें और पुनः प्रयास करें।"
    }
};

function getTranslation(key) {
    return translations[activeLang][key] || key;
}

// Validation logic & helpers
function validateName(val) {
    if (!val || val.trim().length < 2) return 'name_invalid';
    if (/\d/.test(val)) return 'name_invalid';
    return null;
}

function validateEmail(val, required = false) {
    if (!val || val.trim() === '') {
        return required ? 'email_invalid' : null;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val)) return 'email_invalid';
    return null;
}

function validatePhone(val) {
    if (!val) return 'phone_empty';
    const cleanVal = val.replace(/[\s\-()]/g, '');
    if (!/^\d{10}$/.test(cleanVal)) return 'phone_invalid';
    return null;
}

function validateOtp(val) {
    if (!val) return 'otp_empty';
    if (!/^\d{6}$/.test(val)) return 'otp_invalid';
    return null;
}

function validatePassword(val) {
    if (!val) return 'password_empty';
    if (val.length < 6) return 'password_invalid';
    return null;
}

function setFieldError(inputEl, errorKey) {
    if (!inputEl) return;
    const errorEl = document.getElementById(inputEl.id + '-error');
    if (errorKey) {
        inputEl.classList.add('invalid-input');
        inputEl.classList.remove('valid-input');
        if (errorEl) {
            errorEl.textContent = getTranslation(errorKey);
            errorEl.style.display = 'block';
        }
    } else {
        inputEl.classList.remove('invalid-input');
        inputEl.classList.add('valid-input');
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.style.display = 'none';
        }
    }
}

function handleNameInput(el) {
    if (!el) return false;
    const val = el.value.trim();
    if (!val) {
        setFieldError(el, 'name_empty');
        return false;
    }
    const err = validateName(val);
    setFieldError(el, err);
    return !err;
}

function handleEmailInput(el, required = false) {
    if (!el) return false;
    const val = el.value.trim();
    if (!val && !required) {
        setFieldError(el, null);
        return true;
    }
    const err = validateEmail(val, required);
    setFieldError(el, err);
    return !err;
}

function handlePhoneInput(el) {
    if (!el) return false;
    const val = el.value.trim();
    const err = validatePhone(val);
    setFieldError(el, err);
    return !err;
}

function handleOtpInput(el) {
    if (!el) return false;
    const val = el.value.trim();
    const err = validateOtp(val);
    setFieldError(el, err);
    return !err;
}

function handlePasswordInput(el) {
    if (!el) return false;
    const val = el.value;
    const err = validatePassword(val);
    setFieldError(el, err);
    return !err;
}

function handleRequiredInput(el, emptyErrorKey) {
    if (!el) return false;
    const val = el.value.trim();
    if (!val) {
        setFieldError(el, emptyErrorKey);
        return false;
    }
    setFieldError(el, null);
    return true;
}

function handleNumberInput(el, emptyErrorKey, invalidErrorKey) {
    if (!el) return false;
    const val = el.value.trim();
    if (!val) {
        setFieldError(el, emptyErrorKey);
        return false;
    }
    if (isNaN(val)) {
        setFieldError(el, invalidErrorKey);
        return false;
    }
    setFieldError(el, null);
    return true;
}

function updateSubmitButtonState(screenKey) {
    if (screenKey === 'login') {
        const emailEl = document.getElementById("login-email-val");
        const passEl = document.getElementById("login-pass-val");
        const emailSubmitBtn = document.querySelector("#form-login-email .btn-wizard-nav");
        
        if (emailEl && passEl && emailSubmitBtn) {
            const isEmailValid = validateEmail(emailEl.value.trim(), true) === null;
            const isPassValid = validatePassword(passEl.value) === null;
            emailSubmitBtn.disabled = !(isEmailValid && isPassValid);
        }
        
        const phoneEl = document.getElementById("login-phone-val");
        const otpEl = document.getElementById("login-otp-val");
        const phoneSubmitBtn = document.querySelector("#form-login-phone .btn-wizard-nav");
        
        if (phoneEl && otpEl && phoneSubmitBtn) {
            const isPhoneValid = validatePhone(phoneEl.value.trim()) === null;
            const isOtpValid = validateOtp(otpEl.value.trim()) === null;
            phoneSubmitBtn.disabled = !(isPhoneValid && isOtpValid);
        }
    } else if (screenKey === 'store-config') {
        const nameEl = document.getElementById("store-conf-name");
        const ssidEl = document.getElementById("store-conf-ssid");
        const saveBtn = document.querySelector(".desktop-card .btn-wizard-nav");
        
        if (nameEl && ssidEl && saveBtn) {
            const isNameValid = nameEl.value.trim().length >= 2;
            const isSsidValid = ssidEl.value.trim().length > 0;
            saveBtn.disabled = !(isNameValid && isSsidValid);
        }
    }
}

function bindRealTimeValidation(screenKey) {
    if (screenKey === 'onboarding') {
        const nameEl = document.getElementById("onboard-input-name");
        const emailEl = document.getElementById("onboard-input-email");
        const storeEl = document.getElementById("onboard-input-store");
        const latEl = document.getElementById("onboard-input-lat");
        const lngEl = document.getElementById("onboard-input-lng");
        
        if (nameEl) {
            nameEl.addEventListener('input', () => handleNameInput(nameEl));
            nameEl.addEventListener('blur', () => handleNameInput(nameEl));
        }
        if (emailEl) {
            emailEl.addEventListener('input', () => handleEmailInput(emailEl, false));
            emailEl.addEventListener('blur', () => handleEmailInput(emailEl, false));
        }
        if (storeEl) {
            storeEl.addEventListener('input', () => handleRequiredInput(storeEl, 'store_empty'));
            storeEl.addEventListener('blur', () => handleRequiredInput(storeEl, 'store_empty'));
        }
        if (latEl) {
            latEl.addEventListener('input', () => handleNumberInput(latEl, 'lat_empty', 'lat_invalid'));
            latEl.addEventListener('blur', () => handleNumberInput(latEl, 'lat_empty', 'lat_invalid'));
        }
        if (lngEl) {
            lngEl.addEventListener('input', () => handleNumberInput(lngEl, 'lng_empty', 'lng_invalid'));
            lngEl.addEventListener('blur', () => handleNumberInput(lngEl, 'lng_empty', 'lng_invalid'));
        }
    } else if (screenKey === 'login') {
        const emailEl = document.getElementById("login-email-val");
        const passEl = document.getElementById("login-pass-val");
        const phoneEl = document.getElementById("login-phone-val");
        const otpEl = document.getElementById("login-otp-val");
        
        if (emailEl) {
            emailEl.addEventListener('input', () => {
                handleEmailInput(emailEl, true);
                updateSubmitButtonState('login');
            });
            emailEl.addEventListener('blur', () => {
                handleEmailInput(emailEl, true);
                updateSubmitButtonState('login');
            });
        }
        if (passEl) {
            passEl.addEventListener('input', () => {
                handlePasswordInput(passEl);
                updateSubmitButtonState('login');
            });
            passEl.addEventListener('blur', () => {
                handlePasswordInput(passEl);
                updateSubmitButtonState('login');
            });
        }
        if (phoneEl) {
            phoneEl.addEventListener('input', () => {
                handlePhoneInput(phoneEl);
                updateSubmitButtonState('login');
            });
            phoneEl.addEventListener('blur', () => {
                handlePhoneInput(phoneEl);
                updateSubmitButtonState('login');
            });
        }
        if (otpEl) {
            otpEl.addEventListener('input', () => {
                handleOtpInput(otpEl);
                updateSubmitButtonState('login');
            });
            otpEl.addEventListener('blur', () => {
                handleOtpInput(otpEl);
                updateSubmitButtonState('login');
            });
        }
        // Initialize disabled status
        updateSubmitButtonState('login');
    } else if (screenKey === 'store-config') {
        const nameEl = document.getElementById("store-conf-name");
        const ssidEl = document.getElementById("store-conf-ssid");
        
        if (nameEl) {
            nameEl.addEventListener('input', () => {
                handleRequiredInput(nameEl, 'store_empty');
                updateSubmitButtonState('store-config');
            });
            nameEl.addEventListener('blur', () => {
                handleRequiredInput(nameEl, 'store_empty');
                updateSubmitButtonState('store-config');
            });
        }
        if (ssidEl) {
            ssidEl.addEventListener('input', () => {
                handleRequiredInput(ssidEl, 'ssid_empty');
                updateSubmitButtonState('store-config');
            });
            ssidEl.addEventListener('blur', () => {
                handleRequiredInput(ssidEl, 'ssid_empty');
                updateSubmitButtonState('store-config');
            });
        }
        // Initialize disabled status
        updateSubmitButtonState('store-config');
    }
}

function sendOtpClick() {
    const phoneEl = document.getElementById("login-phone-val");
    if (handlePhoneInput(phoneEl)) {
        alert(activeLang === 'hi' ? "ओटीपी फोन पर भेजा गया!" : "OTP sent to phone!");
        const otpEl = document.getElementById("login-otp-val");
        if (otpEl) {
            otpEl.value = "123456";
            const event = new Event('input', { bubbles: true });
            otpEl.dispatchEvent(event);
        }
    }
}

// Mock Customer Database for List & Details
const customerDatabase = [
    { id: 'cust_bruce', name: 'Bruce Wayne', platform: 'iOS', ltv: 2400.0, visit: 'Today', email: 'bruce@waynecorp.com', initials: 'BW', notes: ['Enjoys premium electronics items. Always offer VIP discounts.'] },
    { id: 'cust_sarah', name: 'Sarah Connor', platform: 'iOS', ltv: 890.0, visit: 'Yesterday', email: 'sconnor@resistance.net', initials: 'SC', notes: ['Very security conscious.', 'Refuses to use Bluetooth beacon tracking.'] },
    { id: 'cust_john', name: 'John Doe', platform: 'Android', ltv: 450.0, visit: 'Today', email: 'johndoe@gmail.com', initials: 'JD', notes: ['Standard member.', 'Visits every Thursday morning.'] },
    { id: 'cust_peter', name: 'Peter Parker', platform: 'Android', ltv: 120.0, visit: '2 days ago', email: 'web@dailybugle.com', initials: 'PP', notes: ['Freelance photographer.', 'Purchases cameras and lens equipment.'] },
    { id: 'cust_clark', name: 'Clark Kent', platform: 'Android', ltv: 680.0, visit: 'Today', email: 'ckent@dailyplanet.com', initials: 'CK', notes: ['Mild mannered. Mapped interest in glasses and suits.'] }
];

let selectedCustomerId = 'cust_bruce';
let currentCustomerList = [...customerDatabase];

// 3. Document Ready Initialization
document.addEventListener("DOMContentLoaded", () => {
    // Generate initial icons
    lucide.createIcons();
    
    // Wire main sidebar navigation
    const navItems = document.querySelectorAll("#screen-nav .icon-nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            
            // Remove active classes
            navItems.forEach(n => n.classList.remove("active"));
            
            // Add active class
            item.classList.add("active");
            
            // Get screen key
            const screenKey = item.getAttribute("data-screen");
            navigateToScreen(screenKey);
        });
    });

    // Wire hamburger sidebar toggle button
    const sidebar = document.getElementById("portal-sidebar");
    document.getElementById("btn-toggle-sidebar").addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
    });

    // Wire developer drawer toggle buttons
    const drawer = document.getElementById("specs-drawer");
    document.getElementById("btn-toggle-inspector").addEventListener("click", () => {
        drawer.classList.toggle("open");
    });

    document.getElementById("btn-close-inspector").addEventListener("click", () => {
        drawer.classList.remove("open");
    });

    // Network Online/Offline Toggle
    const netToggle = document.getElementById("toggle-network-status");
    netToggle.addEventListener("change", (e) => {
        setNetworkStatus(e.target.checked);
    });

    // Specs Console Tab buttons
    const tabButtons = document.querySelectorAll(".drawer-section .tab-btn");
    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            tabButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const targetTabId = btn.getAttribute("data-tab");
            switchSpecsTab(targetTabId);
        });
    });

    // Copy Code button helper
    document.getElementById("btn-copy-code").addEventListener("click", () => {
        const codeElement = document.getElementById("code-snippet-field");
        navigator.clipboard.writeText(codeElement.textContent).then(() => {
            const copyBtn = document.getElementById("btn-copy-code");
            copyBtn.innerHTML = `<i data-lucide="check" style="width:12px; height:12px; color:var(--color-success);"></i> Copied!`;
            lucide.createIcons();
            setTimeout(() => {
                copyBtn.innerHTML = `<i data-lucide="copy" style="width:12px; height:12px;"></i> Copy`;
                lucide.createIcons();
            }, 2000);
        });
    });

    // Start clock tick
    setInterval(updateDeviceClock, 1000);
    updateDeviceClock();

    // Wire language selector dropdown
    const langSelect = document.getElementById("language-select");
    if (langSelect) {
        langSelect.addEventListener("change", (e) => {
            activeLang = e.target.value;
            
            // Save current form values
            const formValues = {};
            document.querySelectorAll('.form-input').forEach(input => {
                formValues[input.id] = input.value;
            });
            
            // Refresh screen to translate static text / layout
            navigateToScreen(activeScreen);
            
            // Restore saved form values
            for (const id in formValues) {
                const input = document.getElementById(id);
                if (input) {
                    input.value = formValues[id];
                    // If it was modified or evaluated, trigger validation update
                    const event = new Event('input', { bubbles: true });
                    input.dispatchEvent(event);
                }
            }
        });
    }

    // Default Load Screen
    navigateToScreen('splash');
});

// 4. Navigation & Tab Control Logic
function navigateToScreen(screenKey) {
    activeScreen = screenKey;
    
    // Update breadcrumbs
    const currentBreadcrumb = document.getElementById("breadcrumb-current");
    currentBreadcrumb.textContent = screensData[screenKey].title;
    
    // Swap Workspace Content Area
    const workspace = document.getElementById("workspace-content-port");
    
    if (screenKey === 'dashboard') {
        if (isOffline) {
            // Render beautiful network error screen
            workspace.innerHTML = `
            <div class="network-error-container">
                <div class="network-error-card">
                    <div class="network-error-icon-bg">
                        <i data-lucide="wifi-off"></i>
                    </div>
                    <h2 class="network-error-title">${getTranslation('network_error')}</h2>
                    <p class="network-error-desc">${getTranslation('network_error_desc')}</p>
                    <button class="btn-retry" onclick="retryDashboardConnection()">
                        <i data-lucide="refresh-cw"></i> ${getTranslation('retry')}
                    </button>
                </div>
            </div>
            `;
            lucide.createIcons();
            updateSpecsConsole(screenKey);
            return;
        } else {
            // Render animated skeletons
            workspace.innerHTML = getDashboardSkeletonHtml();
            lucide.createIcons();
            updateSpecsConsole(screenKey);
            
            // Set 1.5 second delay simulation
            setTimeout(() => {
                // Ensure we are still on the dashboard and still online
                if (activeScreen === 'dashboard' && !isOffline) {
                    workspace.innerHTML = screensData.dashboard.html;
                    lucide.createIcons();
                    initScreenSpecificLogics('dashboard');
                }
            }, 1500);
            return;
        }
    }
    
    workspace.innerHTML = screensData[screenKey].html;
    
    // Bind Real-time Form validations
    bindRealTimeValidation(screenKey);
    
    // Re-trigger icon updates inside injected html
    lucide.createIcons();

    // Load Screen specific details into Specs Card
    updateSpecsConsole(screenKey);

    // Run Screen Custom Initialization routines
    initScreenSpecificLogics(screenKey);
}

function getDashboardSkeletonHtml() {
    return `
    <div>
        <div class="workspace-page-header">
            <h2 class="workspace-page-title">${getTranslation('dashboard_loading')}</h2>
            <div class="workspace-page-actions">
                <div class="skeleton" style="width: 80px; height: 32px;"></div>
                <div class="skeleton" style="width: 180px; height: 32px;"></div>
                <div class="skeleton" style="width: 100px; height: 32px;"></div>
            </div>
        </div>

        <div class="grid-2" style="margin-bottom:20px;">
            <!-- Skeleton Card 1 -->
            <div class="stat-card">
                <div class="card-header" style="padding-bottom:0;">
                    <div class="skeleton skeleton-title"></div>
                </div>
                <div class="card-body" style="padding-top:8px;">
                    <div class="skeleton skeleton-label" style="width:50px;"></div>
                    <div class="skeleton skeleton-value" style="width:120px;"></div>
                    <div class="skeleton skeleton-chart"></div>
                </div>
            </div>
            
            <!-- Skeleton Card 2 -->
            <div class="stat-card">
                <div class="card-header" style="padding-bottom:0;">
                    <div class="skeleton skeleton-title"></div>
                </div>
                <div class="card-body" style="padding-top:8px;">
                    <div class="skeleton skeleton-label" style="width:50px;"></div>
                    <div class="skeleton skeleton-value" style="width:120px;"></div>
                    <div class="skeleton skeleton-chart"></div>
                </div>
            </div>

            <!-- Skeleton Card 3 -->
            <div class="stat-card">
                <div class="card-header" style="padding-bottom:0;">
                    <div class="skeleton skeleton-title"></div>
                </div>
                <div class="card-body" style="padding-top:8px;">
                    <div class="skeleton skeleton-label" style="width:50px;"></div>
                    <div class="skeleton skeleton-value" style="width:120px;"></div>
                    <div class="skeleton skeleton-chart"></div>
                </div>
            </div>

            <!-- Skeleton Card 4 -->
            <div class="stat-card">
                <div class="card-header" style="padding-bottom:0;">
                    <div class="skeleton skeleton-title"></div>
                </div>
                <div class="card-body" style="padding-top:8px;">
                    <div class="skeleton skeleton-label" style="width:50px;"></div>
                    <div class="skeleton skeleton-value" style="width:120px;"></div>
                    <div class="skeleton skeleton-chart"></div>
                </div>
            </div>
        </div>

        <!-- Activity Feed Skeleton Card -->
        <div class="card">
            <div class="card-header">
                <div class="skeleton" style="width: 160px; height: 20px;"></div>
            </div>
            <div class="card-body" style="display:flex; flex-direction:column; gap:16px;">
                <div class="activity-item">
                    <div class="skeleton skeleton-avatar"></div>
                    <div class="activity-info" style="margin-left: 10px; flex:1;">
                        <div class="skeleton skeleton-line" style="width: 220px; height: 12px; margin-bottom: 6px;"></div>
                        <div class="skeleton skeleton-subline" style="width: 90px; height: 8px;"></div>
                    </div>
                </div>
                <div class="activity-item">
                    <div class="skeleton skeleton-avatar"></div>
                    <div class="activity-info" style="margin-left: 10px; flex:1;">
                        <div class="skeleton skeleton-line" style="width: 280px; height: 12px; margin-bottom: 6px;"></div>
                        <div class="skeleton skeleton-subline" style="width: 90px; height: 8px;"></div>
                    </div>
                </div>
                <div class="activity-item">
                    <div class="skeleton skeleton-avatar"></div>
                    <div class="activity-info" style="margin-left: 10px; flex:1;">
                        <div class="skeleton skeleton-line" style="width: 190px; height: 12px; margin-bottom: 6px;"></div>
                        <div class="skeleton skeleton-subline" style="width: 90px; height: 8px;"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;
}

function retryDashboardConnection() {
    const btn = document.querySelector('.btn-retry');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner spinning" style="width:12px; height:12px; border:2px solid white; border-top-color:transparent; display:inline-block; border-radius:50%; margin-right:6px;"></span> Reconnecting...`;
    }
    
    setTimeout(() => {
        if (isOffline) {
            alert(getTranslation('offline_retry_msg'));
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = `<i data-lucide="refresh-cw"></i> ${getTranslation('retry')}`;
                lucide.createIcons();
            }
        } else {
            navigateToScreen('dashboard');
        }
    }, 1000);
}

function highlightSidebarItem(screenKey) {
    const navItems = document.querySelectorAll("#screen-nav .icon-nav-item");
    navItems.forEach(item => {
        item.classList.remove("active");
        if(item.getAttribute("data-screen") === screenKey) {
            item.classList.add("active");
        }
    });
}

function switchSpecsTab(tabId) {
    activeTab = tabId;
    const contents = document.querySelectorAll(".drawer-section .tab-content");
    contents.forEach(content => content.classList.remove("active"));
    const tabEl = document.getElementById("tab-" + tabId);
    if (tabEl) {
        tabEl.classList.add("active");
    }
}

function updateSpecsConsole(screenKey) {
    const screenInfo = screensData[screenKey];
    
    // Update Text Content
    document.getElementById("spec-title").textContent = screenInfo.title;
    document.getElementById("spec-id").textContent = screenInfo.taskId;
    document.getElementById("spec-description").textContent = screenInfo.description;
    
    // Update highlights bullet list
    const highlightsUl = document.getElementById("spec-highlights");
    highlightsUl.innerHTML = "";
    screenInfo.highlights.forEach(h => {
        const li = document.createElement("li");
        li.textContent = h;
        highlightsUl.appendChild(li);
    });

    // Update Dart Riverpod Code
    document.getElementById("code-snippet-field").textContent = screenInfo.code;

    // Update REST API Specifications
    const apiInfo = screenInfo.api;
    const methodBadge = document.getElementById("api-method");
    methodBadge.className = `api-method-badge ${apiInfo.method}`;
    methodBadge.textContent = apiInfo.method;
    
    document.getElementById("api-url").textContent = apiInfo.url;
    document.getElementById("api-payload").textContent = apiInfo.payload;
    document.getElementById("api-response").textContent = apiInfo.response;
}

// 5. System Utilities (Clock, FCM Notifications, Network Online/Offline status)
function updateDeviceClock() {
    const dateEl = document.getElementById("header-date-display");
    if (dateEl) {
        const now = new Date();
        dateEl.textContent = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

function triggerNotification(messageText) {
    const banner = document.getElementById("fcm-banner");
    const bannerText = document.getElementById("fcm-banner-text");
    
    bannerText.textContent = messageText;
    banner.classList.add("show");
    
    // Vibration feel if supported
    if (navigator.vibrate) {
        navigator.vibrate(200);
    }
    
    // Auto-remove banner after 4.5 seconds
    setTimeout(() => {
        banner.classList.remove("show");
    }, 4500);

    // Wire deep link click
    banner.onclick = () => {
        banner.classList.remove("show");
        selectedCustomerId = 'cust_bruce'; // Default mock target
        navigateToScreen('customer-detail');
        highlightSidebarItem('customer-detail');
    };
}

function setNetworkStatus(online) {
    isOffline = !online;
    const wifiIndicator = document.getElementById("indicator-network-wifi");
    const statusText = wifiIndicator.nextElementSibling;
    
    // Update online indicator badge in top header
    if (online) {
        wifiIndicator.className = "lucide lucide-wifi";
        statusText.textContent = "Online";
        
        // Remove the inline sync status badge if we had one
        const inlineSync = document.getElementById("inline-sync-alert");
        if (inlineSync) inlineSync.classList.add("hidden");
        
        // Sync indicator animation on sync page
        const offlineSyncIndicator = document.getElementById("offline-sync-indicator-wheel");
        if (offlineSyncIndicator) {
            offlineSyncIndicator.className = "sync-progress-circle spinning";
            document.getElementById("sync-card-status").textContent = "Status: Reconnecting & Syncing caches...";
            
            setTimeout(() => {
                offlineSyncIndicator.className = "sync-progress-circle";
                offlineSyncIndicator.innerHTML = `<i data-lucide="check" style="width:16px; height:16px; color:var(--color-success);"></i>`;
                document.getElementById("sync-card-status").textContent = "Status: Connected & Synced";
                alert("Offline Caches successfully synchronized with backend database!");
                offlinePendingCount = 0;
                
                if (activeScreen === 'offline-mode') {
                    navigateToScreen('offline-mode');
                }
            }, 1500);
        }
    } else {
        wifiIndicator.className = "lucide lucide-wifi-off offline-icon";
        statusText.textContent = "Offline";
        
        // Update inline status sync card if looking at sync manager
        const offlineSyncIndicator = document.getElementById("offline-sync-indicator-wheel");
        if (offlineSyncIndicator) {
            offlineSyncIndicator.innerHTML = `<i data-lucide="cloud-off" style="width:16px; height:16px; color:var(--color-warning);"></i>`;
            document.getElementById("sync-card-status").textContent = "Status: Offline (Local caching enabled)";
            renderOfflineQueueList();
        }
    }

    // Update push status if looking at notification broker
    if (activeScreen === 'push-handler') {
        const dot = document.getElementById("push-broker-dot");
        const desc = document.getElementById("push-broker-desc");
        if (dot) {
            dot.className = `status-indicator-circle ${online ? '' : 'offline'}`;
            desc.textContent = online ? 'Listening to topic subscriptions: online' : 'FCM daemon broker offline (Disconnected)';
        }
    }
}

// 6. Custom Interactive Screen Implementations
function initScreenSpecificLogics(screenKey) {
    switch (screenKey) {
        case 'onboarding':
            onboardingStep = 1;
            break;
        case 'customer-list':
            renderCustomerList();
            break;
        case 'customer-detail':
            renderCustomerDetail();
            break;
        case 'offline-mode':
            renderOfflineQueueList();
            break;
        default:
            break;
    }
}

// -- SCREEN 2: ONBOARDING LOGIC --
function nextOnboardingStep(step) {
    if (step === 2 && onboardingStep === 1) {
        const nameEl = document.getElementById("onboard-input-name");
        const emailEl = document.getElementById("onboard-input-email");
        
        const isNameValid = handleNameInput(nameEl);
        const isEmailValid = handleEmailInput(emailEl, false);
        
        if (!isNameValid || !isEmailValid) {
            return;
        }
    }
    if (step === 3 && onboardingStep === 2) {
        const storeEl = document.getElementById("onboard-input-store");
        const latEl = document.getElementById("onboard-input-lat");
        const lngEl = document.getElementById("onboard-input-lng");
        
        const isStoreValid = handleRequiredInput(storeEl, 'store_empty');
        const isLatValid = handleNumberInput(latEl, 'lat_empty', 'lat_invalid');
        const isLngValid = handleNumberInput(lngEl, 'lng_empty', 'lng_invalid');
        
        if (!isStoreValid || !isLatValid || !isLngValid) {
            return;
        }
    }
    
    // Change steps UI
    onboardingStep = step;
    const stepLabel = ["ADMIN PROFILE", "STORE DETAILS", "INTEREST TARGETS"];
    document.getElementById("onboard-step-num").textContent = `STEP ${step} OF 3`;
    document.getElementById("onboard-step-name").textContent = stepLabel[step-1];
    document.getElementById("onboard-prog").style.width = `${(step / 3) * 100}%`;
    
    document.querySelectorAll(".onboarding-step").forEach(el => el.classList.remove("active-step"));
    document.getElementById(`onboard-step${step}`).classList.add("active-step");
    lucide.createIcons();
}

function toggleTag(element) {
    element.classList.toggle("selected");
}

function completeOnboarding() {
    const card = document.querySelector(".wizard-wrapper");
    if (card) {
        card.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:60px 20px;">
                <div style="width:64px; height:64px; border-radius:50%; background-color:var(--color-success-light); border:2px solid var(--color-success); display:flex; align-items:center; justify-content:center; margin-bottom:16px;">
                    <i data-lucide="check" style="width:32px; height:32px; color:var(--color-success);"></i>
                </div>
                <h3 style="font-size:20px; font-weight:800; color:var(--color-text);">Setup Complete!</h3>
                <p style="font-size:13px; color:var(--color-text-secondary); margin-top:8px; line-height:1.5; max-width:280px;">Your store credentials have been compiled and synchronized with remote servers.</p>
            </div>
        `;
        lucide.createIcons();
    }
    setTimeout(() => {
        navigateToScreen('dashboard');
        highlightSidebarItem('dashboard');
    }, 2000);
}

// -- SCREEN 3: LOGIN LOGIC --
function switchLoginTab(mode) {
    document.querySelectorAll(".login-tab-btn").forEach(btn => btn.classList.remove("active"));
    
    if (mode === 'email') {
        document.getElementById("tab-login-email").classList.add("active");
        document.getElementById("form-login-email").style.display = "flex";
        document.getElementById("form-login-phone").style.display = "none";
    } else {
        document.getElementById("tab-login-phone").classList.add("active");
        document.getElementById("form-login-email").style.display = "none";
        document.getElementById("form-login-phone").style.display = "flex";
    }
}

function simulateAuth(method) {
    if (method === 'email') {
        const emailEl = document.getElementById("login-email-val");
        const passEl = document.getElementById("login-pass-val");
        
        const isEmailValid = handleEmailInput(emailEl, true);
        const isPassValid = handlePasswordInput(passEl);
        
        if (!isEmailValid || !isPassValid) {
            return;
        }
    } else if (method === 'phone') {
        const phoneEl = document.getElementById("login-phone-val");
        const otpEl = document.getElementById("login-otp-val");
        
        const isPhoneValid = handlePhoneInput(phoneEl);
        const isOtpValid = handleOtpInput(otpEl);
        
        if (!isPhoneValid || !isOtpValid) {
            return;
        }
    }
    
    // Auth animation loading
    const workspace = document.getElementById("workspace-content-port");
    workspace.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:calc(100vh - 60px);">
            <div class="spinner" style="margin-bottom:16px;"></div>
            <span style="font-size:12px; color:var(--color-text-secondary);">${getTranslation('loading_stats')}</span>
        </div>
    `;
    
    setTimeout(() => {
        navigateToScreen('dashboard');
        highlightSidebarItem('dashboard');
    }, 1500);
}

// -- SCREEN 5: GEOFENCE RADAR LOGIC --
function updateGeofenceRadius(radius) {
    document.getElementById("radius-val-display").textContent = `${radius}m`;
    const circle = document.getElementById("radar-circle-element");
    if (circle) {
        // Map 30m-150m slider range to CSS dimensions 100px-340px
        const pixels = 100 + ((radius - 30) / (150 - 30)) * 240;
        circle.style.width = `${pixels}px`;
        circle.style.height = `${pixels}px`;
    }
}

function restartGeofence() {
    updateGeofenceRadius(100);
    const slider = document.getElementById("geofence-range-slider");
    if (slider) slider.value = 100;
}

// -- SCREEN 7: CUSTOMER DIRECTORY LIST --
function renderCustomerList() {
    const listElement = document.getElementById("list-container-element");
    if (!listElement) return;
    
    listElement.innerHTML = "";
    
    const colors = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6'];
    
    if (currentCustomerList.length === 0) {
        listElement.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px; color:var(--color-text-secondary);">No customer logs match current query tags.</td></tr>`;
        return;
    }
    
    currentCustomerList.forEach((c, i) => {
        const tr = document.createElement("tr");
        tr.onclick = () => {
            selectedCustomerId = c.id;
            navigateToScreen('customer-detail');
            highlightSidebarItem('customer-detail');
        };
        
        const color = colors[i % colors.length];
        const statusLabel = c.visit === 'Today' ? 'active' : 'inactive';
        
        tr.innerHTML = `
            <td>
                <div class="table-avatar" style="background-color:${color};">${c.initials}</div>
            </td>
            <td>
                <div class="table-name-cell">
                    <div>
                        <div class="table-name-text">${c.name}</div>
                        <div class="table-name-email">${c.email}</div>
                    </div>
                </div>
            </td>
            <td><span class="status-badge ${c.platform === 'iOS' ? 'active' : 'inactive'}">${c.platform}</span></td>
            <td style="color:var(--color-text-secondary);">${c.visit}</td>
            <td><strong>$${c.ltv.toFixed(2)}</strong></td>
        `;
        listElement.appendChild(tr);
    });
}

function filterCustomerList() {
    const query = document.getElementById("customer-search-input").value.toLowerCase();
    const activeFilterTag = document.querySelector(".filter-tag, .clickable-tag.selected").textContent.toLowerCase();
    
    currentCustomerList = customerDatabase.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(query);
        let matchesFilter = true;
        
        if (activeFilterTag.includes('today')) {
            matchesFilter = (c.visit.toLowerCase() === 'today');
        } else if (activeFilterTag.includes('ios')) {
            matchesFilter = (c.platform.toLowerCase() === 'ios');
        } else if (activeFilterTag.includes('android')) {
            matchesFilter = (c.platform.toLowerCase() === 'android');
        }
        
        return matchesSearch && matchesFilter;
    });
    
    renderCustomerList();
}

function toggleFilterTag(el, filter) {
    document.querySelectorAll(".clickable-tag").forEach(tag => tag.classList.remove("selected"));
    el.classList.add("selected");
    filterCustomerList();
}

// -- SCREEN 8: CUSTOMER DETAIL NOTES SYSTEM --
function renderCustomerDetail() {
    const customer = customerDatabase.find(c => c.id === selectedCustomerId);
    if (!customer) return;
    
    document.getElementById("detail-avatar").textContent = customer.initials;
    document.getElementById("detail-avatar").style.backgroundColor = customer.platform === 'iOS' ? '#4f46e5' : '#10b981';
    document.getElementById("detail-name").textContent = customer.name;
    document.getElementById("detail-email").textContent = customer.email;
    document.getElementById("detail-ltv").textContent = `LTV: $${customer.ltv.toFixed(2)}`;
    
    const platformBadge = document.getElementById("detail-platform-badge");
    platformBadge.textContent = `${customer.platform} Client`;
    platformBadge.className = `platform-badge ${customer.platform.toLowerCase()}`;
    
    const notesList = document.getElementById("detail-notes-list");
    notesList.innerHTML = "";
    customer.notes.forEach(note => {
        const noteEl = document.createElement("div");
        noteEl.className = "note-item";
        noteEl.style.cssText = "font-size:12px; padding:10px; background-color:rgba(15,23,42,0.4); border:1px solid var(--color-border); border-radius:var(--border-radius-sm); color:var(--color-text);";
        noteEl.textContent = note;
        notesList.appendChild(noteEl);
    });
}

function addCustomerNote() {
    const input = document.getElementById("detail-note-input");
    const val = input.value.trim();
    if (!val) return;
    
    const customer = customerDatabase.find(c => c.id === selectedCustomerId);
    if (customer) {
        customer.notes.push(val);
        input.value = "";
        renderCustomerDetail();
    }
}

// -- SCREEN 9: WIFI SCANNER RADAR --
function triggerWifiScan() {
    const btn = document.getElementById("wifi-scan-button");
    const list = document.getElementById("wifi-network-list");
    
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner" style="width:12px; height:12px; border-width:2px; border-top-color:white; display:inline-block;"></span> Running Scan...`;
    list.innerHTML = `<div style="font-size:12px; color:var(--color-text-secondary); text-align:center; padding:30px;">Sweeping wireless spectrum channels...</div>`;
    
    setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = "Start Network Discovery Scan";
        
        list.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; background-color:rgba(15,23,42,0.4); border:1px solid var(--color-border); border-radius:var(--border-radius-md);">
                <div style="display:flex; align-items:center; gap:12px;">
                    <i data-lucide="wifi" style="color:var(--color-success); width:18px; height:18px;"></i>
                    <div>
                        <strong style="color:white; font-size:13px;">FreeSaleWiFi</strong>
                        <span style="display:block; font-size:10px; color:var(--color-text-secondary);">Signal Strength: -45 dBm &bull; Frequency: 2.4 GHz</span>
                    </div>
                </div>
                <button class="btn-wizard-nav" style="font-size:11px; padding:4px 10px;" id="wifi-connect-btn" onclick="connectWifi(this)">Connect Node</button>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; background-color:rgba(15,23,42,0.4); border:1px solid var(--color-border); border-radius:var(--border-radius-md);">
                <div style="display:flex; align-items:center; gap:12px;">
                    <i data-lucide="wifi" style="color:var(--color-text-secondary); width:18px; height:18px;"></i>
                    <div>
                        <strong style="color:white; font-size:13px;">Corporate_Encrypt</strong>
                        <span style="display:block; font-size:10px; color:var(--color-text-secondary);">Signal Strength: -78 dBm &bull; Security: WPA3 Enterprise</span>
                    </div>
                </div>
                <i data-lucide="lock" style="width:14px; height:14px; color:var(--color-text-secondary); margin-right:10px;"></i>
            </div>
        `;
        lucide.createIcons();
    }, 1500);
}

function connectWifi(btn) {
    btn.disabled = true;
    btn.textContent = "Negotiating...";
    
    setTimeout(() => {
        btn.className = "btn-wizard-nav secondary";
        btn.textContent = "Bound and Connected";
        btn.style.color = "var(--color-success)";
        btn.style.borderColor = "var(--color-success)";
        alert("Connected to SSID 'FreeSaleWiFi'. Triggering checkin tracking webhook.");
    }, 1000);
}

// -- SCREEN 10: MANUAL PUSH CONSOLE --
function triggerManualPush() {
    const textVal = document.getElementById("manual-push-msg").value;
    const consoleEl = document.getElementById("push-console-element");
    
    consoleEl.innerHTML = `
        <div class="console-line cmd">> POST /api/v1/debug/trigger-fcm</div>
        <div class="console-line">Initializing outbound FCM gateway client...</div>
    `;
    
    setTimeout(() => {
        consoleEl.innerHTML += `<div class="console-line">Binding registration token params (fcm_token_broker_admin_881a)...</div>`;
        consoleEl.scrollTop = consoleEl.scrollHeight;
    }, 400);

    setTimeout(() => {
        consoleEl.innerHTML += `<div class="console-line">Packaging JSON payload envelope: {"title": "Webhook Trigger", "body": "${textVal}"}...</div>`;
        consoleEl.scrollTop = consoleEl.scrollHeight;
    }, 800);

    setTimeout(() => {
        consoleEl.innerHTML += `<div class="console-line success">Webhook response: Delivered message bundle to FCM gateway. MsgId: msg_988102</div>`;
        consoleEl.scrollTop = consoleEl.scrollHeight;
        
        // Trigger actual web FCM notification banner
        triggerNotification(`FCM Webhook Alert: "${textVal}"`);
    }, 1400);
}

// -- SCREEN 11: STORE CONFIG SAVE --
function saveStoreConfig() {
    const nameEl = document.getElementById("store-conf-name");
    const ssidEl = document.getElementById("store-conf-ssid");
    
    const isNameValid = handleRequiredInput(nameEl, 'store_empty');
    const isSsidValid = handleRequiredInput(ssidEl, 'ssid_empty');
    
    if (!isNameValid || !isSsidValid) {
        return;
    }
    
    alert(activeLang === 'hi' ? "स्टोर कॉन्फ़िगरेशन सहेजे गए और क्लाउड सर्वर के साथ सिंक किए गए।" : "Store configurations saved and synced with cloud servers.");
}

// -- SCREEN 12: WEBVIEW REFRESH --
function reloadWebViewChart() {
    const wifiFill = document.getElementById("webchart-wifi");
    const gpsFill = document.getElementById("webchart-gps");
    const wifiVal = document.getElementById("webchart-wifi-val");
    const gpsVal = document.getElementById("webchart-gps-val");
    
    wifiFill.style.width = "0%";
    gpsFill.style.width = "0%";
    
    setTimeout(() => {
        const newWifi = Math.floor(Math.random() * 30) + 60; // 60-90
        const newGps = 100 - newWifi;
        
        wifiFill.style.width = `${newWifi}%`;
        gpsFill.style.width = `${newGps}%`;
        wifiVal.textContent = `${newWifi}%`;
        gpsVal.textContent = `${newGps}%`;
    }, 450);
}

// -- SCREEN 13: OFFLINE CACHE DATABASE LOG --
function renderOfflineQueueList() {
    const list = document.getElementById("offline-queue-list");
    const label = document.getElementById("sync-card-status");
    const wheel = document.getElementById("offline-sync-indicator-wheel");
    const title = document.getElementById("sync-h4-title");
    
    if (isOffline) {
        title.textContent = "Offline cache broker";
        label.textContent = "Status: offline (caching telemetry checkins locally)";
        wheel.innerHTML = `<i data-lucide="cloud-off" style="width:16px; height:16px; color:var(--color-warning);"></i>`;
        
        if (offlinePendingCount > 0) {
            list.innerHTML = "";
            for (let i = 0; i < offlinePendingCount; i++) {
                const li = document.createElement("li");
                li.innerHTML = `<strong>Cached check-in #${i+1}</strong>: Captured GPS coordinate boundary cross log at 13:${40 + i} &bull; <span style="color:var(--color-warning);">Pending Sync queue</span>`;
                list.appendChild(li);
            }
        } else {
            list.innerHTML = "<li>Offline cache buffer empty.</li>";
        }
    } else {
        title.textContent = "Synchronizer Active";
        label.textContent = "Status: connected and synced";
        wheel.innerHTML = `<i data-lucide="check" style="width:16px; height:16px; color:var(--color-success);"></i>`;
        list.innerHTML = "<li>Database synchronized. Cache buffer clear.</li>";
    }
    lucide.createIcons();
}

function simulateOfflineAction() {
    if (!isOffline) {
        alert("Please toggle Offline status using the Online toggle switch at the top-right header first.");
        return;
    }
    
    offlinePendingCount++;
    
    // Inject or update the inline sync badge in top bar
    let inlineSync = document.getElementById("inline-sync-alert");
    if (!inlineSync) {
        inlineSync = document.createElement("span");
        inlineSync.id = "inline-sync-alert";
        inlineSync.className = "sync-status-badge-inline";
        document.getElementById("status-clock").insertAdjacentElement("beforebegin", inlineSync);
    }
    
    inlineSync.className = "sync-status-badge-inline";
    inlineSync.innerHTML = `<i data-lucide="cloud-off"></i> <span id="pending-sync-count">${offlinePendingCount}</span>`;
    
    lucide.createIcons();
    renderOfflineQueueList();
}

// -- SCREEN 14: THEME & LOGOUT --
function togglePhoneTheme(checkbox) {
    const workspace = document.getElementById("workspace-content-port");
    if (checkbox.checked) {
        workspace.style.backgroundColor = "";
    } else {
        // Mock light mode dashboard!
        workspace.style.backgroundColor = "#f8fafc";
    }
}

function simulateLogout() {
    if(confirm("Confirm action: Log out of desktop dashboard portal?")) {
        navigateToScreen('splash');
        highlightSidebarItem('splash');
    }
}

// -- SCREEN 15: HELP FAQ EXPANSION --
function toggleFaq(element) {
    element.classList.toggle("open");
}

function submitSupportTicket() {
    const area = document.getElementById("support-ticket-text");
    const val = area.value.trim();
    if (!val) {
        alert("Please provide ticket context details before submitting.");
        return;
    }
    
    alert(`Support ticket logged successfully. Reference ID: tkt_812903.`);
    area.value = "";
}
