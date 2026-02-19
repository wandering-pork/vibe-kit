import { Router } from 'express';
import { Orchestrator } from '../../installer/orchestrator.js';
import type { InstallPlan, ProgressEvent } from '../../installer/types.js';

export const installRoutes = Router();

/**
 * POST / - Starts the installation process and streams progress via SSE.
 *
 * Body: InstallPlan (JSON)
 * Response: text/event-stream with ProgressEvent JSON payloads
 */
installRoutes.post('/', (req, res) => {
  const plan = req.body as InstallPlan;

  if (!plan || !plan.stack || !Array.isArray(plan.tools) || !Array.isArray(plan.mcpServers)) {
    res.status(400).json({ error: 'Invalid install plan' });
    return;
  }

  // Set up SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const orchestrator = new Orchestrator();

  // Forward every progress event as an SSE message
  orchestrator.on('progress', (event: ProgressEvent) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  });

  // Run the install and close the stream when done
  orchestrator
    .run(plan)
    .then(() => {
      res.write(`data: ${JSON.stringify({ type: 'done', timestamp: Date.now() })}\n\n`);
      res.end();
    })
    .catch((err: any) => {
      const errorEvent: ProgressEvent = {
        type: 'error',
        error: {
          message: err.message ?? String(err),
          recoverable: false,
        },
        timestamp: Date.now(),
      };
      res.write(`data: ${JSON.stringify(errorEvent)}\n\n`);
      res.end();
    });

  // Handle client disconnect
  req.on('close', () => {
    orchestrator.removeAllListeners('progress');
  });
});
