import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import * as FileSystem from "expo-file-system";
import { Video } from "expo-av";
import { getThumbnailAsync } from "expo-video-thumbnails";
import * as Sharing from "expo-sharing";
// import { getPermissionsAsync } from "expo-media-library";
import * as MediaLibrary from "expo-media-library";
import Constants from "expo-constants";

const StatusScreen = () => {
  const [statuses, setStatuses] = useState([]);

  useEffect(() => {
    checkPermissionAndGetWhatsAppStatuses();
  }, []);

  const PermissionAlert = () => {
    Alert.alert(
      "Permission Required",
      "This app needs permission to access your media files.",
      [
        {
          text: "Grant Permission",
          onPress: () => getPermission(),
        },
        {
          text: "Cancel",
          onPress: () => PermissionAlert(),
        },
      ]
    );
  };

  const checkPermissionAndGetWhatsAppStatuses = async () => {
    const permission = await MediaLibrary.getPermissionsAsync();
    if (permission.granted) {
      getWhatsAppStatuses();
    } else {
      const { status, canAskAgain } =
        await MediaLibrary.requestPermissionsAsync();
      if (status === "granted") {
        getWhatsAppStatuses();
      } else if (status === "denied" && canAskAgain) {
        Alert.alert(
          "Permission Required",
          "This app needs permission to access your media library.",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Allow",
              onPress: () => checkPermissionAndGetWhatsAppStatuses(),
            },
          ],
          { cancelable: false }
        );
      } else {
        Alert.alert(
          "Permission Required",
          "Please grant permission to access your media library in your device settings.",
          [
            {
              text: "OK",
              style: "cancel",
            },
          ]
        );
      }
    }
  };

  const getWhatsAppStatuses = async () => {
    const statusDirectory =
      "file:///storage/emulated/0/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Images";
    try {
      const statusFiles = await FileSystem.readDirectoryAsync(statusDirectory);
      // console.log(statusFiles);
      const statuses = await Promise.all(
        statusFiles.map(async (filename, index) => {
          const filepath = `${statusDirectory}/${filename}`;
          const fileInfo = await FileSystem.getInfoAsync(filepath);

          if (fileInfo.exists && !fileInfo.isDirectory) {
            let status = { filepath, filename };
            if (filename.endsWith(".mp4")) {
              const video = await VideoThumbnails.getThumbnailAsync(filepath, {
                time: 0,
              });
              status = {
                ...status,
                id: `video_${index}`,
                type: "video",
                thumbnail: video.uri,
              };
            } else if (
              filename.endsWith(".jpg") ||
              filename.endsWith(".jpeg") ||
              filename.endsWith(".png")
            ) {
              status = {
                ...status,
                id: `image_${index}`,
                type: "image",
                thumbnail: filepath,
              };
            }
            return status;
          }
        })
      );
      setStatuses(statuses.filter((status) => status)); // filter out falsy values
    } catch (error) {
      alert("Failed to read status Directory:", error);
    }
  };

  const downloadStatus = async (status) => {
    const fileUri = `${FileSystem.documentDirectory}status-${status.id}.jpg`;
    const downloadResult = await FileSystem.downloadAsync(
      status.filepath,
      fileUri
    );
    if (downloadResult.status === 200) {
      return downloadResult.uri;
    } else {
      throw new Error("Failed to download status");
    }
  };

  const shareStatus = async (status) => {
    await Sharing.shareAsync(status.filepath, {
      mimeType: "image/*",
      dialogTitle: "Share status",
      UTI: "public.image",
    });
  };

  const StatusItem = ({ item, onDownload, onShare }) => {
    return (
      <TouchableOpacity style={styles.itemContainer}>
        {item.type === "image" ? (
          <Image source={{ uri: item.filepath }} style={styles.image} />
        ) : (
          <View style={styles.videoContainer}>
            <Video source={{ uri: item.filepath }} style={styles.video} />
          </View>
        )}
        <View style={styles.buttonContainer}>
          <TouchableOpacity onPress={() => onDownload(item)}>
            <Image
              source={require("../assets/download.png")}
              style={{ width: 30, height: 30 }}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onShare(item)}>
            <Image
              source={require("../assets/share.png")}
              style={{ width: 25, height: 25 }}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderStatusItem = ({ item }) => {
    // console.log(item);
    return (
      <StatusItem
        item={item}
        onDownload={downloadStatus}
        onShare={shareStatus}
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Simple Status Saver</Text>
      </View>
      <FlatList
        numColumns={2}
        data={statuses}
        renderItem={renderStatusItem}
        keyExtractor={(item, index) => index}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: Constants.statusBarHeight,
  },
  titleContainer: {
    justifyContent: "center",
    alignItems: "center",
    // paddingLeft: 5,
    height: 50,
    backgroundColor: "#090FC0",
  },
  title: {
    fontSize: 20,
    color: "white",
    fontWeight: "700",
  },
  itemContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    margin: 3,
    borderRadius: 10,
    overflow: "hidden",
  },
  image: {
    height: 200,
    width: "100%",
    resizeMode: "cover",
  },
  videoContainer: {
    height: 200,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  video: {
    height: 200,
    width: "100%",
  },
  buttonContainer: {
    flexDirection: "row",
    marginVertical: 10,
    justifyContent: "space-between",
    margin: 10,
  },
  button: {
    marginHorizontal: 10,
    padding: 10,
    backgroundColor: "blue",
    color: "white",
    borderRadius: 5,
  },
});

export default StatusScreen;
