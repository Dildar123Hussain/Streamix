import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/FontAwesome';
import { Dimensions, Keyboard } from 'react-native';
import { getFocusedRouteNameFromRoute, useNavigation } from '@react-navigation/native';

import HomeStack from './HomeStack';
import MovieStack from './MovieStack';
import SearchStack from './SearchStack';
import SeriesStack from './SeriesStack';
import MyPlaceStack from './MyPlaceScreen';


const Tab = createBottomTabNavigator();
const { height } = Dimensions.get('window');

const TabBarIcon = (name: string, focused: boolean) => (
  <Icon name={name} size={focused ? 28 : 24} color={focused ? 'white' : 'grey'} />
);

export default function BottomTabs() {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);



  return (
    <>
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? '';
          const hideTabScreens = ['Details','ActorMovies','MovieDetails','SeriesDetails','Player','Login'];

          const shouldHideTabBar =
            (route.name === 'Home' || route.name === 'Movies' || route.name === 'Series' || route.name === 'Search' || route.name === 'MyPlace') &&
            hideTabScreens.includes(routeName);

          return {
            tabBarStyle: shouldHideTabBar || isKeyboardVisible
              ? { display: 'none' }
              : {
                backgroundColor: 'black',
                borderTopWidth: 0.7,
                elevation: 10,
                paddingBottom: 10,
              
              },
            tabBarItemStyle: {
              paddingTop: 0
            },
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
            },
            tabBarIcon: ({ focused }) => {
              let iconName = '';
              switch (route.name) {
                case 'Home':
                  iconName = 'home';
                  break;
                case 'Movies':
                  iconName = 'file-movie-o';
                  break;
                case 'Series':
                  iconName = 'chain';
                  break;
                case 'Search':
                  iconName = 'search';
                  break;
                case 'MyPlace':
                  iconName = 'globe';
                  break;
              }
              return TabBarIcon(iconName, focused);
            },
            tabBarActiveTintColor: 'white',
            tabBarInactiveTintColor: 'grey',
          };
        }}
      >
        <Tab.Screen name="Home" component={HomeStack} options={{ headerShown: false }} />
        <Tab.Screen name="Movies" component={MovieStack} options={{ headerShown: false }} />
        <Tab.Screen name="Series" component={SeriesStack} options={{ headerShown: false }} />
        <Tab.Screen name="Search" component={SearchStack} options={{ headerShown: false }} />
        <Tab.Screen name="MyPlace" component={MyPlaceStack} options={{ headerShown: false }} />
      </Tab.Navigator>
    </>
  );
}
