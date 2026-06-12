import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors } from '../constants/theme';

function getAvatarColor(name = '') {
  const idx = (name.charCodeAt(0) || 0) % colors.avatarColors.length;
  return colors.avatarColors[idx];
}

export default function Avatar({ contact, size = 48, style }) {
  const name = `${contact?.first_name || ''} ${contact?.last_name || ''}`.trim();
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const bg = getAvatarColor(name);

  if (contact?.avatar_url) {
    return (
      <Image
        source={{ uri: contact.avatar_url }}
        style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.surfaceVariant }, style]}
      />
    );
  }

  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text style={{ color: '#fff', fontWeight: '500', fontSize: size * 0.38 }}>{initials || '?'}</Text>
    </View>
  );
}