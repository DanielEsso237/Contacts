import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Alert, Linking, Modal, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../components/Avatar';
import { useContacts } from '../context/ContactsContext';
import { supabase } from '../services/supabase';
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
  const { contacts, groups, deleteContact, updateContact, fetchContacts } = useContacts();
  const [groupModalVisible, setGroupModalVisible] = useState(false);
  const [updatingGroup, setUpdatingGroup] = useState(false);

  const contact = useMemo(
    () => contacts.find(c => c.id === contactId),
    [contacts, contactId]
  );

  if (!contact) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.textSecondary }}>Contact introuvable</Text>
      </View>
    );
  }

  const fullName = `${contact.first_name || ''} ${contact.last_name || ''}`.trim();
  const contactGroups = contact.contact_groups?.map(cg => cg.groups).filter(Boolean) || [];
  const contactGroupIds = contact.contact_groups?.map(cg => cg.group_id) || [];

  const handleToggleFavorite = async () => {
    await updateContact(contact.id, { is_favorite: !contact.is_favorite });
  };

  const handleToggleGroup = async (groupId) => {
    if (updatingGroup) return;
    setUpdatingGroup(true);
    try {
      const already = contactGroupIds.includes(groupId);
      const newGroupIds = already
        ? contactGroupIds.filter(id => id !== groupId)
        : [...contactGroupIds, groupId];

      await supabase.from('contact_groups').delete().eq('contact_id', contact.id);
      if (newGroupIds.length > 0) {
        await supabase.from('contact_groups').insert(
          newGroupIds.map(gid => ({ contact_id: contact.id, group_id: gid }))
        );
      }
      await fetchContacts();
    } catch (err) {
      Alert.alert('Erreur', err.message);
    } finally {
      setUpdatingGroup(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Supprimer', `Supprimer ${fullName} ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          await deleteContact(contact.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Hero */}
      <View style={styles.hero}>
        <Avatar contact={contact} size={96} />
        <Text style={styles.name}>{fullName || 'Sans nom'}</Text>
        {contact.company
          ? <Text style={styles.company}>{contact.company}</Text>
          : null
        }
        <TouchableOpacity style={styles.favoriteBtn} onPress={handleToggleFavorite}>
          <Ionicons
            name={contact.is_favorite ? 'star' : 'star-outline'}
            size={22}
            color={contact.is_favorite ? '#ffa726' : colors.textSecondary}
          />
          <Text style={[styles.favoriteText, contact.is_favorite && { color: '#ffa726' }]}>
            {contact.is_favorite ? 'Favori' : 'Ajouter aux favoris'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Actions rapides */}
      <View style={styles.actions}>
        {contact.phone && (
          <ActionButton icon="call" label="Appeler" onPress={() => Linking.openURL(`tel:${contact.phone}`)} />
        )}
        {contact.phone && (
          <ActionButton icon="chatbubble" label="SMS" onPress={() => Linking.openURL(`sms:${contact.phone}`)} />
        )}
        {contact.email && (
          <ActionButton icon="mail" label="E-mail" onPress={() => Linking.openURL(`mailto:${contact.email}`)} />
        )}
      </View>

      {/* Détails */}
      <View style={styles.card}>
        {contact.phone   && <InfoRow icon="call-outline"          label="Mobile"  value={contact.phone} />}
        {contact.phone2  && <InfoRow icon="call-outline"          label="Autre"   value={contact.phone2} />}
        {contact.email   && <InfoRow icon="mail-outline"          label="E-mail"  value={contact.email} />}
        {contact.address && <InfoRow icon="location-outline"      label="Adresse" value={contact.address} />}
        {contact.notes   && <InfoRow icon="document-text-outline" label="Notes"   value={contact.notes} />}
      </View>

      {/* Groupes */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Groupes</Text>
          <TouchableOpacity style={styles.addGroupBtn} onPress={() => setGroupModalVisible(true)}>
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={styles.addGroupText}>Gérer</Text>
          </TouchableOpacity>
        </View>

        {contactGroups.length === 0 ? (
          <TouchableOpacity style={styles.noGroupRow} onPress={() => setGroupModalVisible(true)}>
            <Ionicons name="folder-outline" size={18} color={colors.textDisabled} />
            <Text style={styles.noGroupText}>Aucun groupe — appuyez pour en ajouter</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.groupTags}>
            {contactGroups.map(g => (
              <View key={g.id} style={[styles.tag, { backgroundColor: g.color + '33' }]}>
                <Text style={[styles.tagText, { color: g.color }]}>{g.name}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Modifier / Supprimer */}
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

      {/* Modal groupes */}
      <Modal
        visible={groupModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setGroupModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setGroupModalVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Groupes</Text>
              <TouchableOpacity onPress={() => setGroupModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {groups.length === 0 ? (
              <View style={{ paddingVertical: spacing.xl, alignItems: 'center' }}>
                <Text style={{ color: colors.textSecondary }}>Aucun groupe créé</Text>
              </View>
            ) : (
              <FlatList
                data={groups}
                keyExtractor={g => g.id}
                scrollEnabled={false}
                renderItem={({ item }) => {
                  const isIn = contactGroupIds.includes(item.id);
                  return (
                    <TouchableOpacity
                      style={styles.groupRow}
                      onPress={() => handleToggleGroup(item.id)}
                      disabled={updatingGroup}
                    >
                      <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                      <Text style={styles.groupName}>{item.name}</Text>
                      <Ionicons
                        name={isIn ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={isIn ? colors.primary : colors.textDisabled}
                      />
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: spacing.xl, paddingBottom: spacing.lg },
  name: { ...typography.h2, color: colors.text, marginTop: spacing.md, textAlign: 'center' },
  company: { ...typography.body, color: colors.textSecondary, marginTop: 4 },
  favoriteBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: colors.border,
  },
  favoriteText: { fontSize: 14, color: colors.textSecondary },
  actions: {
    flexDirection: 'row', justifyContent: 'center', gap: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    marginHorizontal: spacing.md, marginBottom: spacing.md,
  },
  actionBtn: { alignItems: 'center', gap: 6 },
  actionIcon: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.primary + '22',
    alignItems: 'center', justifyContent: 'center',
  },
  actionLabel: { fontSize: 12, color: colors.textSecondary },
  card: {
    backgroundColor: colors.surface, borderRadius: 12,
    marginHorizontal: spacing.md, marginBottom: spacing.md, overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  cardTitle: {
    fontSize: 11, fontWeight: '500', color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  addGroupBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addGroupText: { fontSize: 14, color: colors.primary },
  noGroupRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
  },
  noGroupText: { fontSize: 14, color: colors.textDisabled },
  groupTags: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    paddingHorizontal: spacing.md, paddingBottom: spacing.md,
  },
  tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
  tagText: { fontSize: 14, fontWeight: '500' },
  infoRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  infoValue: { ...typography.body, color: colors.text },
  infoLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  overlay: {
    flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingTop: spacing.lg, paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, marginBottom: spacing.md,
  },
  modalTitle: { ...typography.h3, color: colors.text },
  groupRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  colorDot: { width: 16, height: 16, borderRadius: 8, marginRight: spacing.md },
  groupName: { ...typography.body, color: colors.text, flex: 1 },
});