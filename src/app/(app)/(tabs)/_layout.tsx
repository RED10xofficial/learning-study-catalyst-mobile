import { Tabs } from 'expo-router';

/** Tab bar UI is the custom BottomDock in AppShell (matches web mobile layout). */
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={() => null}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: '#F7F8F9' },
      }}
    >
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="units/index" />
      <Tabs.Screen name="my-learning" />
      <Tabs.Screen name="library/index" />
      <Tabs.Screen name="notifications/index" />
      <Tabs.Screen name="my-exams/index" />
    </Tabs>
  );
}
