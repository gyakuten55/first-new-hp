import test from 'node:test';
import assert from 'node:assert/strict';
import { readFormBody, isEmail, isPhone, looksLikeSpam } from '../src/lib/form-guard.ts';
const request = body => new Request('https://www.ad-first.jp/api/contact', {method:'POST', headers:{origin:'https://www.ad-first.jp','content-type':'application/json'},body:JSON.stringify(body)});
test('valid Japanese inquiry and phone are accepted', async () => {
  assert.equal((await readFormBody(request({name:'山田',message:'相談\n詳細'}))).name,'山田');
  assert.ok(isPhone('047-492-4000')); assert.ok(isEmail('test@example.com'));
});
test('null, arrays, header injection and oversized content are rejected', async () => {
  for (const body of [null, [], {name:'test\r\nBcc: test@example.com'}, {message:'あ'.repeat(9000)}]) await assert.rejects(readFormBody(request(body)));
  assert.equal(isEmail('a@example.com,b@example.com'),false);
});
test('cross-site requests are rejected', async () => {
  await assert.rejects(readFormBody(new Request('https://www.ad-first.jp/api/contact',{method:'POST',headers:{origin:'https://other.example','content-type':'application/json'},body:'{}'})));
});
test('honeypot and implausibly fast submissions are identified', () => {
  assert.equal(looksLikeSpam({website:'spam'}),true);
  assert.equal(looksLikeSpam({form_load_time:Date.now()}),true);
  assert.equal(looksLikeSpam({form_load_time:Date.now()-10000}),false);
});
