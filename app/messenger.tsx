import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { firestore, auth } from '../firebase';

export default function MessengerScreen() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const currentUser = auth.currentUser;

  useEffect(() => {
    let unsubscribe;

    const fetchChats = () => {
      if (currentUser) {
        unsubscribe = firestore.collection('chats')
          .where('users', 'array-contains', currentUser.uid)
          .onSnapshot(async (snapshot) => {
            const chatList = await Promise.all(
              snapshot.docs.map(async (doc) => {
                const chatData = doc.data();
                const chatPartnerId = chatData.users.find((id) => id !== currentUser.uid);
                
                const userDoc = await firestore.collection('users').doc(chatPartnerId).get();
                const chatPartnerName = userDoc.exists ? userDoc.data().name : 'Unknown User';

                const lastMessageTimestamp = chatData.messages.length > 0 
                  ? chatData.messages[chatData.messages.length - 1].timestamp 
                  : null;

                return {
                  id: doc.id,
                  ...chatData,
                  chatPartnerId,
                  chatPartnerName,
                  lastMessageTimestamp,
                };
              })
            );

            const sortedChats = chatList.sort((a, b) => {
              if (a.lastMessageTimestamp && b.lastMessageTimestamp) {
                return b.lastMessageTimestamp.toDate() - a.lastMessageTimestamp.toDate();
              }
              return 0;
            });

            setChats(sortedChats);
            setLoading(false);
          });
      }
    };

    fetchChats();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [currentUser]);

  const getLastMessage = (messages) => {
    return messages.length > 0 ? messages[messages.length - 1].message : "No messages yet";
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading chats...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          return (
            <TouchableOpacity 
              style={styles.chatItem} 
              onPress={() => router.push({ pathname: '/chats', params: { chatId: item.id, chatPartnerId: item.chatPartnerId } })}
            >
              <Text style={styles.chatPartner}>{item.chatPartnerName}</Text> 
              <Text style={styles.lastMessage}>{getLastMessage(item.messages)}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 40,
    paddingBottom: 30,
    flex: 1,
    padding: 10,
  },
  chatItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  chatPartner: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  lastMessage: {
    fontSize: 14,
    color: 'gray',
  },
});
