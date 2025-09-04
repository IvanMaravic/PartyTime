import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { firebase, firestore, auth } from '../firebase';

export default function MatchScreen() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchNotifications = async () => {
      const currentUser = auth.currentUser;

      if (currentUser) {
        const userDoc = await firestore.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
          const userData = userDoc.data();
          setNotifications(userData.notifications || []);
        }
      }
      setLoading(false);
    };

    fetchNotifications();
  }, []);

  const handleNavigateToProfile = async (contactEmail) => {
    if (!contactEmail) {
        Alert.alert('Info', 'Nema dostupnih podataka za ovaj match.');
        return;
    }

    try {
        console.log('Contact Email:', contactEmail);

        const querySnapshot = await firestore.collection('users').where('email', '==', contactEmail).get();

        if (!querySnapshot.empty) {
            querySnapshot.forEach(doc => {
                console.log('Document found with ID:', doc.id, 'Data:', doc.data());
            });

            const matchedUserDoc = querySnapshot.docs[0];
            const userId = matchedUserDoc.id;

            console.log('Matched User ID:', userId);

            router.push({
                pathname: '/user',
                params: { userId: userId },
            });
        } else {
            console.log('No document found with the provided email.');
            Alert.alert('Greška', 'Korisnički profil nije pronađen.');
        }
    } catch (error) {
        console.error('Greška pri dohvaćanju profila:', error);
        Alert.alert('Greška', 'Došlo je do problema pri dohvaćanju profila.');
    }
};




  const handleDeleteNotification = async (notification) => {
    const currentUser = auth.currentUser;
    const userRef = firestore.collection('users').doc(currentUser.uid);
    
    await userRef.update({
      notifications: firebase.firestore.FieldValue.arrayRemove(notification),
    });

    setNotifications((prevNotifications) => 
      prevNotifications.filter((notif) => notif !== notification)
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Učitavanje notifikacija...</Text>
      </View>
    );
  }

  if (notifications.length === 0) {
    return (
      <View style={styles.container1}>
        <Text>Trenutno nemate nikakvih novih match-eva.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={notifications}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.notificationItem} 
            onPress={() => handleNavigateToProfile(item.contact)} 
          >
            <View>
              <Text style={styles.notificationText}>
                {item.message}
              </Text>
              <Text style={styles.timestampText}>
                {new Date(item.timestamp).toLocaleString()}
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleDeleteNotification(item)}>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </View>
  );
  
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    flex: 1,
    padding: 10,
    backgroundColor: '#f8f8f8',
  },
  notificationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  notificationText: {
    fontSize: 16,
    color: '#333',
  },
  deleteText: {
    color: 'red',
  },
  container1: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
