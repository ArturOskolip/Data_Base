import pg from 'pg'
import dotenv from 'dotenv'
dotenv.config()

const { Pool } = pg;
const pool = new Pool({
   connectionString: `${process.env.DB_URL}`,
   ssl: {
      rejectUnauthorized: false
   }
});
const initializeDatabase = async () => {
   console.log('Initializing data database...');

  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS food_items (
    id SERIAL PRIMARY KEY,
    food_name TEXT NOT NULL,      
    cost TEXT NOT NULL,   
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
   `;

   try {
      const client = await pool.connect();
      await pool.query(createTableQuery);
      console.log('---The server is ready to go.---');
   } catch (error) {
      console.error('Error initializing database:', error.message);
      console.error('Full error:', error);
      throw error;
   }
};
await initializeDatabase();

async function addFoodItem(food_name, cost) {
    const query = `
        INSERT INTO food_items (
            food_name,
            cost
        ) 
        VALUES ($1, $2) 
        RETURNING *`;

    const values = [food_name, cost];
   
    try {
       const res = await pool.query(query, values);
       console.log('Food item added:', res.rows[0]);
    } catch (err) {
        console.error('Error:', err.message);
    }
}


async function allFoodItems() {
    const res = await pool.query('SELECT * FROM food_items');
    
    console.table(res.rows)
    return res.rows
}


async function deleteFoodItem(id) {
    const query = `
        DELETE FROM food_items 
        WHERE id = $1
        RETURNING *`;
    const values = [id];

     try {
    const res = await pool.query(query, values);
    
    if (res.rows.length > 0) {
        console.log(`Food item with id:${id} deleted:`, res.rows[0]);
    } else {
        console.log(`Food item with id:${id} not found`);
    }
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}




(async () => {
   try {

      switch(process.argv[2]) { 
        
        case 'list': {
            await allFoodItems();
            break;
        } 

        case 'add': {
            await addFoodItem(process.argv[3], process.argv[4]);
            break;
        }
        
        case 'delete': {
            const id = parseInt(process.argv[3]);
            await deleteFoodItem(id);
            break;
        }
        
        case "help": {
            console.log("All comands:");
            console.log("node db.js list - show all Food Items");
            console.log("node db.js add (food_name) (cost)");
            console.log("node db.js delete (id)");
            break;
        }
      }

   }


    catch (err) {
      console.error("Error:", err.message);
   } finally {
      console.log('---The database has finished working.---');
}
})();

