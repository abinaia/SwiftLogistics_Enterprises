import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const ManifestScreen = ({ navigation }) => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchManifest();
  }, []);

  const fetchManifest = async () => {
    try {
      setLoading(true);
      // Mock data for demonstration
      const mockDeliveries = [
        {
          id: 1,
          orderId: 'ORD-001',
          customerName: 'John Doe',
          address: '123 Main St, Colombo 03',
          phone: '+94771234567',
          status: 'pending',
          priority: 'normal',
          timeWindow: '10:00 AM - 2:00 PM'
        },
        {
          id: 2,
          orderId: 'ORD-002',
          customerName: 'Jane Smith',
          address: '456 Galle Rd, Colombo 06',
          phone: '+94771234568',
          status: 'pending',
          priority: 'urgent',
          timeWindow: '9:00 AM - 12:00 PM'
        }
      ];
      
      setDeliveries(mockDeliveries);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch delivery manifest');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchManifest();
  };

  const renderDeliveryItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.deliveryCard,
        item.priority === 'urgent' && styles.urgentCard
      ]}
      onPress={() => navigation.navigate('Delivery', { delivery: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>Order #{item.orderId}</Text>
        <Text style={[
          styles.status,
          item.status === 'pending' ? styles.statusPending :
          item.status === 'in_progress' ? styles.statusInProgress :
          styles.statusCompleted
        ]}>
          {item.status.replace('_', ' ').toUpperCase()}
        </Text>
      </View>
      
      <Text style={styles.customerName}>{item.customerName}</Text>
      <Text style={styles.address}>{item.address}</Text>
      <Text style={styles.timeWindow}>⏰ {item.timeWindow}</Text>
      
      {item.priority === 'urgent' && (
        <Text style={styles.priorityBadge}>🚨 URGENT</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome, {user?.firstName}</Text>
        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Today's Deliveries</Text>
        <Text style={styles.summaryCount}>{deliveries.length} packages</Text>
      </View>

      <TouchableOpacity
        style={styles.routeButton}
        onPress={() => navigation.navigate('Route', { deliveries })}
      >
        <Text style={styles.routeButtonText}>📍 View Route Map</Text>
      </TouchableOpacity>

      <FlatList
        data={deliveries}
        renderItem={renderDeliveryItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    elevation: 2,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e74c3c',
    borderRadius: 6,
  },
  logoutText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  summary: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  summaryTitle: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  summaryCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  routeButton: {
    backgroundColor: '#27ae60',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  routeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  deliveryCard: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    elevation: 2,
  },
  urgentCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#e74c3c',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusPending: {
    backgroundColor: '#f39c12',
    color: 'white',
  },
  statusInProgress: {
    backgroundColor: '#3498db',
    color: 'white',
  },
  statusCompleted: {
    backgroundColor: '#27ae60',
    color: 'white',
  },
  customerName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#34495e',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 8,
  },
  timeWindow: {
    fontSize: 14,
    color: '#95a5a6',
  },
  priorityBadge: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e74c3c',
    marginTop: 8,
  },
});

export default ManifestScreen;
