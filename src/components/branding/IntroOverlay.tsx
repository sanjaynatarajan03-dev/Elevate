import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { spacing, typography, useTheme } from '@/theme';

const introGif = require('../../../assets/branding/elevate-intro.gif');

export interface IntroOverlayProps {
  onFinish: () => void;
}

export function IntroOverlay({ onFinish }: IntroOverlayProps) {
  const { colors } = useTheme();
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
    onFinish();
  }, 3200);

  return () => clearTimeout(timer);
  }, [onFinish]);

return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {loadError ? (
          <Text style={[styles.errorText, { color: colors.error }]}>{loadError}</Text>
        ) : (
        <Image
          source={introGif}
          style={styles.gif}
          contentFit="contain"
          autoplay
          onError={() =>
            setLoadError('Failed to load assets/branding/elevate-intro.gif')
          }
        />
)}
    </View >
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
    gif: {
      width: '100%',
      height: '100%',
      maxWidth: 360,
      maxHeight: 640,
    },
      errorText: {
        fontSize: typography.size.sm,
        textAlign: 'center',
      },
    });
