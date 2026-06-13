import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SectionList, ActivityIndicator, StatusBar } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useContacts } from '../context/ContactsContext';
import ContactCard from '../components/ContactCard';
import SearchBar from '../components/SearchBar';
import FAB from '../components/FAB';
import { colors, spacing, typography } from '../constants/theme';

function groupByLetter(contacts) {
  const map = {};
  contacts.forEach(c => {
    const letter = (c.first_name?.[0] || c.last_name?.[0] || '#').toUpperCase();
    const key = /[A-Z]/.test(letter) ? letter : '#';
    if (!map[key]) map[key] = [];
    map[key].push(c);
  });
  return Object.keys(map)
    .sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)))
    .map(key => ({ title: key, data: map[key] }));
}

export default function ContactsListScreen({ navigation }) {
  const {
    filteredContacts,
    loading,
    searchQuery,
    setSearch,
    fetchContacts,
    fetchGroups,
    setSelectedGroup,
  } = useContacts();

  useEffect(() => {
    fetchContacts();
    fetchGroups();
  }, []);

  useFocusEffect(
    useCallback(() => {
      setSelectedGroup(null);
    }, [])
  );

  const sections = searchQuery
    ? [{ title: 'Résultats', data: filteredContacts }]
    : groupByLetter(filteredContacts);

  const renderItem = useCallback(({ item }) => (
    <ContactCard
      contact={item}
      onPress={() => navigation.navigate('ContactDetail', { contactId: item.id })}
    />
  ), [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.header}>
        <Text style={styles.title}>Contacts</Text>
        <Text style={styles.count}>{filteredContacts.length} contacts</Text>
      </View>
      <SearchBar value={searchQuery} onChangeText={setSearch} />
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ flex: 1 }} />
      ) : filteredContacts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            {searchQuery ? 'Aucun résultat' : 'Aucun contact\nAppuyez sur + pour en ajouter'}
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
          )}
          stickySectionHeadersEnabled
          contentContainerStyle={{ paddingBottom: 90 }}
        />
      )}
      <FAB onPress={() => navigation.navigate('ContactForm', {})} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg + 8,
    paddingBottom: 4,
  },
  title: { ...typography.h1, color: colors.text },
  count: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
  sectionHeader: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  sectionTitle: { ...typography.label, color: colors.primary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});