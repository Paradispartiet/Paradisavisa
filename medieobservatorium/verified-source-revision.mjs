// Only explicitly revalidated, presentation-only revisions are accepted.
// Original (historical) Git hashes stay intact; arbitrary content changes fail.
const REVISIONS=Object.freeze({
  "artikler/2026-11-17-fritt-valg-av-nav-kontor.html": [
    "4afe90588be7075357c433ea1ec3fcfa34c41207",
    "88eeea37295daff981282f61f0780d38ca600212"
  ],
  "artikler/2026-11-16-la-ai-overta-nav.html": [
    "59bf1c446b55534997ca1ba3a6d908f5819d9c89",
    "696b44587aadc5970d3863606da8b6d0b8ee77d8"
  ],
  "artikler/2026-11-10-pressen-ma-vaere-fri.html": [
    "faed764bb98d388fd1fbd1ec800c538025f581f4",
    "1975a497ff9059585ecd46764f5ffe84b254f64c"
  ],
  "artikler/2026-11-06-staten-bor-lage-ting-som-varer.html": [
    "e1e2da31a9393bb099255151083d73da0bb854f5",
    "1b73a5d4222c0c65abb779816db9e2ae49ee6ef1"
  ],
  "artikler/2026-12-05-sannheten-ligger-ikke-i-midten-20261204.html": [
    "500723cbdf3a3e5550d681d972bcb56be9bb04a7",
    "cb5e048f6b6d2a6f2d2fc7f55a8780225e8f1613"
  ],
  "artikler/2026-11-11-maskinene-laerer-aa-skrive.html": [
    "f596a4e158194b60a15fbff103d3c6de0e3518c9",
    "e269dce7e5a4fd8374b122a4c30c48e0a605218a"
  ],
  "artikler/2026-12-05-det-ble-gjort-feil-20261205.html": [
    "dc3af3dc7569e7ec42b89a52a7848084b3560797",
    "7a0157fff643219d9e3d092441fc3dd488d88af0"
  ],
  "artikler/2026-11-10-nationaltheatret-gamle-munch-toyen.html": [
    "80064a8ec1bead2e11780dbcd5aa0821d6d75dc7",
    "2052160ee9bc417f36d79e97393c01be16df8f12"
  ]
});
const LINKS=[
 '        <a href="../index.html#forskningshjul">Forskning</a>\n',
 '        <a href="../forskning.html">Forskningsarkiv</a>\n'
];
async function gitBlob(bytes,cryptoImpl){
 const prefix=new TextEncoder().encode("blob "+bytes.length+"\0"), joined=new Uint8Array(prefix.length+bytes.length);
 joined.set(prefix);joined.set(bytes,prefix.length);
 return Array.from(new Uint8Array(await cryptoImpl.subtle.digest("SHA-1",joined)),x=>x.toString(16).padStart(2,"0")).join("");
}
export async function verifiedSourceText(path,input,expected,cryptoImpl=globalThis.crypto){
 const bytes=new Uint8Array(input),actual=await gitBlob(bytes,cryptoImpl);
 const decode=b=>new TextDecoder("utf-8",{fatal:true}).decode(b);
 if(actual===expected)return decode(bytes);
 const pair=Object.hasOwn(REVISIONS,path)?REVISIONS[path]:null;
 if(pair&&pair[0]===expected&&pair[1]===actual){
  const html=decode(bytes),start=html.indexOf("<main");
  if(start>=0){
   let before=html.slice(0,start);
   if(LINKS.every(line=>before.split(line).length===2)){
    for(const line of LINKS)before=before.replace(line,"");
    const original=before+html.slice(start);
    if(await gitBlob(new TextEncoder().encode(original),cryptoImpl)===expected)return original;
   }
  }
 }
 throw Error("Kildens Git-blob er endret: "+path);
}
