import {readFile} from "node:fs/promises";
import {verifyProposal} from "../atlas-redaksjon.mjs";
try{
 const paths=process.argv.slice(2);
 if(paths.length!==4)throw Error("Bruk: node scripts/verifiser-atlasforslag.mjs gjeldende-register.json originalkilde.json aha-resultat.json registerforslag.json");
 const [register,source,result,proposal]=await Promise.all(paths.map(async p=>JSON.parse(await readFile(p,"utf8"))));
 const verified=verifyProposal(source,result,register,proposal);
 process.stdout.write(JSON.stringify(verified.register,null,2)+"\n");
 process.stderr.write("Rekonstruksjon samsvarer: "+verified.record_id+" revisjon "+verified.revision+". Ingen publisering eller autorisasjonskontroll.\n");
}catch(e){process.stderr.write("Forslag avvist: "+e.message+"\n");process.exitCode=1;}
