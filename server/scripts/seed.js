import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import VendorRequest from '../models/VendorRequest.js';

dotenv.config();

/**
 * Seed demo users and vendor request for testing
 */
const seedUsers = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await VendorRequest.deleteMany({});

    // Create demo users (use create so pre-save hooks hash passwords)
    const users = [
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
      },
      {
        name: 'Manager User',
        email: 'manager@example.com',
        password: 'manager123',
        role: 'manager',
      },
      {
        name: 'Procurement User',
        email: 'procurement@example.com',
        password: 'procurement123',
        role: 'procurement',
      },
      {
        name: 'Demo Vendor',
        email: 'vendor@example.com',
        password: 'vendor123',
        role: 'vendor',
      },
    ];

    const createdUsers = [];
    for (const user of users) {
      const created = await User.create(user); // runs pre('save') and hashes password
      createdUsers.push(created);
    }

    // Create approved VendorRequest for demo vendor (so they can submit proposals)
    const vendorUser = createdUsers.find((u) => u.role === 'vendor');
    if (vendorUser) {
      await VendorRequest.create({
        vendorName: vendorUser.name,
        companyName: 'Demo Vendor Co.',
        email: vendorUser.email,
        phone: '+1 234 567 8900',
        address: { city: 'New York', country: 'USA' },
        businessType: 'IT Services',
        gstTaxId: 'GST123456',
        status: 'Approved',
        userId: vendorUser._id,
      });
      console.log('Demo vendor request created and linked to vendor user');
    }

    console.log('Demo users created:');
    createdUsers.forEach((user) => {
      console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();
