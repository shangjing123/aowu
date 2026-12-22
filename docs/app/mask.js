// Binary foreground (1) derived from the model's confidence mask, not category IDs.
// The pinned Magic Touch model uses category 0 for foreground and 255 for background.
export function isolateForeground(values,width,height,point){
 const sx=Math.max(0,Math.min(width-1,Math.floor(point.x*width))),sy=Math.max(0,Math.min(height-1,Math.floor(point.y*height))),seed=sy*width+sx;
 if(!values[seed])throw new Error('点到背景了。请把圆点放在宠物脸部或身体中央，再试一次。');
 const result=new Uint8Array(width*height),queue=new Int32Array(width*height);let tail=1,head=0;queue[0]=seed;result[seed]=1;
 while(head<tail){const p=queue[head++],x=p%width,y=Math.floor(p/width);for(const n of [x? p-1:-1,x<width-1?p+1:-1,y?p-width:-1,y<height-1?p+width:-1])if(n>=0&&values[n]>0&&!result[n]){result[n]=1;queue[tail++]=n;}}
 let edge=0,totalEdge=2*width+2*height-4;for(let x=0;x<width;x++)edge+=result[x]+result[(height-1)*width+x];for(let y=1;y<height-1;y++)edge+=result[y*width]+result[y*width+width-1];
 if(tail<Math.max(25,width*height*.001)||tail/(width*height)>.92||edge/totalEdge>.65)throw new Error('这次选区更像背景。请重新点选宠物，或用手动圈选保留它。');
 return result;
}
