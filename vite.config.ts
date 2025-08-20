import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Mock SSE endpoint at /api/agent/stream
    configureServer(server) {
      server.middlewares.use('/api/agent/stream', (req, res) => {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        const send = (type: string, payload: any) => {
          res.write(`data: ${JSON.stringify({ type, ...payload })}\n\n`);
        };

        // Demo sequence
        let percent = 0;
        send('AGENT/MESSAGE', { message: { id: crypto.randomUUID?.() || String(Math.random()), at: new Date().toISOString(), from: 'agent', text: 'Hello! I am reviewing this case.' } });
        const timer = setInterval(() => {
          percent += 10;
          if (percent <= 60) send('AGENT/PROGRESS', { percent });
          if (percent === 30) {
            send('AGENT/MESSAGE', { message: { id: crypto.randomUUID?.() || String(Math.random()), at: new Date().toISOString(), from: 'agent', text: 'I detected an income mismatch. Confidence 0.82', confidence: 0.82, risk: 'high' } });
          }
          if (percent === 60) {
            send('AGENT/ASK_INPUT', { fields: [
              { id: 'income', label: 'Correct Income', type: 'number', required: true },
              { id: 'docType', label: 'Select Document Type', type: 'select', options: [{label:'Bank Statement', value:'bank'},{label:'Paystub', value:'paystub'}] }
            ], context: { reason: 'Need human confirmation' } });
          }
          if (percent >= 90) {
            send('AGENT/MESSAGE', { message: { id: crypto.randomUUID?.() || String(Math.random()), at: new Date().toISOString(), from: 'agent', text: 'Thanks! Recomputing risk…' } });
            send('AGENT/PROGRESS', { percent: 95 });
            clearInterval(timer);
            setTimeout(() => {
              send('AGENT/MESSAGE', { message: { id: crypto.randomUUID?.() || String(Math.random()), at: new Date().toISOString(), from: 'agent', text: 'Decision: Conditional approval recommended (conf 0.77).' , confidence: 0.77}});
              send('AGENT/DONE', {});
              res.end();
            }, 1200);
          }
        }, 800);

        req.on('close', () => clearInterval(timer));
      });
    }
  }
});
