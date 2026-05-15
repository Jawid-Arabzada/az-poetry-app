import { Text, View } from "react-native";

export default function BookmarksScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#0B2B1D",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text
        style={{
          color: "#FFF6D9",
          fontSize: 24,
        }}
      >
        ذخیره‌شده‌ها
      </Text>
    </View>
  );
}
