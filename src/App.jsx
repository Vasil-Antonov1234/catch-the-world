import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './navigation/RootNavigator.jsx';
import AuthNavigator from './navigation/AuthNavigator.jsx'
import { useContext } from 'react';
import AuthContext from './contexts/AuthContext.js';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppContext from './contexts/AppContext.js';
import Banner from './components/banner/Banner.jsx';
import LoadingScreen from './components/loading-scren/LoadingScreen.jsx';
import OfflineScreen from './screens/OfflineScreen.jsx';

export default function App() {
    const { isAuthenticated, isSessionLoaded } = useContext(AuthContext);
    const { theme, isDarkTheme, bannerText, bannerStyle, bannerIcon } = useContext(AppContext);

    if (!isSessionLoaded) {
        return <LoadingScreen />;
    };

    return (
        <SafeAreaProvider>
            <StatusBar style={isDarkTheme ? "light" : "dark"} animated />
            <NavigationContainer theme={theme} >
                <Banner
                    text={bannerText} 
                    icon={bannerIcon}
                    additionalState={bannerText !== ""} 
                    style={bannerStyle}
                />
                {isAuthenticated ?
                    <RootNavigator /> : <AuthNavigator />
                }
            </NavigationContainer>
            <OfflineScreen />
        </SafeAreaProvider>
    );
}