export interface SceneryRequest {svg:string;width:number;height:number}
type Renderer=(request:SceneryRequest,signal:AbortSignal)=>Promise<string>;

/** Serial native exports with independently settled cancellation/readiness. */
export class SceneryExporter {
 private renderer?:Renderer;
 private epoch=0;
 private tail:Promise<unknown>=Promise.resolve();
 private waiting=new Set<()=>void>();
 private active=new Set<AbortController>();
 constructor(private timeoutMs=4000,private readyMs=700){}
 register(renderer:Renderer) {
  this.renderer=renderer;
  this.waiting.forEach(ready=>ready());
  return ()=>{
   if(this.renderer!==renderer)return;
   this.renderer=undefined;this.epoch++;
   this.active.forEach(controller=>controller.abort());
  };
 }
 export(request:SceneryRequest):Promise<string> {
  const epoch=this.epoch;
  const work=this.tail.catch(()=>{}).then(async()=>{
   if(epoch!==this.epoch)throw new Error('Scenery export cancelled');
   if(!this.renderer)await new Promise<void>((resolve,reject)=>{
    const ready=()=>{clearTimeout(timer);this.waiting.delete(ready);resolve();};
    const timer=setTimeout(()=>{this.waiting.delete(ready);reject(new Error('Scenery renderer unavailable'));},this.readyMs);
    this.waiting.add(ready);
   });
   if(epoch!==this.epoch||!this.renderer)throw new Error('Scenery renderer unavailable');
   const renderer=this.renderer,controller=new AbortController();this.active.add(controller);
   try {
    return await new Promise<string>((resolve,reject)=>{
     const finish=(error?:Error,value?:string)=>{clearTimeout(timer);controller.signal.removeEventListener('abort',cancel);error?reject(error):resolve(value!);};
     const cancel=()=>finish(new Error('Scenery export cancelled'));
     const timer=setTimeout(()=>{finish(new Error('Scenery export timed out'));controller.abort();},this.timeoutMs);
     controller.signal.addEventListener('abort',cancel,{once:true});
     renderer(request,controller.signal).then(value=>value?finish(undefined,value):finish(new Error('Empty scenery raster')),error=>finish(error));
    });
   }finally{this.active.delete(controller);}
  });
  this.tail=work;
  return work;
 }
}

export const sceneryExporter=new SceneryExporter();
