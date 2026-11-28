import {Tabs} from 'expo-router';
import {FontAwesome} from '@expo/vector-icons';

export default function TabLayout() {
    return (
        <Tabs>
            <Tabs.Screen name="index" options={{
                title: "", //"Home",
                headerShown: false,
                tabBarIcon: ({color}) => <FontAwesome name="home" size={26} color={color} /> 
            }}/>

            <Tabs.Screen name="Cart" options={{
                title: "", //'Cart',
                headerShown: false,
                tabBarIcon: ({color}) => <FontAwesome name="cart-arrow-down" size={26} color={color} />                
            }}/>

            <Tabs.Screen name="Profile" options={{
                title: "", //'My Profile',
                headerShown: false,
                tabBarIcon: ({color}) => <FontAwesome name="user-circle-o" size={26} color={color}/>
            }}/>
        </Tabs>
    )
    
}