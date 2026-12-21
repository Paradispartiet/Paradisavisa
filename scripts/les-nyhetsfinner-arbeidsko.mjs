import {readFile} from "node:fs/promises";
import {inspectWorkQueue} from "../nyhetsfinner-core.mjs";
try{
 if(process.argv.length!==3)throw Error("Bruk: node scripts/les-nyhetsfinner-arbeidsko.mjs <privat arbeidsfil>");
 const register=JSON.parse(await readFile(new URL("../redaksjon/nyhetsfinner-kandidater.json",import.meta.url),"utf8"));
 const packet=JSON.parse(await readFile(process.argv[2],"utf8"));
 const result=inspectWorkQueue(register,packet);
 console.log(JSON.stringify(result,null,2));
 if(result.changed.length||result.missing.length)process.exitCode=2;
}catch(e){console.error(e.message);process.exitCode=1;}
