import React from 'react';
import { View, Text, FlatList } from 'react-native';
import { useContacts } from '../context/ContactsContext';
import ContactCard from '../components/ContactCard';
import { colors, typography } from '../constants/theme';

export default function FavoritesScreen({ navigation }) {
  const { contacts } = useContacts();
  const favorites = contacts.filter(c => c.is_favorite);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={favorites}
        keyExtractor={c => c.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <Text style={{ color: colors.textSecondary, textAlign: 'center', fontSize: 16 }}>
              Aucun favori{'\n'}
              Ouvrez un contact et appuyez sur ☆
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ContactCard
            contact={item}
            showPhone
            onPress={() => navigation.navigate('ContactDetail', { contactId: item.id })}
          />
        )}
      />
    </View>
  );
}