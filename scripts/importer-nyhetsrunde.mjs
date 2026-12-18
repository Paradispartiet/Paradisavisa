import {readFile,writeFile} from "node:fs/promises";
import {appendRound} from "../nyhetsfinner-core.mjs";
const args=process.argv.slice(2);
if(args.length<1||args.length>2||(args.length===2&&args[1]!=="--write")){
 console.error("Bruk: node scripts/importer-nyhetsrunde.mjs rundefil.json [--write]");process.exit(1);
}
const target=new URL("../redaksjon/nyhetsfinner-kandidater.json",import.meta.url);
try{
 const current=JSON.parse(await readFile(target,"utf8"));
 const incoming=JSON.parse(await readFile(args[0],"utf8"));
 const next=appendRound(current,incoming.round,incoming.candidates);
 console.log(JSON.stringify({round:incoming.round.id,before:current.candidates.length,after:next.candidates.length,added:next.candidates.length-current.candidates.length,updated:incoming.candidates.length-(next.candidates.length-current.candidates.length),written:args[1]==="--write",publicationChanges:0}));
 if(args[1]==="--write")await writeFile(target,JSON.stringify(next,null,2)+"\n","utf8");
}catch(e){console.error(e.message);process.exitCode=1;}
