import { Image } from "expo-image";
import { Platform, StyleSheet } from "react-native";

import { Collapsible } from "@/components/ui/collapsible";
import { ExternalLink } from "@/components/external-link";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Fonts } from "@/constants/theme";

export default function TabTwoScreen() {
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#D0D0D0", dark: "#353636" }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText
          type="title"
          style={{
            fontFamily: Fonts.rounded,
          }}
        >
          Explore
        </ThemedText>
      </ThemedView>
      <ThemedText>
        Advanced edge computing for IoT devices with real-time meta-learning
        capabilities.
      </ThemedText>

      <Collapsible title="What is Meta-Learning?">
        <ThemedText>
          Meta-learning, or "learning to learn," enables this app to adapt and
          improve its performance across diverse sensor data patterns. Unlike
          traditional machine learning, meta-learning algorithms quickly adapt
          to new tasks with minimal data.
        </ThemedText>
        <ThemedText style={{ marginTop: 12 }}>
          This app implements{" "}
          <ThemedText type="defaultSemiBold">
            Model-Agnostic Meta-Learning (MAML)
          </ThemedText>{" "}
          directly on your device, ensuring privacy and low-latency inference
          without cloud dependency.
        </ThemedText>
      </Collapsible>

     
      <Collapsible title="Sensor Data Collection">
        <ThemedText>
          The app continuously collects multimodal sensor data to build
          comprehensive behavioral and environmental models:
        </ThemedText>
        <ThemedText style={{ marginTop: 12 }}>
          <ThemedText type="defaultSemiBold">Motion Sensors:</ThemedText>{" "}
          Accelerometer, gyroscope, and magnetometer data for activity
          recognition and gesture detection.
        </ThemedText>
        <ThemedText style={{ marginTop: 8 }}>
          <ThemedText type="defaultSemiBold">Environmental Sensors:</ThemedText>{" "}
          Barometer for altitude and weather pattern detection.
        </ThemedText>
        <ThemedText style={{ marginTop: 8 }}>
          <ThemedText type="defaultSemiBold">Context Sensors:</ThemedText>{" "}
          Location, network state, and battery metrics for context-aware
          predictions.
        </ThemedText>
        <ThemedText style={{ marginTop: 12 }}>
          Data is preprocessed using sliding window techniques and feature
          engineering before being fed to the meta-learning pipeline.
        </ThemedText>
      </Collapsible>


      <Collapsible title="Privacy & Security">
        <ThemedText>
          Your data security is our top priority. This app implements multiple
          layers of protection:
        </ThemedText>
        <ThemedText style={{ marginTop: 12 }}>
          •{" "}
          <ThemedText type="defaultSemiBold">
            Biometric Authentication:
          </ThemedText>{" "}
          Secure access using fingerprint or Face ID{"\n"}•{" "}
          <ThemedText type="defaultSemiBold">Local Storage:</ThemedText> All
          data and models are encrypted and stored only on your device{"\n"}•{" "}
          <ThemedText type="defaultSemiBold">Zero Cloud Dependency:</ThemedText>{" "}
          No data transmission to external servers{"\n"}•{" "}
          <ThemedText type="defaultSemiBold">
            Federated Learning Ready:
          </ThemedText>{" "}
          Optional privacy-preserving model sharing without exposing raw data
        </ThemedText>
      </Collapsible>

      <Collapsible title="Use Cases">
        <ThemedText>
          This meta-learning IoT platform enables various intelligent
          applications:
        </ThemedText>
        <ThemedText style={{ marginTop: 12 }}>
          <ThemedText type="defaultSemiBold">Activity Recognition:</ThemedText>{" "}
          Automatically detect and classify user activities (walking, running,
          driving, cycling).
        </ThemedText>
        <ThemedText style={{ marginTop: 8 }}>
          <ThemedText type="defaultSemiBold">Anomaly Detection:</ThemedText>{" "}
          Identify unusual patterns in sensor data for predictive maintenance or
          health monitoring.
        </ThemedText>
        <ThemedText style={{ marginTop: 8 }}>
          <ThemedText type="defaultSemiBold">
            Context-Aware Automation:
          </ThemedText>{" "}
          Trigger smart home actions based on learned behavioral patterns.
        </ThemedText>
        <ThemedText style={{ marginTop: 8 }}>
          <ThemedText type="defaultSemiBold">
            Personalized Predictions:
          </ThemedText>{" "}
          Adapt to individual usage patterns for battery optimization and
          performance tuning.
        </ThemedText>
      </Collapsible>

      <Collapsible title="Technical Stack">
        <ThemedText>
          Built with cutting-edge technologies for optimal performance:
        </ThemedText>
        <ThemedText style={{ marginTop: 12 }}>
          •{" "}
          <ThemedText type="defaultSemiBold" style={{ fontFamily: Fonts.mono }}>
            React Native & Expo
          </ThemedText>{" "}
          for cross-platform mobile development{"\n"}•{" "}
          <ThemedText type="defaultSemiBold" style={{ fontFamily: Fonts.mono }}>
            TensorFlow Lite
          </ThemedText>{" "}
          for on-device machine learning inference{"\n"}•{" "}
          <ThemedText type="defaultSemiBold" style={{ fontFamily: Fonts.mono }}>
            MAML & Reptile
          </ThemedText>{" "}
          meta-learning algorithms{"\n"}•{" "}
          <ThemedText type="defaultSemiBold" style={{ fontFamily: Fonts.mono }}>
            AsyncStorage
          </ThemedText>{" "}
          with AES-256 encryption for secure data persistence
        </ThemedText>
        {Platform.select({
          ios: (
            <ThemedText style={{ marginTop: 12 }}>
              Optimized for{" "}
              <ThemedText type="defaultSemiBold">
                Apple Neural Engine
              </ThemedText>{" "}
              to leverage hardware acceleration on iOS devices.
            </ThemedText>
          ),
          android: (
            <ThemedText style={{ marginTop: 12 }}>
              Utilizes{" "}
              <ThemedText type="defaultSemiBold">Android NNAPI</ThemedText> for
              hardware-accelerated machine learning operations.
            </ThemedText>
          ),
        })}
      </Collapsible>

      <Collapsible title="Getting Started">
        <ThemedText>
          The app automatically begins collecting sensor data once
          authenticated. To get the most out of meta-learning:
        </ThemedText>
        <ThemedText style={{ marginTop: 12 }}>
          1. Keep the app running in the background during various activities
          {"\n"}
          2. Allow location permissions for context-aware learning{"\n"}
          3. Use the device in different environments and scenarios{"\n"}
          4. Check the{" "}
          <ThemedText type="defaultSemiBold">Analytics Dashboard</ThemedText> to
          monitor model adaptation progress
        </ThemedText>
        <ThemedText style={{ marginTop: 12 }}>
          The more diverse data the system observes, the better it becomes at
          rapid adaptation to new situations.
        </ThemedText>
      </Collapsible>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: "#808080",
    bottom: -90,
    left: -35,
    position: "absolute",
  },
  titleContainer: {
    flexDirection: "row",
    gap: 8,
  },
});
