import { useState } from "react";
import { ActivityIndicator, Alert, Dimensions, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { authService } from "../services/auth";
import { hqService } from "../services/hq";

const { width } = Dimensions.get('window');
const isTablet = width > 600;
const fontFamily = Platform.OS === 'web' ? 'monospace, "Courier New", Courier' : 'monospace';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isHQLogin, setIsHQLogin] = useState(false);

  const handleLogin = async () => {
    if (!phone.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      let response;

      if (isHQLogin) {
        // HQ Login with unique ID and password
        response = await hqService.loginWithCredential(phone, password);

        if (response.success) {
          // Navigate to HQ Dashboard for HQ admins
          if (response.user.role === 'hq_admin') {
            navigation.replace("HQDashboard");
          } else {
            navigation.replace("Home");
          }
        }
      } else {
        // Regular login with phone and password
        response = await authService.login(phone, password);

        if (response.success) {
          // Check if user is approved
          if (response.user.status === 'pending') {
            Alert.alert(
              "Account Pending",
              "Your account is pending HQ approval. Please wait for approval.",
              [{ text: "OK" }]
            );
            setLoading(false);
            return;
          }

          // Navigate to Home screen on success
          navigation.replace("Home");
        }
      }
    } catch (error) {
      Alert.alert(
        "Login Failed",
        error.message || "Invalid credentials. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentWrapper}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>DEFCOM</Text>
          <View style={styles.statusIndicator}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Secure</Text>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.contentBox}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Login to your secure account</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{isHQLogin ? "Unique ID" : "Phone Number"}</Text>
            <TextInput
              style={styles.input}
              placeholder={isHQLogin ? "Enter your unique ID (HQ-XXXX-XXXX)" : "Enter your phone number"}
              placeholderTextColor="#00ff4160"
              keyboardType={isHQLogin ? "default" : "numeric"}
              value={phone}
              onChangeText={setPhone}
              editable={!loading}
              autoCapitalize={isHQLogin ? "characters" : "none"}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#00ff4160"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />
          </View>

          <TouchableOpacity 
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]} 
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#0a0a0a" />
            ) : (
              <Text style={styles.loginText}>Login</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.hqToggle}
            onPress={() => {
              setIsHQLogin(!isHQLogin);
              setPhone("");
              setPassword("");
            }}
          >
            <Text style={styles.hqToggleText}>
              {isHQLogin ? "Switch to Regular Login" : "HQ Login Mode"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Register")} style={styles.registerLink}>
            <Text style={styles.registerText}>
              Don't have an account? <Text style={styles.registerLinkText}>Register</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
    alignItems: "center",
    justifyContent: "center",
    padding: isTablet ? 40 : 20,
  },
  contentWrapper: {
    width: isTablet ? 450 : "100%",
    maxWidth: 500,
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#00ff4140",
    overflow: "hidden",
    shadowColor: "#00ff41",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0f0f0f",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#00ff4140",
  },
  logo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#00ff41",
    letterSpacing: 3,
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#00ff41",
    shadowColor: "#00ff41",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
  statusText: {
    color: "#00ff41",
    fontSize: 12,
    fontWeight: "600",
  },
  contentBox: {
    padding: isTablet ? 35 : 25,
  },
  title: {
    fontSize: isTablet ? 32 : 28,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#ffffff",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: "#888",
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    color: "#00ff41",
    fontSize: 13,
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    width: "100%",
    backgroundColor: "#0a0a0a",
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#00ff4140",
    color: "#ffffff",
  },
  loginBtn: {
    backgroundColor: "#00ff41",
    width: "100%",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#00ff41",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  loginBtnDisabled: {
    opacity: 0.6,
  },
  loginText: {
    color: "#0a0a0a",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  registerLink: {
    marginTop: 25,
    alignItems: "center",
  },
  registerText: {
    fontSize: 14,
    color: "#888",
  },
  registerLinkText: {
    color: "#00ff41",
    fontWeight: "600",
  },
  hqToggle: {
    marginTop: 15,
    alignItems: "center",
  },
  hqToggleText: {
    color: "#3498db",
    fontSize: 14,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
