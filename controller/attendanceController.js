const Attendance = require('../model/attendance');
const Staff = require('../model/staff');

exports.clockIn = async (req, res) => {
  try {
    const { staffId } = req.params;
    const staff = await Staff.findById(staffId);
    if (!staff) return res.status(404).json({ message: 'Staff not found' });

    // Define start and end of today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Find today's attendance record by date range
    let att = await Attendance.findOne({
      staff: staffId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (att && att.clockIn)
      return res.status(400).json({ message: 'Already clocked in today' });

    if (!att)
      att = new Attendance({
        staff: staffId,
        date: new Date(),
      });

    att.clockIn = new Date();
    att.status = 'present';
    await att.save();

    res.status(200).json({
      message: 'Clock-in successful',
      attendance: att,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};


// Clock out: set clockOut and calculate duration
exports.clockOut = async (req,res)=>{
  try{
    const { staffId } = req.params;
    const today = new Date();
    today.setHours(0,0,0,0);

    const att = await Attendance.findOne({ staff: staffId, date: today });
    if(!att || !att.clockIn) return res.status(400).json({ message:'No clock-in record found' });
    if(att.clockOut) return res.status(400).json({ message:'Already clocked out' });

    att.clockOut = new Date();
    await att.save(); // pre-save calculates duration
    res.json(att);
  }catch(e){
    res.status(500).json({ message: e.message });
  }
};

// Manual create/edit attendance (admin)
exports.createOrUpdateAttendance = async (req,res)=>{
  try{
    const { staffId } = req.params;
    const { date, clockIn, clockOut, status, shift } = req.body;
    const day = new Date(date);
    day.setHours(0,0,0,0);

    let att = await Attendance.findOne({ staff: staffId, date: day });
    if(!att){
      att = new Attendance({ staff: staffId, date: day });
    }
    if(clockIn) att.clockIn = new Date(clockIn);
    if(clockOut) att.clockOut = new Date(clockOut);
    if(status) att.status = status;
    if(shift) att.shift = shift;
    await att.save();
    res.json(att);
  }catch(e){
    res.status(400).json({ message: e.message });
  }
};

// Attendance report: by staff, by date range
exports.getAttendance = async (req,res)=>{
  try{
    const { staffId, from, to } = req.query;
    const filter = {};
    if(staffId) filter.staff = staffId;
    if(from || to){
      filter.date = {};
      if(from) filter.date.$gte = new Date(from);
      if(to) {
        const t = new Date(to);
        t.setHours(23,59,59,999);
        filter.date.$lte = t;
      }
    }
    const rows = await Attendance.find(filter).populate('staff shift').sort({ date:-1 });
    res.json(rows);
  }catch(e){
    res.status(500).json({ message: e.message });
  }
};
