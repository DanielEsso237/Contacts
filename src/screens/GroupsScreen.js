import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Alert, TextInput, Modal, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useContacts } from '../context/ContactsContext';
import FAB from '../components/FAB';
import { colors, spacing, typography } from '../constants/theme';

const GROUP_COLORS = [
  '#5c6bc0', '#26a69a', '#66bb6a', '#ffa726',
  '#ef5350', '#ab47bc', '#42a5f5', '#d4e157',
];

export default function GroupsScreen({ navigation }) {
  const { groups, contacts, addGroup, deleteGroup, setSelectedGroup } = useContacts();
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(GROUP_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const countForGroup = gid =>
    contacts.filter(c => c.contact_groups?.some(cg => cg.group_id === gid)).length;

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    const { error } = await addGroup(newName.trim(), newColor);
    setSaving(false);
    if (error) Alert.alert('Erreur', error);
    else {
      setModalVisible(false);
      setNewName('');
      setNewColor(GROUP_COLORS[0]);
    }
  };

  const handleDelete = group => {
    Alert.alert('Supprimer', `Supprimer "${group.name}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => deleteGroup(group.id) },
    ]);
  };



  const handlePressGroup = (group) => {
  navigation.navigate('GroupContacts', {
    groupId: group.id,
    groupName: group.name,
    groupColor: group.color,
  });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={groups}
        keyExtractor={g => g.id}
        contentContainerStyle={{ paddingBottom: 90 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Aucun groupe{'\n'}Appuyez sur + pour créer
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => handlePressGroup(item)}>
            <View style={[styles.colorDot, { backgroundColor: item.color }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.count}>{countForGroup(item.id)} contacts</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item)} style={{ padding: 8 }}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <FAB onPress={() => setModalVisible(true)} />

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Nouveau groupe</Text>
            <TextInput
              style={styles.input}
              placeholder="Nom du groupe"
              placeholderTextColor={colors.textDisabled}
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />
            <Text style={styles.colorLabel}>Couleur</Text>
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginBottom: spacing.lg }}>
              {GROUP_COLORS.map(c => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setNewColor(c)}
                  style={{
                    width: 32, height: 32, borderRadius: 16,
                    backgroundColor: c,
                    borderWidth: newColor === c ? 3 : 0,
                    borderColor: '#fff',
                  }}
                />
              ))}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.md }}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ padding: 12 }}>
                <Text style={{ color: colors.textSecondary, fontSize: 16 }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreate}
                disabled={saving}
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 8,
                  paddingHorizontal: 24,
                  paddingVertical: 12,
                }}
              >
                {saving
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Créer</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  colorDot: { width: 20, height: 20, borderRadius: 10, marginRight: spacing.md },
  name: { ...typography.body, color: colors.text },
  count: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { color: colors.textSecondary, textAlign: 'center', fontSize: 16 },
  overlay: { flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: spacing.lg, paddingBottom: 40,
  },
  modalTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.md },
  input: {
    backgroundColor: colors.surfaceVariant, borderRadius: 8,
    padding: spacing.md, color: colors.text, fontSize: 16, marginBottom: spacing.md,
  },
  colorLabel: {
    fontSize: 11, fontWeight: '500', color: colors.textSecondary,
    marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.8,
  },
});