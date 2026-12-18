import { defineConfig } from 'vite';
import { sampleProjects } from './src/fixtures/project-catalog.ts';
import { createFixtureStore } from '../../packages/task-graphql-fixture/src/project_tasks/fixture-store.ts';
import { createFixtureGraphQL } from '../../packages/task-graphql-fixture/src/project_tasks/schema.ts';

// Deliberately separate from normal Vite and production build. Test principals only.
export default defineConfig(({ command, mode }) => {
  if (command !== 'serve' || mode !== 'graphql-fixture') throw new Error('Only for the loopback rehearsal');
  const actor = { id: 'fictional-owner' };
  const execute = createFixtureGraphQL(createFixtureStore(sampleProjects.map((project) => ({
    projectId: project.id, revision: 0,
    ownerId: project.id === 'website' ? actor.id : 'other-fictional-owner',
    tasks: project.jobs.map((title, index) => ({ id: `seed-${index}`, title, done: index === 0 })),
  }))));
  return {
    server: { host: '127.0.0.1', strictPort: true },
    plugins: [{
      name: 'sample-checklist-http',
      configureServer(server) {
        server.middlewares.use('/__fixture/project-tasks', async (req, res) => {
          res.setHeader('Cache-Control', 'no-store');
          const loopbackHost = /^127\.0\.0\.1:\d{1,5}$/.test(req.headers.host ?? '');
          const localOrigin = `http://${req.headers.host}`;
          if (!loopbackHost || req.url !== '/' || req.method !== 'POST'
              || req.headers['content-type'] !== 'application/json'
              || req.headers.origin !== localOrigin) {
            res.writeHead(403).end();
            return;
          }
          try {
            let bytes = 0;
            const chunks = [];
            for await (const chunk of req) {
              bytes += chunk.length;
              if (bytes > 8192) { res.writeHead(413).end(); return; }
              chunks.push(chunk);
            }
            const { query, variables } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            if (typeof query !== 'string' || !variables || typeof variables !== 'object' || Array.isArray(variables)) {
              res.writeHead(400).end();
              return;
            }
            const result = await execute({ actor, source: query, variables });
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
          } catch {
            if (!res.headersSent) res.writeHead(400).end();
          }
        });
      },
    }],
  };
});
