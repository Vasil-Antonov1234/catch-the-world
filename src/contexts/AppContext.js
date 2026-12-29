import { createContext } from "react";

const AppContext = createContext({
   wishList: [],
   addToWishlist() { },
   removeFromWishlist() { },
   clearWishlist() { },
   isDarkTheme: false,
   resetTheme() { },
   toggleTheme() { },
   theme: {},
   bannerText: "",
   setBannerTextHandler(text) {},
   bannerStyle: {},
   setBannerStyleHandler(style) {},
   bannerIcon: "connection",
   setBannerIconHandler(icon) {},
});

export default AppContext;