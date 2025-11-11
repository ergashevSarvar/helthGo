const http = require('http');
const crypto = require('crypto');
const { exec } = require('child_process');

// Configuration
const PORT = 9000;
const SECRET = 'your-webhook-secret-here'; // GitHub webhook secret
const DEPLOY_SCRIPT = '/med/med/deploy/scripts/auto-deploy-frontend.sh';

// Create HTTP server
const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/webhook') {
        let body = '';
        
        req.on('data', (chunk) => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                // Verify GitHub signature
                const signature = req.headers['x-hub-signature-256'];
                const expectedSignature = 'sha256=' + crypto
                    .createHmac('sha256', SECRET)
                    .update(body)
                    .digest('hex');
                
                if (signature !== expectedSignature) {
                    console.log('Invalid signature');
                    res.writeHead(401);
                    res.end('Unauthorized');
                    return;
                }
                
                const payload = JSON.parse(body);
                
                // Check if this is a push to main branch
                if (payload.ref === 'refs/heads/main') {
                    console.log('Push to main branch detected. Running deployment...');
                    
                    // Execute deployment script
                    exec(`bash ${DEPLOY_SCRIPT}`, (error, stdout, stderr) => {
                        if (error) {
                            console.error('Deployment error:', error);
                            console.error('stderr:', stderr);
                        } else {
                            console.log('Deployment output:', stdout);
                        }
                    });
                    
                    res.writeHead(200);
                    res.end('Deployment triggered');
                } else {
                    console.log('Push to non-main branch, ignoring');
                    res.writeHead(200);
                    res.end('Ignored');
                }
            } catch (error) {
                console.error('Error processing webhook:', error);
                res.writeHead(500);
                res.end('Internal Server Error');
            }
        });
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`Webhook listener running on port ${PORT}`);
});
