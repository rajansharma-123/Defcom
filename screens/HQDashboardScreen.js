import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, FlatList, Modal, Platform, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { hqService } from '../services/hq';

const { width } = Dimensions.get('window');
const isTablet = width > 600;
const fontFamily = Platform.OS === 'web' ? 'monospace, "Courier New", Courier' : 'monospace';

export default function HQDashboardScreen({ navigation }) {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [generateCount, setGenerateCount] = useState('1');
  const [assignUserId, setAssignUserId] = useState('');
  const [selectedCredential, setSelectedCredential] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    checkAuthAndLoadCredentials();
  }, []);

  const checkAuthAndLoadCredentials = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userStr = await AsyncStorage.getItem('user');

      if (!token || !userStr) {
        navigation.replace('Login');
        return;
      }

      const user = JSON.parse(userStr);
      if (user.role !== 'hq_admin') {
        Alert.alert(
          'Access Denied',
          'You do not have HQ Admin privileges to access this dashboard.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
        return;
      }

      await loadCredentials();
    } catch (error) {
      console.error('Auth check error:', error);
      navigation.replace('Login');
    }
  };

  const loadCredentials = async () => {
    try {
      const response = await hqService.getCredentials();
      if (response.success) {
        setCredentials(response.credentials || []);
      } else {
        setCredentials([]);
      }
    } catch (error) {
      console.error('Load credentials error:', error);
      setCredentials([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCredentials();
  };

  const generateCredentials = async () => {
    const count = parseInt(generateCount);
    if (isNaN(count) || count < 1 || count > 50) {
      Alert.alert('Error', 'Please enter a valid count between 1 and 50');
      return;
    }

    setGenerating(true);
    try {
      const response = await hqService.generateCredentials(count);
      if (response.success) {
        Alert.alert(
          'Success',
          `${count} credential(s) generated successfully!\n\nPlease save these credentials securely:\n\n${response.credentials.map(c => `${c.uniqueId}: ${c.password}`).join('\n\n')}`,
          [{ text: 'OK' }]
        );
        setShowGenerateModal(false);
        setGenerateCount('1');
        await loadCredentials();
      } else {
        Alert.alert('Error', response.message || 'Failed to generate credentials');
      }
    } catch (error) {
      console.error('Generate credentials error:', error);
      Alert.alert('Error', error.message || 'Failed to generate credentials');
    } finally {
      setGenerating(false);
    }
  };

  const assignCredential = async () => {
    if (!selectedCredential || !assignUserId.trim()) {
      Alert.alert('Error', 'Please select a credential and enter a user ID');
      return;
    }

    setAssigning(true);
    try {
      const response = await hqService.assignCredential(selectedCredential.uniqueId, assignUserId.trim());
      if (response.success) {
        Alert.alert('Success', 'Credential assigned successfully!');
        setShowAssignModal(false);
        setAssignUserId('');
        setSelectedCredential(null);
        await loadCredentials();
      } else {
        Alert.alert('Error', response.message || 'Failed to assign credential');
      }
    } catch (error) {
      console.error('Assign credential error:', error);
      Alert.alert('Error', error.message || 'Failed to assign credential');
    } finally {
      setAssigning(false);
    }
  };

  const revokeCredential = async (credential) => {
    Alert.alert(
      'Revoke Credential',
      `Are you sure you want to revoke credential ${credential.uniqueId}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Revoke',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await hqService.revokeCredential(credential.uniqueId);
              if (response.success) {
                Alert.alert('Success', 'Credential revoked successfully!');
                await loadCredentials();
              } else {
                Alert.alert('Error', response.message || 'Failed to revoke credential');
              }
            } catch (error) {
              console.error('Revoke credential error:', error);
              Alert.alert('Error', error.message || 'Failed to revoke credential');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return '#00ff41';
      case 'assigned': return '#3498db';
      case 'revoked': return '#e74c3c';
      default: return '#888';
    }
  };

  const getStats = () => {
    const available = credentials.filter(c => c.status === 'available').length;
    const assigned = credentials.filter(c => c.status === 'assigned').length;
    const revoked = credentials.filter(c => c.status === 'revoked').length;
    return { available, assigned, revoked };
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00ff41" />
        <Text style={styles.loadingText}>[LOADING_HQ_DASHBOARD]</Text>
      </View>
    );
  }

  const stats = getStats();

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#00ff41" />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>HQ Dashboard</Text>
          <Text style={styles.headerSubtitle}>Credential Management</Text>
        </View>

        <TouchableOpacity
          style={styles.generateButton}
          onPress={() => setShowGenerateModal(true)}
        >
          <Ionicons name="add-circle" size={26} color="#00ff41" />
        </TouchableOpacity>
      </View>

      {/* STATS */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#00ff41' }]}>{stats.available}</Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#3498db' }]}>{stats.assigned}</Text>
          <Text style={styles.statLabel}>Assigned</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#e74c3c' }]}>{stats.revoked}</Text>
          <Text style={styles.statLabel}>Revoked</Text>
        </View>
      </View>

      {/* CREDENTIALS LIST */}
      <FlatList
        data={credentials}
        renderItem={({ item }) => (
          <View style={styles.credentialCard}>
            <View style={styles.credentialHeader}>
              <Text style={styles.credentialId}>{item.uniqueId}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20', borderColor: getStatusColor(item.status) }]}>
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
              </View>
            </View>

            {item.assignedTo && (
              <Text style={styles.assignedTo}>Assigned to: {item.assignedTo.name}</Text>
            )}

            <View style={styles.credentialActions}>
              {item.status === 'available' && (
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => {
                    setSelectedCredential(item);
                    setShowAssignModal(true);
                  }}
                >
                  <Text style={styles.actionButtonText}>Assign</Text>
                </TouchableOpacity>
              )}

              {item.status !== 'revoked' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.revokeButton]}
                  onPress={() => revokeCredential(item)}
                >
                  <Text style={styles.revokeButtonText}>Revoke</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: isTablet ? 20 : 10, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="key-outline" size={64} color="#00ff4140" />
            <Text style={styles.emptyText}>No credentials yet</Text>
            <Text style={styles.emptySubtext}>Generate your first credentials</Text>
          </View>
        }
      />

      {/* GENERATE MODAL */}
      <Modal
        visible={showGenerateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowGenerateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Generate Credentials</Text>

            <Text style={styles.modalLabel}>Number of credentials (1-50)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter count"
              placeholderTextColor="#888"
              keyboardType="numeric"
              value={generateCount}
              onChangeText={setGenerateCount}
              autoFocus={true}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowGenerateModal(false);
                  setGenerateCount('1');
                }}
                disabled={generating}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.generateButtonModal]}
                onPress={generateCredentials}
                disabled={generating}
              >
                {generating ? (
                  <ActivityIndicator size="small" color="#0a0a0a" />
                ) : (
                  <Text style={styles.generateButtonText}>Generate</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ASSIGN MODAL */}
      <Modal
        visible={showAssignModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAssignModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Assign Credential</Text>
            <Text style={styles.modalSubtitle}>
              Assigning: {selectedCredential?.uniqueId}
            </Text>

            <Text style={styles.modalLabel}>User ID</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter user ID"
              placeholderTextColor="#888"
              value={assignUserId}
              onChangeText={setAssignUserId}
              autoFocus={true}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAssignModal(false);
                  setAssignUserId('');
                  setSelectedCredential(null);
                }}
                disabled={assigning}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.assignButton]}
                onPress={assignCredential}
                disabled={assigning || !assignUserId.trim()}
              >
                {assigning ? (
                  <ActivityIndicator size="small" color="#0a0a0a" />
                ) : (
                  <Text style={styles.assignButtonText}>Assign</Text>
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
    backgroundColor: "#0a0a0a",
  },
  loadingText: {
    color: "#00ff41",
    marginTop: 15,
    letterSpacing: 2,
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
    flex: 1,
    marginLeft: 10,
  },
  headerTitle: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  headerSubtitle: {
    color: '#00ff41',
    fontSize: 12,
    fontWeight: '500',
  },
  generateButton: {
    padding: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: isTablet ? 20 : 15,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00ff4140',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#888',
    fontSize: 12,
    marginTop: 5,
  },
  credentialCard: {
    backgroundColor: '#1a1a1a',
    marginHorizontal: isTablet ? 20 : 10,
    marginBottom: 10,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00ff4130',
  },
  credentialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  credentialId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00ff41',
    letterSpacing: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  assignedTo: {
    color: '#888',
    fontSize: 12,
    marginBottom: 10,
  },
  credentialActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    backgroundColor: '#00ff41',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 4,
    flex: 1,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#0a0a0a',
    fontSize: 12,
    fontWeight: 'bold',
  },
  revokeButton: {
    backgroundColor: '#e74c3c',
  },
  revokeButtonText: {
    color: '#ffffff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
    marginBottom: 5,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#00ff41',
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
  generateButtonModal: {
    backgroundColor: '#00ff41',
  },
  generateButtonText: {
    color: '#0a0a0a',
    fontSize: 14,
    fontWeight: '600',
  },
  assignButton: {
    backgroundColor: '#3498db',
  },
  assignButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
