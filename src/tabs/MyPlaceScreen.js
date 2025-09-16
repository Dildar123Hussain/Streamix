import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MyPlaceScreen from '../screens/MyPlace'
const HomeStack = createNativeStackNavigator();

function MoreStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="MyPlaceScreen" component={MyPlaceScreen} options={{ headerShown: false }} />
    </HomeStack.Navigator>
  );
}
export default MoreStackNavigator