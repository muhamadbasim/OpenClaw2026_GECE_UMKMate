#!/usr/bin/env node
/**
 * UMKMate Biver Agent — CLI Runner
 * 
 * Usage:
 *   node run.mjs '{"business_name":"Sepatu Rizal","product_description":"Sepatu kulit handmade","price":185000}'
 * 
 * Or pipe JSON:
 *   echo '{"business_name":"Test","product_description":"Test product","price":50000}' | node run.mjs
 */

import { register } from './dist/index.js';

async function main() {
  let input;

  // Read from argument or stdin
  if (process.argv[2]) {
    try {
      input = JSON.parse(process.argv[2]);
    } catch {
      console.error('❌ Invalid JSON input. Usage: node run.mjs \'{"business_name":"...","product_description":"...","price":...}\'');
      process.exit(1);
    }
  } else {
    // Read from stdin
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    const raw = Buffer.concat(chunks).toString().trim();
    if (!raw) {
      console.error('❌ No input provided.');
      console.error('Usage: node run.mjs \'{"business_name":"...","product_description":"...","price":...}\'');
      process.exit(1);
    }
    try {
      input = JSON.parse(raw);
    } catch {
      console.error('❌ Invalid JSON from stdin.');
      process.exit(1);
    }
  }

  console.log('⏱️  Starting Biver Agent...');
  console.log(`📋 Input: ${JSON.stringify(input, null, 2)}`);
  console.log('');

  const skill = register();
  
  try {
    const result = await skill.execute(input);
    
    console.log('');
    if (result.status === 'success') {
      console.log('✅ BERHASIL!');
      console.log(`🌐 Landing Page: ${result.lp_url}`);
      console.log(`💳 Payment Doku: ${result.payment_active ? 'Aktif' : 'Tidak aktif'}`);
      console.log(`🏪 Merchant ID: ${result.doku_merchant_id ?? '-'}`);
    } else if (result.status === 'partial') {
      console.log('⚠️  PARTIAL — Landing page jadi, tapi payment gagal');
      console.log(`🌐 Landing Page: ${result.lp_url}`);
      console.log(`💳 Payment: Tidak aktif`);
    } else {
      console.log('🔄 FALLBACK — Menggunakan WhatsApp link');
      console.log(`📱 WhatsApp: ${result.lp_url}`);
    }
    
    console.log('');
    console.log('📊 Full result:');
    console.log(JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error('');
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

main();
