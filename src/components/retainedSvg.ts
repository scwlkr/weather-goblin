import {createElement,type ComponentType,type ReactElement} from 'react';

type Props=Record<string,unknown>;
interface ElementSnapshot {tag:string;props:Props;children:readonly ReactElement[];element:ReactElement}
const sameProps=(a:Props,b:Props)=>{
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(key=>Object.is(a[key],b[key]));
};

/** Keep immutable SVG subtrees out of React/native reconciliation on every frame.
 * This cache stores values only: no native refs or side effects can race a render.
 * Every frame replaces the map, so removed nodes/attributes cannot survive a seek.
 */
export function retainedSvgTree<Node>(
 describe:(node:Node)=>{tag:string;component:ComponentType<any>;props:Props;children:readonly Node[]},
) {
 let previous=new Map<string,ElementSnapshot>();
 return (nodes:readonly Node[]):ReactElement[]=>{
  const current=new Map<string,ElementSnapshot>();
  const visit=(node:Node,key:string):ReactElement=>{
   const {tag,component,props,children:sourceChildren}=describe(node);
   const children=sourceChildren.map((child,index)=>visit(child,`${key}.${index}`));
   const old=previous.get(key);
   if(old&&old.tag===tag&&sameProps(old.props,props)&&old.children.length===children.length&&old.children.every((child,index)=>child===children[index])){
    current.set(key,old);return old.element;
   }
   const element=createElement(component,{...props,key},...children);
   current.set(key,{tag,props,children,element});return element;
  };
  const result=nodes.map((node,index)=>visit(node,String(index)));
  previous=current;
  return result;
 };
}
