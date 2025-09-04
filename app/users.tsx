import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { firestore, auth } from '../firebase'; 
import CustomButton from '../src/components/CustomButton'; 

export default function UsersScreen() {
  const [users, setUsers] = useState([]);
  const [category, setCategory] = useState('performer'); 
  const [searchText, setSearchText] = useState(''); 
  const [isSearchVisible, setIsSearchVisible] = useState(false); 
  const [currentUser, setCurrentUser] = useState(null);

  const router = useRouter(); 

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = firestore
      .collection('users')
      .where('role', '==', category)
      .onSnapshot(snapshot => {
        const usersList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(usersList);
      });
    return unsubscribe;
  }, [category]);

  const filteredUsers = users
    .filter(user => user.id !== currentUser?.uid)
    .filter(user => 
      user.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchText.toLowerCase())
    );

  return (
    <View style={styles.container}>
      <View style={styles.buttonContainer}>
        <CustomButton 
          title="Zabavljači" 
          onPress={() => setCategory('performer')} 
        />
        <CustomButton 
          title="Iznajmljivači" 
          onPress={() => setCategory('placeOwner')} 
        />
      </View>

      {isSearchVisible && (
        <TextInput
          style={styles.searchInput}
          placeholder="Pretraži korisnike"
          value={searchText}
          onChangeText={setSearchText}
        />
      )}

      <FlatList
        data={filteredUsers}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.userItem} 
            onPress={() => router.push({
              pathname: '/user',
              params: { userId: item.id }, 
            })}> 
            <Text style={styles.userText}>{item.name || item.email}</Text>
            <Text style={styles.roleText}>{item.role}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity 
        style={styles.searchButton} 
        onPress={() => setIsSearchVisible(!isSearchVisible)}
      >
        <Image 
          source={require('../slike/magnifierIcon.png')} 
          style={styles.searchIcon} 
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    paddingTop: 55
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  searchInput: {
    padding: 10,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
  },
  userItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  userText: {
    fontSize: 18,
  },
  roleText: {
    fontSize: 14,
    color: 'gray',
  },
  searchButton: {
    position: 'absolute',
    bottom: 40,
    right: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 10,
    borderRadius: 50,
  },
  searchIcon: {
    width: 24,
    height: 24,
    tintColor: '#fff',
  },
});
