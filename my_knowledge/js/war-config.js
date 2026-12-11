/* Knowledge War settings.

   1) ONLINE PLAY (players on different phones): create a free Firebase Realtime Database and paste its settings below.
      Leave firebase as null and the war runs in same-device mode (you can still play Kbot).
      Example:
      firebase:{apiKey:"AIza...",authDomain:"my-app.firebaseapp.com",databaseURL:"https://my-app-default-rtdb.firebaseio.com",projectId:"my-app",appId:"1:123:web:abc"}

   2) AI QUESTIONS for Custom Rooms (any topic a host types, for example "Premier League"):
      deploy the small server in the ai-server folder (see ai-server/README.txt) and paste its web address as aiEndpoint.
      Never put your Anthropic API key in this file. Leave aiEndpoint as null and Custom Rooms use the built-in topics only. */
const WAR_CONFIG={firebase:null,aiEndpoint:null};
