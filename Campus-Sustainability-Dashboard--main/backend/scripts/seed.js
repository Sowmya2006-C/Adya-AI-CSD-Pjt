require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('../models/User');
const Challenge = require('../models/Challenge');
const Badge = require('../models/Badge');
const Reward = require('../models/Reward');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sustainability_dashboard', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected for seeding'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin',
    department: 'Administration',
    points: 500,
    level: 5
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    department: 'Computer Science',
    points: 350,
    level: 3
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    department: 'Environmental Science',
    points: 420,
    level: 4
  },
  {
    name: 'Bob Johnson',
    email: 'bob@example.com',
    password: 'password123',
    department: 'Business',
    points: 180,
    level: 2
  },
  {
    name: 'Alice Williams',
    email: 'alice@example.com',
    password: 'password123',
    department: 'Arts',
    points: 250,
    level: 3
  }
];

const badges = [
  {
    name: 'Sustainability Champion',
    description: 'Awarded for completing 10 sustainability challenges',
    icon: 'trophy',
    category: 'achievement',
    criteria: 'Complete 10 sustainability challenges',
    pointsBonus: 50,
    rarity: 'rare'
  },
  {
    name: 'Energy Saver',
    description: 'Awarded for completing 5 energy-related challenges',
    icon: 'lightbulb',
    category: 'achievement',
    criteria: 'Complete 5 energy-related challenges',
    pointsBonus: 30,
    rarity: 'uncommon'
  },
  {
    name: 'Water Warrior',
    description: 'Awarded for completing 5 water-related challenges',
    icon: 'water',
    category: 'achievement',
    criteria: 'Complete 5 water-related challenges',
    pointsBonus: 30,
    rarity: 'uncommon'
  },
  {
    name: 'Waste Reducer',
    description: 'Awarded for completing 5 waste-related challenges',
    icon: 'recycle',
    category: 'achievement',
    criteria: 'Complete 5 waste-related challenges',
    pointsBonus: 30,
    rarity: 'uncommon'
  },
  {
    name: 'First Steps',
    description: 'Awarded for completing your first challenge',
    icon: 'footprints',
    category: 'milestone',
    criteria: 'Complete your first challenge',
    pointsBonus: 10,
    rarity: 'common'
  }
];

const challenges = [
  {
    title: 'Campus Clean-up Day',
    description: 'Participate in the campus clean-up day to help remove litter and beautify our campus.',
    category: 'waste',
    points: 50,
    difficulty: 'medium',
    startDate: new Date(),
    endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    verificationMethod: 'photo',
    impactMetric: 'Pounds of waste collected',
    isActive: true
  },
  {
    title: 'Reduce Single-Use Plastics',
    description: 'Avoid using single-use plastics (straws, cups, utensils) for one week and document your experience.',
    category: 'waste',
    points: 30,
    difficulty: 'easy',
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    verificationMethod: 'both',
    impactMetric: 'Items avoided',
    isActive: true
  },
  {
    title: 'Energy Audit',
    description: 'Conduct an energy audit of your dorm room or apartment and identify ways to reduce energy consumption.',
    category: 'energy',
    points: 40,
    difficulty: 'medium',
    startDate: new Date(),
    endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    verificationMethod: 'text',
    impactMetric: 'kWh saved',
    isActive: true
  },
  {
    title: 'Water Conservation Challenge',
    description: 'Implement at least three water conservation techniques in your daily routine for one week.',
    category: 'water',
    points: 35,
    difficulty: 'easy',
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    verificationMethod: 'both',
    impactMetric: 'Gallons saved',
    isActive: true
  },
  {
    title: 'Sustainable Transportation Week',
    description: 'Use sustainable transportation (walking, biking, public transit) for all your campus commutes for one week.',
    category: 'transportation',
    points: 45,
    difficulty: 'medium',
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    verificationMethod: 'photo',
    impactMetric: 'Miles not driven',
    isActive: true
  },
  {
    title: 'Meatless Monday',
    description: 'Go vegetarian or vegan for a day and share your experience and favorite plant-based recipes.',
    category: 'food',
    points: 25,
    difficulty: 'easy',
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    verificationMethod: 'both',
    impactMetric: 'CO2 emissions avoided',
    isActive: true
  }
];

const rewards = [
  {
    title: 'Campus Bookstore $10 Gift Card',
    description: 'A $10 gift card to use at the campus bookstore.',
    pointsCost: 100,
    quantity: 50,
    expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
    isActive: true,
    sponsor: 'Campus Bookstore'
  },
  {
    title: 'Sustainable Water Bottle',
    description: 'A high-quality reusable water bottle with the university logo.',
    pointsCost: 75,
    quantity: 100,
    isActive: true,
    sponsor: 'University Sustainability Office'
  },
  {
    title: 'Free Coffee for a Week',
    description: 'Enjoy a free coffee every day for a week at the campus coffee shop.',
    pointsCost: 150,
    quantity: 20,
    expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    isActive: true,
    sponsor: 'Campus Coffee Shop'
  },
  {
    title: 'Sustainable Living Workshop',
    description: 'Free entry to an exclusive sustainable living workshop hosted by experts.',
    pointsCost: 200,
    quantity: 30,
    expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
    isActive: true,
    sponsor: 'Environmental Science Department'
  },
  {
    title: 'Priority Course Registration',
    description: 'Get priority registration for next semester's courses.',
    pointsCost: 500,
    quantity: 5,
    expiryDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 days from now
    isActive: true,
    sponsor: 'University Registrar'
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Challenge.deleteMany({});
    await Badge.deleteMany({});
    await Reward.deleteMany({});

    console.log('Database cleared');

    // Create users with hashed passwords
    const createdUsers = [];
    for (const user of users) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(user.password, salt);
      
      const newUser = await User.create({
        ...user,
        password: hashedPassword
      });
      
      createdUsers.push(newUser);
    }

    console.log(`${createdUsers.length} users created`);

    // Create badges
    const createdBadges = await Badge.insertMany(badges);
    console.log(`${createdBadges.length} badges created`);

    // Create challenges with admin user as creator
    const adminUser = createdUsers.find(user => user.role === 'admin');
    const createdChallenges = [];
    
    for (const challenge of challenges) {
      const newChallenge = await Challenge.create({
        ...challenge,
        createdBy: adminUser._id
      });
      
      createdChallenges.push(newChallenge);
    }

    console.log(`${createdChallenges.length} challenges created`);

    // Create rewards with admin user as creator
    const createdRewards = [];
    
    for (const reward of rewards) {
      const newReward = await Reward.create({
        ...reward,
        createdBy: adminUser._id
      });
      
      createdRewards.push(newReward);
    }

    console.log(`${createdRewards.length} rewards created`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();