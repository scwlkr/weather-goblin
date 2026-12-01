import type {GubScene,LayerValues,SceneMotion} from '../../state/layers';

export type Point=[number,number];
export type AffineMatrix=readonly [number,number,number,number,number,number];
export type Transform=readonly TransformOp[];
export type TransformOp=
 | {kind:'translate';x:number;y:number}
 | {kind:'rotate';angle:number}
 | {kind:'scale';x:number;y:number}
 | {kind:'matrix';values:AffineMatrix};
export type PrimitiveTag='g'|'path'|'ellipse'|'circle'|'defs'|'clipPath'|'mask'|'image'|'rect'|'filter'|'feGaussianBlur'|'radialGradient'|'stop';
export interface PrimitiveNode {
 tag:PrimitiveTag;
 props:Record<string,string|number>;
 children:PrimitiveNode[];
 /** Nonvisual source identity, such as the owning mouth's lip path. */
 role?:string;
 asset?:{sheet:string;part:string};
 transform?:Transform;
}
export interface RigPart {id:string;side:string;pivot:{x:number;y:number};motion:string}
export interface SourceVector {tag:string;attrs:Record<string,string>;children:SourceVector[]}
export interface ProceduralSource {
 rig:{canvas:{width:number;height:number};parts:RigPart[];states:string[];zOrder:Record<string,string[]>};
 palette:Record<string,string>;
 /** Parsed trusted source vectors, generated alongside original authoring data. */
 body:Record<string,string>;mouth:string;
 vectors:{body:Record<string,SourceVector[]>;mouth:SourceVector[]};
}
export interface ActingEntry {
 scene:GubScene;
 art:string;
 motion?:SceneMotion;
 layers?:Partial<LayerValues>;
 /** A Studio draft can address its own isolated, unpublished content registry. */
 performance?:string;
 performanceContent?:PerformanceRegistry;
}
export interface PerformanceRegistry {
 export:{duration:number;fps:number};
 performances:Record<string,{pose:string;emotion:string;emote:string}>;
 emotions:Record<string,{gaze:readonly number[];browTilt:number;mouthLift:number}>;
 poses:Record<string,{angle:number;shift:number;bend:number;lean:readonly (readonly number[])[]}>;
 emotes:Record<string,{elbow:readonly number[];wrist:readonly number[];angle:number;opening:number;reach:readonly (readonly number[])[];sweep:readonly (readonly number[])[]}>;
}
export interface PerformanceSample {
 lean:number;reach:number;sweep:number;
 pose:{angle:number;shift:number;bend:number};
 emotion:{gaze:Point;browTilt:number;mouthLift:number};
 emote:{elbow:Point;wrist:Point;angle:number;opening:number};
}
export interface ActingPose {
 root:Transform;torso:Transform;chest:Transform;head:Transform;bodyMatrix:[number,number,number,number,number,number];
 performance:PerformanceSample|null;
 bend:number;storm:boolean;action:number;delayed:number;settle:number;attitude:number;severity:number;
 gesture:number;dab:number;coldness:number;heatness:number;sigh:number;gust:number;bodyGust:number;kneeFlex:number;
 mode:string;alert:number;effort:number;rainLoad:number;blink:number;gazeX:number;gazeY:number;
 look:number;thought:number;thoughtLag:number;condition:string;breath:number;t:number;mood:string;
 layers:Partial<LayerValues>;
}
export interface ProceduralProgram {scene:GubScene;source:ProceduralSource;parts:readonly {part:RigPart;sheet:string}[]}
export interface ProceduralFrame {
 backgroundGags:PrimitiveNode[];worldBack:PrimitiveNode[];viewportAir:PrimitiveNode[];actor:PrimitiveNode[];worldFront:PrimitiveNode[];
 pose:ActingPose;
}
