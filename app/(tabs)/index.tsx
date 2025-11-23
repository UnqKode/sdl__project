import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  ScrollView,
  TextInput,
  Pressable,
} from "react-native";
import { Accelerometer, Gyroscope } from "expo-sensors";
import * as Battery from "expo-battery";
import * as Device from "expo-device";
import * as Network from "expo-network";
import * as Location from "expo-location";
import * as LocalAuthentication from "expo-local-authentication";

interface SensorData {
  x: number;
  y: number;
  z: number;
}

interface DeviceInfo {
  brand: string | null;
  model: string | null;
  osName: string | null;
  osVersion: string | null;
  deviceType: Device.DeviceType | null;
  totalMemory: number | null;
}

interface NetworkInfo {
  type: Network.NetworkStateType;
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  ipAddress: string;
}

interface LocationInfo {
  latitude: number;
  longitude: number;
  altitude: number | null;
  accuracy: number | null;
}

export default function HomeScreen(): JSX.Element {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [accData, setAccData] = useState<SensorData>({ x: 0, y: 0, z: 0 });
  const [gyroData, setGyroData] = useState<SensorData>({ x: 0, y: 0, z: 0 });
  const [batteryLevel, setBatteryLevel] = useState<string | null>(null);
  const [batteryState, setBatteryState] = useState<Battery.BatteryState | null>(
    null
  );
  const [deviceInfo, setDeviceInfo] = useState<Partial<DeviceInfo>>({});
  const [networkInfo, setNetworkInfo] = useState<Partial<NetworkInfo>>({});
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [supportedAuth, setSupportedAuth] = useState<number[] | null>(null);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [prediction, setPrediction] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const accBuffer = useRef([]);
  const gyroBuffer = useRef([]);
  const isSending = useRef(false);
  const [confidence, setConfidence] = useState<string | null>(null);
  const [length, setLength] = useState<number>(0);
  const [freq, setFreq] = useState<number>(200); // in ms
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [start, setStart] = useState(false);
  const [rating, setRating] = useState(null);
  const [signIn, setSignIn] = useState(false);
  const [user, setUsers] = useState([{ username: "ad", password: "123" }]);
  const [signInUser, setUser] = useState("");
  const [signInPassword, setSignInPassword] = useState("");

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [isLoggedIn]);

  useEffect(() => {
    (async () => {
      try {
        const isSupported = await LocalAuthentication.hasHardwareAsync();
        const types =
          await LocalAuthentication.supportedAuthenticationTypesAsync();
        setSupportedAuth(isSupported ? types : []);
      } catch (error) {
        console.error("Auth check error:", error);
        setSupportedAuth([]);
      }
    })();
  }, []);

  useEffect(() => {
    if (start) {
      // Motion Sensors
      console.log("Starting sensor listeners...");
      Accelerometer.setUpdateInterval(freq);
      Gyroscope.setUpdateInterval(freq);

      const accSub = Accelerometer.addListener((data) => {
        setAccData(data);
        if (!isSending.current && accBuffer.current.length < 128) {
          accBuffer.current.push(data);
        }
        if (
          accBuffer.current.length >= 128 &&
          gyroBuffer.current.length >= 128
        ) {
          console.log("Accelerometer buffer full");
          console.log("Gyroscope buffer length:");
          const accSlice = accBuffer.current.slice(0, 128);
          const gyroSlice = gyroBuffer.current.slice(0, 128);

          const payload = {
            input: [
              accSlice.map((d) => d.x), // Channel 0: Acc X
              accSlice.map((d) => d.y), // Channel 1: Acc Y
              accSlice.map((d) => d.z), // Channel 2: Acc Z
              gyroSlice.map((d) => d.x), // Channel 3: Gyro X
              gyroSlice.map((d) => d.y), // Channel 4: Gyro Y
              gyroSlice.map((d) => d.z), // Channel 5: Gyro Z
            ],
          };

          // console.log("Payload prepared:", payload);
          sendPredictionRequest();
        }
      });
      const gyroSub = Gyroscope.addListener((data) => {
        setGyroData(data);
        if (!isSending.current && gyroBuffer.current.length < 128) {
          gyroBuffer.current.push(data);
        }

        // Check if ready (Double check here just in case Gyro finishes last)
        if (
          accBuffer.current.length >= 128 &&
          gyroBuffer.current.length >= 128
        ) {
          sendPredictionRequest();
        }
      });

      // Battery Info
      (async () => {
        try {
          const level = await Battery.getBatteryLevelAsync();
          const state = await Battery.getBatteryStateAsync();
          setBatteryLevel((level * 100).toFixed(0));
          setBatteryState(state);
        } catch (error) {
          console.error("Battery error:", error);
          setBatteryLevel("N/A");
        }
      })();

      // Device Info
      setDeviceInfo({
        brand: Device.brand,
        model: Device.modelName,
        osName: Device.osName,
        osVersion: Device.osVersion,
        deviceType: Device.deviceType,
        totalMemory: Device.totalMemory,
      });

      // Network Info
      (async () => {
        try {
          const networkState = await Network.getNetworkStateAsync();
          const ipAddress = await Network.getIpAddressAsync();
          setNetworkInfo({
            type: networkState.type,
            isConnected: networkState.isConnected,
            isInternetReachable: networkState.isInternetReachable,
            ipAddress: ipAddress,
          });
        } catch (error) {
          console.error("Network error:", error);
        }
      })();

      // Location
      (async () => {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === "granted") {
            const location = await Location.getCurrentPositionAsync({});
            setLocationInfo({
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
              altitude: location.coords.altitude,
              accuracy: location.coords.accuracy,
            });
          }
        } catch (error) {
          console.error("Location error:", error);
        }
      })();

      return () => {
        accSub && accSub.remove();
        gyroSub && gyroSub.remove();
      };
    }
  }, [start]);

  const handleSignUp = () => {
    if (signInUser.trim() === "" || signInPassword.trim() === "") {
      Alert.alert("Input Required", "Please enter both email and password.", [
        { text: "OK" },
      ]);
      return;
    }

    // Check if username already exists
    const userExists = user.some((u) => u.username === signInUser);

    if (userExists) {
      Alert.alert("User Exists", "An account with this email already exists.", [
        { text: "OK" },
      ]);
      return;
    }

    // Add new user
    setUsers([...user, { username: signInUser, password: signInPassword }]);
    setUser("");
    setSignInPassword("");

    Alert.alert("Success", "Account created successfully!", [{ text: "OK" }]);

    setSignIn(false); // go to login
  };

  const sendPredictionRequest = async () => {
    if (isSending.current) return;
    isSending.current = true;
    console.log("🚀 Buffer full! Sending to API...");

    try {
      const accSlice = accBuffer.current.slice(0, 128);
      const gyroSlice = gyroBuffer.current.slice(0, 128);

      const payload = {
        input: [
          accSlice.map((d) => d.x), // Channel 0: Acc X
          accSlice.map((d) => d.y), // Channel 1: Acc Y
          accSlice.map((d) => d.z), // Channel 2: Acc Z
          gyroSlice.map((d) => d.x), // Channel 3: Gyro X
          gyroSlice.map((d) => d.y), // Channel 4: Gyro Y
          gyroSlice.map((d) => d.z), // Channel 5: Gyro Z
        ],
      };

      // 3. Clear buffers immediately to start collecting next batch
      accBuffer.current = [];
      gyroBuffer.current = [];

      // 4. Send Request
      // NOTE: Use your computer's LAN IP (e.g., 192.168.1.X) not localhost!
      setStart(false);
      const response = await fetch("https://sdl-project.onrender.com/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      console.log("✅ Prediction:", result);
      setPrediction(`${result.predicted_class_name} `);
      setConfidence(result.confidence.toFixed(2));
    } catch (error) {
      console.error("❌ API Error:", error);
    } finally {
      isSending.current = false;
    }
  };

  useEffect(() => {
    const len = accBuffer.current.length;
    const len2 = gyroBuffer.current.length;
    setLength(len);
    console.log(`Buffer lengths - Acc: ${len}, Gyro: ${len2}`);
  }, [accData, gyroData]);

  const handleBiometricLogin = async (): Promise<void> => {
    if (username.trim() === "" || password.trim() === "") {
      Alert.alert(
        "Input Required",
        "Please enter both username and password.",
        [{ text: "OK" }]
      );
      return;
    } else if (user.findIndex((u) => u.username === username && u.password === password) === -1) {
      Alert.alert(
        "Invalid Credentials",
        "The username or password is incorrect.",
        [{ text: "OK" }]
      );
      return;
    }

    setUsername("");
    setPassword("");
    try {
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert(
          "No Biometrics Found",
          "Please register a fingerprint or Face ID on your device.",
          [{ text: "OK" }]
        );
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate to continue",
        fallbackLabel: "Use Passcode",
        disableDeviceFallback: false,
      });

      if (result.success) {
        setIsLoggedIn(true);
      } else {
        Alert.alert("Authentication Failed", "Please try again.", [
          { text: "OK" },
        ]);
      }
    } catch (error) {
      console.error("Auth error:", error);
      Alert.alert("Error", "Biometric authentication failed.", [
        { text: "OK" },
      ]);
    }
  };

  const handleSubmit = () => {
    if (prediction === null) {
      Alert.alert(
        "No Prediction",
        "Please make a prediction before submitting feedback.",
        [{ text: "OK" }]
      );
      return;
    }
    if (rating === null) {
      Alert.alert(
        "Feedback Required",
        "Please select a rating before submitting.",
        [{ text: "OK" }]
      );
      return;
    }
    Alert.alert("Thank You!", "Your feedback has been submitted.", [
      { text: "OK" },
    ]);
    setRating(null); // Reset rating after submission
  };

  const getBatteryIcon = (): string => {
    if (!batteryLevel || batteryLevel === "N/A") return "🔋";
    const level = parseInt(batteryLevel);
    if (batteryState === Battery.BatteryState.CHARGING) return "⚡";
    if (level > 75) return "🔋";
    if (level > 50) return "🔋";
    if (level > 25) return "🪫";
    return "🪫";
  };

  const getNetworkIcon = (): string => {
    if (networkInfo.type === Network.NetworkStateType.WIFI) return "📶";
    if (networkInfo.type === Network.NetworkStateType.CELLULAR) return "📱";
    return "🌐";
  };

  if (!isLoggedIn && !signIn) {
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <View style={styles.lockContainer}>
          <Text style={styles.lockIcon}>🔐</Text>
          <Text style={styles.title}>Secure Access</Text>

          <Text style={styles.subtitle}>
            {supportedAuth?.length
              ? "Authenticate with biometrics to continue"
              : "Biometric authentication not available"}
          </Text>

          {/* Username Field */}
          <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor="#aaa"
            value={username}
            onChangeText={setUsername}
          />

          {/* Password Field */}
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#aaa"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {/* Biometric Button — only if supported */}
          {supportedAuth && supportedAuth.length > 0 && (
            <TouchableOpacity
              onPress={handleBiometricLogin}
              style={[styles.button, { marginTop: 10 }]}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>Authenticate</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => setSignIn(true)}
            style={[
              { marginTop: 10, backgroundColor: "black", color: "white" },
            ]}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  }

  if (signIn) {
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <View style={styles.lockContainer}>
          <Text style={styles.lockIcon}>🎴</Text>
          <Text style={styles.title}>Create Account</Text>

          <Text style={styles.subtitle}>Sign up to continue</Text>

          {/* Email */}
          <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor="#aaa"
            value={signInUser}
            onChangeText={setUser}
          />

          {/* Password */}
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#aaa"
            secureTextEntry
            value={signInPassword}
            onChangeText={setSignInPassword}
          />

          {/* Sign Up */}
          <TouchableOpacity
            onPress={handleSignUp}
            style={[styles.button, { marginTop: 20 }]}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Sign Up</Text>
          </TouchableOpacity>

          {/* Switch to Login */}
          <TouchableOpacity
            onPress={() => setSignIn(false)}
            style={{ marginTop: 15 }}
          >
            <Text style={{ color: "#fff", textAlign: "center" }}>
              Already have an account? Log In
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Device Dashboard</Text>
          <Text style={styles.subtitle}>Comprehensive sensor monitoring</Text>
        </View>

        {/* Device Info Card */}
        <View style={styles.card}>
          <View
            style={[
              styles.cardHeader,
              {
                justifyContent: "space-between",
                flexDirection: "column",
                alignItems: "flex-start",
              },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-evenly",
                alignItems: "flex-start",
              }}
            >
              <Text style={styles.cardIcon}>🏃‍♂️‍➡️</Text>
              <Text style={styles.cardTitle}>Predicted Activity</Text>
              <Pressable
                onPress={() => setStart(!start)}
                style={{
                  marginLeft: 12,
                  backgroundColor: `${!start ? "#0a84ff" : "#ff0a0aff"}`,
                  padding: 5,
                  paddingHorizontal: 15,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: "white" }}>
                  {start ? "Stop" : "Start"}
                </Text>
              </Pressable>
            </View>
            <Text style={{ marginLeft: 8, color: "#0a84ff", fontSize: 16 }}>
              {length}/128
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Acitivity:</Text>
            <Text style={styles.infoValue}>
              {prediction ? prediction : "N/A"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Confidence:</Text>
            <Text style={styles.infoValue}>
              {confidence ? confidence : "N/A"}
            </Text>
          </View>
        </View>

        <View style={[styles.card]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>📝</Text>
            <Text style={styles.cardTitle}>Feedback</Text>
          </View>

          {/* Rating Row */}
          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map((num) => (
              <TouchableOpacity
                key={num}
                onPress={() => setRating(num)}
                style={[
                  styles.ratingCircle,
                  rating === num && styles.ratingSelected,
                ]}
              >
                <Text style={styles.ratingText}>{num}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.button, { alignItems: "center" }]}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Submit</Text>
          </TouchableOpacity>
        </View>

        {/* Battery & Network Row */}
        <View style={styles.rowContainer}>
          <View style={[styles.smallCard, { marginRight: 8 }]}>
            <Text style={styles.smallCardIcon}>{getBatteryIcon()}</Text>
            <Text style={styles.smallCardLabel}>Battery</Text>
            <Text style={styles.smallCardValue}>
              {batteryLevel ? `${batteryLevel}%` : "N/A"}
            </Text>
            <Text style={styles.smallCardSubtext}>
              {batteryState === Battery.BatteryState.CHARGING
                ? "Charging"
                : "Discharging"}
            </Text>
          </View>

          <View style={[styles.smallCard, { marginLeft: 8 }]}>
            <Text style={styles.smallCardIcon}>{getNetworkIcon()}</Text>
            <Text style={styles.smallCardLabel}>Network</Text>
            <Text style={styles.smallCardValue}>
              {networkInfo.type === Network.NetworkStateType.WIFI
                ? "WiFi"
                : networkInfo.type === Network.NetworkStateType.CELLULAR
                ? "Cellular"
                : "Unknown"}
            </Text>
            <Text style={styles.smallCardSubtext}>
              {networkInfo.isInternetReachable ? "Online" : "Offline"}
            </Text>
          </View>
        </View>

        {/* Location Card */}
        {locationInfo && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>📍</Text>
              <Text style={styles.cardTitle}>Location</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Latitude:</Text>
              <Text style={styles.infoValue}>
                {locationInfo.latitude.toFixed(6)}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Longitude:</Text>
              <Text style={styles.infoValue}>
                {locationInfo.longitude.toFixed(6)}
              </Text>
            </View>
            {locationInfo.altitude && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Altitude:</Text>
                <Text style={styles.infoValue}>
                  {locationInfo.altitude.toFixed(2)} m
                </Text>
              </View>
            )}
            {locationInfo.accuracy && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Accuracy:</Text>
                <Text style={styles.infoValue}>
                  {locationInfo.accuracy.toFixed(2)} m
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Motion Sensors */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>📐</Text>
            <Text style={styles.cardTitle}>Accelerometer</Text>
          </View>
          <View style={styles.dataGrid}>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>X</Text>
              <Text style={styles.dataValue}>{accData.x.toFixed(2)}</Text>
            </View>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>Y</Text>
              <Text style={styles.dataValue}>{accData.y.toFixed(2)}</Text>
            </View>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>Z</Text>
              <Text style={styles.dataValue}>{accData.z.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>🌀</Text>
            <Text style={styles.cardTitle}>Gyroscope</Text>
          </View>
          <View style={styles.dataGrid}>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>X</Text>
              <Text style={styles.dataValue}>{gyroData.x.toFixed(2)}</Text>
            </View>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>Y</Text>
              <Text style={styles.dataValue}>{gyroData.y.toFixed(2)}</Text>
            </View>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>Z</Text>
              <Text style={styles.dataValue}>{gyroData.z.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>📱</Text>
            <Text style={styles.cardTitle}>Device Information</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Brand:</Text>
            <Text style={styles.infoValue}>{deviceInfo.brand || "N/A"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Model:</Text>
            <Text style={styles.infoValue}>{deviceInfo.model || "N/A"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>OS:</Text>
            <Text style={styles.infoValue}>
              {deviceInfo.osName} {deviceInfo.osVersion}
            </Text>
          </View>
          {deviceInfo.totalMemory && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Memory:</Text>
              <Text style={styles.infoValue}>
                {(deviceInfo.totalMemory / 1024 / 1024 / 1024).toFixed(2)} GB
              </Text>
            </View>
          )}
        </View>

        {/* Network Details */}
        {networkInfo.ipAddress && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>🌐</Text>
              <Text style={styles.cardTitle}>Network Details</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>IP Address:</Text>
              <Text style={styles.infoValue}>{networkInfo.ipAddress}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Connection:</Text>
              <Text style={styles.infoValue}>
                {networkInfo.isConnected ? "Connected" : "Disconnected"}
              </Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          onPress={() => setIsLoggedIn(false)}
          style={styles.logoutButton}
          activeOpacity={0.7}
        >
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  ratingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 15,
  },

  ratingCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 5,
  },

  ratingSelected: {
    backgroundColor: "#fff",
  },

  ratingText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  input: {
    width: "85%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 10,
    marginTop: 15,
    color: "#fff",
  },
  lockContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    marginTop: 60,
    marginBottom: 24,
    alignItems: "center",
    paddingHorizontal: 20,
  },
  lockIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  title: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    color: "#888",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  button: {
    backgroundColor: "#0a84ff",
    paddingVertical: 16,
    paddingHorizontal: 60,
    borderRadius: 14,
    marginTop: 32,
    shadowColor: "#0a84ff",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 17,
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#252525",
  },
  infoLabel: {
    color: "#888",
    fontSize: 14,
  },
  infoValue: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
  rowContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  smallCard: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    alignItems: "center",
  },
  smallCardIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  smallCardLabel: {
    color: "#888",
    fontSize: 12,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  smallCardValue: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  smallCardSubtext: {
    color: "#0a84ff",
    fontSize: 11,
    fontWeight: "500",
  },
  dataGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dataItem: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#121212",
    padding: 12,
    borderRadius: 10,
    marginHorizontal: 4,
  },
  dataLabel: {
    color: "#0a84ff",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  dataValue: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  logoutButton: {
    backgroundColor: "#2a2a2a",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#3a3a3a",
  },
  logoutText: {
    color: "#ff453a",
    fontWeight: "600",
    fontSize: 16,
  },
});
