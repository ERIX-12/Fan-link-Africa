import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 4010);
const server = createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  if (request.url === '/api/auth/me') {
    response.writeHead(200);
    response.end(JSON.stringify({ id: 'ci-supporter', role: 'SUPPORTER', email: 'ci@example.invalid' }));
    return;
  }
  response.writeHead(503);
  response.end(JSON.stringify({ message: 'Catalog API intentionally unavailable in visual fallback verification.' }));
});
server.listen(port, '127.0.0.1', () => process.stdout.write(`Visual verification API listening on ${port}\n`));
