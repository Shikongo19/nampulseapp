import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
  ScrollView,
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

export default function AdminDashboardScreen() {
  const { token } = useAuthStore();
  const [news, setNews] = useState([]);
  const [users, setUsers] = useState([]);
  const [subs, setSubs] = useState([]);
  const [pubs, setPubs] = useState([]);
  const [stats, setStats] = useState({
    totalNews: 0,
    users: 0,
    subscribers: 0,
    publishers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchStats = async () => {
    try {
      const allUsers = await fetch(`${API_URL}api/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });


      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to fetch stats");
      
    } catch (error) {
      console.log("Error fetching stats", error);
    }
  };

  const fetchNews = async (pageNum = 1, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else if (pageNum === 1) setLoading(true);

      const response = await fetch(`${API_URL}api/news?page=${pageNum}&limit=2`, {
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

  useEffect(() => {
    fetchStats();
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

  const renderItem = ({ item }) => (
    <View style={styles.bookCard}>
      <View style={styles.bookHeader}>
        <View style={styles.userInfo}>
          <Image source={item.user.profileImage} style={styles.avatar} />
          <Text style={styles.username}>{item.user.username}</Text>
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

  const StatCard = ({ title, value, icon }) => (
    <View style={{
      backgroundColor: COLORS.white,
      borderRadius: 12,
      padding: 16,
      flex: 1,
      marginHorizontal: 6,
      elevation: 2,
      shadowColor: COLORS.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <Ionicons name={icon} size={24} color={COLORS.primary} style={{ marginRight: 8 }} />
        <Text style={{ fontSize: 16, fontWeight: '600', color: COLORS.textPrimary }}>
          {title}
        </Text>
      </View>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: COLORS.textPrimary }}>
        {value}
      </Text>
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
            onRefresh={() => {
              fetchStats();
              fetchNews(1, true);
            }}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>📊 Admin Dashboard</Text>
              <Text style={styles.headerSubtitle}>Manage and monitor platform activity</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 16 }}>
              <StatCard title="News" value={stats.totalNews} icon="newspaper-outline" />
              <StatCard title="Users" value={stats.users} icon="people-outline" />
              <StatCard title="Subscribers" value={stats.subscribers} icon="person-add-outline" />
              <StatCard title="Publishers" value={stats.publishers} icon="megaphone-outline" />
            </ScrollView>
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: COLORS.textPrimary,
              marginBottom: 16,
              marginLeft: 16,
            }}>
              Recent News
            </Text>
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
    </View>
  );
}