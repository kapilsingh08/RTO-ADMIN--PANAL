const Staff = require('../model/staff');

exports.createStaff = async (req,res)=>{
  try{
    const staff = await Staff.create(req.body);
    res.status(201).json(staff);
  }catch(e){
    res.status(400).json({ message: e.message });
  }
};

exports.updateStaff = async (req,res)=>{
  try{
    const updated = await Staff.findByIdAndUpdate(req.params.id, req.body, { new:true, runValidators:true });
    if(!updated) return res.status(404).json({ message: 'Staff not found' });
    res.json(updated);
  }catch(e){
    res.status(400).json({ message: e.message });
  }
};

exports.getStaff = async (req,res)=>{
  const staff = await Staff.find().sort({ createdAt:-1 });
  res.json(staff);
};

exports.getStaffById = async (req,res)=>{
  const staff = await Staff.findById(req.params.id);
  if(!staff) return res.status(404).json({ message:'Not found' });
  res.json(staff);
};

exports.deleteStaff = async (req,res)=>{
  await Staff.findByIdAndDelete(req.params.id);
  res.json({ message:'Deleted' });
};
