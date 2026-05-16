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

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <Text style={styles.logo}>☘</Text>

          <Text style={styles.appName}>کتاب شعر فارسی</Text>

          <Text style={styles.version}>نسخه 1.0.0</Text>

          <Text style={styles.subtitle}>
            مجموعه‌ای از اشعار فارسی با طراحی مدرن و تجربه‌ای دلنشین برای
            دوستداران شعر و ادب فارسی
          </Text>
        </View>

        <View style={styles.contentCard}>
          <Text style={styles.sectionTitle}>درباره برنامه</Text>

          <Text style={styles.paragraph}>
            این برنامه با هدف گردآوری و مطالعه آسان اشعار فارسی طراحی شده است.
            کاربران می‌توانند شعرها را جستجو، ذخیره و مطالعه کنند و تجربه‌ای
            زیبا و آرامش‌بخش از ادبیات فارسی داشته باشند.
          </Text>
        </View>

        <View style={styles.contentCard}>
          <Text style={styles.sectionTitle}>امکانات برنامه</Text>

          <View style={styles.featureBox}>
            <Text style={styles.feature}>✓ جستجوی اشعار</Text>

            <Text style={styles.feature}>✓ ذخیره شعرهای دلخواه</Text>

            <Text style={styles.feature}>✓ نمایش زندگی‌نامه شاعر</Text>

            <Text style={styles.feature}>✓ طراحی راست‌چین فارسی</Text>

            <Text style={styles.feature}>✓ فونت نستعلیق برای عنوان‌ها</Text>

            <Text style={styles.feature}>✓ تنظیم اندازه متن</Text>

            <Text style={styles.feature}>✓ شعر تصادفی</Text>
          </View>
        </View>

        <View style={styles.contentCard}>
          <Text style={styles.sectionTitle}>توسعه‌دهنده</Text>

          <Text style={styles.paragraph}>
            طراحی و توسعه این برنامه با عشق به ادبیات فارسی دری و ادای احترام به
            شاعر یعنی پدر بزرگوارم انجام شده است.
          </Text>
        </View>

        <Text style={styles.footer}>© AZ Poetry App by Jawid</Text>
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
    padding: 28,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#D7BD73",
    alignItems: "center",
  },

  logo: {
    fontSize: 42,
    marginBottom: 10,
  },

  appName: {
    fontSize: 42,
    lineHeight: 82,
    paddingTop: 16,
    color: "#FFF6D9",
    textAlign: "center",
    fontFamily: "IranNastaliq",
  },

  version: {
    color: "#E8D9A8",
    fontSize: 14,
    marginTop: 4,
    fontFamily: "VazirmatnBold",
  },

  subtitle: {
    color: "#FFF6D9",
    fontSize: 16,
    lineHeight: 32,
    textAlign: "center",
    marginTop: 18,
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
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
    marginBottom: 14,
    fontFamily: "IranNastaliq",
  },

  paragraph: {
    color: "#222",
    fontSize: 18,
    lineHeight: 36,
    textAlign: "right",
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
  },

  featureBox: {
    marginTop: 4,
  },

  feature: {
    color: "#123524",
    fontSize: 17,
    lineHeight: 34,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 4,
    fontFamily: "VazirmatnBold",
  },

  footer: {
    color: "#E8D9A8",
    textAlign: "center",
    marginTop: 26,
    marginBottom: 40,
    fontSize: 13,
    fontFamily: "Vazirmatn",
  },
});
