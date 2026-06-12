import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../components/Avatar';
import { useContacts } from '../context/ContactsContext';
import { colors, spacing, typography } from '../constants/theme';

function ActionButton({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
      <View style={styles.actionIcon}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={20} color={colors.textSecondary} style={{ marginRight: spacing.md }} />
      <View style={{ flex: 1 }}>
        <Text style={styles.infoValue}>{value}</Text>
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
    </View>
  );
}

export default function ContactDetailScreen({ route, navigation }) {
  const { contactId } = route.params;
  const { contacts, deleteContact } = useContacts();
  const contact = useMemo(() => contacts.find(c => c.id === contactId), [contacts, contactId]);

  if (!contact) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.textSecondary }}>Contact introuvable</Text>
      </View>
    );
  }

  const fullName = `${contact.first_name || ''} ${contact.last_name || ''}`.trim();
  const groups = contact.contact_groups?.map(cg => cg.groups).filter(Boolean) || [];

  const handleDelete = () => {
    Alert.alert('Supprimer', `Supprimer ${fullName} ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteContact(contact.id); navigation.goBack(); } },
    ]);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.hero}>
        <Avatar contact={contact} size={96} />
        <Text style={styles.name}>{fullName || 'Sans nom'}</Text>
        {contact.company ? <Text style={styles.company}>{contact.company}</Text> : null}
      </View>

      <View style={styles.actions}>
        {contact.phone && <ActionButton icon="call" label="Appeler" onPress={() => Linking.openURL(`tel:${contact.phone}`)} />}
        {contact.phone && <ActionButton icon="chatbubble" label="SMS" onPress={() => Linking.openURL(`sms:${contact.phone}`)} />}
        {contact.email && <ActionButton icon="mail" label="E-mail" onPress={() => Linking.openURL(`mailto:${contact.email}`)} />}
      </View>

      <View style={styles.card}>
        {contact.phone  && <InfoRow icon="call-outline"            label="Mobile"  value={contact.phone} />}
        {contact.phone2 && <InfoRow icon="call-outline"            label="Autre"   value={contact.phone2} />}
        {contact.email  && <InfoRow icon="mail-outline"            label="E-mail"  value={contact.email} />}
        {contact.address && <InfoRow icon="location-outline"       label="Adresse" value={contact.address} />}
        {contact.notes  && <InfoRow icon="document-text-outline"   label="Notes"   value={contact.notes} />}
      </View>

      {groups.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Groupes</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: spacing.md, paddingBottom: spacing.md }}>
            {groups.map(g => (
              <View key={g.id} style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16, backgroundColor: g.color + '33' }}>
                <Text style={{ color: g.color, fontSize: 14, fontWeight: '500' }}>{g.name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xl, marginTop: spacing.md }}>
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm }}
          onPress={() => navigation.navigate('ContactForm', { contactId: contact.id })}
        >
          <Ionicons name="pencil" size={18} color={colors.primary} />
          <Text style={{ color: colors.primary, fontSize: 16 }}>Modifier</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm }}
          onPress={handleDelete}
        >
          <Ionicons name="trash-outline" size={18} color={colors.error} />
          <Text style={{ color: colors.error, fontSize: 16 }}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: spacing.xl, paddingBottom: spacing.lg },
  name: { ...typography.h2, color: colors.text, marginTop: spacing.md, textAlign: 'center' },
  company: { ...typography.body, color: colors.textSecondary, marginTop: 4 },
  actions: {
    flexDirection: 'row', justifyContent: 'center', gap: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border, marginHorizontal: spacing.md, marginBottom: spacing.md,
  },
  actionBtn: { alignItems: 'center', gap: 6 },
  actionIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary + '22', alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 12, color: colors.textSecondary },
  card: { backgroundColor: colors.surface, borderRadius: 12, marginHorizontal: spacing.md, marginBottom: spacing.md, overflow: 'hidden' },
  cardTitle: { fontSize: 11, fontWeight: '500', color: colors.textSecondary, padding: spacing.md, paddingBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  infoValue: { ...typography.body, color: colors.text },
  infoLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});