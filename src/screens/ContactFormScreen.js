import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Image, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useContacts } from '../context/ContactsContext';
import { supabase } from '../services/supabase';
import { colors, spacing, typography } from '../constants/theme';
import * as FileSystem from 'expo-file-system/legacy';

const FIELDS = [
  { key: 'first_name', label: 'Prénom',    icon: 'person-outline',        autoCapitalize: 'words' },
  { key: 'last_name',  label: 'Nom',        icon: 'person-outline',        autoCapitalize: 'words' },
  { key: 'phone',      label: 'Mobile',     icon: 'call-outline',          keyboardType: 'phone-pad' },
  { key: 'phone2',     label: 'Autre tél.', icon: 'call-outline',          keyboardType: 'phone-pad' },
  { key: 'email',      label: 'E-mail',     icon: 'mail-outline',          keyboardType: 'email-address', autoCapitalize: 'none' },
  { key: 'company',    label: 'Entreprise', icon: 'business-outline',      autoCapitalize: 'words' },
  { key: 'address',    label: 'Adresse',    icon: 'location-outline' },
  { key: 'notes',      label: 'Notes',      icon: 'document-text-outline', multiline: true },
];

export default function ContactFormScreen({ route, navigation }) {
  const { contactId } = route.params || {};
  const { contacts, groups, addContact, updateContact } = useContacts();
  const existing = contactId ? contacts.find(c => c.id === contactId) : null;

  const [form, setForm] = useState({
    first_name: existing?.first_name || '',
    last_name:  existing?.last_name  || '',
    phone:      existing?.phone      || '',
    phone2:     existing?.phone2     || '',
    email:      existing?.email      || '',
    company:    existing?.company    || '',
    address:    existing?.address    || '',
    notes:      existing?.notes      || '',
    avatar_url: existing?.avatar_url || '',
  });
  const [selectedGroups, setSelectedGroups] = useState(
    existing?.contact_groups?.map(cg => cg.group_id) || []
  );
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: contactId ? 'Modifier' : 'Nouveau contact' });
  }, [contactId]);

  const setField = key => val => setForm(f => ({ ...f, [key]: val }));

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission refusée'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) await uploadAvatar(result.assets[0].uri);
  };

  const uploadAvatar = async (uri) => {
    setUploadingImg(true);
    try {
      const ext = uri.split('.').pop().toLowerCase().split('?')[0];
      const mimeType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
      const fileName = `avatars/${Date.now()}.${ext}`;

      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const { error } = await supabase.storage
        .from('avatars')
        .upload(fileName, bytes, {
          contentType: mimeType,
          upsert: true,
        });

      if (error) throw error;

      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      setForm(f => ({ ...f, avatar_url: data.publicUrl }));
    } catch (err) {
      Alert.alert('Erreur upload', err.message);
    } finally {
      setUploadingImg(false);
    }
  };

  const toggleGroup = gid =>
    setSelectedGroups(prev =>
      prev.includes(gid) ? prev.filter(id => id !== gid) : [...prev, gid]
    );

  const handleSave = async () => {
    if (!form.first_name && !form.last_name && !form.phone) {
      Alert.alert('Champs requis', 'Remplissez au moins le prénom, nom ou numéro.');
      return;
    }
    setSaving(true);
    const { error } = contactId
      ? await updateContact(contactId, { ...form, groups: selectedGroups })
      : await addContact({ ...form, groups: selectedGroups });
    setSaving(false);
    if (error) Alert.alert('Erreur', error);
    else navigation.goBack();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 40, paddingTop: spacing.md }}
    >
      {/* Avatar */}
      <TouchableOpacity
        style={{ alignSelf: 'center', marginBottom: spacing.lg, position: 'relative' }}
        onPress={pickImage}
      >
        {form.avatar_url ? (
          <Image
            source={{ uri: form.avatar_url }}
            style={{ width: 96, height: 96, borderRadius: 48 }}
          />
        ) : (
          <View style={{
            width: 96, height: 96, borderRadius: 48,
            backgroundColor: colors.surfaceVariant,
            alignItems: 'center', justifyContent: 'center',
          }}>
            {uploadingImg
              ? <ActivityIndicator color={colors.primary} />
              : <Ionicons name="camera" size={32} color={colors.textSecondary} />
            }
          </View>
        )}
        <View style={{
          position: 'absolute', bottom: 0, right: 0,
          width: 28, height: 28, borderRadius: 14,
          backgroundColor: colors.primary,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons name="camera" size={14} color="#fff" />
        </View>
      </TouchableOpacity>

      {/* Champs */}
      <View style={styles.card}>
        {FIELDS.map(f => (
          <View key={f.key} style={styles.field}>
            <Ionicons
              name={f.icon}
              size={20}
              color={colors.textSecondary}
              style={{ marginRight: spacing.md, marginTop: 16 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>{f.label}</Text>
              <TextInput
                style={[styles.fieldInput, f.multiline && { height: 80 }]}
                value={form[f.key]}
                onChangeText={setField(f.key)}
                placeholder={f.label}
                placeholderTextColor={colors.textDisabled}
                keyboardType={f.keyboardType || 'default'}
                autoCapitalize={f.autoCapitalize || 'none'}
                multiline={f.multiline}
                textAlignVertical={f.multiline ? 'top' : 'center'}
              />
            </View>
          </View>
        ))}
      </View>

      {/* Groupes */}
      {groups.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Groupes</Text>
          <View style={{
            flexDirection: 'row', flexWrap: 'wrap', gap: 8,
            paddingHorizontal: spacing.md, paddingBottom: spacing.md,
          }}>
            {groups.map(g => {
              const selected = selectedGroups.includes(g.id);
              return (
                <TouchableOpacity
                  key={g.id}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 6,
                    borderRadius: 20, borderWidth: 1,
                    borderColor: selected ? g.color : colors.border,
                    backgroundColor: selected ? g.color + '44' : 'transparent',
                  }}
                  onPress={() => toggleGroup(g.id)}
                >
                  <Text style={{ fontSize: 14, color: selected ? g.color : colors.textSecondary }}>
                    {g.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
        {saving
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.saveBtnText}>Enregistrer</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface, borderRadius: 12,
    marginHorizontal: spacing.md, marginBottom: spacing.md, overflow: 'hidden',
  },
  field: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: spacing.md, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  fieldLabel: { fontSize: 12, color: colors.textSecondary, marginBottom: 2 },
  fieldInput: { ...typography.body, color: colors.text, paddingVertical: 4 },
  sectionTitle: {
    fontSize: 11, fontWeight: '500', color: colors.textSecondary,
    padding: spacing.md, paddingBottom: 8,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  saveBtn: {
    backgroundColor: colors.primary, margin: spacing.md,
    borderRadius: 28, height: 52,
    alignItems: 'center', justifyContent: 'center',
  },
  saveBtnText: { ...typography.h3, color: '#fff' },
});