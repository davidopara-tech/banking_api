const app = require('./app');
const { connect } = require('./config/db');

const PORT = process.env.PORT || 4000;

async function boot() {
  await connect();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

boot().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
