const { Sequelize } = require('sequelize');
require('dotenv').config();

async function checkAndCreateDatabase() {
  const dialect = process.env.DB_DIALECT || 'mysql';
  if (dialect !== 'mysql') {
    console.log('Not using MySQL, skipping DB creation check.');
    return;
  }

  const dbName = process.env.DB_NAME || 'warehouse_wms';
  const dbUser = process.env.DB_USER || 'root';
  const dbPass = process.env.DB_PASSWORD || '';
  const dbHost = process.env.DB_HOST || 'localhost';

  // Connect without database first to create it
  const sequelize = new Sequelize('', dbUser, dbPass, {
    host: dbHost,
    dialect: 'mysql',
    logging: false
  });

  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL server.');

    await sequelize.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`Database "${dbName}" checked/created successfully.`);

    await sequelize.close();

    // Now try to connect to the actual database
    const dbSequelize = new Sequelize(dbName, dbUser, dbPass, {
      host: dbHost,
      dialect: 'mysql',
      logging: false
    });

    await dbSequelize.authenticate();
    console.log(`Successfully connected to database "${dbName}".`);
    await dbSequelize.close();

    process.exit(0);
  } catch (err) {
    console.error('FAILED to connect to MySQL:');
    console.error(err.message);
    if (err.code === 'ECONNREFUSED') {
      console.error('\nTIP: Make sure your MySQL service is running (XAMPP/MAMP/Native MySQL).');
    }
    process.exit(1);
  }
}

checkAndCreateDatabase();
