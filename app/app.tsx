import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { auth, firestore } from '../firebase';

const AppScreen = () => {
  const [user, setUser] = useState(null);
  const router = useRouter(); 

  useEffect(() => {
    const fetchUserData = async () => {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const userDoc = await firestore.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
          setUser({
            email: currentUser.email,
            role: userDoc.data().role,
          });
        }
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      router.replace('/'); 
    } catch (error) {
      alert(error.message);
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome {user.email}</Text>
        <Text style={styles.roleText}>{user.role}</Text>
      </View>

      <View style={styles.gridContainer}>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => router.push('/profile')} style={styles.gridItem}>
            <ImageBackground source={require('../slike/profile.jpg')} style={styles.imageBackground}>
              <View style={styles.overlay}>
                <Text style={styles.overlayText}>Profile</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/users')} style={styles.gridItem}>
            <ImageBackground source={require('../slike/users.jpg')} style={styles.imageBackground}>
              <View style={styles.overlay}>
                <Text style={styles.overlayText}>Users</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        </View>

        <View style={styles.row}>
          <TouchableOpacity onPress={() => router.push('/match')} style={styles.gridItem}>
            <ImageBackground source={require('../slike/match.jpg')} style={styles.imageBackground}>
              <View style={styles.overlay}>
                <Text style={styles.overlayText}>Match</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/messenger')} style={styles.gridItem}>
            <ImageBackground source={require('../slike/messenger.jpg')} style={styles.imageBackground}>
              <View style={styles.overlay}>
                <Text style={styles.overlayText}>Messenger</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          style={styles.logoutButton}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    top: 40,
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  logoutButton: {
    position: 'absolute',
    bottom: 60, 
    right: 20, 
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 5,
    elevation: 3,
  },
  logoutButtonText: {
    color: '#000000',
    fontSize: 16,
  },
  header: {
    padding: 20,
    top: 60,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  roleText: {
    fontSize: 14,
    color: '#888',
  },
  gridContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  gridItem: {
    flex: 1,
    margin: 5,
    height: width / 2 - 20,
  },
  imageBackground: {
    flex: 1,
    justifyContent: 'center',
    borderRadius: 10,
    overflow: 'hidden',
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  overlayText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default AppScreen;
