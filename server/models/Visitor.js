
import mongoose from 'mongoose'

const visitorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true },
  purpose: { type: String, required: true },
  personToMeet: { type: String, default: '' },

  // Visitor profile photo
  photo: { type: String, default: '' },

  status: {
    type: String,
    enum: ['Expected', 'Checked In', 'Checked Out'],
    default: 'Expected'
  },

  checkIn: { type: Date },
  checkOut: { type: Date },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true })

export default mongoose.model('Visitor', visitorSchema)
