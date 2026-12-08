import {execFileSync} from 'node:child_process';
import {cpSync, rmSync, mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
rmSync('dist',{recursive:true,force:true}); mkdirSync('dist',{recursive:true});
const tsc=createRequire(import.meta.url).resolve('typescript/bin/tsc');
const run=(args)=>execFileSync(process.execPath,[tsc,...args],{stdio:'inherit'});
run(['-p','tsconfig.json']); run(['-p','tsconfig.functions.json']);
cpSync('public','dist',{recursive:true});
