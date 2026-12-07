import 'dart:ui';
import 'package:flutter/material.dart';
import 'service/api_service.dart';
import 'home_page.dart';

void main() {
  runApp(const BloomStoreApp());
}

const burgundy = Color(0xFF350D0C);
const roseGold = Color(0xFFD9B8A0);
const ivory = Color(0xFFFFFFFF);

class BloomStoreApp extends StatelessWidget {
  const BloomStoreApp({super.key});


  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Bloomé - Bloom Store',
      theme: ThemeData(
        useMaterial3: true,
        fontFamily: 'Georgia',
        scaffoldBackgroundColor: burgundy,
      ),
      home: const LoginPage(),
    );
  }
}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  bool isLogin = true;
  bool showPassword = false;
  bool rememberMe = false;
  bool isLoading = false;

  final nameController = TextEditingController();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  final phoneController = TextEditingController();

  @override
  void dispose() {
    nameController.dispose();
    emailController.dispose();
    passwordController.dispose();
    phoneController.dispose();
    super.dispose();
  }

  void showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> submitAuth() async {
    final name = nameController.text.trim();
    final phone = phoneController.text.trim();
    final email = emailController.text.trim();
    final password = passwordController.text;

    if (email.isEmpty || password.isEmpty || (!isLogin && name.isEmpty)) {
      showMessage('Mohon lengkapi data yang wajib diisi.');
      return;
    }
    if (!isLogin && password.length < 6) {
      showMessage('Password minimal 6 karakter.');
      return;
    }

    setState(() => isLoading = true);
    try {
      if (isLogin) {
        await ApiService.login(email, password);
        if (!mounted) return;
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => const HomePage()),
        );
      } else {
        await ApiService.register(
          name: name,
          phone: phone,
          email: email,
          password: password,
        );
        if (!mounted) return;
        setState(() {
          isLogin = true;
          emailController.text = email;
          passwordController.clear();
        });
        showMessage('Registrasi berhasil! Silakan login.');
      }
    } catch (e) {
      if (!mounted) return;
      showMessage(e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => isLoading = false);
    }
  }


  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: LayoutBuilder(
        builder: (context, constraints) {
          final isDesktop = constraints.maxWidth >= 900;

          return Stack(
            fit: StackFit.expand,
            children: [
              // Background flower image
              Image.network(
                'https://plus.unsplash.com/premium_photo-1745493677711-70c716673537?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
                fit: BoxFit.cover,
                errorBuilder: (context, error, stack) {
                  return Container(color: const Color(0xFF172017));
                },
              ),

              // Dark overlay
              Container(color: Colors.black.withOpacity(0.48)),

              // Main content
              SafeArea(
                child: Column(
                  children: [
                    // Header
                    Padding(
                      padding: EdgeInsets.symmetric(
                        horizontal: isDesktop ? 70 : 24,
                        vertical: 18,
                      ),
                      child: Row(
                        children: [
                          const Text(
                            '♧ Bloomé',
                            style: TextStyle(
                              color: ivory,
                              fontSize: 34,
                              fontStyle: FontStyle.italic,
                            ),
                          ),
                          const Spacer(),
                          TextButton.icon(
                            onPressed: () {
                              Navigator.pushReplacement(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => const HomePage(),
                                ),
                              );
                            },
                            icon: const Icon(
                              Icons.arrow_back,
                              color: ivory,
                              size: 17,
                            ),
                            label: const Text(
                              'Back to Home',
                              style: TextStyle(color: ivory, fontSize: 14),
                            ),
                          ),
                        ],
                      ),
                    ),

                    Padding(
                      padding: EdgeInsets.symmetric(
                        horizontal: isDesktop ? 70 : 24,
                      ),
                      child: const Divider(color: roseGold, height: 1),
                    ),

                    // Center content
                    Expanded(
                      child: Center(
                        child: SingleChildScrollView(
                          padding: const EdgeInsets.symmetric(
                            vertical: 30,
                            horizontal: 20,
                          ),
                          child: Align(
                            alignment: isDesktop
                                ? Alignment.centerRight
                                : Alignment.center,
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(30),
                              child: BackdropFilter(
                                filter: ImageFilter.blur(
                                  sigmaX: 14,
                                  sigmaY: 14,
                                ),
                                child: Container(
                                  width: isDesktop ? 555 : 480,
                                  padding: EdgeInsets.all(isDesktop ? 42 : 26),
                                  decoration: BoxDecoration(
                                    // Burgundy glass: merah tua, tetap tembus pandang
                                    color: const Color(0xFF350D0C)
                                        .withValues(alpha: 0.68),
                                    borderRadius: BorderRadius.circular(30),
                                    border: Border.all(
                                      color: roseGold.withValues(alpha: 0.78),
                                      width: 1.1,
                                    ),
                                    boxShadow: [
                                      // Cahaya merah hangat yang lembut di sekitar panel
                                      BoxShadow(
                                        color: const Color(0xFFE0A08B)
                                            .withValues(alpha: 0.16),
                                        blurRadius: 32,
                                        spreadRadius: 1,
                                      ),
                                      BoxShadow(
                                        color: Colors.black.withOpacity(0.28),
                                        blurRadius: 35,
                                        spreadRadius: 2,
                                      ),
                                    ],
                                  ),
                                  child: Column(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Icon(
                                        Icons.spa_outlined,
                                        color: roseGold,
                                        size: 65,
                                      ),

                                      const SizedBox(height: 12),

                                      Text.rich(
                                        TextSpan(
                                          text: isLogin
                                              ? 'Welcome to '
                                              : 'Join ',
                                          children: const [
                                            TextSpan(
                                              text: 'Bloomé',
                                              style: TextStyle(
                                                fontStyle: FontStyle.italic,
                                              ),
                                            ),
                                          ],
                                        ),
                                        style: const TextStyle(
                                          color: ivory,
                                          fontSize: 36,
                                        ),
                                        textAlign: TextAlign.center,
                                      ),

                                      const SizedBox(height: 12),

                                      Text(
                                        isLogin
                                            ? 'Find your perfect bouquet ♡'
                                            : 'Create an account and spread love ♡',
                                        style: const TextStyle(
                                          color: ivory,
                                          fontSize: 16,
                                        ),
                                        textAlign: TextAlign.center,
                                      ),

                                      const SizedBox(height: 35),

                                      // Login and Register tabs
                                      Container(
                                        height: 49,
                                        decoration: BoxDecoration(
                                          border: Border.all(
                                            color: roseGold.withOpacity(0.55),
                                          ),
                                          borderRadius: BorderRadius.circular(
                                            30,
                                          ),
                                        ),
                                        child: Row(
                                          children: [
                                            tabButton('Login', true),
                                            tabButton('Register', false),
                                          ],
                                        ),
                                      ),

                                      const SizedBox(height: 30),

                                      if (!isLogin) ...[
                                        buildField(
                                          controller: nameController,
                                          hint: 'Full Name',
                                          icon: Icons.person_outline,
                                        ),
                                        const SizedBox(height: 17),
                                        buildField(
                                          controller: phoneController,
                                          hint: 'Phone Number',
                                          icon: Icons.phone_outlined,
                                        ),
                                        const SizedBox(height: 17),
                                      ],

                                      buildField(
                                        controller: emailController,
                                        hint: 'Email Address',
                                        icon: Icons.mail_outline,
                                        keyboard: TextInputType.emailAddress,
                                      ),

                                      const SizedBox(height: 17),

                                      buildField(
                                        controller: passwordController,
                                        hint: 'Password',
                                        icon: Icons.lock_outline,
                                        isPassword: true,
                                      ),

                                      if (isLogin) ...[
                                        const SizedBox(height: 12),
                                        Row(
                                          children: [
                                            Checkbox(
                                              value: rememberMe,
                                              activeColor: roseGold,
                                              checkColor: burgundy,
                                              side: const BorderSide(
                                                color: roseGold,
                                              ),
                                              onChanged: (value) {
                                                setState(() {
                                                  rememberMe = value ?? false;
                                                });
                                              },
                                            ),
                                            const Text(
                                              'Remember me',
                                              style: TextStyle(
                                                color: ivory,
                                                fontSize: 12,
                                              ),
                                            ),
                                            const Spacer(),
                                            TextButton(
                                              onPressed: () {
                                                showMessage(
                                                  'Forgot password belum tersedia',
                                                );
                                              },
                                              child: const Text(
                                                'Forgot password?',
                                                style: TextStyle(
                                                  color: ivory,
                                                  fontSize: 12,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                      ],

                                      const SizedBox(height: 20),

                                      // Main button
                                      SizedBox(
                                        width: double.infinity,
                                        height: 57,
                                        child: ElevatedButton(
                                          onPressed: () {
                                            if (isLogin) {
                                              Navigator.pushReplacement(
                                                context,
                                                MaterialPageRoute(
                                                  builder: (_) => const HomePage(),
                                                ),
                                              );
                                            } else {
                                              showMessage(
                                                'Register API belum dihubungkan',
                                              );
                                            }
                                          },
                                          style: ElevatedButton.styleFrom(
                                            backgroundColor: const Color(
                                              0xFF650E16,
                                            ),
                                            foregroundColor: ivory,
                                            elevation: 0,
                                            side: const BorderSide(
                                              color: roseGold,
                                            ),
                                            shape: RoundedRectangleBorder(
                                              borderRadius:
                                                  BorderRadius.circular(35),
                                            ),
                                          ),
                                          child: isLoading
                                              ? const SizedBox(
                                                  width: 22,
                                                  height: 22,
                                                  child: CircularProgressIndicator(
                                                    strokeWidth: 2,
                                                    color: ivory,
                                                  ),
                                                )
                                              : Row(
                                                  mainAxisAlignment: MainAxisAlignment.center,
                                                  children: [
                                                    Text(
                                                      isLogin ? 'Log In' : 'Create Account',
                                                      style: const TextStyle(fontSize: 16),
                                                    ),
                                                    const SizedBox(width: 12),
                                                    const Icon(Icons.arrow_forward, size: 19),
                                                  ],
                                                ),
                                        ),
                                      ),

                                      const SizedBox(height: 25),

                                      // Divider OR
                                      Row(
                                        children: [
                                          Expanded(
                                            child: Divider(
                                              color: roseGold.withOpacity(0.5),
                                            ),
                                          ),
                                          const Padding(
                                            padding: EdgeInsets.symmetric(
                                              horizontal: 16,
                                            ),
                                            child: Text(
                                              'or',
                                              style: TextStyle(color: ivory),
                                            ),
                                          ),
                                          Expanded(
                                            child: Divider(
                                              color: roseGold.withOpacity(0.5),
                                            ),
                                          ),
                                        ],
                                      ),

                                      const SizedBox(height: 22),

                                      socialButton(
                                        icon: 'G',
                                        label: 'Continue with Google',
                                      ),

                                      const SizedBox(height: 12),

                                      socialButton(
                                        icon: '●',
                                        label: 'Continue with Apple',
                                      ),

                                      const SizedBox(height: 22),

                                      Wrap(
                                        alignment: WrapAlignment.center,
                                        crossAxisAlignment:
                                            WrapCrossAlignment.center,
                                        children: [
                                          Text(
                                            isLogin
                                                ? "Don't have an account? "
                                                : 'Already have an account? ',
                                            style: const TextStyle(
                                              color: ivory,
                                              fontSize: 12,
                                            ),
                                          ),
                                          TextButton(
                                            onPressed: () {
                                              setState(() {
                                                isLogin = !isLogin;
                                              });
                                            },
                                            child: Text(
                                              isLogin
                                                  ? 'Register here →'
                                                  : 'Login here →',
                                              style: const TextStyle(
                                                color: Color(0xFFE2A4A4),
                                                fontSize: 12,
                                                decoration:
                                                    TextDecoration.underline,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),

                    // Footer
                    Padding(
                      padding: EdgeInsets.fromLTRB(
                        isDesktop ? 70 : 24,
                        10,
                        isDesktop ? 70 : 24,
                        20,
                      ),
                      child: Row(
                        children: [
                          const Expanded(child: Divider(color: roseGold)),
                          const Padding(
                            padding: EdgeInsets.symmetric(horizontal: 18),
                            child: Text(
                              'Flowers for a kinder world ♡',
                              style: TextStyle(
                                color: ivory,
                                fontStyle: FontStyle.italic,
                                fontSize: 15,
                              ),
                            ),
                          ),
                          const Expanded(child: Divider(color: roseGold)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget tabButton(String label, bool loginTab) {
    final selected = isLogin == loginTab;

    return Expanded(
      child: GestureDetector(
        onTap: () {
          setState(() {
            isLogin = loginTab;
          });
        },
        child: Container(
          decoration: BoxDecoration(
            color: selected
                ? const Color(0xFF773B36).withOpacity(0.7)
                : Colors.transparent,
            borderRadius: BorderRadius.circular(30),
          ),
          alignment: Alignment.center,
          child: Text(
            label,
            style: const TextStyle(color: ivory, fontSize: 15),
          ),
        ),
      ),
    );
  }

  Widget buildField({
    required TextEditingController controller,
    required String hint,
    required IconData icon,
    bool isPassword = false,
    TextInputType keyboard = TextInputType.text,
  }) {
    return TextField(
      controller: controller,
      keyboardType: keyboard,
      obscureText: isPassword && !showPassword,
      style: const TextStyle(color: ivory),
      decoration: InputDecoration(
        hintText: hint,
        hintStyle: TextStyle(color: ivory.withOpacity(0.5), fontSize: 14),
        prefixIcon: Icon(icon, color: ivory),
        suffixIcon: isPassword
            ? IconButton(
                onPressed: () {
                  setState(() {
                    showPassword = !showPassword;
                  });
                },
                icon: Icon(
                  showPassword ? Icons.visibility : Icons.visibility_off,
                  color: ivory,
                ),
              )
            : null,
        filled: true,
        fillColor: Colors.white.withOpacity(0.035),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(17),
          borderSide: BorderSide(color: roseGold.withOpacity(0.35)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(17),
          borderSide: const BorderSide(color: roseGold),
        ),
      ),
    );
  }

  Widget socialButton({required String icon, required String label}) {
    return SizedBox(
      width: double.infinity,
      height: 47,
      child: OutlinedButton(
        onPressed: () {
          showMessage('Fitur $label belum dihubungkan');
        },
        style: OutlinedButton.styleFrom(
          foregroundColor: ivory,
          side: BorderSide(color: roseGold.withOpacity(0.7)),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(30),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              icon,
              style: const TextStyle(
                color: ivory,
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(width: 18),
            Text(label, style: const TextStyle(fontSize: 13)),
          ],
        ),
      ),
    );
  }
}


// ============================================================
// HOMEPAGE BLOOM STORE
// Tampilan awal toko. Data produk di bawah masih berupa contoh.
// ============================================================

