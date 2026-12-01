import type {Transform,TransformOp} from './types';

export const translate=(x:number,y=0):TransformOp=>({kind:'translate',x,y});
export const scale=(x:number,y=x):TransformOp=>({kind:'scale',x,y});
export const rotate=(angle:number):TransformOp=>({kind:'rotate',angle});
export const matrix=(values:readonly number[]):TransformOp=>{
 if(values.length!==6||!values.every(Number.isFinite))throw new Error('Affine transform requires six finite values');
 const [a,b,c,d,e,f]=values.map(n=>Number(n.toFixed(6)));
 return {kind:'matrix',values:[a,b,c,d,e,f]};
};
export const about=(x:number,y:number,transform:Transform):Transform=>[translate(x,y),...transform,translate(-x,-y)];
export const rotateAt=(x:number,y:number,angle:number):Transform=>about(x,y,[rotate(Number(angle.toFixed(4)))]);

/** Serializers only: adapters never parse CSS to recover authored transforms. */
export function cssTransform(ops:Transform):string {
 return ops.map(op=>{
  switch(op.kind){
   case 'translate':return `translate(${op.x}px, ${op.y}px)`;
   case 'rotate':return `rotate(${op.angle}deg)`;
   case 'scale':return `scale(${op.x}, ${op.y})`;
   case 'matrix':return `matrix(${op.values.join(',')})`;
  }
 }).join(' ');
}
export function svgTransform(ops:Transform):string {
 return ops.map(op=>{
  switch(op.kind){
   case 'translate':return `translate(${op.x} ${op.y})`;
   case 'rotate':return `rotate(${op.angle})`;
   case 'scale':return `scale(${op.x} ${op.y})`;
   case 'matrix':return `matrix(${op.values.join(' ')})`;
  }
 }).join(' ');
}

export function transformPoint(ops:Transform,x:number,y:number):{x:number;y:number} {
 // CSS and SVG apply a transform list from its rightmost local operation.
 for(const op of [...ops].reverse()){
  if(op.kind==='translate'){x+=op.x;y+=op.y;}
  else if(op.kind==='scale'){x*=op.x;y*=op.y;}
  else if(op.kind==='rotate'){
   const a=op.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),previous=x;
   x=c*x-s*y;y=s*previous+c*y;
  }else{const [a,b,c,d,e,f]=op.values,previous=x;x=a*x+c*y+e;y=b*previous+d*y+f;}
 }
 return {x,y};
}
