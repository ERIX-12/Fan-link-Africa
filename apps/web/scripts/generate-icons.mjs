import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
const out = join(process.cwd(), 'public', 'icons');
await mkdir(out, { recursive: true });
const crcTable = new Uint32Array(256);
for (let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);crcTable[n]=c>>>0;}
function crc32(buf){let c=0xffffffff;for(const b of buf)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type,data){const name=Buffer.from(type);const body=Buffer.concat([name,data]);const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(body));return Buffer.concat([len,body,crc]);}
function insidePolygon(x,y,points){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if(((a.y>y)!==(b.y>y))&&(x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x))inside=!inside;}return inside;}
function makePng(size){const rows=[];const cx=size/2,cy=size/2;const star=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5;const r=i%2===0?size*.305:size*.135;star.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r});}for(let y=0;y<size;y++){const row=Buffer.alloc(1+size*4);for(let x=0;x<size;x++){const p=(x*4)+1;const corner=size*.19;const inRound=(x>=corner||y>=corner||x<size-corner||y<size-corner)||((x-corner)**2+(y-corner)**2<corner**2)||((x-(size-corner))**2+(y-corner)**2<corner**2)||((x-corner)**2+(y-(size-corner))**2<corner**2)||((x-(size-corner))**2+(y-(size-corner))**2<corner**2);let rgb=inRound?[20,61,49]:[0,0,0];const inCircle=(x-cx)**2+(y-cy)**2<(size*.345)**2;if(inCircle)rgb=[185,243,106];if(insidePolygon(x,y,star))rgb=[20,61,49];if((x-cx)**2+(y-cy)**2<(size*.085)**2)rgb=[247,248,243];row[p]=rgb[0];row[p+1]=rgb[1];row[p+2]=rgb[2];row[p+3]=inRound?255:0;}rows.push(row);}const raw=Buffer.concat(rows);const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);}
for(const size of [192,512])await writeFile(join(out,'icon-'+size+'.png'),makePng(size));
