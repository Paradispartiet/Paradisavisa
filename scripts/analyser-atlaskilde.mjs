import {readFile} from "node:fs/promises";
import {analyzeEditorialSource} from "./aha-redaksjonsbro.mjs";
try{
 const inputPath=process.argv[2];
 if(!inputPath||!process.argv.includes("--allow-paid-request")||!process.env.AHA_ENGINE_BASE_URL)throw Error("Bruk: AHA_ENGINE_BASE_URL=https://godkjent-motor node scripts/analyser-atlaskilde.mjs kilde.json --allow-paid-request");
 const input=JSON.parse(await readFile(inputPath,"utf8"));
 const packet=await analyzeEditorialSource(input,{baseUrl:process.env.AHA_ENGINE_BASE_URL,allowPaidRequest:true});
 process.stdout.write(JSON.stringify(packet,null,2)+"\n");
}catch(e){process.stderr.write("Analyse stoppet: "+String(e.message)+"\n");process.exitCode=1;}
