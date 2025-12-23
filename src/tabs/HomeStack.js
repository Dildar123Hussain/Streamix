import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen'
import Details from '../Components/Details'
import ActorMovies from '../Components/ActorMovies'
import Player from '../Components/Player'
import Login from '../Components/Login'
const HomeStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="HomeScreen" component={HomeScreen} options={{ headerShown: false }} />
      <HomeStack.Screen name="Details" component={Details} options={{ headerShown: false }} />
      <HomeStack.Screen name="ActorMovies" component={ActorMovies} options={{ headerShown: false }} />
       <HomeStack.Screen name="Player" component={Player} options={{ headerShown: false }} />
        <HomeStack.Screen name="Login" component={Login} options={{ headerShown: false }} />
    </HomeStack.Navigator>
  );
}
export default HomeStackNavigator