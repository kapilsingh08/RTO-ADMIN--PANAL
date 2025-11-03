const Invoice = require('../model/invoice');

exports.createInvoice = async (req, res) => {
  const { order, customerName, totalAmount, discount = 0 } = req.body;
  

  if (!order || !totalAmount) {
    return res.status(400).json({ error: 'Order and totalAmount are required' });
  }

  try {
    const invoice = new Invoice({ order, customerName, totalAmount, discount });
    await invoice.save();
    res.status(201).json({ message: 'Invoice created', invoice });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};


exports.getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('order');
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ invoice });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};


exports.addPayment = async (req, res) => {
  const { mode, amount, transactionId } = req.body;
  const invoiceId = req.params.id;

  if (!mode || !amount) {
    return res.status(400).json({ error: 'Payment mode and amount are required' });
  }

  try {
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    invoice.payments.push({ mode, amount, transactionId });

    // Calculate total paid so far
    const paidAmount = invoice.payments.reduce((acc, p) => acc + p.amount, 0);
    if (paidAmount >= (invoice.totalAmount - invoice.discount)) {
      invoice.status = 'paid';
    } else if (paidAmount > 0) {
      invoice.status = 'partially_paid';
    }

    await invoice.save();
    res.json({ message: 'Payment added', invoice });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

exports.applyDiscount = async (req, res) => {
  const { discount } = req.body;
  const invoiceId = req.params.id;

  if (discount == null || discount < 0) {
    return res.status(400).json({ error: 'Valid discount is required' });
  }

  try {
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    invoice.discount = discount;

    // Recalculate status based on payments
    const paidAmount = invoice.payments.reduce((acc, p) => acc + p.amount, 0);
    if (paidAmount >= (invoice.totalAmount - invoice.discount)) {
      invoice.status = 'paid';
    } else if (paidAmount > 0) {
      invoice.status = 'partially_paid';
    } else {
      invoice.status = 'pending';
    }

    await invoice.save();
    res.json({ message: 'Discount applied', invoice });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};
