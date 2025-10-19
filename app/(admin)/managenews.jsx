import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { useAuthStore } from "../../store/authStore";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import styles from "../../assets/styles/home.styles";
import Loader from "../../components/Loader";
import { API_URL } from "../../constants/api";
import COLORS from "../../constants/colors";
import { formatPublishDate } from "../../lib/utils";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function NewsManagementScreen() {
  const { token } = useAuthStore();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedNews, setSelectedNews] = useState(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedContent, setEditedContent] = useState("");
  const [editedRating, setEditedRating] = useState(0);

  const fetchNews = async (pageNum = 1, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else if (pageNum === 1) setLoading(true);

      const response = await fetch(`${API_URL}api/news?page=${pageNum}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to fetch news");

      const uniqueNews =
        refresh || pageNum === 1
          ? data.news
          : Array.from(new Set([...news, ...data.news].map((newsItem) => newsItem._id))).map((id) =>
              [...news, ...data.news].find((newsItem) => newsItem._id === id)
            );

      setNews(uniqueNews);
      setHasMore(pageNum < data.totalPages);
      setPage(pageNum);
    } catch (error) {
      console.log("Error fetching news", error);
    } finally {
      if (refresh) {
        await sleep(800);
        setRefreshing(false);
      } else setLoading(false);
    }
  };

  const handleUpdateNews = async () => {
    if (!selectedNews) return;

    try {
      const response = await fetch(`${API_URL}api/news/${selectedNews._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editedTitle,
          content: editedContent,
          rating: editedRating,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update news");

      setNews((prevNews) =>
        prevNews.map((item) =>
          item._id === selectedNews._id
            ? { ...item, title: editedTitle, content: editedContent, rating: editedRating }
            : item
        )
      );
      setEditModalVisible(false);
      setSelectedNews(null);
      Alert.alert("Success", "News updated successfully");
    } catch (error) {
      console.log("Error updating news", error);
      Alert.alert("Error", "Failed to update news");
    }
  };

  const handleDeleteNews = async (newsId) => {
    try {
      const response = await fetch(`${API_URL}api/news/${newsId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to delete news");

      setNews((prevNews) => prevNews.filter((item) => item._id !== newsId));
      Alert.alert("Success", "News deleted successfully");
    } catch (error) {
      console.log("Error deleting news", error);
      Alert.alert("Error", "Failed to delete news");
    }
  };

  const confirmDelete = (newsId) => {
    Alert.alert(
      "Delete News",
      "Are you sure you want to delete this news?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => handleDeleteNews(newsId),
        },
      ],
      { cancelable: true }
    );
  };

  const openEditModal = (newsItem) => {
    setSelectedNews(newsItem);
    setEditedTitle(newsItem.title);
    setEditedContent(newsItem.content);
    setEditedRating(newsItem.rating);
    setEditModalVisible(true);
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleLoadMore = async () => {
    if (hasMore && !loading && !refreshing) {
      await fetchNews(page + 1);
    }
  };

  const renderRatingStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={16}
          color={i <= rating ? "#f4b400" : COLORS.textSecondary}
          style={{ marginRight: 2 }}
        />
      );
    }
    return stars;
  };

  const renderEditableStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => setEditedRating(i)}
        >
          <Ionicons
            name={i <= editedRating ? "star" : "star-outline"}
            size={24}
            color={i <= editedRating ? "#f4b400" : COLORS.textSecondary}
            style={{ marginRight: 8 }}
          />
        </TouchableOpacity>
      );
    }
    return stars;
  };

  const renderItem = ({ item }) => (
    <View style={styles.bookCard}>
      <View style={styles.bookHeader}>
        <View style={styles.userInfo}>
          <Image source={item.user.profileImage} style={styles.avatar} />
          <Text style={styles.username}>{item.user.username}</Text>
        </View>
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity onPress={() => openEditModal(item)} style={{ marginRight: 10 }}>
            <Ionicons name="pencil" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => confirmDelete(item._id)}>
            <Ionicons name="trash" size={20} color={COLORS.red} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bookImageContainer}>
        <Image source={item.image} style={styles.bookImage} contentFit="cover" />
      </View>

      <View style={styles.bookDetails}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <View style={styles.ratingContainer}>{renderRatingStars(item.rating)}</View>
        <Text style={styles.date}>Shared on {formatPublishDate(item.createdAt)}</Text>
        <Text style={styles.caption}>{item.content}</Text>
      </View>
    </View>
  );

  if (loading) return <Loader />;

  return (
    <View style={styles.container}>
      <FlatList
        data={news}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchNews(1, true)}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>📰 News Management</Text>
            <Text style={styles.headerSubtitle}>Update or delete user news</Text>
          </View>
        }
        ListFooterComponent={
          hasMore && news.length > 0 ? (
            <ActivityIndicator style={styles.footerLoader} size="small" color={COLORS.primary} />
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={60} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>No news yet</Text>
            <Text style={styles.emptySubtext}>No recent news available</Text>
          </View>
        }
      />

      {/* Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(0, 0, 0, 0.5)",
        }}>
          <View style={{
            backgroundColor: COLORS.white,
            borderRadius: 12,
            padding: 20,
            width: "80%",
            maxHeight: "80%",
          }}>
            <Text style={{
              fontSize: 18,
              fontWeight: "bold",
              marginBottom: 16,
              color: COLORS.textPrimary,
            }}>
              Edit News
            </Text>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: COLORS.gray,
                borderRadius: 8,
                padding: 10,
                marginBottom: 16,
                color: COLORS.textPrimary,
              }}
              value={editedTitle}
              onChangeText={setEditedTitle}
              placeholder="News Title"
              placeholderTextColor={COLORS.textSecondary}
            />
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: COLORS.gray,
                borderRadius: 8,
                padding: 10,
                marginBottom: 16,
                color: COLORS.textPrimary,
                minHeight: 100,
                textAlignVertical: "top",
              }}
              value={editedContent}
              onChangeText={setEditedContent}
              placeholder="News Content"
              placeholderTextColor={COLORS.textSecondary}
              multiline
            />
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}>
              <Text style={{
                fontSize: 16,
                fontWeight: "600",
                color: COLORS.textPrimary,
                marginRight: 8,
              }}>
                Rating:
              </Text>
              {renderEditableStars()}
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.gray,
                  padding: 10,
                  borderRadius: 8,
                  flex: 1,
                  marginRight: 8,
                  alignItems: "center",
                }}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={{ color: COLORS.white, fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.primary,
                  padding: 10,
                  borderRadius: 8,
                  flex: 1,
                  alignItems: "center",
                }}
                onPress={handleUpdateNews}
              >
                <Text style={{ color: COLORS.white, fontWeight: "600" }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}