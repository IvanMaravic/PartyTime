import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image, Alert, TouchableOpacity  } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { firestore, auth, firebase } from '../firebase';
import CustomButton from '../src/components/CustomButton';
import { FontAwesome } from '@expo/vector-icons';
import { Audio } from 'expo-av';  

export default function UserProfileScreen() {
  const route = useRoute();
  const { userId } = route.params; 

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userLiked, setUserLiked] = useState(false);
  const [userDisliked, setUserDisliked] = useState(false);
  const [sound, setSound] = useState();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userDoc = await firestore.collection('users').doc(userId).get();
        if (userDoc.exists) {
          setUserData(userDoc.data());
        }
        const currentUser = auth.currentUser;
        if (currentUser) {
          setUserLiked(userDoc.data().likedBy?.includes(currentUser.uid) || false);
          setUserDisliked(userDoc.data().dislikedBy?.includes(currentUser.uid) || false);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching user data: ", error);
        setLoading(false);
      }
    };

    if (userId) {
      fetchUserData();
    }
  }, [userId]);

  async function playSound() {
    const { sound } = await Audio.Sound.createAsync(
      require('../audio/matchUp.mp3') 
    );
    setSound(sound);
    await sound.playAsync();
  }

  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const handleMatchUp = async () => {
    const currentUser = auth.currentUser;
  
    if (currentUser && userData) {
      try {
        const userADoc = await firestore.collection('users').doc(currentUser.uid).get();
        if (!userADoc.exists) {
          console.error("User document does not exist");
          return;
        }
  
        const userAData = userADoc.data();
        if (!userAData || !userAData.name) {
          console.error("Critical user data is missing: ", userAData);
          return;
        }
  
        const notification = {
          contact: currentUser.email,
          message: `${userAData.name} liked your work!\nGet in touch and start a party!`,
          timestamp: new Date().toISOString(),
        };
  
        await firestore.collection('users').doc(userId).update({
          notifications: firebase.firestore.FieldValue.arrayUnion(notification),
        });
  
        const chatSnapshot = await firestore.collection('chats')
          .where('users', 'array-contains', currentUser.uid)
          .get();
  
        let chatExists = false;
        let existingChatId = null;
  
        chatSnapshot.forEach((doc) => {
          const chatUsers = doc.data().users;
          if (chatUsers.includes(userId)) {
            chatExists = true;
            existingChatId = doc.id;
          }
        });
  
        if (!chatExists) {
          const chatRef = firestore.collection('chats').doc();
          await chatRef.set({
            users: [currentUser.uid, userId],
            messages: [{
              senderId: currentUser.uid,
              receiverId: userId,
              message: `Conversation started between ${userAData.name} and ${userData.name}.`
            }]
          });
  
          const messageRef = chatRef.collection('messages').doc();
          await messageRef.set({
            senderId: currentUser.uid,
            receiverId: userId,
            message: `Conversation started between ${userAData.name} and ${userData.name}.`,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
          });
  
        } else {
          console.log("Conversation already exists.");
        }
  
        Alert.alert('Success', 'You matched with this user!');
        playSound();
      } catch (error) {
        console.error("Error during the match-up process: ", error);
      }
    }
  };
  
  

  const handleLikeDislike = async (type) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !userData) return;
  
    const userDocRef = firestore.collection('users').doc(userId);
  
    try {
      await firestore.runTransaction(async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        if (!userDoc.exists) {
          throw new Error("User document does not exist");
        }
  
        const data = userDoc.data();
        const userUid = currentUser.uid;
  
        if (type === 'like') {
          if (userDisliked) {
            transaction.update(userDocRef, {
              dislikes: firebase.firestore.FieldValue.increment(-1),
              dislikedBy: firebase.firestore.FieldValue.arrayRemove(userUid),
            });
            setUserDisliked(false);
          }
          if (!userLiked) {
            transaction.update(userDocRef, {
              likes: firebase.firestore.FieldValue.increment(1),
              likedBy: firebase.firestore.FieldValue.arrayUnion(userUid),
            });
            setUserLiked(true);
          }
        } else if (type === 'dislike') {
          if (userLiked) {
            transaction.update(userDocRef, {
              likes: firebase.firestore.FieldValue.increment(-1),
              likedBy: firebase.firestore.FieldValue.arrayRemove(userUid),
            });
            setUserLiked(false);
          }
          if (!userDisliked) {
            transaction.update(userDocRef, {
              dislikes: firebase.firestore.FieldValue.increment(1),
              dislikedBy: firebase.firestore.FieldValue.arrayUnion(userUid),
            });
            setUserDisliked(true);
          }
        }
      });
    } catch (error) {
      console.error("Error handling like/dislike: ", error);
    }
  };
  
  
  

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (!userData) {
    return (
      <View style={styles.container}>
        <Text>User data not found</Text>
      </View>
    );
  }

  const roleIcon = userData.role === 'placeOwner' 
    ? require('../slike/clubIcon.png') 
    : require('../slike/micIcon.png');

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Image 
          source={userData.profileImageUrl ? { uri: userData.profileImageUrl } : require('../avatars/default-avatar.png')}
          style={styles.profileImage}
        />
        <Text style={styles.header}>{userData.name}</Text>
      </View>

      <Image 
        source={roleIcon}
        style={styles.roleIcon}
      />

      {userData.role === 'placeOwner' && (
        <>
          <Text style={styles.label}>Place Name: {userData.placeName || 'No place name provided'}</Text>
          <Text style={styles.label}>Location: {userData.location || 'No location provided'}</Text>
        </>
      )}

      <Text style={styles.label}>Role: {userData.role}</Text>
      <Text style={styles.label}>Description:</Text>
      <Text style={styles.text}>{userData.description || 'No description provided'}</Text>
      <Text style={styles.label}>Price: {userData.price || 'No price available'}</Text>
      <Text style={styles.label}>Contact: {userData.contact || 'No contact provided'}</Text>

      <View style={styles.ratingContainer}>
        <TouchableOpacity onPress={() => handleLikeDislike('like')} style={styles.ratingButton}>
          <FontAwesome name="thumbs-up" size={24} color={userLiked ? 'blue' : 'gray'} />
          <Text style={styles.ratingText}>{userData.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleLikeDislike('dislike')} style={styles.ratingButton}>
          <FontAwesome name="thumbs-down" size={24} color={userDisliked ? 'blue' : 'gray'} />
          <Text style={styles.ratingText}>{userData.dislikes}</Text>
        </TouchableOpacity>
      </View>
      <CustomButton 
        title="Match up!" 
        onPress={handleMatchUp} 
        loading={loading} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    paddingTop: 45,
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f8f8',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 20,
  },
  header: {
    fontSize: 24,
    color: '#333',
  },
  label: {
    fontSize: 18,
    marginTop: 10,
    color: '#555',
  },
  text: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  roleIcon: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    width: '100%',
  },
  ratingButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 18,
    marginLeft: 5,
  },
});
