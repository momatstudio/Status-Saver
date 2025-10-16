import { StyleSheet, Text, View } from "react-native";

export default VideosScreen = () => {
  return (
    <View style={styles.container}>
      <Text>Hello Videos</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignContent: "center",
  },
});
