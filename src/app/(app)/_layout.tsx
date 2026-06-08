import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppShell } from '@/components/AppShell';
import { UpgradePremiumModal } from '@/components/UpgradePremiumModal';
import { usePingramPush } from '@/hooks/usePingramPush';
import { useUpgradePremium } from '@/hooks/useUpgradePremium';
import { UpgradePremiumContext } from '@/contexts/UpgradePremiumContext';

export default function AppLayout() {
  const premium = useUpgradePremium();
  usePingramPush();

  return (
    <UpgradePremiumContext.Provider value={premium}>
      <StatusBar style="dark" />
      <AppShell>
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="units/[unitId]/questions" />
          <Stack.Screen name="exam/[examId]" />
          <Stack.Screen name="my-exams/[examId]/result" />
          <Stack.Screen name="library/[unitId]" />
          <Stack.Screen name="notifications/[id]" />
        </Stack>
      </AppShell>
      <UpgradePremiumModal
        visible={premium.visible}
        loading={premium.loading}
        error={premium.error}
        success={premium.success}
        onClose={premium.closeModal}
        onSubmit={premium.submitBookCode}
      />
    </UpgradePremiumContext.Provider>
  );
}
