import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { firestore, auth, firebase } from '../firebase';

export default function ChatScreen() {
  const route = useRoute();
  const { chatId, chatPartnerId } = route.params;
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const currentUser = auth.currentUser;

  useEffect(() => {
    let unsubscribe;

    const fetchMessages = () => {
      if (chatId) {
        unsubscribe = firestore.collection('chats').doc(chatId).onSnapshot((doc) => {
          if (doc.exists) {
            setMessages(doc.data().messages || []);
          }
        });
      }
    };

    fetchMessages();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [chatId]);

  const handleSendMessage = async () => {
    if (newMessage.trim()) {
      const messageObj = {
        senderId: currentUser.uid,
        receiverId: chatPartnerId,
        message: newMessage,
      };

      try {

        await firestore.collection('chats').doc(chatId).update({
          messages: firebase.firestore.FieldValue.arrayUnion({
            ...messageObj,
            timestamp: firebase.firestore.Timestamp.now()
          }),
        });

        setNewMessage('');
      } catch (error) {
        console.error("Error sending message: ", error);
      }
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <FlatList
        data={messages}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={[styles.messageItem, item.senderId === currentUser.uid ? styles.sent : styles.received]}>
            <Text style={styles.messageText}>{item.message}</Text>
            <Text style={styles.timestampText}>
              {item.timestamp?.toDate().toLocaleTimeString() || 'Automatic message...'}  {}
            </Text>
          </View>
        )}
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={newMessage}
          onChangeText={setNewMessage}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffffff",
    marginTop: 40,
    flex: 1,
    padding: 10,
  },
  messageItem: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 5,
    maxWidth: '70%',
  },
  sent: {
    backgroundColor: '#D2E0FB',
    alignSelf: 'flex-end',
  },
  received: {
    backgroundColor: '#FEF9D9',
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 16,
  },
  timestampText: {
    fontSize: 10,
    color: 'gray',
    marginTop: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ccc',
  },
  input: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
  },
  sendButton: {
    backgroundColor: '#8EACCD',
    padding: 10,
    borderRadius: 8,
    marginLeft: 10,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});
