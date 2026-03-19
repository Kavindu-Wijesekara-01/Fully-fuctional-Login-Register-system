import { Pool } from 'pg';
import dotenv from 'dotenv';

// .env file eke thiyena variables load karaganna
dotenv.config();

// Connection Pool ekak hadanawa
const pool = new Pool({
  connectionString: process.env.DB_URI,
});

// Database eka hariyata connect unada kiyala check karanna function ekak
export const connectDB = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ PostgreSQL Database eka successfully connect una!');
    client.release(); // Connection eka apahu pool ekata denawa
  } catch (error) {
    console.error('❌ Database connection eka fail una:', error);
    process.exit(1); // App eka nawaththanawa connection eka nethnam
  }
};

export default pool;