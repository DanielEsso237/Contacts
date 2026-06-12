import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../constants/theme';

export default function SearchBar({ value, onChangeText, placeholder = 'Rechercher' }) {
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: colors.surfaceVariant, borderRadius: 28,
      marginHorizontal: spacing.md, marginVertical: spacing.sm,
      paddingHorizontal: spacing.md, height: 44,
    }}>
      <Ionicons name="search" size={20} color={colors.textSecondary} style={{ marginRight: spacing.sm }} />
      <TextInput
        style={{ flex: 1, color: colors.text, fontSize: 16 }}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        returnKeyType="search"
      />
      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')}>
          <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}