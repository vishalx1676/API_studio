import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, trim: true, maxlength: 100, default: 'Untitled request' },
  request: {
    method: { type: String, required: true },
    url: { type: String, required: true },
    headers: { type: mongoose.Schema.Types.Mixed, default: {} },
    params: { type: mongoose.Schema.Types.Mixed, default: {} },
    body: { type: mongoose.Schema.Types.Mixed, default: null },
    auth: { type: mongoose.Schema.Types.Mixed, default: { type: 'none' } }
  },
  response: {
    status: Number, statusText: String, duration: Number,
    headers: mongoose.Schema.Types.Mixed, data: mongoose.Schema.Types.Mixed,
    size: Number, error: String
  }
}, { timestamps: true });

historySchema.index({ user: 1, createdAt: -1 });
export default mongoose.model('History', historySchema);
