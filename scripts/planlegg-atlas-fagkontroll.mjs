import {readFile} from "node:fs/promises";
import {buildReviewQueue} from "./atlas-review-queue.mjs";
try{
 const args=process.argv.slice(2);let limit=25,atlas=null,offset=0;
 for(let i=0;i<args.length;i++){const key=args[i],value=args[++i];if(key==="--limit"&&/^\d+$/.test(value??""))limit=Number(value);else if(key==="--offset"&&/^\d+$/.test(value??""))offset=Number(value);else if(key==="--atlas"&&value)atlas=value;else throw Error("invalid_review_argument");}
 const load=async name=>JSON.parse(await readFile(new URL("../"+name,import.meta.url),"utf8"));
 const [refs,registry,stats]=await Promise.all(["kategoriatlas-data.json","kategoriatlas-kandidater.json","kategoriatlas-statistikk.json"].map(load));
 process.stdout.write(JSON.stringify(buildReviewQueue(refs,registry,stats,{limit,atlas,offset}),null,2)+"\n");
}catch(e){console.error("Fagkontrollkø stoppet: "+e.message);process.exitCode=1;}
