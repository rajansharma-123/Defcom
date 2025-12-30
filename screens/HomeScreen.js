import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Dimensions, FlatList, Modal, Platform, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { groupsService } from "../services/groups";

const { width } = Dimensions.get('window');
const isTablet = width > 600;
const fontFamily = Platform.OS === 'web' ? 'monospace, "Courier New", Courier' : 'monospace';

export default function HomeScreen({ navigation }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    checkAuthAndLoadGroups();
    
    // Refresh groups when screen comes into focus
    const unsubscribe = navigation.addListener('focus', () => {
      checkAuthAndLoadGroups();
    });

    return unsubscribe;
  }, [navigation]);

  const checkAuthAndLoadGroups = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        // No token, redirect to login
        navigation.replace('Login');
        return;
      }
      await loadGroups();
    } catch (error) {
      console.error('Auth check error:', error);
      navigation.replace('Login');
    }
  };

  const loadGroups = async () => {
    try {
      const response = await groupsService.getGroups();
      if (response && response.success) {
        setGroups(response.groups || []);
      } else {
        setGroups([]);
      }
    } catch (error) {
      console.error('Load groups error:', error);
      // If 401 error, redirect to login
      if (error.response?.status === 401 || error.message?.includes('401')) {
        await AsyncStorage.removeItem('authToken');
        await AsyncStorage.removeItem('user');
        navigation.replace('Login');
        return;
      }
      // If error, set empty array so screen still shows
      setGroups([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadGroups();
  };

  const createGroup = async () => {
    if (!newGroupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    setCreating(true);
    try {
      const response = await groupsService.createGroup({
        name: newGroupName.trim(),
        description: ''
      });

      if (response.success) {
        Alert.alert('Success', 'Group created successfully!');
        setShowCreateModal(false);
        setNewGroupName('');
        // Reload groups
        await loadGroups();
      } else {
        Alert.alert('Error', response.message || 'Failed to create group');
      }
    } catch (error) {
      console.error('Create group error:', error);
      Alert.alert('Error', error.message || 'Failed to create group');
    } finally {
      setCreating(false);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const renderItem = ({ item }) => {
    const lastMessage = item.lastMessage;
    const unreadCount = item.unreadCount || 0;

    return (
      <TouchableOpacity
        style={styles.chatCard}
        onPress={() => navigation.navigate("Chat", { 
          groupId: item._id, 
          groupName: item.name 
        })}
      >
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          )}
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{item.name}</Text>
            {lastMessage && (
              <Text style={styles.time}>{formatTime(lastMessage.createdAt)}</Text>
            )}
          </View>
          <Text style={styles.message} numberOfLines={1}>
            {lastMessage 
              ? `${lastMessage.sender.name}: ${lastMessage.text}`
              : 'No messages yet'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00ff41" />
        <Text style={styles.loadingText}>[LOADING_SYSTEM]</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>DefCom</Text>
          <View style={styles.statusIndicator}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Secure</Text>
          </View>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity 
            onPress={() => setShowCreateModal(true)}
            style={styles.createButton}
          >
            <Ionicons name="add-circle-outline" size={28} color="#00ff41" />
          </TouchableOpacity>
          <Ionicons name="settings-outline" size={28} color="#00ff41" />
        </View>
      </View>

      {/* SEARCH BAR */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#00ff41" />
        <TextInput
          placeholder="Search channels..."
          placeholderTextColor="#888"
          style={styles.searchInput}
        />
      </View>

      {/* CHAT LIST */}
      {groups.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={64} color="#00ff4140" />
          <Text style={styles.emptyText}>No channels yet</Text>
          <Text style={styles.emptySubtext}>Create your first channel to get started</Text>
          <TouchableOpacity 
            style={styles.createGroupButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Ionicons name="add-circle" size={24} color="#0a0a0a" />
            <Text style={styles.createGroupButtonText}>Create Channel</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={groups}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingBottom: 20 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      {/* CREATE GROUP MODAL */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New Channel</Text>
            
            <Text style={styles.modalLabel}>Channel Name</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter channel name"
              placeholderTextColor="#888"
              value={newGroupName}
              onChangeText={setNewGroupName}
              autoFocus={true}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowCreateModal(false);
                  setNewGroupName('');
                }}
                disabled={creating}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.createButtonModal]}
                onPress={createGroup}
                disabled={creating || !newGroupName.trim()}
              >
                {creating ? (
                  <ActivityIndicator size="small" color="#0a0a0a" />
                ) : (
                  <Text style={styles.createButtonText}>Create</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#0a0a0a" 
  },
  loadingText: {
    color: "#00ff41",
    marginTop: 15,
    letterSpacing: 2,
  },
  header: {
    backgroundColor: "#0a0a0a",
    paddingTop: 45,
    paddingBottom: 15,
    paddingHorizontal: isTablet ? 30 : 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#00ff41",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerPrompt: {
    color: "#00ffff",
    fontSize: 18,
    marginRight: 5,
  },
  headerTitle: {
    fontSize: isTablet ? 20 : 18,
    color: "#00ff41",
    fontWeight: "bold",
    letterSpacing: 2,
    textShadowColor: "#00ff41",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  createButton: {
    padding: 5,
  },
  searchBox: {
    flexDirection: "row",
    backgroundColor: "#1a1a1a",
    margin: isTablet ? 20 : 15,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#00ff4140",
  },
  searchInput: {
    marginLeft: 10,
    fontSize: 14,
    flex: 1,
    color: "#ffffff",
  },
  chatCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    marginHorizontal: isTablet ? 20 : 10,
    backgroundColor: "#1a1a1a",
    marginBottom: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#00ff4130",
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 4,
    backgroundColor: "#00ff41",
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: "#00ff41",
  },
  avatarText: {
    color: '#0a0a0a',
    fontSize: 20,
    fontWeight: 'bold',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#00ffff',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: "#00ff41",
  },
  badgeText: {
    color: '#0a0a0a',
    fontSize: 10,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#00ff41",
    letterSpacing: 1,
  },
  message: {
    fontSize: 13,
    color: "#00ff4180",
    marginTop: 4,
  },
  time: {
    fontSize: 11,
    color: "#00ffff80",
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 48,
    color: "#00ff4150",
  },
  emptyText: {
    fontSize: 16,
    color: '#00ff41',
    marginTop: 20,
    fontWeight: '600',
    letterSpacing: 2,
  },
  emptySubtext: {
    fontSize: 12,
    color: '#00ff4180',
    marginTop: 10,
    textAlign: 'center',
    letterSpacing: 1,
  },
  createGroupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 4,
    marginTop: 20,
    gap: 8,
    borderWidth: 2,
    borderColor: "#00ff41",
  },
  createGroupButtonText: {
    color: '#00ff41',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 25,
    width: isTablet ? 450 : '85%',
    maxWidth: 450,
    borderWidth: 1,
    borderColor: "#00ff4140",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalLabel: {
    color: "#00ff41",
    fontSize: 13,
    marginBottom: 8,
    fontWeight: "500",
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#00ff4140',
    borderRadius: 8,
    padding: 15,
    fontSize: 14,
    marginBottom: 20,
    backgroundColor: "#0a0a0a",
    color: "#ffffff",
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 4,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#0a0a0a',
    borderWidth: 1,
    borderColor: "#00ff4140",
  },
  cancelButtonText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
  },
  createButtonModal: {
    backgroundColor: '#00ff41',
  },
  createButtonText: {
    color: '#0a0a0a',
    fontSize: 14,
    fontWeight: '600',
  },
});
