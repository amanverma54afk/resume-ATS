import dotenv from 'dotenv';

dotenv.config();

const [{ default: app }, { default: connectDB }] = await Promise.all([
  import('./app.js'),
  import('./config/db.js')
]);

const PORT = process.env.PORT || 8080;

async function startServer() {
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Resumely server running on port ${PORT}`);
  });
}

startServer().catch(error => {
  console.error(`Backend startup failed: ${error.message}`);
  process.exitCode = 1;
});
