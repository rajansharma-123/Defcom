import { useState } from "react";
import { ActivityIndicator, Alert, Dimensions, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { authService } from "../services/auth";

const { width } = Dimensions.get('window');
const isTablet = width > 600;
const fontFamily = Platform.OS === 'web' ? 'monospace, "Courier New", Courier' : 'monospace';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    try {
      const response = await authService.register({
        name: name.trim(),
        phone: phone.trim(),
        password: password,
      });
      
      if (response.success) {
        Alert.alert(
          "Registration Successful!",
          "Your account has been created. It is pending HQ approval. You will be notified once approved.",
          [
            {
              text: "OK",
              onPress: () => navigation.navigate("Login")
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        "Registration Failed",
        error.message || "Registration failed. Please try again."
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join the secure network</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#00ff4160"
              value={name}
              onChangeText={setName}
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#00ff4160"
              keyboardType="numeric"
              value={phone}
              onChangeText={setPhone}
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password (min 6 characters)</Text>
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
            style={[styles.registerBtn, loading && styles.registerBtnDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#0a0a0a" />
            ) : (
              <Text style={styles.registerText}>Register</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Login")} style={styles.loginLink}>
            <Text style={styles.loginLinkText}>
              Already have an account? <Text style={styles.loginText}>Login</Text>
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
  registerBtn: {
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
  registerBtnDisabled: {
    opacity: 0.6,
  },
  registerText: {
    color: "#0a0a0a",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  loginLink: {
    marginTop: 25,
    alignItems: "center",
  },
  loginLinkText: {
    fontSize: 14,
    color: "#888",
  },
  loginText: {
    color: "#00ff41",
    fontWeight: "600",
  },
});
