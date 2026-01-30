#!/usr/bin/env node
import { default as worker } from './dist/worker.js';

// 这是一个Cloudflare Workers MCP服务器
// 它通过HTTP/HTTPS提供MCP服务
// 不支持stdio协议，只支持streamable-http协议

console.log('Canvas MCP Server (Cloudflare Workers)');
console.log('This server uses streamable-http protocol');
console.log('Please deploy to Cloudflare Workers or use wrangler dev for local testing');
console.log('');
console.log('For local development:');
console.log('  npm run dev');
console.log('');
console.log('For deployment:');
console.log('  npm run deploy');