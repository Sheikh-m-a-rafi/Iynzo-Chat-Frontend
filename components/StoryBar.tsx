import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native'
import React, { useEffect, useState } from 'react'
import { styles } from '@/assets/styles/StoriesBar.styles'
import { UserStory } from '../types';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import * as ImagePicker from 'expo-image-picker';
import Avatar from './Avatar';
import { api, useApp } from '../context/AppContext';

interface StorybarProps {
    onViewStory: (us: UserStory) => void
}

export default function Storybar({onViewStory} : StorybarProps) {

    const [uploading, setUploading] = useState(false)
    const { userStories, fetchStories } = useApp()

    useEffect(()=> {
        fetchStories()
    },[fetchStories])

    const pickAndUpload = async () => {
        const {status} = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if(status !== 'granted'){
            Alert.alert("Permission Denied", "Allow access to your photos to upload stories.")
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images" , "videos"],
            quality: 0.8,
        })

        if(result.canceled || !result.assets[0]) return;

        const asset = result.assets[0];
        const formData = new FormData();
        formData.append("file", {
            uri: asset.uri,
            type: asset.mimeType || "image/jpeg",
            name: asset.fileName || "story.jpg",
        } as any);

        setUploading(true)
        try {
            const {data} = await api.post("/api/stories", formData, {
                headers: {"Content-Type": "multipart/form-data" }
            })

            if(data.success) fetchStories()

        } catch (error: any) {
            Alert.alert("Error", "Failed to post story");
            console.log(error);
        } finally {
            setUploading(false)
        }

    }
        

  return (
   <FlatList
   horizontal
   showsHorizontalScrollIndicator={false}
   contentContainerStyle={styles.container}
   data={[{ addsStory: true }, ...userStories] as any[]}
   keyExtractor={(item, i) => (item.addsStory ? "add" : item.user._id || String(i))}
   renderItem={({ item }) => {
    if (item.addsStory) {
       return (
        <TouchableOpacity style={styles.storyItem} onPress={pickAndUpload} disabled={uploading}>
            <View style={[styles.addCircle]}>
                <Ionicons name={uploading ? "hourglass" : "add"} size={24} color={Colors.onSurfaceVariant} />
            </View>
            <Text style={styles.label}>
                Your Story
            </Text>
        </TouchableOpacity>
       ) 
    }

    const us = item as UserStory;
    return(
        <TouchableOpacity style={styles.storyItem} onPress={()=> onViewStory(us)}>
            <View style ={styles.storyRing}>
                <Avatar name={us.user.name} src={us.user.avatar} size={52}/>
            </View>
            <Text style ={styles.label} numberOfLines={1}>
                {us.user.name.split(" ")[0]}
            </Text>
        </TouchableOpacity>
    )

   }}/>
    
  )
}