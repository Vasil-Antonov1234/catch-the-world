import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import JourneyCard from "../journey-card/JourneyCard.jsx";
import { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

export default function SwipeablePlaceCard({scrollGesture, ...props}) {
    const translateX = useSharedValue(0);

    // console.log(props['place']['user_id'])

    const pan = usePanGesture({
        activeOffsetX: [-12, 12],
        failOffsetY: [-8, 8],
        simultaneousWith: scrollGesture,
        onBegin() {

        },
        onUpdate({ translationX }) {
            translateX.value = Math.min(translationX, 0);
        },
        onFinalize() {
            if (translateX.value > -85) {
                translateX.value = withSpring(0)
            } else {
                translateX.value = withSpring(-85)
            }
            
        }
    });

    function resetPosition() {
        translateX.value = withSpring(0);
    }

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: translateX.value }]
        };
    });

    return (
        <GestureDetector gesture={pan}>
            <JourneyCard {...props} style={animatedStyle} resetPosition={resetPosition} />
        </GestureDetector>
    );
}