const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  staff: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  date: { type: Date, required: true },
  clockIn: { type: Date },
  clockOut: { type: Date },
  durationMinutes: { type: Number, default: 0 }, // calculated
  shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift' }, // optional assigned shift
  status: { type: String, enum: ['present','absent','on_leave','half_day'], default: 'present' },
  notes: String
}, { timestamps: true });

// calculate duration when saved (if both times present)
attendanceSchema.pre('save', function(next){
  if(this.clockIn && this.clockOut){
    const diff = (new Date(this.clockOut) - new Date(this.clockIn)) / 1000 / 60; // minutes
    this.durationMinutes = Math.max(0, Math.round(diff));
  }
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
