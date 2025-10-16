import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import PicturesScreen from "../screens/PicturesScreen";
import VideosScreen from "../screens/VideosScreen";
// import FontAwesome from "react-native-vector-icons/FontAwesome";
import FontAwesome from "@expo/vector-icons/FontAwesome";

const Tab = createBottomTabNavigator();

export default HomeTabs = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          TabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === "Pictures") {
              iconName = "picture-o";
            } else if (route.name === "Videos") {
              iconName = "file-video-o";
            }

            // You can return any component that you like here!
            return <FontAwesome name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: "black",
          tabBarInactiveTintColor: "gray",
        })}
      >
        <Tab.Screen
          name="Pictures"
          component={PicturesScreen}
          options={{ title: "Pictures", headerShown: false }}
        />
        <Tab.Screen
          name="Videos"
          component={VideosScreen}
          options={{ title: "Videos", headerShown: false }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
