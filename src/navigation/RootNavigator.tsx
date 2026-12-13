import { Feather } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import { BookDetailsScreen } from '../features/books/screens/BookDetailsScreen';
import { BookListScreen } from '../features/books/screens/BookListScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/settings/screens/ProfileScreen';
import { selectFavouriteCount } from '../features/favourites/favouritesSlice';
import { useAppSelector } from '../store/hooks';
import { useAppTheme } from '../theme/useAppTheme';
import type {
  AuthStackParamList,
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
  RootStackParamList,
} from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconProps = { color: string; size: number };

function HomeTabIcon({ color, size }: TabIconProps) {
  return <Feather name="book-open" color={color} size={size} />;
}

function FavouritesTabIcon({ color, size }: TabIconProps) {
  return <Feather name="heart" color={color} size={size} />;
}

function ProfileTabIcon({ color, size }: TabIconProps) {
  return <Feather name="user" color={color} size={size} />;
}

type TabLabelProps = { focused: boolean; color: string; children: string };

/** Inter SemiBold on the active tab, regular on the others. */
function TabLabel({ focused, color, children }: TabLabelProps) {
  const theme = useAppTheme();
  const { caption, label } = theme.typography;
  const style = focused ? { ...caption, fontFamily: label.fontFamily, fontWeight: label.fontWeight } : caption;
  return <Text style={[style, { color }]}>{children}</Text>;
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function HomeNavigator() {
  return (
    <HomeStack.Navigator>
      {/* BookList draws its own header (greeting, chips, featured row); the title is the back label on Details. */}
      <HomeStack.Screen name="BookList" component={BookListScreen} options={{ title: 'Home', headerShown: false }} />
      <HomeStack.Screen name="BookDetails" component={BookDetailsScreen} options={{ title: 'Book' }} />
    </HomeStack.Navigator>
  );
}

function FavouritesNavigator() {
  return (
    <FavouritesStack.Navigator>
      <FavouritesStack.Screen name="FavouriteList" component={FavouritesScreen} options={{ title: 'Favourites' }} />
      <FavouritesStack.Screen name="BookDetails" component={BookDetailsScreen} options={{ title: 'Book' }} />
    </FavouritesStack.Navigator>
  );
}

function MainNavigator() {
  const theme = useAppTheme();
  const favouriteCount = useAppSelector(selectFavouriteCount);
  const insets = useSafeAreaInsets();

  const screenOptions = useMemo(
    () => ({
      headerShown: false,
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.textMuted,
      tabBarLabel: TabLabel,
      // Taller than the default, with the bottom safe-area inset added below the icons.
      tabBarStyle: {
        height: theme.sizes.tabBar + insets.bottom,
        paddingTop: theme.spacing.sm,
        paddingBottom: insets.bottom + theme.spacing.sm,
        backgroundColor: theme.colors.surface,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: theme.colors.border,
      },
    }),
    [theme, insets.bottom],
  );

  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen name="HomeTab" component={HomeNavigator} options={{ title: 'Home', tabBarIcon: HomeTabIcon }} />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesNavigator}
        options={{
          title: 'Favourites',
          tabBarIcon: FavouritesTabIcon,
          tabBarBadge: favouriteCount > 0 ? favouriteCount : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.colors.favourite, color: theme.colors.onPrimary },
          tabBarAccessibilityLabel:
            favouriteCount > 0 ? `Favourites, ${favouriteCount} saved` : 'Favourites, none saved',
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile', headerShown: true, tabBarIcon: ProfileTabIcon }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const signedIn = useAppSelector((state) => Boolean(state.auth.token && state.auth.user));

  // Conditional screens: when auth state changes, React Navigation swaps stacks itself.
  //
  // UNSTABLE_routeNamesChangeBehavior="lastUnhandled": a deep link such as
  // readlist://book/OL45804W opened while logged out targets "Main", which doesn't
  // exist yet (only "Auth" is rendered), so React Navigation can't handle it. With
  // this option it remembers that unhandled state and replays it once login adds
  // "Main", so the user lands on the linked book instead of Home.
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }} UNSTABLE_routeNamesChangeBehavior="lastUnhandled">
      {signedIn ? (
        <RootStack.Screen name="Main" component={MainNavigator} />
      ) : (
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
}
