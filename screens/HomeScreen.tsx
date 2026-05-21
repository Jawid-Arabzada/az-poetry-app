import React, { useEffect, useMemo, useState } from "react";

import {
  Animated,
  FlatList,
  I18nManager,
  Platform,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { poems } from "../data/poems";
import { poets } from "../data/poet";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const toPersianNumber = (num: number) => {
  return num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[parseInt(d)]);
};

const STORAGE_KEY = "BOOKMARKS";

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const cardWidth = width;

  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("همه");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [selectedPoem, setSelectedPoem] = useState<any>(null);
  const [selectedPoet, setSelectedPoet] = useState<any>(null);
  const [poemFontSize, setPoemFontSize] = useState(18);
  const [currentSwipeIndex, setCurrentSwipeIndex] = useState(0);

  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setBookmarks(JSON.parse(saved));
    });
  }, []);

  useEffect(() => {
    setCurrentSwipeIndex(0);
  }, [search, activeTag]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const getPoet = (poetId: string) => {
    return poets.find((poet) => poet.id === poetId);
  };

  const toggleBookmark = async (id: string) => {
    const updated = bookmarks.includes(id)
      ? bookmarks.filter((item) => item !== id)
      : [...bookmarks, id];

    setBookmarks(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const increaseFontSize = () => {
    if (poemFontSize < 28) setPoemFontSize(poemFontSize + 2);
  };

  const decreaseFontSize = () => {
    if (poemFontSize > 14) setPoemFontSize(poemFontSize - 2);
  };

  const sharePoem = async (poem: any) => {
    const poet = getPoet(poem.poetId);

    await Share.share({
      message: `${poem.title}

${poem.text}

شاعر: ${poet?.name || ""}

از اپ کتاب شعر فارسی`,
    });
  };

  const openRandomPoem = () => {
    if (poems.length === 0) return;
    const randomIndex = Math.floor(Math.random() * poems.length);
    setSelectedPoem(poems[randomIndex]);
  };

  const tags = useMemo(() => {
    const all = poems.flatMap((poem) => poem.hashtags || []);
    return ["همه", ...new Set(all)];
  }, []);

  const filteredPoems = poems.filter((poem) => {
    const poet = getPoet(poem.poetId);
    const keyword = search.trim().toLowerCase();

    const matchSearch =
      poem.title.toLowerCase().includes(keyword) ||
      poem.text.toLowerCase().includes(keyword) ||
      poem.hashtags.join(" ").toLowerCase().includes(keyword) ||
      poet?.name.toLowerCase().includes(keyword);

    const matchTag = activeTag === "همه" || poem.hashtags.includes(activeTag);

    return matchSearch && matchTag;
  });

  const handleSwipe = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / cardWidth);
    setCurrentSwipeIndex(index);
  };

  const renderSwipeCard = (item: any) => {
    const saved = bookmarks.includes(item.id);
    const poet = getPoet(item.poetId);
    const poemNumber = poems.findIndex((poem) => poem.id === item.id) + 1;

    return (
      <Animated.View
        style={{
          width: cardWidth,
          opacity: fadeAnim,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }),
            },
          ],
        }}
      >
        <TouchableOpacity
          style={styles.swipeCard}
          onPress={() => setSelectedPoem(item)}
          activeOpacity={0.9}
        >
          <View style={styles.cardMetaRow}>
            <Text style={styles.poemNumberBadge}>
              شعر شماره {toPersianNumber(poemNumber)}
            </Text>
            <Text style={styles.star}>{saved ? "★" : "☆"}</Text>
          </View>

          <Text style={styles.cardTitle}>{item.title}</Text>

          <TouchableOpacity onPress={() => setSelectedPoet(poet)}>
            <Text style={styles.poet}>شاعر: {poet?.name}</Text>
          </TouchableOpacity>

          <View style={styles.previewBox}>
            <Text style={styles.preview} numberOfLines={9}>
              {item.text}
            </Text>
          </View>

          <View style={styles.cardTags}>
            {item.hashtags.map((tag: string) => (
              <Text key={tag} style={styles.smallTag}>
                #{tag}
              </Text>
            ))}
          </View>

          <Text style={styles.openHint}>برای خواندن کامل لمس کنید</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (selectedPoet) {
    const poetPoems = poems.filter((poem) => poem.poetId === selectedPoet.id);

    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar barStyle="light-content" />

        <TouchableOpacity onPress={() => setSelectedPoet(null)}>
          <Text style={styles.topLink}>بازگشت</Text>
        </TouchableOpacity>

        <ScrollView style={styles.reader} showsVerticalScrollIndicator={false}>
          <Text style={styles.readerTitle}>{selectedPoet.name}</Text>
          <Text style={styles.readerPoet}>
            زادگاه: {selectedPoet.birthplace}
          </Text>
          <Text style={styles.readerPoet}>سبک: {selectedPoet.style}</Text>

          <View style={styles.readerTagBox}>
            {selectedPoet.hashtags.map((tag: string) => (
              <Text key={tag} style={styles.readerTag}>
                #{tag}
              </Text>
            ))}
          </View>

          <View style={styles.divider} />

          <Text style={styles.bioTitle}>زندگی‌نامه شاعر</Text>
          <Text style={styles.bioText}>{selectedPoet.bio}</Text>

          <View style={styles.divider} />

          <Text style={styles.bioTitle}>اشعار این شاعر</Text>

          {poetPoems.map((poem, index) => (
            <TouchableOpacity
              key={poem.id}
              style={styles.poetPoemItem}
              onPress={() => {
                setSelectedPoet(null);
                setSelectedPoem(poem);
              }}
            >
              <Text style={styles.poetPoemText}>
                شعر شماره {toPersianNumber(index + 1)}: {poem.title}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (selectedPoem) {
    const saved = bookmarks.includes(selectedPoem.id);
    const poet = getPoet(selectedPoem.poetId);

    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar barStyle="light-content" />

        <View style={styles.readerTop}>
          <TouchableOpacity onPress={() => setSelectedPoem(null)}>
            <Text style={styles.topLink}>بازگشت</Text>
          </TouchableOpacity>

          <View style={styles.readerActions}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={decreaseFontSize}
            >
              <MaterialCommunityIcons
                name="magnify-minus-outline"
                size={22}
                color="#FFF6D9"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={increaseFontSize}
            >
              <MaterialCommunityIcons
                name="magnify-plus-outline"
                size={22}
                color="#FFF6D9"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => sharePoem(selectedPoem)}
            >
              <MaterialCommunityIcons
                name="share-variant-outline"
                size={22}
                color="#FFF6D9"
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => toggleBookmark(selectedPoem.id)}>
              <Text style={styles.topLink}>
                {saved ? "★ ذخیره شد" : "☆ ذخیره"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.reader}>
          <Text style={styles.readerTitle}>{selectedPoem.title}</Text>

          <TouchableOpacity onPress={() => setSelectedPoet(poet)}>
            <Text style={styles.readerPoet}>شاعر: {poet?.name}</Text>
          </TouchableOpacity>

          <View style={styles.readerTagBox}>
            {selectedPoem.hashtags.map((tag: string) => (
              <Text key={tag} style={styles.readerTag}>
                #{tag}
              </Text>
            ))}
          </View>

          <View style={styles.divider} />

          <Text
            style={[
              styles.fullPoem,
              {
                fontSize: poemFontSize,
                lineHeight: poemFontSize * 2.1,
              },
            ]}
          >
            {selectedPoem.text}
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.logo}>☘</Text>
        <Text style={styles.appTitle}>کتاب شعر فارسی</Text>
        <Text style={styles.appSubtitle}>
          ورق بزنید، جستجو کنید و شعرهای دلخواه را ذخیره کنید
        </Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="جستجو در عنوان، شاعر، متن یا دسته‌بندی..."
        placeholderTextColor="#78947f"
        value={search}
        onChangeText={setSearch}
        textAlign="right"
      />

      <TouchableOpacity style={styles.randomButton} onPress={openRandomPoem}>
        <MaterialCommunityIcons
          name="shuffle-variant"
          size={22}
          color="#FFF6D9"
        />
        <Text style={styles.randomButtonText}>شعر تصادفی</Text>
      </TouchableOpacity>

      <View style={styles.tagsOuter}>
        <ScrollView
          horizontal
          style={{ width: "100%" }}
          contentContainerStyle={styles.tagList}
          showsHorizontalScrollIndicator={false}
        >
          {tags.map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[
                styles.tagButton,
                activeTag === tag && styles.activeTagButton,
              ]}
              onPress={() => setActiveTag(tag)}
            >
              <Text
                style={[
                  styles.tagText,
                  activeTag === tag && styles.activeTagText,
                ]}
              >
                {tag === "همه" ? "همه" : `#${tag}`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.swipeInfo}>
        <Text style={styles.swipeInfoText}>
          {filteredPoems.length > 0
            ? `شعر ${toPersianNumber(currentSwipeIndex + 1)} از ${toPersianNumber(filteredPoems.length)}`
            : "شعری پیدا نشد"}
        </Text>
      </View>

      <FlatList
        data={filteredPoems}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        pagingEnabled
        inverted
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleSwipe}
        contentContainerStyle={{
          alignItems: "center",
        }}
        renderItem={({ item }) => renderSwipeCard(item)}
        ListEmptyComponent={<Text style={styles.empty}>شعری پیدا نشد.</Text>}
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

  header: {
    backgroundColor: "#174B34",
    borderRadius: 30,
    paddingVertical: 22,
    paddingHorizontal: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#D7BD73",
  },

  logo: {
    fontSize: 32,
    textAlign: "center",
    marginBottom: 6,
  },

  appTitle: {
    fontSize: 32,
    color: "#FFF6D9",
    textAlign: "center",
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
  },

  appSubtitle: {
    fontSize: 14,
    color: "#E8D9A8",
    textAlign: "center",
    marginTop: 8,
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
  },

  search: {
    backgroundColor: "#FFF9E8",
    borderRadius: 20,
    paddingVertical: 13,
    paddingHorizontal: 18,
    fontSize: 16,
    color: "#0B2B1D",
    marginTop: 14,
    writingDirection: "rtl",
    textAlign: "right",
    fontFamily: "Vazirmatn",
  },

  randomButton: {
    backgroundColor: "#D7A93F",
    borderRadius: 20,
    paddingVertical: 11,
    marginTop: 10,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  randomButtonText: {
    color: "#FFF6D9",
    fontSize: 15,
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
  },

  tagsOuter: {
    width: "100%",
    alignItems: "flex-end",
    marginTop: 8,
    marginBottom: 4,
  },

  tagList: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 8,
    minWidth: "100%",
  },

  tagButton: {
    backgroundColor: "#DDE8D9",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 24,
    marginLeft: 8,
  },

  activeTagButton: {
    backgroundColor: "#D7A93F",
  },

  tagText: {
    color: "#174B34",
    fontSize: 14,
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
  },

  activeTagText: {
    color: "#fff",
    fontFamily: "VazirmatnBold",
  },

  swipeInfo: {
    alignItems: "center",
    marginBottom: 8,
  },

  swipeInfoText: {
    color: "#FFF6D9",
    fontSize: 14,
    fontFamily: "VazirmatnBold",
    writingDirection: "rtl",
  },

  swipeCard: {
    backgroundColor: "#FFFDF4",
    borderRadius: 30,
    paddingVertical: 22,
    paddingHorizontal: 28,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#E1CB87",
    minHeight: "78%",
  },

  cardMetaRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  poemNumberBadge: {
    backgroundColor: "#F1E6C5",
    color: "#8A6A22",
    fontSize: 12,
    textAlign: "right",
    writingDirection: "rtl",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 18,
    fontFamily: "VazirmatnBold",
  },

  cardTitle: {
    fontSize: 30,
    lineHeight: 60,
    paddingTop: 12,
    color: "#123524",
    textAlign: "right",
    writingDirection: "rtl",
    fontFamily: "IranNastaliq",
    marginTop: 4,
  },

  star: {
    fontSize: 28,
    color: "#D7A93F",
  },

  poet: {
    color: "#7D6C42",
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 8,
    fontSize: 14,
    fontFamily: "VazirmatnBold",
  },

  previewBox: {
    backgroundColor: "#FAF5E6",
    borderRadius: 18,
    padding: 14,
    marginTop: 14,
    borderRightWidth: 3,
    borderRightColor: "#D7A93F",
    minHeight: 190,
  },

  preview: {
    color: "#292929",
    textAlign: "right",
    writingDirection: "rtl",
    fontSize: 16,
    lineHeight: 31,
    fontFamily: "Vazirmatn",
  },

  cardTags: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    marginTop: 14,
  },

  smallTag: {
    backgroundColor: "#E6EEDC",
    color: "#235C3F",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 15,
    marginLeft: 6,
    marginTop: 6,
    fontSize: 12,
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
  },

  openHint: {
    color: "#8A6A22",
    textAlign: "center",
    marginTop: 18,
    fontSize: 13,
    fontFamily: "VazirmatnBold",
    writingDirection: "rtl",
  },

  empty: {
    color: "#FFF6D9",
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
    width: "100%",
  },

  readerTop: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 18,
    marginBottom: 14,
  },

  readerActions: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },

  iconButton: {
    backgroundColor: "#174B34",
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
  },

  topLink: {
    color: "#FFF6D9",
    fontSize: 16,
    writingDirection: "rtl",
    marginVertical: 12,
    fontFamily: "VazirmatnBold",
  },

  reader: {
    backgroundColor: "#FFFDF4",
    borderRadius: 30,
    padding: 24,
    marginBottom: 24,
  },

  readerTitle: {
    fontSize: 40,
    lineHeight: 78,
    paddingTop: 16,
    color: "#123524",
    textAlign: "center",
    writingDirection: "rtl",
    fontFamily: "IranNastaliq",
  },

  readerPoet: {
    color: "#7D6C42",
    textAlign: "center",
    marginTop: 8,
    fontSize: 15,
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
  },

  readerTagBox: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 16,
  },

  readerTag: {
    backgroundColor: "#E6EEDC",
    color: "#235C3F",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    margin: 4,
    fontSize: 13,
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
  },

  divider: {
    height: 1,
    backgroundColor: "#E1CB87",
    marginVertical: 22,
  },

  fullPoem: {
    color: "#222",
    textAlign: "right",
    writingDirection: "rtl",
    paddingBottom: 60,
    fontFamily: "Vazirmatn",
  },

  bioTitle: {
    color: "#123524",
    textAlign: "right",
    fontSize: 22,
    writingDirection: "rtl",
    marginBottom: 12,
    fontFamily: "VazirmatnBold",
  },

  bioText: {
    color: "#222",
    textAlign: "right",
    writingDirection: "rtl",
    fontSize: 18,
    lineHeight: 36,
    fontFamily: "Vazirmatn",
  },

  poetPoemItem: {
    backgroundColor: "#E6EEDC",
    padding: 14,
    borderRadius: 18,
    marginBottom: 10,
  },

  poetPoemText: {
    color: "#123524",
    fontSize: 16,
    textAlign: "right",
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
  },
});
