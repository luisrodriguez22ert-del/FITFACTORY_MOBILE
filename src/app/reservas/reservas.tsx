import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View,
  TouchableOpacity, 
  SafeAreaView,
  ImageBackground 
} from 'react-native';
import { useRouter } from 'expo-router';
import { SwipeButton } from 'react-native-expo-swipe-button';
import { MaterialIcons } from '@expo/vector-icons';
export default function HomeScreen() {
  const router = useRouter();

  return (
    <ImageBackground 
      source={require("../../app/img/portada.jpg")} 
      style={styles.background}
      resizeMode="cover">
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>FITFACTORY CLUB</Text>
          <Text style={styles.subtitle}>Reservas tus clases grupales y entrenamientos en segundos</Text>
        </View>
        <SwipeButton
           Icon={<MaterialIcons name="keyboard-arrow-right" size={50} color="black" />}
           onComplete={() => router.push('/reservas/horario')}
           containerStyle={ {backgroundColor: 'rgba(255, 255, 255, 0.3)'}}
           titleStyle={{color:'white', fontSize:20}}
           title="Comenzar a reservar"
           circleBackgroundColor='white'
           circleSize={55}
           borderRadius={180}
         />
      </SafeAreaView>
    </ImageBackground> 
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    overflow:'hidden',
    marginTop: 90
  },
  content: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: 28,
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#f5eeee',
    textAlign: 'left',
    paddingRight:200
  },
  subtitle: {
    fontSize: 17,
    color: '#fdfdfd',
    textAlign: 'left',
    marginBottom: 10,
    marginTop: 15,
    paddingRight:200
  },
});