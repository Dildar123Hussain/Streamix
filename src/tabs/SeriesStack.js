import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SeriesScreen from '../screens/Series'
import SeriesDetails from '../Components/Details'
const HomeStack = createNativeStackNavigator();

function FinanceStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="SeriesScreen" component={SeriesScreen} options={{ headerShown: false }} />
      <HomeStack.Screen name="SeriesDetails" component={SeriesDetails} options={{ headerShown: false }} />
    </HomeStack.Navigator>
  );
}
export default FinanceStackNavigator