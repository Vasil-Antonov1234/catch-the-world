# 🌍 Catch the World
*Choose your next adventure and share your experience*

**Catch the World** is created for the purposes of [SoftUni React Native Course](https://softuni.bg/trainings/5152/react-native-october-2026) Exam Project, Oct-Dec 2026.

## 🔗 Links for download
- Release - [Page](https://github.com/Vasil-Antonov1234/catch-the-world/releases)
- Download - [APK](https://github.com/Vasil-Antonov1234/catch-the-world/releases/download/v1.3.0/app-release-v1.3.0.apk)
- Alternative download - [APK-alternative](https://drive.google.com/file/d/1lIKvq84BHIKOq2bzLpsPwPBxPM5DLhqc/view?usp=sharing)

## Testing
### There are two users initialized on the server, which can be used for testing:

- pesho@abv.bg with password: 123456
- john@abv.bg with password: 123456

## ⚙️ Installation
Steps to install and run (as a developer):

1. Clone the repository and open the project folder.
2. Install the dependencies:
   ```
   npm install
   ```
3. Create a `.env` file in the project root with your Supabase project settings:
   ```
   EXPO_PUBLIC_SUPABASE_URL=<your Supabase project URL>
   EXPO_PUBLIC_SUPABASE_KEY=<your Supabase anon (public) key>
   ```
4. Start the app:
   ```
   npx expo start
   ```
5. Scan the QR code with the Expo Go app on your phone.

## 🗒️ Functional Guide

### 1. Project Overview

**Application Name:** Catch the World

**Application Category:** Travel

**Main Purpose:**
This is a mobile application that helps you choose an interesting destination for your trip – from a catalog or from locations shared by other users. Preserve your travel memories and share interesting places with others.

### 2. User Access & Permissions

#### Guest (Not Authenticated)

An unauthenticated user can access:
* Register screen
* Login screen

#### Authenticated User

A logged-in user can access:
* Home screen
* Catalog for each of the continents
* Destination details
* Rate each catalog destination once and later change their own rate
* Wishlist
* Profile
* Your trips list
* Your trip details (with an option to make it public/private only if the trip is created by the form for adding a new trip)
* Add new trip form
* Edit trip form

A logged-in user can read, edit, create and delete their trips.

### 3. Authentication & Session Handling

#### Authentication Flow

1. When the application starts, it checks for an existing user session. A screen with a loading indicator is shown during the check.
2. If there is no valid session, the authentication navigator is shown and the user sees the Login screen.
3. A new user is able to navigate to the Register screen and create a new account by populating the form.
4. A newly created user is logged in automatically, the session is stored in the secure store and the user is redirected to the Home screen.
5. If a valid session exists, the user sees the Home screen.
6. A logged-in user can access the full functionality of the application.
7. On logout the user session is cleared and the application shows the Login screen.

#### Session Persistence

* The application stores the user session using the secure store on the device.
* After restart the application checks the secure store for an existing user session (and, if necessary, sends the refresh token to the backend – Supabase serverless service – to receive a new access and refresh token). If the session is valid (managed by the Supabase authentication service), the root navigator is shown and the Home screen is displayed.

*During each request (apart from register and login) the access token is sent to the backend. If the access token is invalid or expired, the refresh token is sent in an attempt to receive new access and refresh tokens. If the attempt fails (invalid refresh token), the user is logged out and the Login screen is displayed.*

### 4. Navigation Structure

#### Root Navigation Logic

The application navigates conditionally by checking the current authentication state: without a session only the Auth navigator (Login and Register) is rendered, with a session the root (tab) navigator is rendered.

#### Main Navigation
The main/root navigator is a bottom tab navigator that contains three tabs:
* **Home** - A catalog of locations organized by continents and a button which leads to a screen that contains places shared by users.
* **Wishlist** - A place where destinations chosen by you, from the catalog or the shared places screen, wait for you to specify a travel date, which creates a new entry in your trips (without an option to make it public).
* **Profile** - Brief information about you. Option to switch between light and dark theme. A button which leads to your trips, logout button and "Edit Profile" button. The "Edit Profile" button navigates to the screen where you can add, change or remove your avatar, options to change your name and password and a button which allows you to delete your profile.

#### Nested Navigation
Each of the three tabs of the root navigator contains a nested stack navigator:
* **Home tab** - contains the Home navigator with:
  * Home screen
  * Shared Places screen
  * Destinations Catalog screen
  * Destination Details screen (reusable for the Shared Place Details screen)
* **Wishlist tab** - contains the Wishlist navigator with:
  * Wishlist screen
  * Adding dates screen
* **Profile tab** - contains the Profile navigator with:
  * Profile screen
  * Edit profile screen
  * My trips screen
  * My trip details screen (different from the Destination Details screen)
  * Manage trip screen (reusable for create/edit trip)

### 5. List → Details Flow

#### List / Overview Screen

* Home screen - displays continents and a "Top destinations" section with the five most rated destinations sorted by rating.
* Destinations Catalog screen - displays destination records by continent sorted by rating then by name.
* Shared Places screen - displays places shared by users, sorted by creation date in descending order
* Wishlist screen - displays places the user wants to visit.
* My trips screen - displays the current user's trips sorted by creation date and a button to add a new place to visit.

*Home, My trips, Destinations Catalog and Shared Places screens have a pull-to-refresh feature. On the Destinations Catalog and Shared Places screens the user can use a swipe gesture to add a destination/shared place to the wishlist. On the Wishlist screen the user can use a swipe gesture to remove a place from the wishlist. Each card in the "Top destinations" section on the Home screen has a button which allows the user to add it to the wishlist. Adding a destination to the wishlist creates a wishlist id for each.*

#### Details Screen

* When the user presses a Continent card, they are navigated to the Destinations Catalog screen of the selected continent. The continent name and id are passed through navigation parameters. The id is used for a request to retrieve all the destinations related to the selected continent and show them on the screen.
* By pressing a destination (or "top destination" on the Home screen) card the user navigates to the Destination Details screen of the selected destination. The destination id is passed through the navigation parameters.
* When the user presses a Wishlist card, they are navigated to the Adding dates screen. The destination id, wishlistId and user_id are passed through the navigation parameters.
* By pressing a My trips card the user navigates to the My trip details screen. The trip id is passed through the navigation parameters.
* When the user presses a Shared place card, they navigate to the Destination Details screen. The place id and the isShared flag are passed through the navigation parameters.

### 6. Data Source & Backend

#### Backend Type

The application uses Supabase as a real backend, with these services:

* PostgreSQL database
* User authentication
* Row Level Security
* File storage

The app communicates with the database through the PostgREST API of Supabase, using axios.

### 7. Data Operations (CRUD)

#### Read (GET)

* Home screen: the continents and the five top-rated destinations.
* Destinations Catalog: the destinations of the selected continent.
* Destination Details: the selected destination.
* Shared Places: the trips that users have made public.
* My trips and My trip details: the trips of the current user only (enforced by Row Level Security).

#### Create (POST)

* Register: creates a new user account.
* Add new trip form (Manage trip screen): creates a new trip for the current user.
* Adding dates screen: the user chooses a start date and a duration, and a new trip is created in "My trips".
* Destination rating: creates a rating record for the current user and selected destination (first time only).

#### Update / Delete (Mutation)

* **Update (PUT):** the user can edit their own trip through the Manage trip form, and can make a trip public or private (only for trips created with the add trip form). The id of the selected trip is passed to the Manage trip form. The data is fetched and displayed. The modified data is validated and updated.
* **Update (PATCH):** the user can change their own rating for a destination they have already rated.
* **Delete (DELETE):** the user can delete their own trips.
* **UI update:** the trips are kept in a state. After a record is edited or removed the data is reloaded from the server and the state is updated, so the lists show the new state. Pull-to-refresh reloads the data from the server.

### 8. Forms & Validation

#### Forms Used

* Login form
* Register form
* Manage trip form (used to create and to edit a trip)
* Adding dates form (start date and duration)

#### Validation Rules

The application uses controlled form inputs and client-side validation

* **Full Name** (Register): required, must be at leats 2 characters long.
* **Email** (Login, Register): required, must be at least 9 characters long, must be a valid email address (multiple rules).
* **Password** (Register): required, minimum 6 characters (multiple rules). The repeated password must match.
* **Trip fields** (Manage trip): name and location are required; the end date cannot be before the start date.

*Validation messages are shown below of the each of the fields (if there is an error and the field is being changed), helping users correct invalid input.*

#### Input Controls

Beyond text inputs the app uses:
* DateTimePicker – for choosing trip dates
* Slider – for the trip rating
* Switch – for switching between light and dark theme
* Switch – for switching between public and private trip's state

### 9. Native Device Features

#### Used Native Feature(s)

* **Image Picker and Location** - the user selects a photo (from the gallery or make it by the camera) for the trip poster, and the image is uploaded to Supabase file storage. The user can use his current loction for the trip location.
* **Secure Store** - the user session is stored in the device's encrypted storage.
* **Network status (NetInfo)** - the app detects when the device has no internet connection and displays a screen which briefly says to the user that there is no connection and the application is not available offline. The users are unable to interact with the application while there is no connection. When the connection is restored the application automatically returns to it's normal state.
* **Haptic** - the app triggers haptic feedback when persisted app state is saved (for example after wishlist changes) or when a trip is deleted from my trips.

#### Usage Description

* The Image Picker (gallery and camera) is used on the Manage trip screen and on the Edit profile screen. It provides the picture shown on the trip card and details and the avatar shown on the profile screen.
* Secure Store keeps the user logged in after the app is restarted.
* NetInfo is used to inform the user when there is no connection.

### 10. Typical User Flow

1. The user opens the app and registers, or logs in.
2. On the Home screen the user browses the top destinations, opens a continent to see its destinations or explores the public destinations.
3. The user opens a specific destination to read details about it, adds it to their wishlist (if they wish), or rates it in case they have already visited it.
4. In the Wishlist tab the user opens or removes the place. If opens chooses a start date and a duration, which creates a new trip.
5. In Profile → My trips the user sees the new trip, opens its details and can edit or delete it.
6. The user adds a trip of their own with the Add new trip form and can make it public.
7. Other users see the public trip on the Shared Places screen and can add it to their wishlist.
8. The user logs out from the Profile screen (the wishlist is reset). After logging out the wishlist wich is stored in the shared state (App context) and in the async storage is deleted.

### 11. Error & Edge Case Handling

* **Authentication errors:** invalid credentials, an existing email or a weak password are shown to the user as messages. An expired access token is refreshed automatically; if the refresh fails, the user is logged out and sees the Login screen.
* **Network or data errors:** while data is loading a loading indicator is shown; if a request fails an error message is shown. When the device is offline the user is informed. Lists can be reloaded with pull-to-refresh.
* **Empty or missing data states:** screens such as Wishlist, My trips and Shared Places show a message when there are no records yet.
