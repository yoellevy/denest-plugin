import test from 'node:test';
import assert from 'node:assert/strict';
import {PassThrough} from 'node:stream';
import {EventEmitter} from 'node:events';
import {locateWithAgent} from '../map-lookup.mjs';

for(const agent of ['claude','codex'])test(`${agent} gap lookup keeps only supplied locations and records usage`,async()=>{
 const choices=[{requestId:'gap',path:'flow.js',line:2},{requestId:'gap',path:'unlisted.js',line:1}];
 const usage={input_tokens:11,output_tokens:5};
 const output=agent==='claude'?JSON.stringify({result:JSON.stringify(choices),usage}):
  [{type:'item.completed',item:{type:'agent_message',text:JSON.stringify(choices)}},{type:'turn.completed',usage}].map(JSON.stringify).join('\n');
 let calls=0,prompt='';
 const result=await locateWithAgent({agent,lookups:[{requestId:'gap',symbols:['start'],description:'EXCERPT_SENTINEL'}],
  candidates:[{path:'flow.js',name:'start',line:2}]},{launch(name,args,options){
   calls++;
   assert.equal(name,agent);
   assert.equal(options.shell,false);
   const child=new EventEmitter();
   child.stdout=new PassThrough();child.stdin=new PassThrough();
   child.stdin.on('data',chunk=>{prompt+=chunk;});
   queueMicrotask(()=>{child.stdout.end(output);child.emit('close',0);});
   return child;
  }});
 assert.deepEqual(result,{locations:[choices[0]],inputTokens:11,outputTokens:5});
 assert.equal(calls,1);
 assert.doesNotMatch(prompt,/EXCERPT_SENTINEL/);
});
