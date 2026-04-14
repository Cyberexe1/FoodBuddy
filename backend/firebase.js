const admin = require('firebase-admin')
const path  = require('path')

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(
      path.resolve(__dirname, process.env.GOOGLE_APPLICATION_CREDENTIALS)
    ),
  })
}

const db = admin.firestore()
module.exports = { admin, db }
