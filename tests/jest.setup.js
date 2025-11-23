import "@testing-library/jest-native/extend-expect";
import fetchMock from "jest-fetch-mock";

fetchMock.enableMocks();

/* -------------------------------------------------------
   FIX EXPO WINTER IMPORT ERRORS (VERY IMPORTANT)
--------------------------------------------------------- */
jest.mock("expo", () => ({
  ...jest.requireActual("expo-jest-mocks"), // official Expo mock
}));

/* -------------------------------------------------------
   SUPPRESS act() WARNINGS FROM ASYNC EXPO USEEFFECTS
--------------------------------------------------------- */
const originalConsoleError = console.error;
console.error = (...args) => {
  if (typeof args[0] === "string" && args[0].includes("act(")) return;
  originalConsoleError(...args);
};

/* -------------------------------------------------------
   SILENCE SENSOR LOG SPAM
--------------------------------------------------------- */
jest.spyOn(console, "log").mockImplementation(() => {});

/* -------------------------------------------------------
   MOCK ANIMATED & REANIMATED FOR RN 0.81
--------------------------------------------------------- */
jest.mock("react-native-reanimated", () => {
  const Reanimated = require("react-native-reanimated/mock");
  Reanimated.default.call = () => {}; // <- fix undefined "call"
  return Reanimated;
});

/* -------------------------------------------------------
   EXPO SENSOR MOCKS
--------------------------------------------------------- */
jest.mock("expo-sensors", () => ({
  Accelerometer: {
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    setUpdateInterval: jest.fn(),
  },
  Gyroscope: {
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    setUpdateInterval: jest.fn(),
  },
}));

/* -------------------------------------------------------
   EXPO BATTERY MOCKS
--------------------------------------------------------- */
jest.mock("expo-battery", () => ({
  getBatteryLevelAsync: jest.fn(() => Promise.resolve(0.75)),
  getBatteryStateAsync: jest.fn(() => Promise.resolve(2)), // CHARGING
  BatteryState: { CHARGING: 2 },
}));

/* -------------------------------------------------------
   EXPO DEVICE MOCKS
--------------------------------------------------------- */
jest.mock("expo-device", () => ({
  brand: "TestBrand",
  modelName: "TestModel",
  osName: "Android",
  osVersion: "14",
  deviceType: 1,
  totalMemory: 4096,
}));

/* -------------------------------------------------------
   EXPO NETWORK MOCKS
--------------------------------------------------------- */
jest.mock("expo-network", () => ({
  getNetworkStateAsync: jest.fn(() =>
    Promise.resolve({
      type: 1,
      isConnected: true,
      isInternetReachable: true,
    })
  ),
  getIpAddressAsync: jest.fn(() => Promise.resolve("192.168.1.10")),
  NetworkStateType: { WIFI: 1, CELLULAR: 2 },
}));

/* -------------------------------------------------------
   EXPO LOCATION MOCKS
--------------------------------------------------------- */
jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn(() =>
    Promise.resolve({ status: "granted" })
  ),
  getCurrentPositionAsync: jest.fn(() =>
    Promise.resolve({
      coords: {
        latitude: 28.7041,
        longitude: 77.1025,
        altitude: 12,
        accuracy: 5,
      },
    })
  ),
}));

/* -------------------------------------------------------
   EXPO BIOMETRIC MOCKS
--------------------------------------------------------- */
jest.mock("expo-local-authentication", () => ({
  hasHardwareAsync: jest.fn(() => Promise.resolve(true)),
  supportedAuthenticationTypesAsync: jest.fn(() => Promise.resolve([1])),
  isEnrolledAsync: jest.fn(() => Promise.resolve(true)),
  authenticateAsync: jest.fn(() => Promise.resolve({ success: true })),
}));

/* -------------------------------------------------------
   EXPO ROUTER MOCKS (needed for Expo Router apps)
--------------------------------------------------------- */
jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
}));

