import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Image, TouchableOpacity, Modal, ScrollView, StyleSheet, Alert } from 'react-native';
import { auth, firestore } from '../firebase';
import CustomButton from '../src/components/CustomButton';

const ProfileScreen = () => {
  const [userData, setUserData] = useState({
    name: '',
    description: '',
    price: '',
    contact: '',
    placeName: '',
    location: '',
    profileImageUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);

  const avatarOptions = [
    require('../avatars/Avatar1.png'),
    require('../avatars/Avatar2.png'),
    require('../avatars/Avatar3.png'),
    require('../avatars/Avatar4.png'),
    require('../avatars/Avatar5.png'),
    require('../avatars/Avatar6.png'),
    require('../avatars/Avatar7.png'),
    require('../avatars/Avatar8.png'),
  ];

  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await firestore.collection('users').doc(user.uid).get();
        if (userDoc.exists) {
          const data = userDoc.data();
          setUserData(data);
          setRole(data.role);
        }
      }
      setLoading(false);
    };

    fetchUserData();
  }, []);

  const handleSave = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        if (role === 'placeOwner' && (!userData.placeName || !userData.location)) {
          Alert.alert('Error', 'Place Name and Location are required for Place Owners.');
          return;
        }

        const userDocRef = firestore.collection('users').doc(user.uid);
        const docSnapshot = await userDocRef.get();

        if (docSnapshot.exists) {
          await userDocRef.update(userData);
          Alert.alert('Success', 'Profile updated successfully!');
        } else {
          await userDocRef.set(userData);
          Alert.alert('Success', 'Profile created successfully!');
        }
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const selectAvatar = (avatar) => {
    setUserData({ ...userData, profileImageUrl: Image.resolveAssetSource(avatar).uri });
    setModalVisible(false);
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollViewContent}>
      <View style={styles.container}>
        <Text style={styles.header}>Profile Screen</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Image
            source={userData.profileImageUrl ? { uri: userData.profileImageUrl } : require('../avatars/default-avatar.png')}
            style={styles.profileImage}
          />
          <Text style={styles.text}>Select Avatar</Text>
        </TouchableOpacity>

        <Text style={styles.text}>Naziv:</Text>
        <TextInput
          style={styles.input}
          placeholder="Name"
          value={userData.name}
          onChangeText={(text) => setUserData({ ...userData, name: text })}
        />
        <Text style={styles.text}>Opis:</Text>
        <TextInput
          style={[styles.input, { textAlignVertical: 'top' }]}
          placeholder="Description"
          value={userData.description}
          onChangeText={(text) => setUserData({ ...userData, description: text })}
          multiline={true}
          numberOfLines={7} 
          maxLength={400}
        />
        <Text style={styles.text}>Cijena:</Text>
        <TextInput
          style={styles.input}
          placeholder="Price"
          value={userData.price}
          onChangeText={(text) => setUserData({ ...userData, price: text })}
        />
        <Text style={styles.text}>Kontakt:</Text>
        <TextInput
          style={styles.input}
          placeholder="Contact"
          value={userData.contact}
          onChangeText={(text) => setUserData({ ...userData, contact: text })}
        />

        {role === 'placeOwner' && (
          <>
            <Text style={styles.text}>Naziv objekta:</Text>
            <TextInput
              style={styles.input}
              placeholder="Place Name"
              value={userData.placeName}
              onChangeText={(text) => setUserData({ ...userData, placeName: text })}
            />
            <Text style={styles.text}>Lokacija:</Text>
            <TextInput
              style={styles.input}
              placeholder="Location"
              value={userData.location}
              onChangeText={(text) => setUserData({ ...userData, location: text })}
            />
          </>
        )}

        <CustomButton 
          title="Save changes" 
          onPress={handleSave} 
          loading={loading} 
        />

        <Modal visible={isModalVisible} animationType="slide" transparent={true}>
          <View style={styles.modalContainer}>
            <Text style={{ textAlign: 'center' }}>Select an Avatar</Text>
            <ScrollView contentContainerStyle={styles.avatarContainer}>
              {avatarOptions.map((avatar, index) => (
                <TouchableOpacity key={index} onPress={() => selectAvatar(avatar)}>
                  <Image source={avatar} style={styles.avatarOption} />
                </TouchableOpacity>
              ))}
            </ScrollView>
            <CustomButton 
              title="Close" 
              onPress={() => setModalVisible(false)} 
            />
          </View>
        </Modal>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollViewContent: {
    marginTop:40,
    flexGrow: 1,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  text: {
    alignSelf: 'flex-start',
    marginLeft: 15,
    marginBottom: 5,
    fontSize: 16,
  },
  input: {
    width: '90%',
    padding: 10,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginVertical: 20,
  },
  modalContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  avatarContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  avatarOption: {
    width: 80,
    height: 80,
    borderRadius: 40,
    margin: 10,
    justifyContent: "center",
  },
});

export default ProfileScreen;
