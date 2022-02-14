###How to setup project


Versions:

Node: v8.9.4
NPM: v5.6.0
Angular: v10.13
Ionic: 5.4.16

Steps to exec.:

- Clonar el repo
- Entrar a la carpeta /adminApp/admin
- Hacer npm install
- Hacer ionic serve

node -v
```
The easiest way to update is to install the [latest version of Node.js](https://nodejs.org/en/).
You can also update `npm` by following [these instructions](https://docs.npmjs.com/getting-started/installing-node#updating-npm).


`ionic` version from 3.12.0. Run this command to check your version:
```
ionic -v
```
Update your ionic by run these comands:
```
npm uninstall -g ionic
npm install -g ionic
```


###Setting up the apps
Please follow these step

1. Download .zip file from Gumroad or Sellfy and unzip.

2. Go to customer folder  

3. Run ```npm install``` to install libraries

4. Run ```ionic serve```, your browser will automatically open the customer app

5. Go to admin folder  

6. Run ```npm install``` to install libraries

7. Run ```ionic serve```, your browser will automatically open the admin app

If you want to run both of these apps at the same time, please specific the port like this:
```ionic serve --port=9000```

###Demo account
You should use register screen on both admin and customer app

###Social login setup
1. Go to Firebase authentication methods https://console.firebase.google.com/project/your-project/authentication/providers
2. Enable Social provider. Eg: Facebook, Google
3. Enter App key and App secret and save
4. Now you can login with social accounts

###Changing the style
Color `variables` are defined at line 25 of `src/theme/variables.scss`

You can modify this file to change app's color.

Common styles are defined at `src/app/app.scss`. Modify this file to change common style of the app.

To change each page's style. Please write your style into `src/pages/{page_name}/{page_name}.scss`

### Config Firebase DB
To use your own Firebase DB, change Firebase config on src/app.module.ts

```
export const firebaseConfig = {
  apiKey: "AIzaSyDolanUYZSAV6r2sY0Uta4nCPihHyk0iFo",
  authDomain: "comemosya.firebaseapp.com",
  databaseURL: "https://comemosya.firebaseio.com",
  projectId: "comemosya",
  storageBucket: "comemosya.appspot.com",
  messagingSenderId: "713407117701"
};

```

Import the file DB/rules.json to Firebase rules. This file contains DB security rules to protect your DB.

### Setup firebase functions
[Cloud Functions](https://firebase.google.com/docs/functions/) for Firebase lets you automatically run backend code in response to events triggered by Firebase features and HTTPS requests. Your code is stored in Google’s cloud and runs in a managed environment. There's no need to manage and scale your own servers.
Go to functions directory and run
```
npm install
```

Change DB name in tools/.firebaserc

```
{
  "projects": {
    "default": "comemosyaadmin"
  }
}

```

Login to your firebase

```
firebase login
```

Deploy your changes
```
firebase deploy --only functions
```

###Adding a new page

To create a page you can use the following command:
```
# ionic g page <PageName>
ionic g page myPage

√ Create app/pages/my-page/my-page.html
√ Create app/pages/my-page/my-page.ts
√ Create app/pages/my-page/my-page.scss
```
Read more about ionic generate [here](https://ionicframework.com/docs/v2/cli/generate/).

### Build APK file
Make sure that you installed Android SDK first.
Run this command to build .apk file
```
ionic cordova build android
```

### Build APK production mode
```
ionic cordova build --prod android
```

Or run it in your device with:
```
ionic cordova run android
ionic cordova run ios
ionic cordova run browser
```

### Deploy to firebase
Make also sure you are logged in to firebase in ionic CLI... Then.
```
npm run ionic:Build
firebase deploy
```
  
 ```
# Deploy to a defined instance
  
  - Open the project and modify "firebase.json" file, in order to select the proper instance to publish.
  - Also, check for the target environment, specified within the "constants.ts" file ( [BUILD_TYPE] target)
  - Make also sure you are logged in to firebase in ionic CLI... Then:
  ```
  -- cd admin
  -- npm install
  -- npm run ionic:Build --prod```
  
√ Considerations:
  - if any errors related to sass appear, please run the next command:
  ```
   -- npm rebuild node-sass
  ```
  - if any errors related to memory issues appear, please consider the next command:
  ```
   -- export NODE_OPTIONS="--max-old-space-size=8192";
  ```
  -- If so, retry 
  ```
     -- npm run ionic:Build --prod
  ```
  
√ Do you make a correct build of your branch, using prod flags?? Well, check this out:
  -- now you are in conditions to go ahead with your publish.
  --- Are you logged into Firebase Cli?
  ---- If so, you can just commit your deploy: 
  ``` firebase deploy ```
  ---- if not, you may log into Firebase, and then commit the ```firebase deploy```command.
  
