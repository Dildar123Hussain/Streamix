import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SearchScreen from '../screens/Search'

const HomeStack = createNativeStackNavigator();

function LearningStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="SearchScreen" component={SearchScreen} options={{ headerShown: false }} />
    </HomeStack.Navigator>
  );
}
export default LearningStackNavigator