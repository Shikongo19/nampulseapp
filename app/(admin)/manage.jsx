import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import styles from "../../assets/styles/home.styles";
import Loader from "../../components/Loader";
import { API_URL } from "../../constants/api";
import COLORS from "../../constants/colors";
import { useAuthStore } from "../../store/authStore";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function UserManagementScreen() {
  const { token } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [sub, setSub] = useState([]);
  const [pub, setPub] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchData = async (pageNum = 1, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else if (pageNum === 1) setLoading(true);

      // Fetch users
      const userResponse = await fetch(`${API_URL}api/auth/users?page=${pageNum}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userData = await userResponse.json();
      console.log("userData:", userData);
      if (!userResponse.ok) throw new Error(userData.message || "Failed to fetch users");
      if (!userData.users || !Array.isArray(userData.users)) {
        throw new Error("Invalid users data from API");
      }

      // Fetch subscribers
      const subsResponse = await fetch(`${API_URL}api/subscription`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const subData = await subsResponse.json();
      setSub(subData);
      console.log("subData:", subData);
      if (!subsResponse.ok) throw new Error(subData.message || "Failed to fetch subscriptions");

      // Fetch publishers
      const pubResponse = await fetch(`${API_URL}api/publisher`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const pubData = await pubResponse.json();
      setPub(pubData);
      console.log("pubData:", pubData);
      if (!pubResponse.ok) throw new Error(pubData.message || "Failed to fetch publishers");

      // Ensure subData and pubData are arrays
      const subArray = Array.isArray(subData) ? subData : subData.data || [];
      const pubArray = Array.isArray(pubData) ? pubData : pubData.data || [];

      // Process users and update status
      const updatedUsers = userData.users.map((user) => {
        let status = user.userType || "regular";
        const isSubscriber = subArray.some(
          (sub) => sub.user === user._id && sub.paidAmount !== 0
        );
        if (isSubscriber) status = "subscriber";
        const isPublisher = pubArray.some((pub) => pub.user === user._id);
        if (isPublisher) status = "publisher";
        return { ...user, status };
      });

      const uniqueUsers =
        refresh || pageNum === 1
          ? updatedUsers
          : Array.from(new Set([...users, ...updatedUsers].map((user) => user._id))).map((id) =>
              [...users, ...updatedUsers].find((user) => user._id === id)
            );

      setUsers(uniqueUsers);
      console.log("uniqueUsers:", uniqueUsers);
      setHasMore(pageNum < userData.totalPages);
      setPage(pageNum);
    } catch (error) {
      console.error("Error fetching data:", error);
      Alert.alert("Error", "Failed to fetch data");
    } finally {
      if (refresh) {
        await sleep(800);
        setRefreshing(false);
      } else setLoading(false);
    }
  };

  const handleUpdateStatus = async (userId, newStatus) => {
    try {
      const response = await fetch(`${API_URL}api/auth/update/${userId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update status");

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId ? { ...user, status: newStatus } : user
        )
      );
      setModalVisible(false);
      setSelectedUser(null);
      Alert.alert("Success", `User status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating status:", error);
      Alert.alert("Error", "Failed to update user status");
    }
  };

  const openUserModal = (user) => {
    setSelectedUser(user);
    setModalVisible(true);
  };

  const handleApprove = (userId, role) => {
    const newStatus = role === "subscriber" ? "subscriber" : "publisher";
    Alert.alert(
      `Approve ${role}`,
      `Are you sure you want to approve this user as a ${role}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          onPress: () => handleUpdateStatus(userId, newStatus),
        },
      ],
      { cancelable: true }
    );
  };

  const handleReject = (userId) => {
    Alert.alert(
      "Reject Request",
      "Are you sure you want to reject this user's request?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: () => handleUpdateStatus(userId, "regular"),
        },
      ],
      { cancelable: true }
    );
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLoadMore = async () => {
    if (hasMore && !loading && !refreshing) {
      await fetchData(page + 1);
    }
  };

  const renderItem = ({ item }) => (
    <View key={item.id} style={{
      backgroundColor: COLORS.white,
      borderRadius: 12,
      padding: 16,
      marginVertical: 8,
      marginHorizontal: 16,
      elevation: 2,
      shadowColor: COLORS.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View>
          <View>
            {pub.publisher.length > 0 && pub.publisher.map(sb =>
              sb.user._id === item.id && (
                <View style = {{width: '100%', backgroundColor: COLORS.
                  primary,borderRadius: 12, padding: 16,}}>
                  <Text style={{color: 'white'}}>Publisher Request</Text>
                  <Text style={{color: 'white'}}>userType: {sb.userType}</Text>
                  <Text style={{color: 'white'}}>Education: {sb.educationLevel}</Text>
                  <Text style={{color: 'white'}}>University: {sb.university}</Text>
                </View>
              )
            )}
          </View>
          <View>
            {sub.subscription.length > 0 && sub.subscription.map(sb =>
              sb.user._id === item.id && (
                <View>
                  <Text>fdfh</Text>
                </View>
              )
            )}
          </View>
          <Text key={`${item._id}-username`} style={{ fontSize: 16, fontWeight: "600", color: COLORS.textPrimary }}>
            {item.username}
          </Text>
          <Text key={`${item._id}-email`} style={{ fontSize: 14, color: COLORS.textSecondary, marginTop: 4 }}>
            {item.email}
          </Text>
          <Text key={`${item._id}-status`} style={{
            fontSize: 14,
            color: item.status === "pending" ? COLORS.red : COLORS.primary,
            marginTop: 4,
          }}>
            Status: {item.status}
          </Text>
        </View>
        <TouchableOpacity key={`${item._id}-button`} onPress={() => openUserModal(item)}>
          <Ionicons name="eye-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) return <Loader />;

  return (
    <View style={styles.container}>
      <FlatList
        data={users}
        renderItem={renderItem}
        keyExtractor={(item, index) => {
          console.log("item._id:", item._id, "index:", index);
          return item._id ? item._id.toString() : index.toString();
        }}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchData(1, true)}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>👤 User Management</Text>
            <Text style={styles.headerSubtitle}>Manage users and their roles</Text>
          </View>
        }
        ListFooterComponent={
          hasMore && users.length > 0 ? (
            <ActivityIndicator style={styles.footerLoader} size="small" color={COLORS.primary} />
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={60} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>No users found</Text>
            <Text style={styles.emptySubtext}>No users available to manage</Text>
          </View>
        }
      />
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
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
            {selectedUser && (
              <>
                <Text style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  marginBottom: 16,
                  color: COLORS.textPrimary,
                }}>
                  User Details
                </Text>
                <Text style={{ fontSize: 16, color: COLORS.textPrimary, marginBottom: 8 }}>
                  Username: {selectedUser.username}
                </Text>
                <Text style={{ fontSize: 16, color: COLORS.textPrimary, marginBottom: 8 }}>
                  Email: {selectedUser.email}
                </Text>
                <Text style={{
                  fontSize: 16,
                  color: selectedUser.status === "pending" ? COLORS.red : COLORS.primary,
                  marginBottom: 16,
                }}>
                  UserType: {selectedUser.status}
                </Text>
                {selectedUser.status !== "pending" && (
                  
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <TouchableOpacity
                      style={{
                        backgroundColor: COLORS.primary,
                        padding: 10,
                        borderRadius: 8,
                        flex: 1,
                        marginRight: 8,
                        alignItems: "center",
                      }}
                      onPress={() => handleApprove(selectedUser._id, "subscriber")}
                    >
                      <Text style={{ color: COLORS.white, fontWeight: "600" }}>
                        Approve Subscriber
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        backgroundColor: COLORS.primary,
                        padding: 10,
                        borderRadius: 8,
                        flex: 1,
                        marginRight: 8,
                        alignItems: "center",
                      }}
                      onPress={() => handleApprove(selectedUser._id, "publisher")}
                    >
                      <Text style={{ color: COLORS.white, fontWeight: "600" }}>
                        Approve Publisher
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        backgroundColor: "red",
                        padding: 10,
                        borderRadius: 8,
                        flex: 1,
                        alignItems: "center",
                      }}
                      onPress={() => handleReject(selectedUser._id)}
                    >
                      <Text style={{ color: COLORS.white, fontWeight: "600" }}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}
                <TouchableOpacity
                  style={{
                    backgroundColor: COLORS.primary,
                    padding: 10,
                    borderRadius: 8,
                    marginTop: 16,
                    alignItems: "center",
                  }}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={{ color: COLORS.white, fontWeight: "600" }}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}