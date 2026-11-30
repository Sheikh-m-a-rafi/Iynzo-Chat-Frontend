import { styles } from '@/assets/styles/MessagesScreen.styles';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../constants/Colors';
import { Conversation, UserStory } from '../../../types';
import Storybar from '../../../components/StoryBar';
import StoryViewer from '../../../components/StoryViewer';
import ConvoItem from '../../../components/ConvoItem';
import { api, useApp } from '../../../context/AppContext';
import React from 'react';

export default function MessagesScreen() {

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedstory, setSelectedStory] = useState<UserStory | null>(null);
  const {setSelectedConversation, conversations, setConversations, selectedConversation} = useApp()

  const router = useRouter()

  const fetchConversations = async () => {
    setLoading(true);
    api.get<{success: boolean; conversations: Conversation[]}>("/api/messages/conversations").then(({data})=> {
      if(data.success) setConversations(data.conversations);
      setLoading(false)
    }).catch(()=> {
      setTimeout(fetchConversations, 1000)
    })
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const lowersearch = search.toLowerCase();
  const filtered = search ? conversations.filter(
    (c) => c.participant?.name.toLowerCase().includes(lowersearch) || 
     c.participant?.handle.toLowerCase().includes(lowersearch)
  ) : conversations;

  const openConvo = (c: Conversation) => {
    setSelectedConversation(c);
    router.push(`/chat/${c._id}`);
  }

  return (
  <SafeAreaView style={styles.safe} edges={['top']}>

    {/*Header*/}
    <View style={styles.header}>
      <Text style={styles.title}>Conversation</Text>
      <View style={styles.headerRight}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{conversations.length}</Text>
        </View>
      </View>

    </View>

    {/*Search*/}
    <View style={styles.searchRow}>
      <Ionicons name="search" size={16} color={Colors.outlineVariant} />
      <TextInput
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
        placeholder="Search conversations..."
        placeholderTextColor={Colors.outlineVariant}
      />
      {search.length > 0 && (
        <TouchableOpacity onPress={() => setSearch("")}>
          <Ionicons name="close-circle" size={16} color={Colors.outlineVariant} />
        </TouchableOpacity>
      )}
    </View>

    {/*Stories*/}
    <Storybar onViewStory={(us)=> setSelectedStory(us)}/>

      {selectedstory && <StoryViewer  userStory={selectedstory} onClose={()=> setSelectedStory(null)}/>}

    {/*Divider*/}

    <View style= {styles.divider}/>

    {/*Conversations List*/}

    {loading ? (
      <ActivityIndicator style={{marginTop : 40}} color={Colors.primary}/>
    ) : (
      <FlatList 
      data={filtered}
      keyExtractor={(c)=>c._id}
      contentContainerStyle={styles.listContent}
      renderItem={({item}) => <ConvoItem convo={item} selected={false} onPress={()=> openConvo(item)} />
    } ListEmptyComponent={
      <View style={styles.empty}>
        <Ionicons name="chatbubbles-outline" size={44} color={Colors.outlineVariant} />
        <Text style={styles.emptyTitle}>No conversations yet</Text>
        <Text style={styles.emptySubtitle}>Start a conversation by searching for a user or creating a new one.</Text>
      </View>
    }/>
    
    )}

   </SafeAreaView>
  )
}