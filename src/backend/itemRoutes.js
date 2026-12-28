// All the addresses (routes) that deal with items.
// GET = read, POST = create, PUT = change, DELETE = remove.
import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import Item from './Item.js';

const router = express.Router();
const imageTypes = ['image/jpeg', 'image/png', 'image/gif'];

// "multer" reads uploaded files from a form
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB, to save database space
  fileFilter: (req, file, cb) => {
    if (imageTypes.includes(file.mimetype)) return cb(null, true);
    cb(Object.assign(new Error('Only JPG, PNG or GIF photos are allowed'), { status: 400 }));
  },
});

// The only fields a user may set. "owner" is left out on purpose,
// so nobody can post or move an item under someone else's name.
const fields = ['name', 'itemType', 'brandName', 'modelType', 'itemQuantity',
  'itemEstimatedValue', 'itemDurationOfUsage', 'itemDefects', 'itemRegion',
  'itemCityZone', 'itemSubcityWoreda', 'itemSpecificArea', 'itemsWillingToAccept'];

function pickFields(body) {
  return Object.fromEntries(
    fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]])
  );
}

// Makes typed search text safe to use inside a search pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Sends a clear message when saving fails
function sendError(res, error) {
  if (error.name === 'ValidationError') {
    return res.status(400).send({ error: 'Please fill in the name, category and region' });
  }
  console.error(error);
  res.status(500).send({ error: 'Something went wrong' });
}

// Finds the item in the address (/items/:id), or answers "not found"
async function findItem(req, res, next) {
  try {
    const item = mongoose.isValidObjectId(req.params.id)
      && await Item.findById(req.params.id);
    if (!item) return res.status(404).send({ error: 'Item not found' });
    req.item = item;
    next();
  } catch (error) {
    sendError(res, error);
  }
}

// LIST and SEARCH, e.g. /items?q=phone&category=Electronics&region=Oromia
// Add &mine=true to get only your own items.
router.get('/', async (req, res) => {
  try {
    const { q, category, region, mine } = req.query;
    const filter = {};
    if (typeof category === 'string' && category) filter.itemType = category;
    if (typeof region === 'string' && region) filter.itemRegion = region;
    if (mine === 'true') filter.owner = req.user._id;
    if (typeof q === 'string' && q.trim()) {
      // "i" means capital letters don't matter
      const pattern = new RegExp(escapeRegex(q.trim()), 'i');
      filter.$or = [{ name: pattern }, { brandName: pattern }, { modelType: pattern }];
    }

    const items = await Item.find(filter)
      .select('-file.data')          // leave the photos out, they are large
      .sort({ createdAt: -1 })       // newest first
      .limit(60)
      .populate('owner', 'username'); // swap the owner id for their username
    res.send(items);
  } catch (error) {
    sendError(res, error);
  }
});

// The photo of one item, used as <img src="/api/items/ID/image">
router.get('/:id/image', findItem, (req, res) => {
  const { file } = req.item;
  if (!file?.data || !imageTypes.includes(file.contentType)) return res.sendStatus(404);
  res.set('Content-Type', file.contentType);
  res.set('X-Content-Type-Options', 'nosniff');
  res.send(file.data);
});

// CREATE
router.post('/', upload.single('itemImage'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).send({ error: 'Please add a photo' });
    await Item.create({
      ...pickFields(req.body),
      owner: req.user._id,
      file: { data: req.file.buffer, contentType: req.file.mimetype },
    });
    res.status(201).send({ message: 'Item saved' });
  } catch (error) {
    sendError(res, error);
  }
});

// EDIT: only the owner
router.put('/:id', findItem, upload.single('itemImage'), async (req, res) => {
  try {
    if (!req.item.owner?.equals(req.user._id)) {
      return res.status(403).send({ error: 'You can only edit your own items' });
    }
    req.item.set(pickFields(req.body));
    if (req.file) {
      req.item.file = { data: req.file.buffer, contentType: req.file.mimetype };
    }
    await req.item.save();
    res.send({ message: 'Item updated' });
  } catch (error) {
    sendError(res, error);
  }
});

// DELETE: the owner, or an admin
router.delete('/:id', findItem, async (req, res) => {
  try {
    const isOwner = req.item.owner?.equals(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).send({ error: 'You can only delete your own items' });
    }
    await req.item.deleteOne();
    res.send({ message: 'Item deleted' });
  } catch (error) {
    sendError(res, error);
  }
});

export default router;
