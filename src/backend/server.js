import dotenv from "dotenv";
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './User.js';
import multer from 'multer';
import session from 'express-session';
import connectMongoDBSession from 'connect-mongodb-session';

const app = express();
app.use(express.json());

/* ---------------------------------------
   DATABASE CONNECTION
---------------------------------------- */

const connectionString = process.env.MONGO_URI;

mongoose.connect(connectionString, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB Connected"))
.catch(err => console.error("MongoDB Error:", err));


/* ---------------------------------------
   SESSION STORE FIX
---------------------------------------- */

const MongoDBStore = connectMongoDBSession(session);

const store = new MongoDBStore({
  uri: connectionString,
  collection: 'sessions',
});

store.on("error", (error) => {
  console.error("Session store error:", error);
});

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store,
    cookie: { 
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'lax',
    },
  })
);


/* ---------------------------------------
   ACCOUNT ROUTES
---------------------------------------- */

// Never send the password hash to the browser
function publicUser(user) {
  const { password, __v, ...safe } = user.toObject();
  return safe;
}

// Only lets logged-in users through
async function requireLogin(req, res, next) {
  try {
    const user = req.session.userID && await User.findById(req.session.userID);
    if (!user) return res.status(401).send({ error: 'Please sign in' });
    req.user = user;
    next();
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Something went wrong' });
  }
}

app.post('/register', async (req, res) => {
  try {
    const { password, confirmpassword } = req.body;
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).send({ error: 'Password must be at least 8 characters' });
    }
    if (password !== confirmpassword) {
      return res.status(400).send({ error: 'Passwords do not match' });
    }

    // Copy only these fields, so nobody can register themselves as admin
    const fields = ['firstname', 'lastname', 'username', 'email',
      'region', 'cityzone', 'subcityworeda', 'pobox', 'snl', 'ssn'];
    const data = Object.fromEntries(fields.map((f) => [f, req.body[f]]));
    data.password = await bcrypt.hash(password, 10);

    const user = await User.create(data);
    res.status(201).send(publicUser(user));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).send({ error: 'That email or username is already taken' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).send({ error: 'Please fill in all required fields' });
    }
    console.error(error);
    res.status(500).send({ error: 'Registration failed' });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).send({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).send({ error: 'Incorrect email or password' });
    }

    // A new session id on every login
    req.session.regenerate((error) => {
      if (error) return res.status(500).send({ error: 'Login failed' });
      req.session.userID = user._id;
      res.send(publicUser(user));
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Login failed' });
  }
});

app.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) return res.status(500).send({ error: 'Logout failed' });
    res.clearCookie('connect.sid');
    res.send({ message: 'Logged out' });
  });
});

app.get('/check-auth', requireLogin, (req, res) => {
  res.send(publicUser(req.user));
});


/* ---------------------------------------
   ITEM UPLOAD FIXED
---------------------------------------- */

const itemSchema = new mongoose.Schema({
  name: String,
  itemType: String,
  brandName: String,
  modelType: String,
  itemQuantity: Number,
  itemEstimatedValue: String,
  itemDurationOfUsage: String,
  itemDefects: String,
  itemRegion: String,
  itemCityZone: String,
  itemSubcityWoreda: String,
  itemSpecificArea: String,
  itemsWillingToAccept: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  file: {
    data: Buffer,
    contentType: String,
  },
});

const Item = mongoose.model('Item', itemSchema);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB, to save database space
  fileFilter: (req, file, cb) =>
    cb(null, ['image/jpeg', 'image/png', 'image/gif'].includes(file.mimetype)),
});

app.post('/submit-item', requireLogin, upload.single('itemImage'), async (req, res) => {
  try {
    const newItem = new Item({
      ...req.body,
      owner: req.user._id,
      file: req.file
        ? {
            data: req.file.buffer,
            contentType: req.file.mimetype,
          }
        : null,
    });

    await newItem.save();
    res.status(201).send({ message: "Item saved successfully" });

  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});


/* ---------------------------------------
   GET ITEMS
---------------------------------------- */

app.get('/items', requireLogin, async (req, res) => {
  try {
    const items = await Item.find();
    res.status(200).send(items);
  } catch (error) {
    res.status(500).send(error);
  }
});


// Upload errors, such as a photo that is too large
app.use((error, req, res, next) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).send({ error: 'The photo must be smaller than 2 MB' });
  }
  next(error);
});

/* ---------------------------------------
   SERVER
---------------------------------------- */

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
