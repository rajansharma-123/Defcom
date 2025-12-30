import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, FlatList, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import EmojiSelector from "react-native-emoji-selector";
import { messagesService } from '../services/messages';
import { getSocket, initSocket } from '../services/socket';

const { width } = Dimensions.get('window');
const isTablet = width > 600;
const fontFamily = Platform.OS === 'web' ? 'monospace, "Courier New", Courier' : 'monospace';

export default function ChatScreen({ route, navigation }) {
  const { groupId, groupName = 'Group Chat' } = route.params || {};
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [showEmojiSelector, setShowEmojiSelector] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    loadUserAndMessages();
    setupSocket();

    return () => {
      if (groupId) {
        const socket = getSocket();
        if (socket) {
          socket.emit('leave-group', groupId);
        }
      }
    };
  }, [groupId]);

  const loadUserAndMessages = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      if (user) {
        setCurrentUserId(user.id);
        
        if (groupId) {
          await loadMessages(user.id);
        }
      }
    } catch (error) {
      console.error('Load user error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (userId) => {
    try {
      const response = await messagesService.getMessages(groupId);
      if (response.success) {
        const formattedMessages = response.messages.map(msg => ({
          id: msg._id,
          text: msg.text,
          sender: msg.sender._id === userId ? 'me' : msg.sender._id,
          senderName: msg.sender.name,
          time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          createdAt: msg.createdAt
        }));
        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error('Load messages error:', error);
    }
  };

  const setupSocket = async () => {
    try {
      const socket = await initSocket();
      
      if (!socket) {
        console.warn('Socket not initialized, real-time features disabled');
        return;
      }

      if (groupId) {
        socket.emit('join-group', groupId);
      }

      // Listen for new messages
      socket.on('receive-message', (data) => {
        if (!data || !data.sender) return;
        
        const newMsg = {
          id: data._id,
          text: data.text,
          sender: data.sender._id === currentUserId ? 'me' : data.sender._id,
          senderName: data.sender.name || 'Unknown',
          time: new Date(data.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          createdAt: data.createdAt
        };
        setMessages(prev => [...prev, newMsg]);
        // Scroll to bottom
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      });

      socket.on('error', (error) => {
        console.error('Socket error:', error);
      });
    } catch (error) {
      console.error('Socket setup error:', error);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !groupId) return;

    const messageText = message.trim();
    setMessage('');
    setShowEmojiSelector(false);

    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;

      if (!user) {
        Alert.alert('Error', 'User not found. Please login again.');
        return;
      }

      // Try to send via API first
      await messagesService.sendMessage(groupId, messageText);

      // Then send via socket for real-time (if available)
      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit('send-message', {
          groupId,
          text: messageText,
          senderId: user.id,
          messageType: 'text'
        });
      }
    } catch (error) {
      console.error('Send message error:', error);
      Alert.alert('Error', error.message || 'Failed to send message');
    }
  };

  const handleEmojiSelected = (emoji) => {
    setMessage(prev => prev + emoji);
  };

  const renderItem = ({ item }) => {
    const isMe = item.sender === 'me';
    return (
      <View
        style={[
          styles.bubble,
          isMe ? styles.myBubble : styles.otherBubble,
        ]}
      >
        {!isMe && (
          <Text style={styles.senderName}>{item.senderName}</Text>
        )}
        <Text style={[styles.msg, isMe && styles.myMsg]}>{item.text}</Text>
        <Text style={[styles.time, isMe && styles.myTime]}>{item.time}</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00ff41" />
        <Text style={styles.loadingText}>[LOADING_MESSAGES]</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#00ff41" />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.name}>{groupName}</Text>
          <Text style={styles.status}>Encrypted Channel</Text>
        </View>

        <Ionicons
          name="videocam"
          size={26}
          color="#00ff41"
          style={{ marginLeft: 'auto', marginRight: 20 }}
        />
        <Ionicons name="call" size={24} color="#00ff41" />
      </View>

      {/* CHAT LIST */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: isTablet ? 20 : 10 }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {/* EMOJI SELECTOR */}
      {showEmojiSelector && (
        <EmojiSelector
          onEmojiSelected={handleEmojiSelected}
          showTabs={true}
          showSearchBar={true}
          showSectionTitles={true}
          category="all"
        />
      )}

      {/* INPUT BAR */}
      <View style={styles.inputBar}>
        <TouchableOpacity
          style={styles.emojiBtn}
          onPress={() => setShowEmojiSelector(!showEmojiSelector)}
        >
          <Ionicons
            name={showEmojiSelector ? "close" : "happy"}
            size={24}
            color="#00ff41"
          />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor="#888"
          value={message}
          onChangeText={setMessage}
          onSubmitEditing={sendMessage}
        />

        {message.trim() ? (
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Ionicons name="send" size={22} color="#0a0a0a" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.attachBtn}>
            <Ionicons name="attach" size={22} color="#00ff41" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0a0a0a' 
  },
  loadingText: {
    color: "#00ff41",
    marginTop: 15,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f0f0f',
    padding: 12,
    paddingTop: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#00ff4140',
  },
  headerText: {
    flexDirection: 'column',
    marginLeft: 10,
  },
  name: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 17,
  },
  status: {
    color: '#00ff41',
    fontSize: 11,
    fontWeight: '500',
  },
  bubble: {
    maxWidth: isTablet ? '60%' : '75%',
    borderRadius: 8,
    padding: 12,
    marginVertical: 5,
  },
  myBubble: {
    backgroundColor: '#00ff41',
    alignSelf: 'flex-end',
  },
  otherBubble: {
    backgroundColor: '#1a1a1a',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#00ff4140',
  },
  senderName: {
    fontSize: 12,
    color: '#00ff41',
    marginBottom: 4,
    fontWeight: '600',
  },
  msg: {
    fontSize: 15,
    color: '#ffffff',
    lineHeight: 20,
  },
  myMsg: {
    color: '#0a0a0a',
  },
  time: {
    fontSize: 10,
    color: '#888',
    alignSelf: 'flex-end',
    marginTop: 5,
  },
  myTime: {
    color: '#0a0a0a80',
  },
  inputBar: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#00ff4140',
  },
  emojiBtn: {
    padding: 8,
    marginRight: 5,
  },
  input: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 12,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#00ff4140',
    color: '#ffffff',
  },
  sendBtn: {
    backgroundColor: '#00ff41',
    padding: 12,
    marginLeft: 8,
    borderRadius: 8,
  },
  attachBtn: {
    padding: 12,
    marginLeft: 8,
  },
});
