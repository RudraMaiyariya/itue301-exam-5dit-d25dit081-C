require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');
const { computeParcelCharge } = require('./utils/chargeCalculator');

const seedDatabase = async () => {
  await connectDB();

  await Parcel.deleteMany({});
  await Hub.deleteMany({});
  await Customer.deleteMany({});

  const hubs = await Hub.insertMany([
    {
      name: 'Anand Central Dispatch',
      city: 'Anand',
      pincode: '388001',
      isOperational: true,
    },
    {
      name: 'Ahmedabad SG Highway Hub',
      city: 'Ahmedabad',
      pincode: '380054',
      isOperational: true,
    },
    {
      name: 'Surat Ring Road Hub',
      city: 'Surat',
      pincode: '395002',
      isOperational: true,
    },
    {
      name: 'Vadodara Maintenance Depot',
      city: 'Vadodara',
      pincode: '390001',
      isOperational: false,
    },
  ]);

  const customerPassword = await bcrypt.hash('Customer@123', 10);
  const agentPassword = await bcrypt.hash('Agent@123', 10);

  const [customer, agent] = await Customer.insertMany([
    {
      name: 'Aarav Patel',
      email: 'aarav@swiftparcel.in',
      password: customerPassword,
      phone: '9876543210',
      role: 'customer',
    },
    {
      name: 'Vikram Desai',
      email: 'agent@swiftparcel.in',
      password: agentPassword,
      phone: '9825011223',
      role: 'agent',
    },
  ]);

  await Parcel.insertMany([
    {
      trackingId: 'SP10002401',
      customerId: customer._id,
      originHubId: hubs[0]._id,
      destinationCity: 'Rajkot',
      weightKg: 2,
      serviceType: 'express',
      charge: computeParcelCharge(2, 'express'),
      status: 'booked',
    },
    {
      trackingId: 'SP10002402',
      customerId: customer._id,
      originHubId: hubs[1]._id,
      destinationCity: 'Surat',
      weightKg: 4.5,
      serviceType: 'standard',
      charge: computeParcelCharge(4.5, 'standard'),
      status: 'in-transit',
    },
  ]);

  console.log('[SEED] Hubs seeded:', hubs.length);
  console.log('[SEED] Customer login: aarav@swiftparcel.in / Customer@123');
  console.log('[SEED] Agent login   : agent@swiftparcel.in / Agent@123');

  await mongoose.disconnect();
};

seedDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[SEED] Failed:', err);
    process.exit(1);
  });
