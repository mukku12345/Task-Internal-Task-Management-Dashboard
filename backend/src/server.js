const app = require('./app');
const config = require('./config');

const server = app.listen(config.port, () => {
  console.log(`task-manager-api listening on port ${config.port} [${config.env}]`);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled promise rejection:', err);
  server.close(() => process.exit(1));
});
