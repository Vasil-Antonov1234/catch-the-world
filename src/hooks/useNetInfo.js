import NetInfo from '@react-native-community/netinfo';
import { useState, useEffect } from 'react';

export default function useNetInfo() {
    const [netInfo, setNetInfo] = useState(null);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            setNetInfo(state);
        });
        return () => unsubscribe();
    }, []);

    // Both values are null while still unknown, which must not count as offline
    const isOffline = netInfo?.isConnected === false || netInfo?.isInternetReachable === false;
    
    return { isOffline };
}