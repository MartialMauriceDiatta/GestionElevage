import { Tabs } from 'expo-router';
import { BarChart3, Bird, CircleEllipsis, Package, Activity } from 'lucide-react-native';
import { colors } from '@/src/ui/theme';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.secondary,
      tabBarStyle: { height: 68, paddingBottom: 8, paddingTop: 8 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: ({ color }) => <BarChart3 color={color} /> }} />
      <Tabs.Screen name="flocks" options={{ title: 'Bandes', tabBarIcon: ({ color }) => <Bird color={color} /> }} />
      <Tabs.Screen name="operations" options={{ title: 'Opérations', tabBarIcon: ({ color }) => <Activity color={color} /> }} />
      <Tabs.Screen name="stocks" options={{ title: 'Stocks', tabBarIcon: ({ color }) => <Package color={color} /> }} />
      <Tabs.Screen name="more" options={{ title: 'Plus', tabBarIcon: ({ color }) => <CircleEllipsis color={color} /> }} />
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}
