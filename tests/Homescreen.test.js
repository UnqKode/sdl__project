import { render, fireEvent, waitFor } from "@testing-library/react-native";
import HomeScreen from "../app/(tabs)/index";
import * as LocalAuth from "expo-local-authentication";
import fetchMock from "jest-fetch-mock";

describe("HomeScreen Tests", () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  test("renders login screen initially", () => {
    const { getByText } = render(<HomeScreen />);

    expect(getByText("Secure Access")).toBeTruthy();
    expect(getByText("Authenticate")).toBeTruthy();
  });

  test("successful biometric login shows dashboard", async () => {
    LocalAuth.authenticateAsync.mockResolvedValueOnce({ success: true });

    const { getByText, queryByText } = render(<HomeScreen />);

    fireEvent.press(getByText("Authenticate"));

    await waitFor(() => {
      expect(queryByText("Device Dashboard")).toBeTruthy();
    });
  });

  test("logout returns to login screen", async () => {
    LocalAuth.authenticateAsync.mockResolvedValueOnce({ success: true });

    const { getByText, queryByText } = render(<HomeScreen />);

    fireEvent.press(getByText("Authenticate"));

    await waitFor(() => getByText("Sign Out"));

    fireEvent.press(getByText("Sign Out"));

    await waitFor(() => {
      expect(queryByText("Secure Access")).toBeTruthy();
    });
  });

  test("prediction API updates UI", async () => {
    LocalAuth.authenticateAsync.mockResolvedValueOnce({ success: true });

    fetchMock.mockResponseOnce(
      JSON.stringify({
        predicted_class_name: "Walking",
        confidence: 0.92,
      })
    );

    const { getByText, findByText } = render(<HomeScreen />);

    fireEvent.press(getByText("Authenticate"));

    const predText = await findByText("Walking ");
    expect(predText).toBeTruthy();

    const confText = await findByText("0.92");
    expect(confText).toBeTruthy();
  });
});


function syntheticData() {
  const rows = 6;
  const cols = 128;
  const data = [];

  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) {
      row.push(Math.random()); // returns value between 0.0 and 1.0
    }
    data.push(row);
  }

  return data;
}

// Example usage:
console.log(syntheticData());
