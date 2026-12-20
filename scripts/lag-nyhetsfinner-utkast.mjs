import {readFile} from "node:fs/promises";
import {buildDraftPacket} from "../nyhetsfinner-utkast.mjs";
const readJSON=async path=>JSON.parse(await readFile(path,"utf8"));
try{
 if(process.argv.length!==3)throw Error("Bruk: node scripts/lag-nyhetsfinner-utkast.mjs <privat arbeidsfil.json>");
 const root=new URL("../",import.meta.url);
 const [register,queue,articles,notes]=await Promise.all([
  readJSON(new URL("redaksjon/nyhetsfinner-kandidater.json",root)),
  readJSON(process.argv[2]),
  readJSON(new URL("utkast/artikler.json",root)),
  readJSON(new URL("notiser.json",root))
 ]);
 if(!Array.isArray(articles.artikler)||!Array.isArray(notes))throw Error("Ugyldig artikkel- eller notisregister");
 const ids=[...articles.artikler,...notes].map(r=>r?.id).filter(id=>typeof id==="string"&&id);
 const result=buildDraftPacket(register,queue,ids,new Date().toISOString());
 // Only stdout. Never write into a repository or public article path.
 console.log(JSON.stringify(result,null,2));
 if(result.changed.length||result.missing.length||result.blocked.length)process.exitCode=2;
}catch(e){console.error("Arbeidsfil avvist: "+e.message);process.exitCode=1;}
