import React, { useCallback, useEffect, useState } from "react";

import {
  FlatList,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

import { poems } from "../data/poems";
import { poets } from "../data/poet";

const STORAGE_KEY = "BOOKMARKS";
const toPersianNumber = (num: number) => {
  return num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[parseInt(d)]);
};

export default function BookmarksScreen() {
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [selectedPoem, setSelectedPoem] = useState<any>(null);

  useEffect(() => {
    loadBookmarks();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookmarks();
    }, []),
  );

  const loadBookmarks = async () => {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);

    if (saved) {
      setBookmarks(JSON.parse(saved));
    } else {
      setBookmarks([]);
    }
  };

  const toggleBookmark = async (id: string) => {
    const updated = bookmarks.filter((item) => item !== id);

    setBookmarks(updated);

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const getPoet = (poetId: string) => {
    return poets.find((poet) => poet.id === poetId);
  };

  const bookmarkedPoems = poems.filter((poem) => bookmarks.includes(poem.id));

  if (selectedPoem) {
    const poet = getPoet(selectedPoem.poetId);

    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar barStyle="light-content" />

        <TouchableOpacity onPress={() => setSelectedPoem(null)}>
          <Text style={styles.backButton}>بازگشت</Text>
        </TouchableOpacity>

        <ScrollView style={styles.reader} showsVerticalScrollIndicator={false}>
          <View style={styles.readerTitleBox}>
            <Text style={styles.title}>{selectedPoem.title}</Text>
          </View>

          <Text style={styles.poet}>شاعر: {poet?.name}</Text>

          <View style={styles.divider} />

          <Text style={styles.poemText}>{selectedPoem.text}</Text>
        </ScrollView>

        <TouchableOpacity
          style={styles.fixedRemoveButton}
          onPress={() => {
            toggleBookmark(selectedPoem.id);

            setSelectedPoem(null);
          }}
        >
          <Text style={styles.removeButtonText}>حذف از ذخیره‌شده‌ها</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <View style={styles.headingBox}>
        <Text style={styles.heading}>اشعار ذخیره‌شده</Text>
      </View>

      <FlatList
        data={bookmarkedPoems}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>هنوز شعری ذخیره نشده است.</Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const poet = getPoet(item.poetId);

          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => setSelectedPoem(item)}
            >
              <Text style={styles.number}>
                شعر شماره {toPersianNumber(index + 1)}
              </Text>

              <View style={styles.cardTitleBox}>
                <Text style={styles.cardTitle}>{item.title}</Text>
              </View>

              <Text style={styles.cardPoet}>شاعر: {poet?.name}</Text>

              <Text style={styles.preview} numberOfLines={3}>
                {item.text}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0B2B1D",
    paddingHorizontal: 18,
    paddingTop: Platform.OS === "android" ? 35 : 10,
  },

  headingBox: {
    minHeight: 86,
    justifyContent: "center",
    paddingTop: 18,
    overflow: "visible",
  },

  heading: {
    color: "#FFF6D9",
    fontSize: 30,
    lineHeight: 72,
    textAlign: "center",
    fontFamily: "IranNastaliq",
    overflow: "visible",
  },

  list: {
    paddingBottom: 40,
  },

  card: {
    backgroundColor: "#FFFDF4",
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#D7A93F",
    overflow: "visible",
  },

  number: {
    color: "#8A6A22",
    fontSize: 12,
    textAlign: "right",
    fontFamily: "VazirmatnBold",
  },

  cardTitleBox: {
    minHeight: 82,
    justifyContent: "center",
    paddingTop: 20,
    paddingBottom: 8,
    overflow: "visible",
  },

  cardTitle: {
    fontSize: 28,
    lineHeight: 72,
    color: "#123524",
    textAlign: "right",
    fontFamily: "IranNastaliq",
    overflow: "visible",
  },

  cardPoet: {
    color: "#7D6C42",
    textAlign: "right",
    marginTop: 6,
    fontFamily: "VazirmatnBold",
  },

  preview: {
    color: "#222",
    textAlign: "right",
    lineHeight: 30,
    marginTop: 14,
    fontSize: 16,
    fontFamily: "Vazirmatn",
  },

  emptyBox: {
    marginTop: 120,
    alignItems: "center",
  },

  emptyText: {
    color: "#FFF6D9",
    fontSize: 18,
    textAlign: "center",
    fontFamily: "Vazirmatn",
  },

  backButton: {
    color: "#FFF6D9",
    fontSize: 16,
    marginVertical: 14,
    fontFamily: "VazirmatnBold",
  },

  reader: {
    backgroundColor: "#FFFDF4",
    borderRadius: 30,
    padding: 24,
    marginBottom: 20,
    overflow: "visible",
  },

  readerTitleBox: {
    minHeight: 100,
    justifyContent: "center",
    paddingTop: 24,
    paddingBottom: 10,
    overflow: "visible",
  },

  title: {
    fontSize: 40,
    lineHeight: 84,
    color: "#123524",
    textAlign: "center",
    fontFamily: "IranNastaliq",
    overflow: "visible",
  },

  poet: {
    color: "#7D6C42",
    textAlign: "center",
    marginTop: 8,
    fontFamily: "VazirmatnBold",
  },

  divider: {
    height: 1,
    backgroundColor: "#E1CB87",
    marginVertical: 22,
  },

  poemText: {
    color: "#222",
    textAlign: "right",
    fontSize: 18,
    lineHeight: 38,
    paddingBottom: 20,
    fontFamily: "Vazirmatn",
  },

  fixedRemoveButton: {
    backgroundColor: "#B84040",
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 90,
  },

  removeButtonText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "VazirmatnBold",
  },
});
