import Svg,{Circle,Ellipse,Line,Path} from 'react-native-svg';
export type WeatherIconName='cloud'|'sun'|'partlyCloudy'|'rain'|'snow'|'storm'|'wind'|'humidity'|'sunset'|'feelsLike'|'chevron'|'location'|'more'|'close'|'refresh';
export function iconForWeather(code:number):WeatherIconName {
 if(code===0)return 'sun';if(code<=2)return 'partlyCloudy';if(code<=48)return 'cloud';if(code<=67)return 'rain';if(code<=77)return 'snow';if(code<=82)return 'rain';if(code<=86)return 'snow';return 'storm';
}
export function WeatherIcon({name,size=24,color='#263123',weather=false}:{name:WeatherIconName;size?:number;color?:string;weather?:boolean}) {
 const cloudColor=weather?'#B5BFB0':color;
 const cloud=<Path d="M6.2 19h12a4.4 4.4 0 0 0 .3-8.8 6.3 6.3 0 0 0-12-1.6A5.2 5.2 0 0 0 6.2 19Z" fill={cloudColor} stroke="none"/>;
 return <Svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
 {name==='cloud'?cloud:null}
 {name==='sun'||name==='partlyCloudy'?<><Circle cx={name==='sun'?14:11} cy={name==='sun'?14:10} r={name==='sun'?5:4} fill="#F0B72C" stroke="none"/>{Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,c=name==='sun'?14:11,d=name==='sun'?14:10,r=name==='sun'?8:6;return <Line key={i} x1={c+Math.cos(a)*r} y1={d+Math.sin(a)*r} x2={c+Math.cos(a)*(r+2)} y2={d+Math.sin(a)*(r+2)} stroke="#ECAA24" strokeWidth={1.4}/>;})}{name==='partlyCloudy'?<Path d="M11 23h12a4 4 0 0 0 .3-8 5.5 5.5 0 0 0-10.6-1.4A4.8 4.8 0 0 0 11 23Z" fill={cloudColor} stroke="none"/>:null}</>:null}
 {name==='rain'||name==='snow'||name==='storm'?<>{cloud}{name==='storm'?<Path d="m15 17-4 6h4l-1 4 6-7h-5l2-3" fill="#E5BA42" stroke="none"/>:name==='rain'?<Path d="m9 23-1 2m8-2-1 2m8-2-1 2" stroke="#79999C"/>:<><Circle cx="9" cy="24" r="1"/><Circle cx="16" cy="25" r="1"/><Circle cx="22" cy="23" r="1"/></>}</>:null}
 {name==='wind'?<Path d="M3 10h13c7 0 6-8 1-6M3 15h19c6 0 6-7 2-7M3 20h10c6 0 6 7 1 6"/>:null}
 {name==='humidity'?<Path d="M14 3C10 9 5 14 5 18a9 9 0 0 0 18 0c0-4-5-9-9-15Z" fill={color} stroke="none"/>:null}
 {name==='sunset'?<><Path d="M3 22h22M5 18h18M7 18a7 7 0 0 1 14 0M14 3v3M4 8l2 2m18-2-2 2"/><Path d="M8 18a6 6 0 0 1 12 0Z" fill={color}/></>:null}
 {name==='feelsLike'?<><Path d="M10 7a4 4 0 0 1 8 0v11a6 6 0 1 1-8 0Z"/><Path d="M14 9v13m0-9h3"/><Circle cx="14" cy="22" r="2.5" fill={color}/></>:null}
 {name==='chevron'?<Path d="m11 7 6 7-6 7"/>:null}
 {name==='location'?<Path d="m4 12 20-8-8 20-3-9Z" fill={color}/>:null}
 {name==='more'?<>{[6,14,22].map(cx=><Circle key={cx} cx={cx} cy="14" r="1.7" fill={color}/>)}</>:null}
 {name==='close'?<Path d="m7 7 14 14M21 7 7 21"/>:null}
 {name==='refresh'?<Path d="M23 12a9 9 0 1 0-1 8M23 5v7h-7"/>:null}
 </Svg>;
}
