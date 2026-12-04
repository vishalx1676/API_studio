import History from '../models/History.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listHistory = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').slice(0, 100);
  const filter = { user: req.user._id };
  if (q) filter.$or = [{ name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }, { 'request.url': { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }];
  const items = await History.find(filter).sort({ createdAt: -1 }).limit(100).select('-__v');
  res.json({ items });
});
export const getHistory = asyncHandler(async (req, res) => {
  const item = await History.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ message: 'History item not found' });
  res.json({ item });
});
export const deleteHistory = asyncHandler(async (req, res) => {
  const item = await History.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ message: 'History item not found' });
  res.json({ message: 'History item deleted' });
});
