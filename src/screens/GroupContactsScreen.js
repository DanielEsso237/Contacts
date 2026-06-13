import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  StatusBar, TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useContacts } from '../context/ContactsContext';
import ContactCard from '../components/ContactCard';
import FAB from '../components/FAB';
import { colors, spacing, typography } from '../constants/theme';

export default function GroupContactsScreen({ route, navigation }) {
  const { groupId, groupName, groupColor } = route.params;
  const { contacts } = useContacts();

  const groupContacts = contacts.filter(c =>
    c.contact_groups?.some(cg => cg.group_id === groupId)
  );

  const renderItem = useCallback(({ item }) => (
    <ContactCard
      contact={item}
      showPhone
      onPress={() => navigation.navigate('ContactDetail', { contactId: item.id })}
    />
  ), [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.titleWrap}>
          <View style={[styles.colorDot, { backgroundColor: groupColor }]} />
          <Text style={styles.title}>{groupName}</Text>
        </View>
      </View>

      <Text style={styles.count}>{groupContacts.length} contact{groupContacts.length > 1 ? 's' : ''}</Text>

      {groupContacts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Aucun contact dans ce groupe{'\n'}
            Modifiez un contact pour l'ajouter
          </Text>
        </View>
      ) : (
        <FlatList
          data={groupContacts}
          keyExtractor={item => item.id}
          renderItem={renderItem}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg + 8,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  backBtn: { padding: 4 },
  titleWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  colorDot: { width: 14, height: 14, borderRadius: 7 },
  title: { ...typography.h2, color: colors.text },
  count: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    paddingHorizontal: spacing.md + 28 + spacing.md,
    marginBottom: spacing.sm,
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});