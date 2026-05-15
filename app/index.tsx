import { MaterialCommunityIcons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import AboutScreen from "../screens/AboutScreen";
import BookmarksScreen from "../screens/BookmarksScreen";
import HomeScreen from "../screens/HomeScreen";
import PoetScreen from "../screens/PoetScreen";

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        tabBarStyle: {
          backgroundColor: "#174B34",
          borderTopWidth: 0,
          height: 72,
        },

        tabBarActiveTintColor: "#D7A93F",
        tabBarInactiveTintColor: "#FFF6D9",

        tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: 8,
          fontFamily: "VazirmatnBold",
        },
      }}
    >
      <Tab.Screen
        name="خانه"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="home-outline"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tab.Screen
        name="ذخیره‌شده‌ها"
        component={BookmarksScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="bookmark-outline"
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tab.Screen
        name="درباره شاعر"
        component={PoetScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="feather" color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="درباره برنامه"
        component={AboutScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="information-outline"
              color={color}
              size={size}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
