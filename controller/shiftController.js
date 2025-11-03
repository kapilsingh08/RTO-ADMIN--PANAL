const Shift = require('../model/shift');

exports.createShift = async (req,res)=>{
  try{
    const shift = await Shift.create(req.body);
    res.status(201).json(shift);
  }catch(e){
    res.status(400).json({ message: e.message });
  }
};

exports.updateShift = async (req,res)=>{
  try{
    const shift = await Shift.findByIdAndUpdate(req.params.id, req.body, { new:true, runValidators:true });
    res.json(shift);
  }catch(e){
    res.status(400).json({ message: e.message });
  }
};

exports.getShifts = async (req,res)=>{
  const shifts = await Shift.find().sort({ createdAt:-1 });
  res.json(shifts);
};

exports.deleteShift = async (req,res)=>{
  await Shift.findByIdAndDelete(req.params.id);
  res.json({ message:'Shift deleted' });
};
