const express = require('express');
const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

app.get("/", (req, res) => {
    res.send("PropertyDeko Backend is Live 🚀");
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/property-deko')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// ============ SCHEMAS ============

// Admin Schema
const adminSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  email: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Property Schema
const propertySchema = new mongoose.Schema({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  location: { type: String, required: true },
  type: { type: String, required: true },
  beds: { type: Number, required: true },
  baths: { type: Number, required: true },
  sqft: { type: Number, required: true },
  description: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Lead Schema
const leadSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  propertyId: { type: String },
  source: { type: String, default: 'popup' },
  createdAt: { type: Date, default: Date.now }
});

const Admin = mongoose.model('Admin', adminSchema);
const Property = mongoose.model('Property', propertySchema);
const Lead = mongoose.model('Lead', leadSchema);

// ============ EMAIL SETUP ============
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// ============ MIDDLEWARE ============
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, admin) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.admin = admin;
    next();
  });
};

// ============ ROUTES ============

// 1. ADMIN LOGIN
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    let admin = await Admin.findOne({ username });
    
    // If admin doesn't exist, create default admin on first login
    if (!admin && username === 'admin' && password === 'admin123') {
      const hashedPassword = await bcryptjs.hash(password, 10);
      admin = new Admin({
        username,
        password: hashedPassword,
        email: process.env.ADMIN_EMAIL || 'admin@propertydeko.com'
      });
      await admin.save();
    }

    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await bcryptjs.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: admin._id, username: admin.username }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '24h' });
    res.json({ token, admin: { username: admin.username, email: admin.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. GET ALL PROPERTIES
app.get('/api/properties', async (req, res) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 });
    res.json(properties);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. ADD PROPERTY (Admin only)
app.post('/api/properties', authenticateToken, async (req, res) => {
  try {
    const { title, price, location, type, beds, baths, sqft, description } = req.body;

    const property = new Property({
      title, price, location, type, beds, baths, sqft, description
    });

    await property.save();
    res.status(201).json({ message: 'Property added successfully', property });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. UPDATE PROPERTY (Admin only)
app.put('/api/properties/:id', authenticateToken, async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: 'Property updated successfully', property });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. DELETE PROPERTY (Admin only)
app.delete('/api/properties/:id', authenticateToken, async (req, res) => {
  try {
    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. CAPTURE LEAD
app.post('/api/leads', async (req, res) => {
  try {
    const { fullName, email, phone, propertyId } = req.body;

    const lead = new Lead({
      fullName, email, phone, propertyId, source: 'website'
    });

    await lead.save();

    // Send email to admin
    if (process.env.EMAIL_USER) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
          subject: `🎉 New Lead: ${fullName}`,
          html: `
            <h2>New Lead Received!</h2>
            <p><strong>Name:</strong> ${fullName}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Interested Property ID:</strong> ${propertyId || 'N/A'}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
          `
        });
      } catch (emailError) {
        console.log('Email sending skipped - configure EMAIL settings in .env');
      }
    }

    res.status(201).json({ message: 'Lead captured successfully', lead });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 7. GET ALL LEADS (Admin only)
app.get('/api/leads', authenticateToken, async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 8. DELETE LEAD (Admin only)
app.delete('/api/leads/:id', authenticateToken, async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 9. HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// ============ START SERVER ============
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

