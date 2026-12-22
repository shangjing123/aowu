// Sample an explicitly selected image patch. No recognition service or upload.
export function sampleFloorColor(rgba,width,height,point){
 const x=Math.max(0,Math.min(width-1,Math.round(point.x*(width-1)))),y=Math.max(0,Math.min(height-1,Math.round(point.y*(height-1)))),radius=Math.max(2,Math.round(Math.min(width,height)*.025)),channels=[[],[],[]];
 for(let yy=Math.max(0,y-radius);yy<=Math.min(height-1,y+radius);yy++)for(let xx=Math.max(0,x-radius);xx<=Math.min(width-1,x+radius);xx++){const p=(yy*width+xx)*4;if(rgba[p+3]<200)continue;channels.forEach((a,i)=>a.push(rgba[p+i]));}
 if(!channels[0].length)throw new Error('请点选照片中可见的地板区域');
 const rgb=channels.map(a=>{a.sort((a,b)=>a-b);const trim=Math.floor(a.length*.2),mid=a.slice(trim,a.length-trim);return Math.round(mid.reduce((n,v)=>n+v,0)/mid.length)});
 return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
}
