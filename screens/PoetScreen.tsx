import React from "react";

import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { poems } from "../data/poems";
import { poets } from "../data/poet";

const toPersianNumber = (num: number) => {
  return num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[parseInt(d)]);
};

export default function PoetScreen() {
  const poet = poets[0];
  const poetPoems = poems.filter((poem) => poem.poetId === poet.id);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <Text style={styles.symbol}>✒️</Text>

          <Text style={styles.poetName}>{poet.name}</Text>

          <Text style={styles.poetMeta}>زادگاه: {poet.birthplace}</Text>
          <Text style={styles.poetMeta}>سبک: {poet.style}</Text>
          <Text style={styles.poetMeta}>
            تعداد اشعار: {toPersianNumber(poetPoems.length)}
          </Text>

          <View style={styles.tagsRow}>
            {poet.hashtags.map((tag: string) => (
              <Text key={tag} style={styles.tag}>
                {tag}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.contentCard}>
          <Text style={styles.sectionTitle}>زندگی‌نامه شاعر</Text>
          <Text style={styles.bioText}>{poet.bio}</Text>
        </View>

        <View style={styles.contentCard}>
          <Text style={styles.sectionTitle}>اشعار موجود</Text>

          {poetPoems.map((poem, index) => (
            <View key={poem.id} style={styles.poemItem}>
              <Text style={styles.poemItemText}>
                شعر شماره {toPersianNumber(index + 1)}: {poem.title}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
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

  headerCard: {
    backgroundColor: "#174B34",
    borderRadius: 30,
    padding: 26,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#D7BD73",
    alignItems: "center",
  },

  symbol: {
    fontSize: 42,
    marginBottom: 10,
  },

  poetName: {
    fontSize: 44,
    lineHeight: 86,
    paddingTop: 18,
    color: "#FFF6D9",
    textAlign: "center",
    fontFamily: "IranNastaliq",
  },

  poetMeta: {
    color: "#E8D9A8",
    fontSize: 15,
    textAlign: "center",
    marginTop: 6,
    fontFamily: "VazirmatnBold",
    writingDirection: "rtl",
  },

  tagsRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 18,
  },

  tag: {
    backgroundColor: "#FFF9E8",
    color: "#174B34",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    margin: 4,
    fontSize: 13,
    fontFamily: "VazirmatnBold",
    writingDirection: "rtl",
  },

  contentCard: {
    backgroundColor: "#FFFDF4",
    borderRadius: 26,
    padding: 22,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#E1CB87",
  },

  sectionTitle: {
    fontSize: 28,
    lineHeight: 60,
    paddingTop: 12,
    color: "#123524",
    textAlign: "right",
    fontFamily: "IranNastaliq",
    marginBottom: 12,
  },

  bioText: {
    color: "#222",
    fontSize: 18,
    lineHeight: 36,
    textAlign: "right",
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
  },

  poemItem: {
    backgroundColor: "#E6EEDC",
    padding: 14,
    borderRadius: 18,
    marginBottom: 10,
  },

  poemItemText: {
    color: "#123524",
    fontSize: 15,
    textAlign: "right",
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
  },
});
