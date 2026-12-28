// Pulls the rules (the first plain <script> block) out of the game page. load() is the working copy, load('HEAD') the last commit.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
module.exports=ref=>{const html=ref?execFileSync('git',['show',`${ref}:games/saltwhistle/index.html`],{cwd:path.join(__dirname,'../../..'),maxBuffer:2e7}).toString():fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const m={exports:{}};new Function('module',html.match(/<script>([\s\S]*?)<\/script>/)[1])(m);return m.exports};
