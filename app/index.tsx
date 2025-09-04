import React from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function IndexScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../slike/HomeScreenBackground.png')}
        style={styles.imageBackground}
      />
      <Text style={styles.title}>PartyTime</Text>
      <Text style={styles.text}>Pronadji, organiziraj, zabavi se.</Text>
      <View style={styles.textContainer}> 
        <TouchableOpacity onPress={() => router.push('/login')}>
          <Text style={styles.text1}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/register')}>
          <Text style={styles.text1}>Register</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    backgroundColor: '#211F20',
  },
  imageBackground: {
    ...StyleSheet.absoluteFillObject,  
    zIndex: -1,                        
  },
  title: {
    paddingTop:40,
    fontSize: 44,
    paddingBottom: 20,
    textAlign: 'center',
    color: '#FCFBFE',
  },
  text: {
    fontSize: 24,
    paddingBottom: 20,
    textAlign: 'center',
    color: '#FCFBFE',
  },
  textContainer: {
    marginBottom: 50,
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  text1: {
    fontSize: 35,
    paddingBottom: 20,
    textAlign: 'center',
    color: '#8e939c',
  },
});
