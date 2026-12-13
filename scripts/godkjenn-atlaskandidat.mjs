import {readFile} from "node:fs/promises";
import {approveCandidate} from "./atlas-kunnskapsregister.mjs";
try{
 const paths=process.argv.slice(2);
 if(paths.length!==4)throw Error("Bruk: node scripts/godkjenn-atlaskandidat.mjs register.json kilde.json aha-retur.json godkjenning.json");
 const [reg,source,packet,decision]=await Promise.all(paths.map(async p=>JSON.parse(await readFile(p,"utf8"))));
 const next=approveCandidate(reg,source,packet,decision);
 process.stdout.write(JSON.stringify(next,null,2)+"\n");
}catch(e){process.stderr.write("Godkjenning stoppet: "+String(e.message)+"\n");process.exitCode=1;}
