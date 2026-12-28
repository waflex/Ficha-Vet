// Executed once by the official MongoDB image with root bootstrap credentials.
// The application receives only the limited user; the real data is never imported.
const appDB=db.getSiblingDB('fichavet_demo');
appDB.createUser({user:process.env.MONGO_APP_USER,pwd:process.env.MONGO_APP_PASSWORD,roles:[{role:'readWrite',db:'fichavet_demo'}]});
