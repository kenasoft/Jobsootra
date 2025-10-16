import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const checkConnection = async () => {
  try {
    console.log('🔍 Checking MongoDB connection...');
    console.log(`📍 Connection URI: ${process.env.MONGODB_URI}`);
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobsootra', {
      serverSelectionTimeoutMS: 5000
    });
    
    console.log('✅ MongoDB is running and accessible!');
    console.log(`📊 Connected to database: ${mongoose.connection.name}`);
    
    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`\n📁 Collections in database (${collections.length}):`);
    collections.forEach(col => {
      console.log(`   - ${col.name}`);
    });
    
    // Count documents
    if (collections.length > 0) {
      console.log('\n📈 Document counts:');
      for (const col of collections) {
        const count = await mongoose.connection.db.collection(col.name).countDocuments();
        console.log(`   - ${col.name}: ${count} documents`);
      }
    } else {
      console.log('\n💡 Database is empty. Run "npm run seed" to add sample data.');
    }
    
    await mongoose.connection.close();
    console.log('\n✅ Connection test completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ MongoDB connection failed!');
    console.error('Error:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Make sure MongoDB is running (run "mongod" or start MongoDB service)');
    console.log('   2. Check if the connection URI is correct in server/.env');
    console.log('   3. Verify MongoDB is listening on port 27017');
    console.log('   4. See DATABASE_SETUP.md for detailed instructions');
    process.exit(1);
  }
};

checkConnection();
