import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

export default function FAB({ onPress, icon = 'add' }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        position: 'absolute', bottom: 24, right: 20,
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: colors.fab,
        alignItems: 'center', justifyContent: 'center',
        elevation: 6,
      }}
    >
      <Ionicons name={icon} size={28} color="#fff" />
    </TouchableOpacity>
  );
}