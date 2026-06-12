import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import Avatar from './Avatar';
import { colors, spacing, typography } from '../constants/theme';

export default function ContactCard({ contact, onPress, showPhone = false }) {
  const fullName =
    `${contact.first_name || ''} ${contact.last_name || ''}`.trim() ||
    contact.phone || 'Sans nom';

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <Avatar contact={contact} size={48} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{fullName}</Text>
        {showPhone && contact.phone
          ? <Text style={styles.phone} numberOfLines={1}>{contact.phone}</Text>
          : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border,
  },
  info: { flex: 1, marginLeft: spacing.md },
  name: { ...typography.body, color: colors.text },
  phone: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
});