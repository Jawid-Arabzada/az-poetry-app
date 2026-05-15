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
  View,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { poems } from "../data/poems";
import { poets } from "../data/poet";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const STORAGE_KEY = "BOOKMARKS";

export default function HomeScreen() {
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("همه");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [selectedPoem, setSelectedPoem] = useState<any>(null);
  const [selectedPoet, setSelectedPoet] = useState<any>(null);
  const [showBookmarksPage, setShowBookmarksPage] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [poemFontSize, setPoemFontSize] = useState(18);

  const fadeAnim = useState(new Animated.Value(0))[0];

  const poemsPerPage = 10;

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setBookmarks(JSON.parse(saved));
    });
  }, []);

  useEffect(() => {
    setCurrentPage(1);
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
    if (poemFontSize < 28) {
      setPoemFontSize(poemFontSize + 2);
    }
  };

  const decreaseFontSize = () => {
    if (poemFontSize > 14) {
      setPoemFontSize(poemFontSize - 2);
    }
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

    setShowBookmarksPage(false);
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

  const bookmarkedPoems = poems.filter((poem) => bookmarks.includes(poem.id));

  const totalPages = Math.ceil(filteredPoems.length / poemsPerPage);

  const paginatedPoems = filteredPoems.slice(
    (currentPage - 1) * poemsPerPage,
    currentPage * poemsPerPage,
  );

  const renderPoemCard = (item: any, index: number) => {
    const saved = bookmarks.includes(item.id);

    const poet = getPoet(item.poetId);

    const poemNumber = poems.findIndex((poem) => poem.id === item.id) + 1;

    return (
      <Animated.View
        style={[
          {
            opacity: fadeAnim,

            transform: [
              {
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],

                  outputRange: [20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.card}
          onPress={() => setSelectedPoem(item)}
        >
          <View style={styles.cardAccent} />

          <View style={styles.cardContent}>
            <View style={styles.cardMetaRow}>
              <Text style={styles.poemNumberBadge}>شعر شماره {poemNumber}</Text>

              <Text style={styles.star}>{saved ? "★" : "☆"}</Text>
            </View>

            <Text style={styles.cardTitle}>{item.title}</Text>

            <TouchableOpacity onPress={() => setSelectedPoet(poet)}>
              <Text style={styles.poet}>شاعر: {poet?.name}</Text>
            </TouchableOpacity>

            <View style={styles.previewBox}>
              <Text style={styles.preview} numberOfLines={3}>
                {item.text}
              </Text>
            </View>

            <View style={styles.cardTags}>
              {item.hashtags.map((tag: string) => (
                <Text key={tag} style={styles.smallTag}>
                  {tag}
                </Text>
              ))}
            </View>
          </View>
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
                {tag}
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
                شعر شماره {index + 1}: {poem.title}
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
                {tag}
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

  if (showBookmarksPage) {
    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar barStyle="light-content" />

        <View style={styles.readerTop}>
          <TouchableOpacity onPress={() => setShowBookmarksPage(false)}>
            <Text style={styles.topLink}>بازگشت</Text>
          </TouchableOpacity>

          <Text style={styles.pageHeading}>اشعار ذخیره‌شده</Text>
        </View>

        <FlatList
          data={bookmarkedPoems}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <MaterialCommunityIcons
                name="bookmark-outline"
                size={48}
                color="#D7BD73"
              />

              <Text style={styles.empty}>هنوز شعری ذخیره نشده است.</Text>
            </View>
          }
          renderItem={({ item, index }) => renderPoemCard(item, index)}
        />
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
          خواندن، جستجو و ذخیره شعرهای دلخواه
        </Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="جستجو در عنوان، شاعر، متن یا هشتگ..."
        placeholderTextColor="#78947f"
        value={search}
        onChangeText={setSearch}
        textAlign="right"
      />

      <View style={styles.homeActions}>
        <TouchableOpacity style={styles.randomButton} onPress={openRandomPoem}>
          <MaterialCommunityIcons
            name="shuffle-variant"
            size={22}
            color="#FFF6D9"
          />

          <Text style={styles.randomButtonText}>شعر تصادفی</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bookmarkPageButton}
          onPress={() => setShowBookmarksPage(true)}
        >
          <MaterialCommunityIcons
            name="bookmark-multiple-outline"
            size={22}
            color="#174B34"
          />

          <Text style={styles.bookmarkPageButtonText}>
            ذخیره‌شده‌ها ({bookmarks.length})
          </Text>
        </TouchableOpacity>
      </View>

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
                {tag}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={paginatedPoems}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>شعری پیدا نشد.</Text>}
        ListFooterComponent={
          totalPages > 1 ? (
            <View style={styles.pagination}>
              <TouchableOpacity
                style={[
                  styles.pageButton,

                  currentPage === 1 && styles.disabledButton,
                ]}
                disabled={currentPage === 1}
                onPress={() => setCurrentPage(currentPage - 1)}
              >
                <Text style={styles.pageButtonText}>قبلی</Text>
              </TouchableOpacity>

              <Text style={styles.pageInfo}>
                صفحه {currentPage} از {totalPages}
              </Text>

              <TouchableOpacity
                style={[
                  styles.pageButton,

                  currentPage === totalPages && styles.disabledButton,
                ]}
                disabled={currentPage === totalPages}
                onPress={() => setCurrentPage(currentPage + 1)}
              >
                <Text style={styles.pageButtonText}>بعدی</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        renderItem={({ item, index }) => renderPoemCard(item, index)}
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
    paddingVertical: 28,
    paddingHorizontal: 22,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#D7BD73",
  },

  logo: {
    fontSize: 34,
    textAlign: "center",
    marginBottom: 8,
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
    paddingVertical: 14,
    paddingHorizontal: 18,
    fontSize: 16,
    color: "#0B2B1D",
    marginTop: 18,
    writingDirection: "rtl",
    textAlign: "right",
    fontFamily: "Vazirmatn",
  },

  homeActions: {
    flexDirection: "row-reverse",
    gap: 10,
    marginTop: 12,
  },

  randomButton: {
    flex: 1,
    backgroundColor: "#D7A93F",
    borderRadius: 20,
    paddingVertical: 12,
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

  bookmarkPageButton: {
    flex: 1,
    backgroundColor: "#FFF9E8",
    borderRadius: 20,
    paddingVertical: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  bookmarkPageButtonText: {
    color: "#174B34",
    fontSize: 15,
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
  },

  tagsOuter: {
    width: "100%",
    alignItems: "flex-end",
    marginTop: 8,
    marginBottom: 8,
  },

  tagList: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 8,
    minWidth: "100%",
  },

  tagButton: {
    backgroundColor: "#DDE8D9",
    paddingVertical: 9,
    paddingHorizontal: 16,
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

  list: {
    paddingTop: 4,
    paddingBottom: 45,
  },

  card: {
    backgroundColor: "#FFFDF4",
    borderRadius: 28,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E1CB87",
    overflow: "hidden",
    flexDirection: "row-reverse",
  },

  cardAccent: {
    width: 7,
    backgroundColor: "#D7A93F",
  },

  cardContent: {
    flex: 1,
    padding: 20,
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
    lineHeight: 48,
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
  },

  preview: {
    color: "#292929",
    textAlign: "right",
    writingDirection: "rtl",
    fontSize: 16,
    lineHeight: 30,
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

  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 80,
  },

  empty: {
    color: "#FFF6D9",
    textAlign: "center",
    marginTop: 16,
    fontSize: 16,
    writingDirection: "rtl",
    fontFamily: "Vazirmatn",
  },

  pagination: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
  },

  pageButton: {
    backgroundColor: "#D7A93F",
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 20,
  },

  disabledButton: {
    opacity: 0.4,
  },

  pageButtonText: {
    color: "#fff",
    fontSize: 15,
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
  },

  pageInfo: {
    color: "#FFF6D9",
    fontSize: 15,
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
  },

  pageHeading: {
    color: "#FFF6D9",
    fontSize: 20,
    writingDirection: "rtl",
    fontFamily: "VazirmatnBold",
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
    lineHeight: 64,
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
