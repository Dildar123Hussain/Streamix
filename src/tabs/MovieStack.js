import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MovieScreen from '../screens/Movies'
import MoviesDetails from '../Components/Details'
import Player from '../Components/Player'
const HomeStack = createNativeStackNavigator();

function FinanceStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="MovieScreen" component={MovieScreen} options={{ headerShown: false }} />
      <HomeStack.Screen name="MovieDetails" component={MoviesDetails} options={{ headerShown: false }} />
      <HomeStack.Screen name="Player" component={Player} options={{ headerShown: false }} />
    </HomeStack.Navigator>
  );
}
export default FinanceStackNavigator