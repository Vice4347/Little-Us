import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinnedModel } from 'three/addons/utils/SkeletonUtils.js';

const container = document.querySelector('#scene-container');
const scene = new THREE.Scene();
const ROOM_WIDTH=10.5,ROOM_DEPTH=9,ROOM_HALF_WIDTH=ROOM_WIDTH/2,ROOM_HALF_DEPTH=ROOM_DEPTH/2;
const BACK_WALL_Z=-ROOM_HALF_DEPTH,LEFT_WALL_X=-ROOM_HALF_WIDTH;
scene.background = new THREE.Color('#d4c8b7');
scene.fog = new THREE.Fog('#e5d4c9', 18, 38);

const camera = new THREE.PerspectiveCamera(34, container.clientWidth/container.clientHeight, .1, 100);
camera.position.set(10.5,9.75,12);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = .07;
controls.enablePan = false;
controls.minDistance = 10.5;
controls.maxDistance = 22;
controls.minPolarAngle = Math.PI/4;
controls.maxPolarAngle = Math.PI/2.15;
controls.target.set(0,1.4,0);
controls.rotateSpeed = .55;
controls.touches.ONE = THREE.TOUCH.ROTATE;
controls.touches.TWO = THREE.TOUCH.DOLLY_ROTATE;

const gltfLoader=new GLTFLoader();
const modelCache=new Map();
const CHARACTER_ASSET_ROOT='./assets/models/characters/';
const PLAYER_MODEL_ROOT='./public/models/';
const KENNEY_CHARACTER_SIZE=new THREE.Vector3(.82,1.52,.64);
const PLAYER_MODEL_CALIBRATION={
 el:{
  url:`${PLAYER_MODEL_ROOT}yo.glb`,
  position:new THREE.Vector3(-.85,0,1.2),
  targetSize:new THREE.Vector3(.82,1.52,.64),
  rotationY:0,rotationOffsetY:0,groupScale:.9
 },
 ella:{
  url:`${PLAYER_MODEL_ROOT}pareja.glb`,
  position:new THREE.Vector3(.2,0,1.25),
  targetSize:new THREE.Vector3(.82,1.52,.64),
  rotationY:0,rotationOffsetY:0,groupScale:.9
 }
};
const kenneyCharacterSpec=filename=>({
 url:`${CHARACTER_ASSET_ROOT}${filename}.glb`,
 targetSize:KENNEY_CHARACTER_SIZE,
 rotationOffsetY:0,
 role:'npc'
});
const CHARACTER_CATALOG=Object.freeze({
 el:{
  ...PLAYER_MODEL_CALIBRATION.el,
  fallbackUrls:[`${CHARACTER_ASSET_ROOT}character-male-a.glb`],
  role:'player'
 },
 ella:{
  ...PLAYER_MODEL_CALIBRATION.ella,
  fallbackUrls:[`${CHARACTER_ASSET_ROOT}character-female-a.glb`],
  role:'player'
 },
 'character-female-a':kenneyCharacterSpec('character-female-a'),
 'character-female-b':kenneyCharacterSpec('character-female-b'),
 'character-female-c':kenneyCharacterSpec('character-female-c'),
 'character-female-d':kenneyCharacterSpec('character-female-d'),
 'character-female-e':kenneyCharacterSpec('character-female-e'),
 'character-female-f':kenneyCharacterSpec('character-female-f'),
 'character-male-a':kenneyCharacterSpec('character-male-a'),
 'character-male-b':kenneyCharacterSpec('character-male-b'),
 'character-male-c':kenneyCharacterSpec('character-male-c'),
 'character-male-d':kenneyCharacterSpec('character-male-d'),
 'character-male-e':kenneyCharacterSpec('character-male-e'),
 'character-male-f':kenneyCharacterSpec('character-male-f'),
 'character-male-g':kenneyCharacterSpec('character-male-g'),
 'character-worker':kenneyCharacterSpec('character-worker')
});

scene.add(new THREE.HemisphereLight('#fff3df','#777966',1.05));
const sun = new THREE.DirectionalLight('#ffd194',2.2);
sun.position.set(-6,9,9); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); sun.shadow.radius=4; sun.shadow.bias=-.00018; sun.shadow.normalBias=.025; scene.add(sun);
sun.shadow.camera.left=-8;sun.shadow.camera.right=8;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-7;sun.shadow.camera.far=32;sun.shadow.camera.updateProjectionMatrix();
const windowSpot=new THREE.SpotLight('#ffe2b1',2.25,7,Math.PI/3,.78,2);
windowSpot.position.set(-1.55,2.28,BACK_WALL_Z+.32);windowSpot.target.position.set(-.4,.02,.35);windowSpot.castShadow=false;scene.add(windowSpot,windowSpot.target);

const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const floorMat=mat('#cdbb9e',.92), wallMat=mat('#eee6d7',.96), trimMat=mat('#b8a589',.9);
const wood=mat('#ad8965',.9), lightWood=mat('#d0b18b',.84), green=mat('#839477',.93), darkGreen=mat('#64785e',.95), fabric=mat('#d5b8a4',.98), cream=mat('#f3eadb',.94);
const frameWood=mat('#96704d',.88), frameHighlight=mat('#bc946a',.78);
const room=new THREE.Group(); scene.add(room);
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function roundedBox(parent,w,h,d,material,x,y,z,radius=.035,segments=4){
 const geometry=new RoundedBoxGeometry(w,h,d,segments,Math.min(radius,Math.min(w,h,d)*.49));
 const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function softForm(parent,w,h,d,material,x,y,z){
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),material);
 mesh.scale.set(w/2,h/2,d/2);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function cushion(parent,w,h,d,material,x,y,z,rotationX=0){
 const bevel=Math.min(d*.16,.025),shapeWidth=w-bevel*2,shapeHeight=h-bevel*2,r=Math.min(shapeWidth,shapeHeight)*.2;
 const shape=new THREE.Shape();
 shape.moveTo(-shapeWidth/2+r,-shapeHeight/2);
 shape.lineTo(shapeWidth/2-r,-shapeHeight/2);shape.quadraticCurveTo(shapeWidth/2,-shapeHeight/2,shapeWidth/2,-shapeHeight/2+r);
 shape.lineTo(shapeWidth/2,shapeHeight/2-r);shape.quadraticCurveTo(shapeWidth/2,shapeHeight/2,shapeWidth/2-r,shapeHeight/2);
 shape.lineTo(-shapeWidth/2+r,shapeHeight/2);shape.quadraticCurveTo(-shapeWidth/2,shapeHeight/2,-shapeWidth/2,shapeHeight/2-r);
 shape.lineTo(-shapeWidth/2,-shapeHeight/2+r);shape.quadraticCurveTo(-shapeWidth/2,-shapeHeight/2,-shapeWidth/2+r,-shapeHeight/2);
 const depth=d*.6,bevelThickness=d*.2;
 const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:4,bevelSize:bevel,bevelThickness,curveSegments:8,steps:1});
 geometry.translate(0,0,-depth/2);
 const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.rotation.x=rotationX;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function canvasTexture(width,height,paint){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 paint(canvas.getContext('2d'),width,height);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture;
}
const leafVeinMaterial=mat('#b6be91',.9);
function organicLeaf(parent,length,width,depth,material,x,y,z,rotationX=0,rotationZ=0){
 const shape=new THREE.Shape();
 shape.moveTo(0,0);
 shape.bezierCurveTo(-width*.38,length*.2,-width*.48,length*.72,0,length);
 shape.bezierCurveTo(width*.48,length*.72,width*.38,length*.2,0,0);
 const bevel=Math.min(depth*.2,.008);
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:depth*.55,bevelEnabled:true,bevelSegments:2,bevelSize:bevel,bevelThickness:depth*.2,curveSegments:8,steps:1});
 geometry.translate(0,0,-depth*.275);
 const group=new THREE.Group();group.position.set(x,y,z);group.rotation.set(rotationX,0,rotationZ);parent.add(group);
 const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 const ribCurve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(0,0,depth*.34),new THREE.Vector3(0,length*.48,depth*.42),new THREE.Vector3(0,length,depth*.34)
 ]);
 group.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve,8,Math.min(width*.025,.004),5,false),leafVeinMaterial));
 return group;
}
const bookTextures=new Map(),bookCovers=new Map();
const bookPages=mat('#f0e7d7',.95),bookAccent=mat('#d2ae7e',.78);
function bookCover(color){
 if(!bookCovers.has(color))bookCovers.set(color,mat(color,.76));
 return bookCovers.get(color);
}
function bookSpineMaterial(color){
 if(!bookTextures.has(color)){
  const texture=canvasTexture(64,128,(ctx,width,height)=>{
   ctx.fillStyle=color;ctx.fillRect(0,0,width,height);
   ctx.fillStyle='rgba(255,244,218,.2)';ctx.fillRect(8,8,width-16,5);ctx.fillRect(8,height-13,width-16,5);
   ctx.strokeStyle='rgba(78,58,43,.18)';ctx.lineWidth=2;
   for(let y=24;y<height-20;y+=19){ctx.beginPath();ctx.moveTo(13,y);ctx.lineTo(width-13,y+2);ctx.stroke()}
   ctx.fillStyle='rgba(255,244,218,.16)';ctx.fillRect(width*.22,0,2,height);
  });
  bookTextures.set(color,new THREE.MeshStandardMaterial({map:texture,roughness:.8}));
 }
 return bookTextures.get(color);
}
function addBook(parent,x,y,z,width,height,depth,color,rotationX=0,rotationY=0){
 const book=new THREE.Group();book.position.set(x,y,z);book.rotation.set(rotationX,rotationY,0);parent.add(book);
 roundedBox(book,width*.96,height*.96,depth*.78,bookPages,0,0,0,.008);
 const coverThickness=Math.min(depth*.12,.012),coverZ=depth*.39,coverFrontZ=coverZ+coverThickness/2;
 roundedBox(book,width,height,coverThickness,bookCover(color),0,0,coverZ,.006);
 roundedBox(book,width,height,coverThickness,bookCover(color),0,0,-coverZ,.006);
 const spineRadius=Math.min(depth*.42,width*.42,height*.18),spineX=-width/2+spineRadius,spineEnd=height/2-spineRadius;
 const spineCurve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(spineX,-spineEnd,0),
  new THREE.Vector3(spineX-spineRadius*.1,0,depth*.16),
  new THREE.Vector3(spineX,spineEnd,0)
 ]);
 book.add(new THREE.Mesh(new THREE.TubeGeometry(spineCurve,12,spineRadius,8,false),bookSpineMaterial(color)));
 roundedBox(book,width*.3,Math.min(height*.08,.014),.006,bookAccent,width*.12,height*.2,coverFrontZ+.003,.002);
 return book;
}
function makeRugTexture(){
 return canvasTexture(256,256,(ctx,width,height)=>{
  ctx.fillStyle='#d1c2a9';ctx.fillRect(0,0,width,height);
  ctx.lineWidth=1;
  for(let x=0;x<width;x+=6){ctx.strokeStyle='rgba(109,88,65,.14)';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,height);ctx.stroke()}
  for(let y=0;y<height;y+=6){ctx.strokeStyle='rgba(255,250,239,.28)';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke()}
  ctx.strokeStyle='rgba(119,133,101,.72)';ctx.lineWidth=7;ctx.strokeRect(8,8,width-16,height-16);
  ctx.strokeStyle='rgba(255,250,239,.9)';ctx.lineWidth=2;ctx.strokeRect(17,17,width-34,height-34);
  ctx.strokeStyle='rgba(156,111,89,.3)';ctx.lineWidth=2;
  for(let x=30;x<width-20;x+=24){ctx.beginPath();ctx.moveTo(x,24);ctx.lineTo(x+8,32);ctx.lineTo(x,40);ctx.lineTo(x-8,32);ctx.closePath();ctx.stroke()}
 });
}
function makeSunsetBackground(){
 return canvasTexture(4,512,(ctx,width,height)=>{
  const gradient=ctx.createLinearGradient(0,0,0,height);
  gradient.addColorStop(0,'#cfc4dc');
  gradient.addColorStop(.48,'#e9c4c3');
  gradient.addColorStop(1,'#f3d5b8');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
 });
}
scene.background=makeSunsetBackground();
scene.fog.color.set('#e5d4c9');
box(room,ROOM_WIDTH,.18,ROOM_DEPTH,floorMat,0,-.1,0);
roundedBox(room,ROOM_WIDTH+.16,.18,ROOM_DEPTH+.16,frameWood,0,-.19,0,.05);
roundedBox(room,ROOM_WIDTH+.18,.19,.16,frameWood,0,-.185,ROOM_HALF_DEPTH+.02,.045);
roundedBox(room,ROOM_WIDTH+.18,.19,.16,frameWood,0,-.185,-ROOM_HALF_DEPTH-.02,.045);
roundedBox(room,.16,.19,ROOM_DEPTH+.18,frameWood,-ROOM_HALF_WIDTH-.02,-.185,0,.045);
roundedBox(room,.16,.19,ROOM_DEPTH+.18,frameWood,ROOM_HALF_WIDTH+.02,-.185,0,.045);
const floorGrooves=new THREE.Mesh(new THREE.PlaneGeometry(ROOM_WIDTH-.06,ROOM_DEPTH-.06),mat('#937354'));
floorGrooves.rotation.x=-Math.PI/2;floorGrooves.position.y=-.008;floorGrooves.receiveShadow=true;room.add(floorGrooves);
const floorPlankMaterials=['#d1ad7c','#c69b68','#d8b783','#bd925f','#d2aa75','#c39a6d'].map(color=>mat(color,.92));
const floorMinX=-ROOM_HALF_WIDTH+.03,floorMaxX=ROOM_HALF_WIDTH-.03,floorMinZ=-ROOM_HALF_DEPTH+.03,floorMaxZ=ROOM_HALF_DEPTH-.03,plankRows=18,plankGap=.018;
const plankDepth=(floorMaxZ-floorMinZ-plankGap*(plankRows-1))/plankRows;
const plankLengths=[1.35,1.58,1.28,1.62];
for(let row=0;row<plankRows;row++){
 const z=floorMinZ+row*(plankDepth+plankGap)+plankDepth/2;
 let cursor=floorMinX-(row%2 ? .62 : 0),segment=0;
 while(cursor<floorMaxX){
  const length=plankLengths[(row+segment)%plankLengths.length];
  const left=Math.max(cursor,floorMinX),right=Math.min(cursor+length,floorMaxX),width=right-left-plankGap;
  if(width>.12)roundedBox(room,width,.035,plankDepth-plankGap,floorPlankMaterials[(row*3+segment*2)%floorPlankMaterials.length],(left+right)/2,-.0215,z,.009,3);
  cursor+=length;segment++;
 }
}
// Two walls, leaving the front open.
box(room,ROOM_WIDTH,3,.16,wallMat,0,1.4,BACK_WALL_Z);
box(room,.16,3,ROOM_DEPTH,wallMat,LEFT_WALL_X,1.4,0);
roundedBox(room,ROOM_WIDTH,.12,.18,trimMat,0,.03,BACK_WALL_Z+.1,.035);
roundedBox(room,.18,.12,ROOM_DEPTH,trimMat,LEFT_WALL_X+.1,.03,0,.035);
roundedBox(room,ROOM_WIDTH,.025,.1,lightWood,0,.11,BACK_WALL_Z+.13,.012);
roundedBox(room,ROOM_WIDTH+.16,.16,.22,frameWood,0,2.94,BACK_WALL_Z,.045);
roundedBox(room,.22,.16,ROOM_DEPTH+.16,frameWood,LEFT_WALL_X,2.94,0,.045);
roundedBox(room,.18,3.02,.2,frameWood,-ROOM_HALF_WIDTH+.07,1.42,BACK_WALL_Z+.07,.045);
roundedBox(room,.18,3.02,.2,frameWood,ROOM_HALF_WIDTH-.07,1.42,BACK_WALL_Z+.07,.045);
roundedBox(room,.2,3.02,.18,frameWood,LEFT_WALL_X+.07,1.42,ROOM_HALF_DEPTH-.09,.045);
const wainscotMaterials=['#a77d55','#b4875c','#9f7651','#b18a60','#a77f57'].map(color=>mat(color));
function addWainscoting(axis,start,end,count){
 const spacing=(end-start)/(count-1),boardWidth=spacing*.88,boardHeight=1;
 for(let i=0;i<count;i++){
  const along=start+i*spacing,material=wainscotMaterials[(i*3+Math.floor(i/4))%wainscotMaterials.length];
  if(axis==='back')roundedBox(room,boardWidth,boardHeight,.045,material,along,boardHeight/2,BACK_WALL_Z+.11,.012,3);
  else roundedBox(room,.045,boardHeight,boardWidth,material,LEFT_WALL_X+.11,boardHeight/2,along,.012,3);
 }
 if(axis==='back')roundedBox(room,end-start+.08,.11,.13,frameHighlight,0,1.055,BACK_WALL_Z+.17,.028);
 else roundedBox(room,.13,.11,end-start+.08,frameHighlight,LEFT_WALL_X+.17,1.055,0,.028);
}
addWainscoting('back',-ROOM_HALF_WIDTH+.3,ROOM_HALF_WIDTH-.3,41);
addWainscoting('left',-ROOM_HALF_DEPTH+.3,ROOM_HALF_DEPTH-.3,35);
// subtle rug
roundedBox(room,4.45,.07,3.22,mat('#b5a28a'),.25,.031,.35,.14);
roundedBox(room,4.33,.026,3.1,new THREE.MeshStandardMaterial({color:'#e5dac8',map:makeRugTexture(),roughness:.98}),.25,.079,.35,.12);
// Window on the back wall.
const windowX=-1.55,windowY=1.75,windowZ=BACK_WALL_Z+.11,windowFrameZ=BACK_WALL_Z+.16;
box(room,2.4,1.25,.04,mat('#a9c2bd'),windowX,windowY,windowZ);
box(room,2.5,.08,.08,cream,windowX,2.4,windowFrameZ);box(room,.08,1.3,.08,cream,windowX-1.25,windowY,windowFrameZ);box(room,.08,1.3,.08,cream,windowX+1.25,windowY,windowFrameZ);
box(room,.07,1.25,.07,cream,windowX,windowY,windowFrameZ+.02);box(room,2.4,.07,.07,cream,windowX,windowY,windowFrameZ+.02);
roundedBox(room,2.62,.08,.2,lightWood,windowX,1.13,BACK_WALL_Z+.24,.025);
const sillPot=new THREE.Mesh(new THREE.CylinderGeometry(.065,.05,.1,10),mat('#b97961'));
sillPot.position.set(-.78,1.22,BACK_WALL_Z+.25);sillPot.castShadow=true;room.add(sillPot);
for(let i=0;i<3;i++){
 const angle=i*Math.PI*2/3;
 organicLeaf(room,.11,.06,.016,green,-.78+Math.cos(angle)*.018,1.27,BACK_WALL_Z+.25+Math.sin(angle)*.018,Math.sin(angle)*.45,Math.cos(angle)*.65);
}
function addWallPicture(x,y,panelColor,accentColor){
 roundedBox(room,.72,.9,.055,wood,x,y,BACK_WALL_Z+.16,.025);
 box(room,.62,.8,.018,cream,x,y,BACK_WALL_Z+.199);
 box(room,.53,.71,.01,mat(panelColor),x,y,BACK_WALL_Z+.214);
 const sunDisc=new THREE.Mesh(new THREE.CircleGeometry(.11,20),mat(accentColor));sunDisc.position.set(x+.12,y+.08,BACK_WALL_Z+.225);room.add(sunDisc);
 roundedBox(room,.34,.018,.008,green,x,y-.2,BACK_WALL_Z+.226,.004);
 softForm(room,.09,.16,.012,darkGreen,x-.1,y-.1,BACK_WALL_Z+.23);
}
addWallPicture(.45,1.78,'#dce4d5','#c98f83');
addWallPicture(1.55,1.78,'#f1e5d7','#d2ae7e');
const beamGeometry=new THREE.BufferGeometry();
beamGeometry.setAttribute('position',new THREE.Float32BufferAttribute([
 windowX-1.1,2.24,BACK_WALL_Z+.26, windowX+.9,2.24,BACK_WALL_Z+.26,
 .85,.018,1.55, -1.4,.018,.95
],3));
beamGeometry.setIndex([0,1,2,0,2,3]);beamGeometry.computeVertexNormals();
const sunBeam=new THREE.Mesh(beamGeometry,new THREE.MeshBasicMaterial({color:'#ffe7b6',transparent:true,opacity:.105,side:THREE.DoubleSide,depthWrite:false}));
sunBeam.renderOrder=1;room.add(sunBeam);
const lightCord=new THREE.CatmullRomCurve3([
 new THREE.Vector3(-4.9,2.65,BACK_WALL_Z+.21),new THREE.Vector3(-3.5,2.52,BACK_WALL_Z+.21),
 new THREE.Vector3(-2,2.62,BACK_WALL_Z+.21),new THREE.Vector3(-.4,2.52,BACK_WALL_Z+.21),
 new THREE.Vector3(1.2,2.63,BACK_WALL_Z+.21),new THREE.Vector3(3,2.51,BACK_WALL_Z+.21),new THREE.Vector3(4.9,2.65,BACK_WALL_Z+.21)
]);
room.add(new THREE.Mesh(new THREE.TubeGeometry(lightCord,64,.012,6,false),mat('#8b7459')));
for(let i=0;i<=16;i++){
 const bulbPosition=lightCord.getPoint(i/16);
 const halo=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:'#ffcb70',transparent:true,opacity:.18,depthWrite:false}));
 halo.position.copy(bulbPosition);room.add(halo);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.052,12,8),new THREE.MeshStandardMaterial({color:'#fff0c4',emissive:'#ffbf58',emissiveIntensity:1.7,roughness:.35}));
 bulb.position.copy(bulbPosition);room.add(bulb);
 if(i===3||i===8||i===13){const glow=new THREE.PointLight('#ffcb78',.24,1.5,2);glow.position.copy(bulbPosition);room.add(glow)}
}
const curtainRod=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,3.5,10),frameWood);
curtainRod.rotation.z=Math.PI/2;curtainRod.position.set(windowX,2.46,BACK_WALL_Z+.3);curtainRod.castShadow=true;room.add(curtainRod);
for(const x of [windowX-1.45,windowX+1.45]){
 softForm(room,.38,1.38,.12,mat('#d4c0aa'),x,1.73,BACK_WALL_Z+.3);
 for(const fold of [-.11,.11])softForm(room,.11,1.31,.13,mat('#e4d4bf'),x+fold,1.73,BACK_WALL_Z+.335);
}
const hangingPot=new THREE.Mesh(new THREE.CylinderGeometry(.11,.09,.18,10),mat('#bc8067'));
hangingPot.position.set(-4.25,2.5,BACK_WALL_Z+.3);hangingPot.castShadow=true;room.add(hangingPot);
const hangingVine=new THREE.CatmullRomCurve3([
 new THREE.Vector3(-4.25,2.42,BACK_WALL_Z+.32),new THREE.Vector3(-4.12,2.18,BACK_WALL_Z+.32),
 new THREE.Vector3(-4.26,1.93,BACK_WALL_Z+.32),new THREE.Vector3(-4.14,1.68,BACK_WALL_Z+.32)
]);
room.add(new THREE.Mesh(new THREE.TubeGeometry(hangingVine,24,.017,6,false),darkGreen));
for(let i=0;i<6;i++){
 const point=hangingVine.getPoint(.16+i*.13);
 organicLeaf(room,.16,.08,.02,i%2?green:darkGreen,point.x+(i%2?-.08:.08),point.y,BACK_WALL_Z+.36,0,i%2?.55:-.55);
}
function addFloatingShelf(x,y,width,withPlant){
 const shelfThickness=.075,shelfTopY=y+shelfThickness/2,shelfBottomY=y-shelfThickness/2,shelfZ=BACK_WALL_Z+.22;
 roundedBox(room,width,shelfThickness,.25,lightWood,x,y,shelfZ,.022);
 for(const side of [-1,1])roundedBox(room,.07,.15,.1,wood,x+side*(width*.34),shelfBottomY-.075,shelfZ-.04,.018);
 const bookColors=['#9ba58a','#c98f83','#d8c5a6'];
 for(let i=0;i<3;i++){
  const bookHeight=.18+(i%2)*.035;
  addBook(room,x-.4+i*.105,shelfTopY+bookHeight/2,shelfZ,.085,bookHeight,.11,bookColors[i],0,(i-1)*.08);
 }
 if(withPlant){
  const potHeight=.15,potTopY=shelfTopY+potHeight;
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(.085,.07,potHeight,10),mat('#b97961'));
  pot.position.set(x+.42,shelfTopY+potHeight/2,shelfZ);pot.castShadow=true;room.add(pot);
   const stemCurve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(x+.42,potTopY,shelfZ),new THREE.Vector3(x+.44,potTopY+.1,shelfZ),new THREE.Vector3(x+.42,potTopY+.23,shelfZ)
   ]);
   const stem=new THREE.Mesh(new THREE.TubeGeometry(stemCurve,10,.014,6,false),darkGreen);stem.castShadow=true;room.add(stem);
  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2;
    organicLeaf(room,.17,.09,.024,i%2?green:darkGreen,x+.42+Math.cos(angle)*.035,potTopY+.025,shelfZ+Math.sin(angle)*.035,Math.sin(angle)*.5,Math.cos(angle)*.55);
  }
 }else{
  const jarHeight=.16,jar=new THREE.Mesh(new THREE.CylinderGeometry(.075,.065,jarHeight,12),mat('#e5c99f'));
  jar.position.set(x+.35,shelfTopY+jarHeight/2,shelfZ);jar.castShadow=true;room.add(jar);
  roundedBox(room,.2,.025,.13,mat('#c98f83'),x-.25,shelfTopY+.0125,shelfZ,.008);
 }
}
addFloatingShelf(4.05,1.43,1.45,true);
addFloatingShelf(4.05,.78,1.25,false);

function addLeftWallPicture(z,y,panelColor,accentColor){
 const picture=new THREE.Group();picture.position.set(LEFT_WALL_X+.14,y,z);picture.rotation.y=Math.PI/2;
 roundedBox(picture,.48,.62,.055,wood,0,0,0,.022);
 roundedBox(picture,.39,.53,.014,cream,0,0,.032,.008);
 roundedBox(picture,.32,.44,.008,mat(panelColor),0,0,.044,.004);
 const sunDisc=new THREE.Mesh(new THREE.CircleGeometry(.085,18),mat(accentColor));sunDisc.position.set(.075,.055,.05);picture.add(sunDisc);
 softForm(picture,.065,.13,.012,darkGreen,-.07,-.07,.05);
 roundedBox(picture,.22,.014,.008,green,0,-.16,.05,.004);
 room.add(picture);
}
addLeftWallPicture(-3.525,2.1,'#e9dec9','#c98f83');
addLeftWallPicture(-2.025,2.1,'#dce4d5','#d2ae7e');
addLeftWallPicture(-.525,2.1,'#f1e5d7','#9baa8b');

const leftMirror=new THREE.Group();leftMirror.position.set(LEFT_WALL_X+.28,.91,1.23);leftMirror.rotation.y=Math.PI/2;
roundedBox(leftMirror,.66,1.7,.08,frameWood,0,0,0,.035);
roundedBox(leftMirror,.08,.12,.2,frameWood,-.22,.52,-.11,.02);
roundedBox(leftMirror,.08,.12,.2,frameWood,.22,-.52,-.11,.02);
const mirrorGlass=new THREE.MeshStandardMaterial({color:'#c5d7d1',metalness:.28,roughness:.27});
roundedBox(leftMirror,.49,1.52,.018,mirrorGlass,0,0,.05,.022);
roundedBox(leftMirror,.025,1.28,.009,new THREE.MeshBasicMaterial({color:'#fff8e8',transparent:true,opacity:.28,depthWrite:false}),-.14,.02,.064,.008);
room.add(leftMirror);

const leftHangingPlant=new THREE.Group();leftHangingPlant.position.set(LEFT_WALL_X+.15,2.66,3.375);leftHangingPlant.rotation.y=Math.PI/2;room.add(leftHangingPlant);
for(const side of [-1,1]){
 const cord=new THREE.CatmullRomCurve3([new THREE.Vector3(side*.11,.02,0),new THREE.Vector3(side*.08,-.12,.05),new THREE.Vector3(0,-.2,.1)]);
 leftHangingPlant.add(new THREE.Mesh(new THREE.TubeGeometry(cord,12,.008,5,false),frameWood));
}
const leftHangingPot=new THREE.Mesh(new THREE.CylinderGeometry(.12,.085,.16,12),mat('#b97961'));
leftHangingPot.position.set(0,-.26,.11);leftHangingPot.castShadow=true;leftHangingPlant.add(leftHangingPot);
const leftHangingRim=new THREE.Mesh(new THREE.CylinderGeometry(.13,.12,.035,12),mat('#c9876b'));
leftHangingRim.position.set(0,-.17,.11);leftHangingRim.castShadow=true;leftHangingPlant.add(leftHangingRim);
for(const side of [-1,1]){
 const vine=new THREE.CatmullRomCurve3([
  new THREE.Vector3(side*.05,-.17,.13),new THREE.Vector3(side*.12,-.4,.14),
  new THREE.Vector3(side*.08,-.67,.13),new THREE.Vector3(side*.2,-.92,.12)
 ]);
 leftHangingPlant.add(new THREE.Mesh(new THREE.TubeGeometry(vine,24,.014,6,false),darkGreen));
 for(let leafIndex=0;leafIndex<4;leafIndex++){
  const leafY=-.3-leafIndex*.16;
  organicLeaf(leftHangingPlant,.16,.085,.025,leafIndex%2?green:darkGreen,side*(.11+(leafIndex%2)*.08),leafY,.15,side*.35,side*(leafIndex%2?1.05:-.8));
 }
}

const objects=[];
const roomBounds={minX:LEFT_WALL_X+.08,maxX:ROOM_HALF_WIDTH-.08,minZ:BACK_WALL_Z+.08,maxZ:ROOM_HALF_DEPTH-.08};
const characterRadius=.4;
const furnitureGap=.01;
const characterGap=.12;
const CHARACTER_COLLISION_TOLERANCE=.02;
const interactionGap=.08;
const LEGACY_KIND_MAP={sofa:'loungeSofa',bed:'bedDouble',table:'tableCoffee',plant:'pottedPlant',bookshelf:'bookcaseOpen',lamp:'lampRoundFloor'};
const PROCEDURAL_SHAPE_MAP={loungeSofa:'sofa',bedDouble:'bed',tableCoffee:'table',pottedPlant:'plant',bookcaseOpen:'bookshelf',lampRoundFloor:'lamp'};
const LEGACY_TABLE_MODEL_KIND='kenney:table';
const FURNITURE_KINDS=[
 'bathroomCabinet','bathroomCabinetDrawer','bathroomMirror','bathroomSink','bathroomSinkSquare','bathtub','bear',
 'bedBunk','bedDouble','bedSingle','bench','benchCushion','benchCushionLow',
 'bookcaseClosed','bookcaseClosedDoors','bookcaseClosedWide','bookcaseOpen','bookcaseOpenLow','books',
 'cabinetBed','cabinetBedDrawer','cabinetBedDrawerTable','cabinetTelevision','cabinetTelevisionDoors',
 'cardboardBoxClosed','cardboardBoxOpen','ceilingFan',
 'chair','chairCushion','chairDesk','chairModernCushion','chairModernFrameCushion','chairRounded',
 'coatRack','coatRackStanding','computerKeyboard','computerMouse','computerScreen','desk','deskCorner',
 'doorway','doorwayFront','doorwayOpen','dryer','floorCorner','floorCornerRound','floorFull','floorHalf',
 'hoodLarge','hoodModern','kitchenBar','kitchenBarEnd','kitchenBlender','kitchenCabinet',
 'kitchenCabinetCornerInner','kitchenCabinetCornerRound','kitchenCabinetDrawer','kitchenCabinetUpper',
 'kitchenCabinetUpperCorner','kitchenCabinetUpperDouble','kitchenCabinetUpperLow','kitchenCoffeeMachine',
 'kitchenFridge','kitchenFridgeBuiltIn','kitchenFridgeLarge','kitchenFridgeSmall','kitchenMicrowave',
 'kitchenSink','kitchenStove','kitchenStoveElectric','lampRoundFloor','lampRoundTable','lampSquareCeiling',
 'lampSquareFloor','lampSquareTable','lampWall','laptop','loungeChair','loungeChairRelax','loungeDesignChair',
 'loungeDesignSofa','loungeDesignSofaCorner','loungeSofa','loungeSofaCorner','loungeSofaLong',
 'loungeSofaOttoman','paneling','pillow','pillowBlue','pillowBlueLong','pillowLong','plantSmall1',
 'plantSmall2','plantSmall3','pottedPlant','radio','rugDoormat','rugRectangle','rugRound','rugRounded',
 'rugSquare','shower','showerRound','sideTable','sideTableDrawers','speaker','speakerSmall','stairs',
 'stairsCorner','stairsOpen','stairsOpenSingle','stoolBar','stoolBarSquare','table','tableCloth',
 'tableCoffee','tableCoffeeGlass','tableCoffeeGlassSquare','tableCoffeeSquare','tableCross','tableCrossCloth',
 'tableGlass','tableRound','televisionAntenna','televisionModern','televisionVintage','toaster','toilet',
 'toiletSquare','trashcan','wall','wallCorner','wallCornerRond','wallDoorway','wallDoorwayWide','wallHalf',
 'wallWindow','wallWindowSlide','washer','washerDryerStacked'
];
const FURNITURE_CATEGORIES=['sala','dormitorio','cocina','baño','estudio','decoracion','estructura'];
function furnitureCategoryFor(kind){
 if(/^(wall|floor|doorway|stairs|paneling)/i.test(kind))return 'estructura';
 if(/^(bathroom|bathtub|shower|toilet|washer|dryer)/i.test(kind))return 'baño';
 if(/^(kitchen|hood|toaster)/i.test(kind))return 'cocina';
 if(/^(desk|computer|laptop|bookcase|books)/i.test(kind))return 'estudio';
 if(/^(bed|cabinetBed|pillow)/i.test(kind))return 'dormitorio';
 if(/(sofa|chair|bench|stool|table|lamp|television|cabinetTelevision|sideTable|coatRack|speaker|radio|ceilingFan)/i.test(kind))return 'sala';
 return 'decoracion';
}
function defaultFurnitureSize(kind,category){
 const size=new THREE.Vector3(.72,.78,.62);
 if(/^(wall|doorway)/i.test(kind))size.set(2.1,1.75,.24);
 else if(/^(floor)/i.test(kind))size.set(1.8,.16,1.8);
 else if(/^(stairs)/i.test(kind))size.set(1.45,1.05,1.45);
 else if(kind==='paneling')size.set(1.5,.8,.12);
 else if(/bed/i.test(kind))size.set(1.45,kind==='bedBunk'?1.85:.78,2);
 else if(/sofa/i.test(kind))size.set(/Corner/i.test(kind)?1.7:1.65,.92,/Corner/i.test(kind)?1.65:.82);
 else if(/chair|bench|stool/i.test(kind))size.set(/bench/i.test(kind)?1.2:.68,.98,.68);
 else if(/bookcase/i.test(kind))size.set(/Wide/i.test(kind)?1.35:.92,1.65,.48);
 else if(/desk/i.test(kind))size.set(/Corner/i.test(kind)?1.35:1.2,.82,.78);
 else if(/table/i.test(kind))size.set(/Coffee/i.test(kind)?1.05:.95,.72,.75);
 else if(/^(kitchen|bathroom)/i.test(kind))size.set(.9,1.08,.72);
 else if(/fridge|washer|dryer|shower|bathtub|toilet/i.test(kind))size.set(.82,1.45,.8);
 else if(/lamp/i.test(kind))size.set(.48,1.32,.48);
 else if(/plant/i.test(kind))size.set(.58,.92,.58);
 else if(/computer|laptop|keyboard|mouse|radio|speaker|television|books/i.test(kind))size.set(.58,.46,.42);
 else if(/rug|pillow/i.test(kind))size.set(.9,.18,.8);
 else if(category==='estructura')size.set(1.6,1,.28);
 return size;
}
const seatKindPattern=/(sofa|chair|bench|bed|stool)/i;
function seatHeightRatio(kind){
 if(/bed/i.test(kind))return .38;
 if(/chair|stool/i.test(kind))return .47;
 return .43;
}
const FURNITURE_CATALOG=Object.fromEntries(FURNITURE_KINDS.map(kind=>{
 const category=furnitureCategoryFor(kind),targetSize=defaultFurnitureSize(kind,category);
 return[kind,{
  kind,url:`./assets/models/furniture/${kind}.glb`,category,targetSize,
  footprint:Math.max(.34,Math.hypot(targetSize.x,targetSize.z)/2),
  interaction:seatKindPattern.test(kind)?'sit':'inspect',
  seatHeightRatio:seatKindPattern.test(kind)?seatHeightRatio(kind):null,
  rotationOffsetY:0
 }];
}));
const MODEL_SPECS=FURNITURE_CATALOG;
function furnitureSize(furniture){
 return furniture.userData.modelSize||furniture.userData.fallbackSize||FURNITURE_CATALOG[furniture.userData.kind]?.targetSize||new THREE.Vector3(.8,.8,.8);
}
function characterSize(character){
 const size=character?.modelSize||character?.fallbackSize||new THREE.Vector3(.5,1.3,.08);
 const scale=character?.group?.scale||new THREE.Vector3(1,1,1);
 return size.clone().multiply(new THREE.Vector3(Math.abs(scale.x),Math.abs(scale.y),Math.abs(scale.z)));
}
function characterHorizontalRadius(character){
 const size=characterSize(character);
 return Math.hypot(size.x,size.z)/2;
}
const WALL_CLEARANCE=.24,COLLISION_TOLERANCE=.001,INDICATOR_OUTLINE=.025;
function furnitureCollisionSize(type,furniture=null){
 const spec=FURNITURE_CATALOG[type],target=spec?.targetSize||new THREE.Vector3(.8,.8,.8);
 if(furniture?.userData.modelSize)return furniture.userData.modelSize.clone();
 if(!furniture?.userData.fallbackSize)return target.clone();
 const fallback=furniture.userData.fallbackSize;
 return new THREE.Vector3(Math.max(target.x,fallback.x),Math.max(target.y,fallback.y),Math.max(target.z,fallback.z));
}
function orientedFootprint(size,position,rotation){
 const cosine=Math.cos(rotation),sine=Math.sin(rotation);
 const axisX=new THREE.Vector2(cosine,-sine),axisZ=new THREE.Vector2(sine,cosine);
 return{
  position:new THREE.Vector2(position.x,position.z),
  halfX:size.x/2,halfZ:size.z/2,
  axisX,axisZ,
  extentX:size.x/2*Math.abs(cosine)+size.z/2*Math.abs(sine),
  extentZ:size.x/2*Math.abs(sine)+size.z/2*Math.abs(cosine)
 };
}
function obbProjectionRadius(box,axis){
 return box.halfX*Math.abs(box.axisX.dot(axis))+box.halfZ*Math.abs(box.axisZ.dot(axis));
}
function obbsOverlap(first,second,margin){
 const separation=second.position.clone().sub(first.position);
 return[first.axisX,first.axisZ,second.axisX,second.axisZ].every(axis=>
  Math.abs(separation.dot(axis))<obbProjectionRadius(first,axis)+obbProjectionRadius(second,axis)+margin-COLLISION_TOLERANCE
 );
}
function sweptObbsCollisionTime(movingStart,movingEnd,stationary,margin){
 const delta=movingEnd.position.clone().sub(movingStart.position);
 const separation=stationary.position.clone().sub(movingStart.position);
 let entry=0,exit=1;
 for(const axis of [movingStart.axisX,movingStart.axisZ,stationary.axisX,stationary.axisZ]){
  const radius=obbProjectionRadius(movingStart,axis)+obbProjectionRadius(stationary,axis)+margin-COLLISION_TOLERANCE;
  const initial=separation.dot(axis),velocity=-delta.dot(axis);
  if(Math.abs(velocity)<1e-10){
   if(Math.abs(initial)>=radius)return null;
   continue;
  }
  const first=(-radius-initial)/velocity,second=(radius-initial)/velocity;
  entry=Math.max(entry,Math.min(first,second));
  exit=Math.min(exit,Math.max(first,second));
  if(entry>=exit)return null;
 }
 return exit>0&&entry<1?Math.max(entry,0):null;
}
function circleOverlapsObb(box,position,radius){
 const delta=new THREE.Vector2(position.x,position.z).sub(box.position);
 const localX=delta.dot(box.axisX),localZ=delta.dot(box.axisZ);
 const closestX=THREE.MathUtils.clamp(localX,-box.halfX,box.halfX);
 const closestZ=THREE.MathUtils.clamp(localZ,-box.halfZ,box.halfZ);
 const distanceSquared=(localX-closestX)**2+(localZ-closestZ)**2;
 const clearance=Math.max(0,radius+characterGap-CHARACTER_COLLISION_TOLERANCE);
 return distanceSquared<clearance**2;
}
function closestPointOnObb(box,position){
 const delta=new THREE.Vector2(position.x,position.z).sub(box.position);
 const localX=delta.dot(box.axisX),localZ=delta.dot(box.axisZ);
 const closestX=THREE.MathUtils.clamp(localX,-box.halfX,box.halfX);
 const closestZ=THREE.MathUtils.clamp(localZ,-box.halfZ,box.halfZ);
 const point=box.position.clone().addScaledVector(box.axisX,closestX).addScaledVector(box.axisZ,closestZ);
 return{point,distance:point.distanceTo(new THREE.Vector2(position.x,position.z))};
}
function obbOverlapsCharacter(box,character,position=character.group.position,radius=characterHorizontalRadius(character)){
 return circleOverlapsObb(box,position,radius);
}
function setFootprintIndicatorColor(indicator,color){
 indicator.userData.fill.material.color.set(color);
 indicator.userData.outline.material.color.set(color);
}
function updateFurnitureFootprintIndicator(furniture){
 const indicator=furniture.userData.dragIndicator;
 if(!indicator)return;
 const size=furnitureCollisionSize(furniture.userData.kind,furniture),width=size.x+INDICATOR_OUTLINE,depth=size.z+INDICATOR_OUTLINE;
 const fill=indicator.userData.fill,outline=indicator.userData.outline;
 fill.geometry.dispose();fill.geometry=new THREE.PlaneGeometry(width,depth);
 const points=[
  new THREE.Vector3(-width/2,0,-depth/2),new THREE.Vector3(width/2,0,-depth/2),
  new THREE.Vector3(width/2,0,depth/2),new THREE.Vector3(-width/2,0,depth/2)
 ];
 outline.geometry.dispose();outline.geometry=new THREE.BufferGeometry().setFromPoints(points);
}
function interactionConfigFor(furniture,character=activeCharacter){
 const spec=FURNITURE_CATALOG[furniture.userData.kind];
 if(!spec)return null;
 const size=furnitureSize(furniture),personSize=characterSize(character),personRadius=characterHorizontalRadius(character);
 const offsetZ=spec.interaction==='sit'
  ?Math.min(size.z*.12,personRadius*.3)
  :size.z/2+personRadius+interactionGap;
 return{
  type:spec.interaction,
  offset:new THREE.Vector3(0,0,offsetZ),
  label:spec.interaction==='sit'?'Sentarse':'Observar',
  seatHeight:spec.interaction==='sit'
   ?THREE.MathUtils.clamp(size.y*spec.seatHeightRatio,.15,Math.max(.15,personSize.y*.55))
   :0,
  characterHeight:personSize.y
 };
}
function normalizeFurnitureModel(source,spec){
 const model=new THREE.Group();model.add(source.clone(true));model.rotation.y=spec.rotationOffsetY;
 model.updateMatrixWorld(true);
 const initialBounds=new THREE.Box3().setFromObject(model),initialSize=initialBounds.getSize(new THREE.Vector3());
 if(![initialSize.x,initialSize.y,initialSize.z].every(value=>Number.isFinite(value)&&value>0))throw new Error('Invalid furniture model bounds');
 const scale=Math.min(spec.targetSize.x/initialSize.x,spec.targetSize.y/initialSize.y,spec.targetSize.z/initialSize.z);
 if(!Number.isFinite(scale)||scale<=0)throw new Error('Invalid furniture model scale');
 model.scale.setScalar(scale);model.updateMatrixWorld(true);
 const scaledBounds=new THREE.Box3().setFromObject(model),center=scaledBounds.getCenter(new THREE.Vector3());
 model.position.set(-center.x,-scaledBounds.min.y,-center.z);model.updateMatrixWorld(true);
 const normalizedSize=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
 model.userData.normalizedSize=normalizedSize.toArray();
 model.traverse(object=>{
  if(!object.isMesh)return;
  object.castShadow=true;object.receiveShadow=true;
  const materials=Array.isArray(object.material)?object.material:[object.material];
  materials.forEach(material=>{if(typeof material.roughness==='number'&&material.roughness<.72)material.roughness=.72});
 });
 return model;
}
function normalizeCharacterModel(source,spec,animations=[]){
 const model=new THREE.Group();model.add(cloneSkinnedModel(source));model.rotation.y=spec.rotationOffsetY;
 model.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(model),initialSize=bounds.getSize(new THREE.Vector3());
 if(![initialSize.x,initialSize.y,initialSize.z].every(value=>Number.isFinite(value)&&value>0))throw new Error('Invalid character model bounds');
 const scale=Math.min(spec.targetSize.x/initialSize.x,spec.targetSize.y/initialSize.y,spec.targetSize.z/initialSize.z);
 if(!Number.isFinite(scale)||scale<=0)throw new Error('Invalid character model scale');
 model.scale.setScalar(scale);model.updateMatrixWorld(true);
 const scaledBounds=new THREE.Box3().setFromObject(model),center=scaledBounds.getCenter(new THREE.Vector3());
 model.position.set(-center.x,-scaledBounds.min.y,-center.z);model.updateMatrixWorld(true);
 model.userData.normalizedSize=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()).toArray();
 model.animations=animations;
 model.traverse(object=>{
  if(!object.isMesh)return;
  object.castShadow=true;object.receiveShadow=true;
  const hasVertexColors=Boolean(object.geometry?.attributes?.color);
  const materials=Array.isArray(object.material)?object.material:[object.material];
  materials.forEach(material=>{
   if(hasVertexColors){material.vertexColors=true;material.needsUpdate=true}
   if(typeof material.roughness==='number'&&material.roughness<.78)material.roughness=.78;
  });
 });
 return model;
}
function loadModelTemplate(url,normalize){
 if(!modelCache.has(url)){
  const assetUrl=new URL(url,document.baseURI),resourcePath=new URL('.',assetUrl).href;
  const request=fetch(assetUrl)
   .then(response=>response.ok?response.arrayBuffer():null)
   .then(data=>data?gltfLoader.parseAsync(data,resourcePath):null)
   .then(gltf=>gltf?normalize(gltf.scene,gltf.animations||[]):null)
   .catch(()=>null);
  modelCache.set(url,request);
 }
 return modelCache.get(url);
}
function getFurnitureModel(type){
 const spec=MODEL_SPECS[type];
 if(!spec)return Promise.resolve(null);
 return loadModelTemplate(spec.url,source=>normalizeFurnitureModel(source,spec));
}
async function getCharacterModel(spec){
 for(const url of [spec.url,...(spec.fallbackUrls||[])]){
  const template=await loadModelTemplate(url,(source,animations)=>normalizeCharacterModel(source,spec,animations));
  if(template)return template;
 }
 return null;
}
function applyFurnitureModel(furniture,template){
 if(!objects.includes(furniture))return;
 const fallback=furniture.userData.proceduralFallback;
 if(!fallback)return;
 const model=template.clone(true);
 const size=model.userData.normalizedSize;
 if(size){furniture.userData.modelSize=new THREE.Vector3(size[0],size[1],size[2]);updateFurnitureFootprintIndicator(furniture)}
 model.traverse(object=>{
  if(!object.isMesh)return;
  object.castShadow=true;object.receiveShadow=true;object.userData.parentFurniture=furniture;
 });
 fallback.visible=false;
 furniture.add(model);
 characters.forEach(character=>{
  if(character.interactionObject!==furniture)return;
  const config=interactionConfigFor(furniture,character),anchor=config&&getInteractionAnchor(furniture,config,character);
  if(anchor)moveCharacter(character,anchor,config.type,furniture,getFurnitureInteractionFacing(furniture,config,anchor));
 });
}
function furniturePlacementBounds(type,rotation=0,instance=null){
 const footprint=orientedFootprint(furnitureCollisionSize(type,instance),new THREE.Vector3(),rotation);
 return{
  minX:roomBounds.minX+WALL_CLEARANCE+footprint.extentX,
  maxX:roomBounds.maxX-WALL_CLEARANCE-footprint.extentX,
  minZ:roomBounds.minZ+WALL_CLEARANCE+footprint.extentZ,
  maxZ:roomBounds.maxZ-WALL_CLEARANCE-footprint.extentZ
 };
}
function isFurniturePositionFree(type,position,ignoredFurniture=null,rotation=ignoredFurniture?.rotation.y||0){
 const footprint=orientedFootprint(furnitureCollisionSize(type,ignoredFurniture),position,rotation);
 if(position.x-footprint.extentX<roomBounds.minX+WALL_CLEARANCE-COLLISION_TOLERANCE||
    position.x+footprint.extentX>roomBounds.maxX-WALL_CLEARANCE+COLLISION_TOLERANCE||
    position.z-footprint.extentZ<roomBounds.minZ+WALL_CLEARANCE-COLLISION_TOLERANCE||
    position.z+footprint.extentZ>roomBounds.maxZ-WALL_CLEARANCE+COLLISION_TOLERANCE)return false;
 for(const furniture of objects){
  if(furniture===ignoredFurniture)continue;
  const other=orientedFootprint(
   furnitureCollisionSize(furniture.userData.kind,furniture),furniture.position,furniture.rotation.y
  );
  if(obbsOverlap(footprint,other,furnitureGap))return false;
 }
 for(const character of characters){
  if(ignoredFurniture&&character.interactionObject===ignoredFurniture)continue;
  if(obbOverlapsCharacter(footprint,character))return false;
 }
 return true;
}
const DEFAULT_FURNITURE_SITES=[[-3.7,-3.1],[0,-3.25],[3.7,-3.1],[-3.9,0],[3.9,0],[-3.7,3.1],[0,3.25],[3.7,3.1]];
let nextDefaultFurnitureSite=0;
function findFurniturePlacement(type,preferred=null,ignoredFurniture=null){
 const rotation=ignoredFurniture?.rotation.y||0,bounds=furniturePlacementBounds(type,rotation,ignoredFurniture);
 let target;
 if(preferred)target=preferred.clone();
 else{
  const site=DEFAULT_FURNITURE_SITES[nextDefaultFurnitureSite++%DEFAULT_FURNITURE_SITES.length];
  target=new THREE.Vector3(site[0],0,site[1]);
 }
 target.x=THREE.MathUtils.clamp(target.x,bounds.minX,bounds.maxX);
 target.z=THREE.MathUtils.clamp(target.z,bounds.minZ,bounds.maxZ);
 const candidates=[target.clone()];
 for(let x=bounds.minX;x<=bounds.maxX+.001;x+=.35){
  for(let z=bounds.minZ;z<=bounds.maxZ+.001;z+=.35)candidates.push(new THREE.Vector3(Math.min(x,bounds.maxX),0,Math.min(z,bounds.maxZ)));
 }
 candidates.sort((a,b)=>a.distanceToSquared(target)-b.distanceToSquared(target));
 const tested=new Set();
 for(const candidate of candidates){
  const key=`${candidate.x.toFixed(3)},${candidate.z.toFixed(3)}`;
  if(tested.has(key))continue;
  tested.add(key);
  if(isFurniturePositionFree(type,candidate,ignoredFurniture))return candidate;
 }
 return null;
}
function canEnterFurnitureSeat(character,furniture,position,radius){
 if(character.exitFurniture===furniture){
  const movement=new THREE.Vector3(position.x-character.group.position.x,0,position.z-character.group.position.z);
  return character.exitDirection.lengthSq()>.001&&movement.dot(character.exitDirection)>=-.002;
 }
 if(character.interactionObject!==furniture||character.requestedPose!=='sit'||character.finalTarget)return false;
 const size=furnitureSize(furniture),footprint=orientedFootprint(size,furniture.position,furniture.rotation.y);
 const relative=new THREE.Vector2(position.x-furniture.position.x,position.z-furniture.position.z);
 const targetRelative=new THREE.Vector2(character.target.x-furniture.position.x,character.target.z-furniture.position.z);
 const localX=relative.dot(footprint.axisX),localZ=relative.dot(footprint.axisZ);
 const targetLocalX=targetRelative.dot(footprint.axisX),targetLocalZ=targetRelative.dot(footprint.axisZ);
 const withinSeatFront=Math.abs(localX-targetLocalX)<=size.x/2+radius;
 const withinFrontCorridor=localZ>=targetLocalZ-.06&&localZ<=size.z/2+radius+characterGap+.12;
 return targetLocalZ>=0&&withinSeatFront&&withinFrontCorridor;
}
function isCharacterPositionFree(position,{
 ignoreFurniture=null,ignoreCharacter=null,radius=characterRadius,allowSeatEntry=false,previousPosition=null
}={}){
  if(position.x<roomBounds.minX+radius||position.x>roomBounds.maxX-radius||
     position.z<roomBounds.minZ+radius||position.z>roomBounds.maxZ-radius)return false;
  for(const furniture of objects){
   if(furniture===ignoreFurniture)continue;
   if(allowSeatEntry&&ignoreCharacter&&canEnterFurnitureSeat(ignoreCharacter,furniture,position,radius))continue;
   const footprint=orientedFootprint(furnitureCollisionSize(furniture.userData.kind,furniture),furniture.position,furniture.rotation.y);
   if(circleOverlapsObb(footprint,position,radius))return false;
  }
  for(const character of characters){
   if(character===ignoreCharacter)continue;
   const distance=Math.hypot(position.x-character.group.position.x,position.z-character.group.position.z);
   const minimumDistance=radius+characterHorizontalRadius(character)+interactionGap;
   if(distance<minimumDistance){
    const previousDistance=previousPosition
     ?Math.hypot(previousPosition.x-character.group.position.x,previousPosition.z-character.group.position.z)
     :null;
    if(previousDistance===null||distance<=previousDistance+1e-5)return false;
   }
  }
  return true;
}
function findNearestFreeCharacterPosition(preferred,options={}){
 const radius=options.radius??characterRadius;
 const base=new THREE.Vector3(
  THREE.MathUtils.clamp(preferred.x,roomBounds.minX+radius,roomBounds.maxX-radius),
  0,
  THREE.MathUtils.clamp(preferred.z,roomBounds.minZ+radius,roomBounds.maxZ-radius)
 );
 const maxDisplacement=options.maxDisplacement??.72,candidates=[base.clone()];
 for(let distance=.12;distance<=maxDisplacement+.001;distance+=.12){
  for(let step=0;step<20;step++){
   const angle=step*Math.PI/10;
   candidates.push(new THREE.Vector3(
    THREE.MathUtils.clamp(base.x+Math.cos(angle)*distance,roomBounds.minX+radius,roomBounds.maxX-radius),
    0,
    THREE.MathUtils.clamp(base.z+Math.sin(angle)*distance,roomBounds.minZ+radius,roomBounds.maxZ-radius)
   ));
  }
 }
 candidates.sort((a,b)=>a.distanceToSquared(base)-b.distanceToSquared(base));
 const tested=new Set();
 for(const candidate of candidates){
  const key=`${candidate.x.toFixed(3)},${candidate.z.toFixed(3)}`;
  if(tested.has(key))continue;
  tested.add(key);
  if(isCharacterPositionFree(candidate,options))return candidate;
 }
 return null;
}
function resolveCharacterMovement(character,start,desired){
 const result=start.clone(),options={
  ignoreCharacter:character,radius:characterHorizontalRadius(character),allowSeatEntry:true
 };
 const axes=Math.abs(desired.x-start.x)>=Math.abs(desired.z-start.z)?['x','z']:['z','x'];
 const isFree=(position,previousPosition=result)=>isCharacterPositionFree(position,{...options,previousPosition});
 for(const axis of axes){
  const delta=desired[axis]-result[axis];
  if(Math.abs(delta)<1e-8)continue;
  const end=result.clone();end[axis]=desired[axis];
  const distance=Math.abs(delta),steps=Math.max(1,Math.ceil(distance/.025));
  let lastFree=0,blockedAt=null,lastFreePosition=result.clone();
  for(let step=1;step<=steps;step++){
   const time=step/steps,candidate=result.clone();candidate[axis]=result[axis]+delta*time;
   if(isFree(candidate,lastFreePosition)){lastFree=time;lastFreePosition.copy(candidate);continue}
   blockedAt=time;break;
  }
  if(blockedAt===null){result.copy(end);continue}
  let low=lastFree,high=blockedAt;
  for(let iteration=0;iteration<12;iteration++){
   const middle=(low+high)/2,candidate=result.clone();candidate[axis]=result[axis]+delta*middle;
   if(isFree(candidate,lastFreePosition))low=middle;
   else high=middle;
  }
  result[axis]+=delta*low;
 }
 return result;
}
function clampCharacterPoint(position,character){
 const radius=characterHorizontalRadius(character);
 return new THREE.Vector3(
  THREE.MathUtils.clamp(position.x,roomBounds.minX+radius,roomBounds.maxX-radius),
  0,
  THREE.MathUtils.clamp(position.z,roomBounds.minZ+radius,roomBounds.maxZ-radius)
 );
}
function characterRouteOptions(character,previousPosition){
 return{
  ignoreFurniture:character.pose==='sit'||character.requestedPose==='sit'?character.interactionObject:null,
  ignoreCharacter:character,
  radius:characterHorizontalRadius(character),
  allowSeatEntry:true,
  previousPosition
 };
}
function hasClearCharacterRoute(character,destination){
 const start=character.group.position.clone(),distance=start.distanceTo(destination);
 const steps=Math.max(1,Math.ceil(distance/.08));
 let previous=start;
 for(let step=1;step<=steps;step++){
  const candidate=start.clone().lerp(destination,step/steps);
  if(!isCharacterPositionFree(candidate,characterRouteOptions(character,previous)))return false;
  previous=candidate;
 }
 return true;
}
function findReachableCharacterPoint(character,preferred){
 const target=clampCharacterPoint(preferred,character),start=character.group.position.clone();
 const distance=start.distanceTo(target);
 if(distance<1e-5)return start.setY(0);
 const steps=Math.max(1,Math.ceil(distance/.05));
 let lastFree=start.clone(),lastFreeTime=0;
 for(let step=1;step<=steps;step++){
  const time=step/steps,candidate=start.clone().lerp(target,time);
  if(isCharacterPositionFree(candidate,characterRouteOptions(character,lastFree))){
   lastFree.copy(candidate);lastFreeTime=time;continue;
  }
  let low=lastFreeTime,high=time;
  for(let iteration=0;iteration<12;iteration++){
   const middle=(low+high)/2,probe=start.clone().lerp(target,middle);
   if(isCharacterPositionFree(probe,characterRouteOptions(character,lastFree)))low=middle;
   else high=middle;
  }
  return start.lerp(target,low).setY(0);
 }
 return target;
}
function findWalkableEdgeNearFurniture(furniture,preferred,character){
 const size=furnitureCollisionSize(furniture.userData.kind,furniture);
 const footprint=orientedFootprint(size,furniture.position,furniture.rotation.y);
 const radius=characterHorizontalRadius(character),clearance=radius+characterGap+.035;
 const nearest=closestPointOnObb(footprint,preferred),candidates=[];
 if(nearest.distance>.0001){
  const direction=new THREE.Vector2(preferred.x-nearest.point.x,preferred.z-nearest.point.y).normalize();
  candidates.push(new THREE.Vector3(
   nearest.point.x+direction.x*clearance,0,nearest.point.y+direction.y*clearance
  ));
 }
 for(let step=0;step<32;step++){
  const angle=step*Math.PI/16,direction=new THREE.Vector2(Math.cos(angle),Math.sin(angle));
  const localX=direction.dot(footprint.axisX),localZ=direction.dot(footprint.axisZ);
  const edgeX=Math.abs(localX)>1e-6?footprint.halfX/Math.abs(localX):Infinity;
  const edgeZ=Math.abs(localZ)>1e-6?footprint.halfZ/Math.abs(localZ):Infinity;
  const edgeDistance=Math.min(edgeX,edgeZ)+clearance;
  candidates.push(new THREE.Vector3(
   furniture.position.x+direction.x*edgeDistance,0,
   furniture.position.z+direction.y*edgeDistance
  ));
 }
 if(nearest.distance>clearance)candidates.push(new THREE.Vector3(preferred.x,0,preferred.z));
 const unique=new Map();
 candidates.forEach(candidate=>{
  const clamped=clampCharacterPoint(candidate,character);
  unique.set(`${clamped.x.toFixed(3)},${clamped.z.toFixed(3)}`,clamped);
 });
 const ordered=[...unique.values()].sort((a,b)=>a.distanceToSquared(preferred)-b.distanceToSquared(preferred));
 let bestReachable=null,bestProgress=0,fallbackChecks=0;
 for(const candidate of ordered){
  if(!isCharacterPositionFree(candidate,{ignoreCharacter:character,radius}))continue;
  if(hasClearCharacterRoute(character,candidate))return candidate;
  if(fallbackChecks++>=10)continue;
  const reachable=findReachableCharacterPoint(character,candidate);
  const progress=reachable.distanceToSquared(character.group.position);
  if(progress>bestProgress+.0004){bestReachable=reachable;bestProgress=progress}
 }
 return bestReachable;
}
function makeGenericProceduralFurniture(parent,type){
 const spec=FURNITURE_CATALOG[type],size=spec.targetSize,w=size.x,h=size.y,d=size.z;
 const categoryMaterials={sala:wood,dormitorio:fabric,cocina:lightWood,'baño':cream,estudio:wood,decoracion:green,estructura:frameWood};
 const material=categoryMaterials[spec.category]||lightWood;
 if(/rug/i.test(type)){
  roundedBox(parent,w,.055,d,fabric,0,.028,0,.025);
  roundedBox(parent,w*.86,.018,d*.86,cream,0,.064,0,.018);
 }else if(type==='ceilingFan'){
  const hub=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),frameHighlight);hub.position.y=h*.78;parent.add(hub);
  for(let i=0;i<4;i++){
   const blade=roundedBox(parent,w*.42,.045,.13,wood,Math.cos(i*Math.PI/2)*w*.22,h*.78,Math.sin(i*Math.PI/2)*w*.22,.025);
   blade.rotation.y=i*Math.PI/2;
  }
 }else if(/plant/i.test(type)){
  const potHeight=Math.min(.28,h*.3);
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w,d)*.28,Math.min(w,d)*.22,potHeight,10),mat('#b97961'));
  pot.position.y=potHeight/2;pot.castShadow=true;parent.add(pot);
  for(let i=0;i<7;i++){
   const angle=i*Math.PI*2/7;
   softForm(parent,w*.28,h*.2,d*.28,i%2?green:darkGreen,Math.cos(angle)*w*.18,potHeight+h*.34,Math.sin(angle)*d*.18);
  }
 }else if(spec.interaction==='sit'){
  const seatY=/bed/i.test(type)?h*.4:h*.46,seatThickness=Math.max(.1,h*.13);
  roundedBox(parent,w,seatThickness,d*.82,material,0,seatY,0,.035);
  if(!/bed/i.test(type)){
   roundedBox(parent,w*.88,h*.34,d*.15,material,0,seatY+h*.18,-d*.34,.035);
   for(const x of [-1,1])roundedBox(parent,.09,seatY-seatThickness/2,.09,wood,x*w*.38,(seatY-seatThickness/2)/2,x*d*.22,.018);
  }else{
   roundedBox(parent,w*.94,h*.12,d*.12,wood,0,seatY+h*.08,-d*.42,.025);
   roundedBox(parent,w*.9,h*.13,d*.72,cream,0,seatY+seatThickness/2+h*.06,0,.04);
  }
 }else if(spec.category==='estructura'){
  const vertical=/wall|doorway/i.test(type);
  roundedBox(parent,w,vertical?h:.12,vertical ? .16 : d,material,0,vertical?h/2:.06,0,.025);
 }else if(/lamp/i.test(type)){
  const base=new THREE.Mesh(new THREE.CylinderGeometry(w*.22,w*.25,.09,12),wood);base.position.y=.045;base.castShadow=true;parent.add(base);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,h*.62,10),wood);stem.position.y=.09+h*.31;stem.castShadow=true;parent.add(stem);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(w*.42,h*.28,12,1,true),cream);shade.position.y=h*.83;shade.castShadow=true;parent.add(shade);
 }else{
  const baseHeight=Math.max(.16,h*.62);
  roundedBox(parent,w,baseHeight,d,material,0,baseHeight/2,0,.025);
  roundedBox(parent,w*1.04,.08,d*1.04,lightWood,0,baseHeight+.04,0,.02);
  if(spec.category==='estudio'||spec.category==='cocina'||spec.category==='baño'){
   const doorWidth=w*.38,doorHeight=baseHeight*.72;
   for(const x of [-1,1]){
    roundedBox(parent,doorWidth,doorHeight,.025,cream,x*w*.23,baseHeight*.51,d/2+.014,.012);
    const knob=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),frameHighlight);knob.position.set(x*w*.08,baseHeight*.51,d/2+.04);parent.add(knob);
   }
  }
 }
}
function makeFurniture(type,position=null){
 const g=new THREE.Group();g.userData.kind=type;
 const shapeKind=PROCEDURAL_SHAPE_MAP[type]||type;
 if(shapeKind==='sofa'){
  const baseHeight=.2,baseCenterY=.34,baseTopY=baseCenterY+baseHeight/2;
  roundedBox(g,1.72,baseHeight,.68,wood,0,baseCenterY,0,.045);
  for(const x of [-.72,.72])for(const z of [-.25,.25])roundedBox(g,.11,baseCenterY-baseHeight/2,.11,wood,x,(baseCenterY-baseHeight/2)/2,z,.03);
  const seatHeight=.18,seatTopY=.62;
  roundedBox(g,1.68,seatHeight,.5,fabric,0,seatTopY-seatHeight/2,.075,.055);
  roundedBox(g,1.78,1.13-baseTopY,.2,fabric,0,(1.13+baseTopY)/2,-.27,.055);
  cushion(g,.62,.4,.16,cream,-.42,.84,-.145);
  cushion(g,.62,.4,.16,fabric,0,.84,-.145);
  cushion(g,.62,.4,.16,green,.42,.84,-.145);
  for(const x of [-.8,.8])roundedBox(g,.22,.52,.72,wood,x,baseTopY+.26,0,.065);
  cushion(g,.4,.24,.13,mat('#c98f83'),-.4,seatTopY+.12,.035);
  cushion(g,.4,.24,.13,mat('#9baa8b'),.4,seatTopY+.12,.035);
 }else if(shapeKind==='table'){
  const boardTopY=.74,boardThickness=.12,boardBottomY=boardTopY-boardThickness;
  roundedBox(g,1.05,boardThickness,.72,lightWood,0,boardTopY-boardThickness/2,0,.035);
  for(const x of [-.42,.42])for(const z of [-.27,.27]){
   const leg=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,boardBottomY,10),wood);leg.position.set(x,boardBottomY/2,z);leg.castShadow=true;leg.receiveShadow=true;g.add(leg);
  }
  roundedBox(g,.5,.12,.07,wood,0,.55,.315,.022);
  const drawerKnob=new THREE.Mesh(new THREE.SphereGeometry(.025,10,8),frameHighlight);drawerKnob.position.set(0,.55,.36);g.add(drawerKnob);
  const mugHeight=.09;
  addBook(g,.14,boardTopY+.02,-.08,.28,.2,.04,'#c98f83',-Math.PI/2);
  const mugCenterY=boardTopY+mugHeight/2;
  const mug=new THREE.Mesh(new THREE.CylinderGeometry(.055,.05,mugHeight,12),mat('#f2e8d8'));mug.position.set(-.26,mugCenterY,.1);mug.castShadow=true;g.add(mug);
  const mugRim=new THREE.Mesh(new THREE.TorusGeometry(.047,.006,6,16),cream);mugRim.rotation.x=Math.PI/2;mugRim.position.set(-.26,boardTopY+mugHeight+.006,.1);g.add(mugRim);
  const mugHandle=new THREE.Mesh(new THREE.TorusGeometry(.035,.006,6,14),cream);mugHandle.rotation.x=Math.PI/2;mugHandle.position.set(-.195,mugCenterY,.1);g.add(mugHandle);
 }else if(shapeKind==='plant'){
  const terracotta=mat('#b97961');
  const potHeight=.35,potTopY=potHeight;
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(.22,.17,potHeight,12),terracotta);pot.position.y=potHeight/2;pot.castShadow=true;pot.receiveShadow=true;g.add(pot);
  const rimHeight=.055,rim=new THREE.Mesh(new THREE.CylinderGeometry(.24,.22,rimHeight,12),mat('#c9876b'));rim.position.y=potTopY+rimHeight/2;rim.castShadow=true;g.add(rim);
  const soilHeight=.014,soil=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,soilHeight,16),mat('#655544'));soil.position.y=potTopY-soilHeight/2;g.add(soil);
  const stemHeight=.62,stemCurve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(0,potTopY,0),new THREE.Vector3(.025,potTopY+.3,0),new THREE.Vector3(0,potTopY+stemHeight,0)
  ]);
  const stem=new THREE.Mesh(new THREE.TubeGeometry(stemCurve,12,.03,7,false),darkGreen);stem.castShadow=true;g.add(stem);
  const leafColors=[green,darkGreen,mat('#9aaa83')];
  for(let i=0;i<10;i++){
     const angle=i*Math.PI*2/10,level=i%4;
     organicLeaf(g,.34,.15,.035,leafColors[i%leafColors.length],Math.cos(angle)*.1,.57+level*.075,Math.sin(angle)*.1,Math.sin(angle)*.7,-Math.cos(angle)*.75);
  }
 }else if(shapeKind==='lamp'){
  const baseHeight=.1,baseTopY=baseHeight;
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.22,.24,baseHeight,16),wood);base.position.y=baseHeight/2;base.castShadow=true;base.receiveShadow=true;g.add(base);
  const baseRing=new THREE.Mesh(new THREE.TorusGeometry(.17,.014,6,24),frameHighlight);baseRing.rotation.x=Math.PI/2;baseRing.position.y=.08;g.add(baseRing);
  const stemHeight=.88,stem=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,stemHeight,12),wood);stem.position.y=baseTopY+stemHeight/2;stem.castShadow=true;g.add(stem);
  const shadeMaterial=new THREE.MeshStandardMaterial({color:'#ead3ab',roughness:.78,side:THREE.DoubleSide});
  const shade=new THREE.Mesh(new THREE.ConeGeometry(.38,.46,16,1,true),shadeMaterial);shade.position.y=1.04;shade.castShadow=true;g.add(shade);
  const shadeEdge=new THREE.Mesh(new THREE.TorusGeometry(.36,.012,6,24),frameHighlight);shadeEdge.rotation.x=Math.PI/2;shadeEdge.position.y=.81;g.add(shadeEdge);
  softForm(g,.1,.07,.1,frameHighlight,0,1.3,0);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),new THREE.MeshBasicMaterial({color:'#ffd37c',transparent:true,opacity:.12,depthWrite:false}));
  halo.position.y=.91;g.add(halo);
  const bulbMaterial=new THREE.MeshStandardMaterial({color:'#fff1cb',emissive:'#ffc963',emissiveIntensity:.95,roughness:.32});
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.075,14,10),bulbMaterial);bulb.position.y=.91;g.add(bulb);
  const light=new THREE.PointLight('#ffdfa4',1.15,3);light.position.y=.91;g.add(light);
 }else if(shapeKind==='bed'){
  const baseHeight=.16,baseTopY=.24;
  roundedBox(g,1.38,baseHeight,2.1,wood,0,baseTopY-baseHeight/2,0,.045);
  for(const x of [-.57,.57])for(const z of [-.88,.88])roundedBox(g,.12,.08,.12,frameWood,x,.04,z,.025);
  const mattressHeight=.32,mattressTopY=.56;
  roundedBox(g,1.28,mattressHeight,1.96,cream,0,mattressTopY-mattressHeight/2,0,.055);
  roundedBox(g,1.16,.16,1.3,fabric,0,.64,.22,.07);
  roundedBox(g,.15,.22,1.3,fabric,-.575,.56,.22,.05);
  roundedBox(g,.15,.22,1.3,fabric,.575,.56,.22,.05);
  roundedBox(g,1.16,.2,.16,fabric,0,.56,.82,.05);
  roundedBox(g,1.12,.014,.025,frameHighlight,0,.713,.74,.006);
  for(const x of [-.31,.31])cushion(g,.48,.18,.14,cream,x,.65,-.64);
  roundedBox(g,1.48,.84,.14,wood,0,.66,-.94,.06);
  roundedBox(g,1.18,.48,.025,mat('#d8c3aa'),0,.68,-.855,.04);
  for(const x of [-.66,.66])roundedBox(g,.055,.72,.18,frameHighlight,x,.67,-.94,.02);
  roundedBox(g,1.5,.09,.18,frameHighlight,0,1.08,-.94,.03);
 }else if(shapeKind==='bookshelf'){
  const shelfThickness=.08,shelfCenters=[.15,.61,1.07,1.53],shelfTopY=[];
  roundedBox(g,1.3,.11,.42,wood,0,.055,0,.025);
  for(const x of [-.59,.59])roundedBox(g,.12,1.67,.42,wood,x,.945,0,.035);
  roundedBox(g,1.1,1.56,.04,lightWood,0,.94,-.19,.018);
  for(const centerY of shelfCenters){
   roundedBox(g,1.3,shelfThickness,.42,lightWood,0,centerY,0,.022);
   shelfTopY.push(centerY+shelfThickness/2);
  }
  const bookColors=['#9ba58a','#c98f83','#d8c5a6','#8f7961','#c6a879'];
  for(let row=0;row<3;row++){
   for(let index=0;index<4;index++){
    const bookHeight=.23+(index%2)*.05;
    addBook(g,-.43+index*.16,shelfTopY[row]+bookHeight/2,.035,.11,bookHeight,.13,bookColors[(row+index)%bookColors.length],0,(index-1.5)*.025);
   }
  }
  const keepsakeHeight=.14,keepsake=new THREE.Mesh(new THREE.CylinderGeometry(.075,.065,keepsakeHeight,12),mat('#c98f83'));
  keepsake.position.set(.36,shelfTopY[3]+keepsakeHeight/2,.035);keepsake.castShadow=true;g.add(keepsake);
  for(let i=0;i<3;i++){
   const angle=i*Math.PI*2/3;
   organicLeaf(g,.13,.07,.02,green,.36+Math.cos(angle)*.025,shelfTopY[3]+keepsakeHeight,.035+Math.sin(angle)*.025,Math.sin(angle)*.4,Math.cos(angle)*.55);
  }
 }else makeGenericProceduralFurniture(g,type);
 if(position)g.position.set(position.x,0,position.z);
 else g.position.set((Math.random()-.5)*2,0,(Math.random()-.5)*1.6);
 const fallback=new THREE.Group();
 while(g.children.length)fallback.add(g.children[0]);
 g.add(fallback);g.userData.proceduralFallback=fallback;
 fallback.updateMatrixWorld(true);
 const fallbackBounds=new THREE.Box3().setFromObject(fallback);
 g.userData.fallbackSize=fallbackBounds.getSize(new THREE.Vector3());
 const indicator=new THREE.Group();
 const fill=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#8da77e',transparent:true,opacity:.17,side:THREE.DoubleSide,depthWrite:false}));
 fill.rotation.x=-Math.PI/2;fill.position.y=.09;fill.renderOrder=5;indicator.add(fill);
 const outline=new THREE.LineLoop(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#8da77e',transparent:true,opacity:.95,depthWrite:false}));
 outline.position.y=.105;outline.renderOrder=6;indicator.add(outline);
 indicator.userData.fill=fill;indicator.userData.outline=outline;indicator.visible=false;g.add(indicator);
 g.userData.dragIndicator=indicator;
 updateFurnitureFootprintIndicator(g);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.parentFurniture=g}});
 scene.add(g);objects.push(g);
 if(MODEL_SPECS[type])getFurnitureModel(type).then(model=>{if(model)applyFurnitureModel(g,model)});
 return g;
}
// Paper-like couple characters with gentle idle and walking animations.
const characters=[];
function updateCharacterHitbox(character){
 const size=character.modelSize||character.fallbackSize;
 const width=Math.max(size.x,.2),height=Math.max(size.y,.2),depth=Math.max(size.z,.32);
 character.hitbox.geometry.dispose();
 character.hitbox.geometry=new THREE.BoxGeometry(width,height,depth);
 character.hitbox.position.y=height/2;
 character.hitbox.userData.character=character.group;
 character.hitbox.userData.characterId=character.characterId;
 character.hitbox.userData.role=character.role;
}
function updateCharacterMarkerScale(character){
 character.markerBaseScale=THREE.MathUtils.clamp(characterHorizontalRadius(character)/.32,.9,1.65);
 character.marker.scale.setScalar(character.markerBaseScale*(character===activeCharacter?1:.82));
}
function characterAnimationState(clip){
 const name=clip.name.toLowerCase();
 if(/sit|sitting|seated/.test(name))return 'sit';
 if(/walk|run|locomotion/.test(name))return 'walk';
 if(/idle|stand|rest/.test(name))return 'idle';
 return null;
}
function setCharacterAnimation(character,state){
 const actions=character.animationActions;
 const next=actions?.[state]||(state==='sit'?actions?.idle:null)||null;
 if(next===character.currentAnimation)return;
 character.currentAnimation?.fadeOut(.16);
 if(next)next.reset().setLoop(THREE.LoopRepeat,Infinity).fadeIn(.16).play();
 character.currentAnimation=next;
}
function setupCharacterAnimations(character,clips){
 character.animationActions={};
 character.animationMixer=clips.length?new THREE.AnimationMixer(character.modelRoot):null;
 if(!character.animationMixer)return;
 clips.forEach(clip=>{
  const state=characterAnimationState(clip);
  if(state&&!character.animationActions[state])character.animationActions[state]=character.animationMixer.clipAction(clip);
 });
 if(!character.animationActions.idle&&!character.animationActions.walk&&!character.animationActions.sit){
  character.animationActions.idle=character.animationMixer.clipAction(clips[0]);
 }
 setCharacterAnimation(character,'idle');
}
function applyCharacterModel(character,template){
 if(!characters.includes(character))return;
 const clips=template.animations||[],model=cloneSkinnedModel(template),size=model.userData.normalizedSize;
 if(!size)return;
 character.modelSize=new THREE.Vector3(size[0],size[1],size[2]);
 character.modelRoot=model;
 character.modelBaseY=model.position.y;
 character.fallbackVisual.visible=false;
 character.hasLegBones=false;
 character.legMeshes=[];
 let legIndex=0;
 model.traverse(object=>{
  if(!object.isMesh)return;
  object.castShadow=true;object.receiveShadow=true;object.userData.character=character.group;
  object.userData.characterId=character.characterId;object.userData.role=character.role;
  if(/leg|thigh|calf|foot/i.test(object.name)){
   character.legMeshes.push({object,baseX:object.rotation.x,phase:legIndex++%2*Math.PI});
  }
 });
 model.traverse(object=>{if(object.isBone&&/(leg|thigh|calf|knee|foot)/i.test(object.name))character.hasLegBones=true});
 character.group.add(model);
 updateCharacterHitbox(character);
 updateCharacterMarkerScale(character);
 setupCharacterAnimations(character,clips);
 if(character.targetFacing===null&&!character.walking)character.targetFacing=character.group.rotation.y;
 if(character.interactionObject){
  const config=interactionConfigFor(character.interactionObject,character);
  const anchor=config&&getInteractionAnchor(character.interactionObject,config,character);
  if(anchor)moveCharacter(character,anchor,config.type,character.interactionObject,getFurnitureInteractionFacing(character.interactionObject,config,anchor));
 }
}
function addCharacterModel(character,spec,position=character.group.position.clone()){
 character.group.position.copy(position);
 character.group.rotation.y=spec.rotationY??character.group.rotation.y;
 character.group.scale.setScalar(spec.groupScale??.9);
 character.group.updateMatrixWorld(true);
 return getCharacterModel(spec).then(template=>{
  if(template)applyCharacterModel(character,template);
 });
}
function makeCharacter(x,z,shirt,hair,phase=0,specKey='el',spec=CHARACTER_CATALOG[specKey]){
 const group=new THREE.Group(),fallbackVisual=new THREE.Group();
 const outline=mat('#5c5148'), skin=mat('#e8bd9d'), top=mat(shirt), hairMat=mat(hair);
 const torso=new THREE.Group();
 const body=new THREE.Mesh(new THREE.CircleGeometry(.28,20),top);body.scale.set(1,1.35,1);body.position.y=.55;torso.add(body);
 const collar=new THREE.Mesh(new THREE.CircleGeometry(.105,16),mat(new THREE.Color(shirt).multiplyScalar(.82)));
 collar.scale.y=.48;collar.position.set(0,.77,.018);torso.add(collar);
 const headGroup=new THREE.Group();
 const neck=new THREE.Mesh(new THREE.CircleGeometry(.075,16),skin);neck.position.set(0,.8,.02);headGroup.add(neck);
 const head=new THREE.Mesh(new THREE.CircleGeometry(.24,20),skin);head.position.y=1.03;headGroup.add(head);
 const haircap=new THREE.Mesh(new THREE.CircleGeometry(.25,20,0,Math.PI),hairMat);haircap.position.set(0,1.08,.012);headGroup.add(haircap);
 const hairHighlight=mat(new THREE.Color(hair).lerp(new THREE.Color('#fff1d9'),.16));
 const hairSweep=new THREE.Mesh(new THREE.CircleGeometry(.075,14),hairHighlight);hairSweep.scale.set(.9,.38,1);hairSweep.position.set(-.075,1.19,.025);headGroup.add(hairSweep);
 for(const side of [-1,1]){
  const lock=new THREE.Mesh(new THREE.CircleGeometry(.095,14),hairMat);lock.scale.set(.72,1.08,1);lock.position.set(side*.17,1.01,.018);headGroup.add(lock);
 }
 const eyes=[];
 for(const ex of [-.08,.08]){const eye=new THREE.Mesh(new THREE.CircleGeometry(.018,10),outline);eye.position.set(ex,.99,.025);headGroup.add(eye);eyes.push(eye)}
 const blush=new THREE.MeshBasicMaterial({color:'#d88f88',transparent:true,opacity:.3,depthWrite:false});
 for(const ex of [-.13,.13]){const cheek=new THREE.Mesh(new THREE.CircleGeometry(.032,14),blush);cheek.position.set(ex,.925,.031);headGroup.add(cheek)}
 const smile=new THREE.Mesh(new THREE.TorusGeometry(.045,.009,5,12,Math.PI),outline);smile.position.set(0,.92,.026);smile.rotation.z=Math.PI;headGroup.add(smile);
 const legs=[];const legMat=mat('#746c60');
 for(const lx of [-.1,.1]){const legPivot=new THREE.Group();legPivot.position.set(lx,.27,0);box(legPivot,.09,.28,.06,legMat,0,-.13,0);fallbackVisual.add(legPivot);legs.push(legPivot)}
 fallbackVisual.add(torso,headGroup);group.add(fallbackVisual);
 group.position.set(x,0,z);group.rotation.y=spec?.rotationY??0;group.updateMatrixWorld(true);
 const fallbackSize=new THREE.Box3().setFromObject(fallbackVisual).getSize(new THREE.Vector3());
 group.scale.setScalar(spec?.groupScale??.9);scene.add(group);
 const marker=new THREE.Mesh(new THREE.RingGeometry(.29,.36,32),new THREE.MeshBasicMaterial({color:'#8b9a7c',transparent:true,opacity:.9,side:THREE.DoubleSide}));
 marker.rotation.x=-Math.PI/2;marker.position.set(x,.025,z);marker.visible=spec?.role!=='npc';scene.add(marker);
 const hitboxMaterial=new THREE.MeshBasicMaterial({
  color:'#ffffff',transparent:true,opacity:0,colorWrite:false,depthWrite:false,side:THREE.DoubleSide
 });
 const hitbox=new THREE.Mesh(new THREE.BoxGeometry(
  Math.max(fallbackSize.x,.2),Math.max(fallbackSize.y,.2),Math.max(fallbackSize.z,.32)
 ),hitboxMaterial);
 hitbox.name='character-hitbox';hitbox.position.y=Math.max(fallbackSize.y,.2)/2;group.add(hitbox);
 const character={
  group,marker,torso,headGroup,legs,eyes,hitMeshes:[hitbox],hitbox,fallbackVisual,modelRoot:null,modelSize:null,fallbackSize,
  role:spec?.role||'player',characterId:specKey,specKey,target:new THREE.Vector3(x,0,z),finalTarget:null,
  exitFurniture:null,exitDirection:new THREE.Vector3(),walking:false,phase,pose:'idle',
  requestedPose:null,targetFacing:null,poseBlend:0,reactionTimer:0,reactionBlend:0,interactionObject:null,interactionSeatHeight:0,
  animationMixer:null,animationActions:{},currentAnimation:null,hasLegBones:false
 };
 group.userData.characterId=character.characterId;group.userData.role=character.role;
 group.userData.characterData=character;characters.push(character);
 updateCharacterHitbox(character);
 if(spec?.url)addCharacterModel(character,spec,spec.position||group.position);
 return character;
}
function spawnNpc({
 id='npc_customer',x=0,z=0,targetSize=[.82,1.52,.64],rotationOffsetY=0,
 shirt='#879a7b',hair='#57483f',phase=0
}={}){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(rotationOffsetY))throw new Error('Posición u orientación NPC inválida');
 const registeredSpec=CHARACTER_CATALOG[id];
 if(registeredSpec){
  if(registeredSpec.role!=='npc')throw new Error('spawnNpc solo puede instanciar personajes secundarios');
  return makeCharacter(x,z,shirt,hair,phase,id,registeredSpec);
 }
 if(!/^npc_[a-z0-9_-]+$/i.test(id))throw new Error('Los secundarios deben usar un id npc_* válido');
 const size=targetSize?.isVector3
  ?targetSize.clone()
  :Array.isArray(targetSize)&&targetSize.length===3
   ?new THREE.Vector3(targetSize[0],targetSize[1],targetSize[2])
   :targetSize&&new THREE.Vector3(targetSize.x,targetSize.y,targetSize.z);
 if(!size||![size.x,size.y,size.z].every(value=>Number.isFinite(value)&&value>0))throw new Error('El tamaño objetivo NPC debe contener tres dimensiones positivas');
 const spec={url:`${CHARACTER_ASSET_ROOT}${id}.glb`,targetSize:size,rotationOffsetY,role:'npc'};
 return makeCharacter(x,z,shirt,hair,phase,id,spec);
}
window.littleUsCharacters=Object.freeze({spawnNpc});
makeCharacter(PLAYER_MODEL_CALIBRATION.el.position.x,PLAYER_MODEL_CALIBRATION.el.position.z,'#879a7b','#57483f',0,'el');
makeCharacter(PLAYER_MODEL_CALIBRATION.ella.position.x,PLAYER_MODEL_CALIBRATION.ella.position.z,'#c98f83','#493b35',1.7,'ella');
let activeCharacter=characters[0];
function setActiveCharacter(character){
 activeCharacter=character;
 characters.forEach(c=>{c.marker.material.opacity=c===character?.9:.18;updateCharacterMarkerScale(c)});
 document.querySelector('#helper-text').textContent='Toca el suelo para caminar o acércate a tu pareja con el botón contextual.';
}
setActiveCharacter(activeCharacter);

const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
let selected=null;
const interactionButton=document.querySelector('#interact-item');
const moveButton=document.querySelector('#move-item');
const decorateToggle=document.querySelector('#decorate-toggle');
const decorateLabel=document.querySelector('#decorate-label');
const destinationMarker=new THREE.Group();
const destinationRingMaterial=new THREE.MeshBasicMaterial({
 color:'#9db28b',transparent:true,opacity:.92,depthWrite:false,depthTest:false,side:THREE.DoubleSide
});
const destinationRing=new THREE.Mesh(new THREE.RingGeometry(.2,.255,32),destinationRingMaterial);
destinationRing.rotation.x=-Math.PI/2;destinationRing.renderOrder=8;
destinationMarker.add(destinationRing);
const destinationDot=new THREE.Mesh(new THREE.CircleGeometry(.035,16),new THREE.MeshBasicMaterial({
 color:'#f8f3dd',transparent:true,opacity:.82,depthWrite:false,depthTest:false,side:THREE.DoubleSide
}));
destinationDot.rotation.x=-Math.PI/2;destinationDot.renderOrder=9;destinationMarker.add(destinationDot);
destinationMarker.visible=false;destinationMarker.renderOrder=8;scene.add(destinationMarker);
let destinationCharacter=null,destinationPulseStart=0;
let moveMode=false,dragState=null;
function showCharacterDestination(character,position){
 destinationCharacter=character;
 destinationMarker.position.set(position.x,.09,position.z);
 destinationMarker.visible=true;
 destinationRing.scale.setScalar(.72);
 destinationRingMaterial.opacity=.92;
 destinationDot.material.opacity=.82;
 destinationPulseStart=performance.now()/1000;
}
function hideCharacterDestination(character=null){
 if(character&&destinationCharacter!==character)return;
 destinationMarker.visible=false;
 destinationCharacter=null;
}
function updateDestinationIndicator(){
 if(!destinationMarker.visible)return;
 const progress=THREE.MathUtils.clamp((performance.now()/1000-destinationPulseStart)/.72,0,1);
 destinationRing.scale.setScalar(.72+progress*.48);
 destinationRingMaterial.opacity=.92-progress*.47;
 destinationDot.material.opacity=.82-progress*.34;
}
function setMoveMode(enabled){
 moveMode=Boolean(enabled&&selected);
 moveButton.disabled=!selected;
 moveButton.classList.toggle('active',moveMode);
 moveButton.setAttribute('aria-pressed',String(moveMode));
 moveButton.textContent=moveMode?'Arrastra el mueble':'Mover objeto';
 if(!moveMode&&selected?.userData.dragIndicator)selected.userData.dragIndicator.visible=false;
}
function updateInteractionButton(){
 const config=selected&&interactionConfigFor(selected,activeCharacter);
 interactionButton.textContent=config?config.label:'Acercarse a pareja';
 interactionButton.setAttribute('aria-label',config?`${config.label} junto al mueble`:'Acercarse a pareja');
}
function selectFurniture(obj){
 if(moveMode&&obj!==selected)setMoveMode(false);
 if(selected){selected.traverse(o=>{if(o.isMesh&&o.material.emissive)o.material.emissive.set('#000000')})}
 selected=obj;
 decorateLabel.textContent=selected?'Acciones':'Decorar';
 decorateToggle.setAttribute('aria-label',selected?'Abrir acciones del mueble':'Abrir menú de decoración');
 document.querySelector('#rotate-item').disabled=!selected;
 document.querySelector('#remove-item').disabled=!selected;
 moveButton.disabled=!selected;
 updateInteractionButton();
 document.querySelector('#helper-text').textContent=selected?'Usa «Mover objeto» y arrástralo; también puedes girarlo, quitarlo o interactuar.':'Filtra el catálogo para añadir muebles; toca el suelo para caminar o acércate a tu pareja.';
}
function getInteractionAnchor(furniture,config=null,character=activeCharacter){
 config=config||interactionConfigFor(furniture,character);
 if(!config)return null;
 const offset=config.offset.clone().applyAxisAngle(new THREE.Vector3(0,1,0),furniture.rotation.y);
 const preferred=new THREE.Vector3(furniture.position.x+offset.x,0,furniture.position.z+offset.z);
 return findNearestFreeCharacterPosition(preferred,{
  ignoreFurniture:furniture,ignoreCharacter:character,radius:characterHorizontalRadius(character),maxDisplacement:.72
 });
}
function getFurnitureStagingPoint(furniture,character){
 const size=furnitureSize(furniture),radius=characterHorizontalRadius(character);
 const forward=new THREE.Vector3(Math.sin(furniture.rotation.y),0,Math.cos(furniture.rotation.y));
 const distance=size.z/2+radius+characterGap+.06;
 const preferred=furniture.position.clone().addScaledVector(forward,distance);
 return findNearestFreeCharacterPosition(preferred,{ignoreCharacter:character,radius,maxDisplacement:.42});
}
function getFurnitureInteractionFacing(furniture,config,anchor){
 if(!config)return 0;
 if(config.type==='sit')return furniture.rotation.y;
 return Math.atan2(furniture.position.x-anchor.x,furniture.position.z-anchor.z);
}
function moveCharacter(character,target,pose='idle',furniture=null,facing=null){
 const previousFurniture=character.interactionObject;
 if(pose==='sit'&&character.pose==='sit'&&previousFurniture===furniture){
  character.target.copy(character.group.position);character.requestedPose=null;character.targetFacing=facing;
  hideCharacterDestination(character);
  return;
 }
 if(previousFurniture&&previousFurniture!==furniture){
  const footprint=orientedFootprint(
   furnitureCollisionSize(previousFurniture.userData.kind,previousFurniture),
   previousFurniture.position,previousFurniture.rotation.y
  );
  if(circleOverlapsObb(footprint,character.group.position,characterHorizontalRadius(character))){
  character.exitFurniture=previousFurniture;
  character.exitDirection.set(target.x-character.group.position.x,0,target.z-character.group.position.z);
  if(character.exitDirection.lengthSq()>.0001)character.exitDirection.normalize();
  }
 }
 character.pose='idle';
 character.requestedPose=pose==='idle'?null:pose;
 character.interactionObject=furniture;
 const interactionConfig=furniture&&interactionConfigFor(furniture,character);
 character.interactionSeatHeight=interactionConfig?.type==='sit'?interactionConfig.seatHeight:0;
 character.targetFacing=facing;
 character.finalTarget=null;
 if(interactionConfig?.type==='sit'){
  const reachableStage=getFurnitureStagingPoint(furniture,character);
  if(reachableStage&&reachableStage.distanceToSquared(target)>.0025){
   character.target.copy(reachableStage);
   character.finalTarget=target.clone();
  }else character.target.copy(target);
 }else character.target.copy(target);
 showCharacterDestination(character,character.target);
}
function requestFurnitureInteraction(furniture,preferred,character=activeCharacter){
 const config=interactionConfigFor(furniture,character);
 const anchor=config&&getInteractionAnchor(furniture,config,character);
 if(anchor){
  const approach=config.type==='sit'?getFurnitureStagingPoint(furniture,character):anchor;
  if(approach&&hasClearCharacterRoute(character,approach)){
   moveCharacter(character,anchor,config.type,furniture,getFurnitureInteractionFacing(furniture,config,anchor));
   if(config.type==='inspect')character.reactionTimer=1.8;
   toast(config.type==='sit'?'Vamos a sentarnos un ratito':'Un momento para observar');
   return true;
  }
 }
 const edge=findWalkableEdgeNearFurniture(furniture,preferred,character);
 if(edge){
  if(edge.distanceToSquared(character.group.position)>.0004){
   moveCharacter(character,edge,'idle',null,null);
   toast('Me acerco por un borde libre');
  }else{
   hideCharacterDestination(character);
   toast('Ya estás junto al mueble');
  }
  return true;
 }
 hideCharacterDestination(character);
 return false;
}
function interactWithFurniture(){
 if(!selected)return;
 if(!requestFurnitureInteraction(selected,selected.position)){
  toast('No hay un espacio libre cerca del mueble.');
 }
}
function interactWithPartner(){
 const partner=characters.find(character=>character!==activeCharacter&&character.role==='player');
 if(!partner)return;
 const direction=new THREE.Vector3(partner.group.position.x-activeCharacter.group.position.x,0,partner.group.position.z-activeCharacter.group.position.z);
 if(direction.lengthSq()<.001)direction.set(Math.sin(activeCharacter.group.rotation.y),0,Math.cos(activeCharacter.group.rotation.y));
 direction.normalize();
 const side=new THREE.Vector3(-direction.z,0,direction.x);
 const socialDistance=characterHorizontalRadius(activeCharacter)+characterHorizontalRadius(partner)+interactionGap;
 const preferred=partner.group.position.clone().addScaledVector(side,socialDistance);
 const target=findNearestFreeCharacterPosition(preferred,{
  ignoreCharacter:activeCharacter,radius:characterHorizontalRadius(activeCharacter),maxDisplacement:.96
 });
 if(!target){toast('No hay sitio libre para acercarse a tu pareja.');return}
 const facing=Math.atan2(partner.group.position.x-target.x,partner.group.position.z-target.z);
 moveCharacter(activeCharacter,target,'social',null,facing);
 partner.targetFacing=Math.atan2(
  activeCharacter.group.position.x-partner.group.position.x,
  activeCharacter.group.position.z-partner.group.position.z
 );
 activeCharacter.reactionTimer=2.2;
 partner.reactionTimer=2.2;
 toast('Un momento para compartir');
}
let pointerStart=null;
const activePointers=new Set();
function setPointerRay(e){const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera)}
function getCharacterSelection(e,hits){
 const playerCharacters=characters.filter(character=>character.role==='player');
 const raycastHits=hits.map(hit=>({
  character:playerCharacters.find(character=>character.group===hit.object.userData.character),
  distance:hit.distance
 })).filter(hit=>hit.character);
 const rect=renderer.domElement.getBoundingClientRect();
 const projected=playerCharacters.map(character=>{
  const size=characterSize(character),group=character.group;
  const base=new THREE.Vector3(group.position.x,group.position.y,group.position.z).project(camera);
  const top=new THREE.Vector3(group.position.x,group.position.y+size.y,group.position.z).project(camera);
  if(base.z<-1||base.z>1||top.z<-1||top.z>1)return null;
  const x=rect.left+(base.x+1)*rect.width/2;
  const y=rect.top+(1-(base.y+top.y)/2)*rect.height/2;
  const height=Math.abs(base.y-top.y)*rect.height/2;
  const isTouch=e.pointerType==='touch';
  const radius=THREE.MathUtils.clamp(height*(isTouch ? .76 : .68),isTouch ? 28 : 20,isTouch ? 50 : 36);
  return{character,x,y,radius,distance:Math.hypot(e.clientX-x,e.clientY-y)};
 }).filter(Boolean).sort((a,b)=>a.distance-b.distance);
 const nearest=projected[0];
 if(nearest&&nearest.distance<=nearest.radius){
  const raycastCharacter=raycastHits[0]?.character;
  const raycastProjection=projected.find(candidate=>candidate.character===raycastCharacter);
  if(!raycastCharacter||nearest.character===raycastCharacter||nearest.distance+8<(raycastProjection?.distance??Infinity)){
   return nearest.character;
  }
 }
 return raycastHits[0]?.character||null;
}
const floorPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function floorPointFromPointer(e){
 setPointerRay(e);
 const point=new THREE.Vector3();
 return raycaster.ray.intersectPlane(floorPlane,point)?point:null;
}
function furnitureNearTap(point,character){
 const threshold=characterHorizontalRadius(character)+.28;
 let nearest=null,nearestDistance=Infinity;
 for(const furniture of objects){
  const footprint=orientedFootprint(
   furnitureCollisionSize(furniture.userData.kind,furniture),furniture.position,furniture.rotation.y
  );
  const distance=closestPointOnObb(footprint,point).distance;
  if(distance<=threshold&&distance<nearestDistance){nearest=furniture;nearestDistance=distance}
 }
 return nearest;
}
function resolveFloorTap(point){
 const character=activeCharacter,furniture=furnitureNearTap(point,character);
 if(furniture){
  selectFurniture(furniture);
  if(requestFurnitureInteraction(furniture,point,character))return;
  toast('No encuentro un borde libre junto al mueble.');
  return;
 }
 selectFurniture(null);
 const preferred=clampCharacterPoint(point,character),radius=characterHorizontalRadius(character);
 let destination=isCharacterPositionFree(preferred,{ignoreCharacter:character,radius})
  ?preferred
  :findNearestFreeCharacterPosition(preferred,{ignoreCharacter:character,radius,maxDisplacement:2.4});
 if(!destination){
  hideCharacterDestination(character);
  toast('No hay un punto caminable libre cerca.');
  return;
 }
 if(!hasClearCharacterRoute(character,destination))destination=findReachableCharacterPoint(character,destination);
 if(destination.distanceToSquared(character.group.position)<.0004){
  hideCharacterDestination(character);
  toast('Te acercaste hasta el borde libre');
  return;
 }
 moveCharacter(character,destination);
}
function firstCharacterCollisionTime(type,item,start,end){
 const distance=start.distanceTo(end);
 if(distance<1e-8)return null;
 const steps=Math.ceil(distance/.025),size=furnitureCollisionSize(type,item),rotation=item.rotation.y;
 const overlapsAt=time=>{
  const position=start.clone().lerp(end,time),footprint=orientedFootprint(size,position,rotation);
  return characters.some(character=>obbOverlapsCharacter(footprint,character));
 };
 if(overlapsAt(0))return 0;
 let lastFree=0;
 for(let step=1;step<=steps;step++){
  const time=step/steps;
  if(!overlapsAt(time)){lastFree=time;continue}
  let low=lastFree,high=time;
  for(let iteration=0;iteration<16;iteration++){
   const middle=(low+high)/2;
   if(overlapsAt(middle))high=middle;
   else low=middle;
  }
  return low;
 }
 return null;
}
function resolveFurnitureDragPosition(item,start,desired){
 const type=item.userData.kind,rotation=item.rotation.y;
 const size=furnitureCollisionSize(type,item),bounds=furniturePlacementBounds(type,rotation,item);
 const target=desired.clone();
 target.x=THREE.MathUtils.clamp(target.x,bounds.minX,bounds.maxX);
 target.z=THREE.MathUtils.clamp(target.z,bounds.minZ,bounds.maxZ);
 let blocked=Math.abs(target.x-desired.x)>1e-8||Math.abs(target.z-desired.z)>1e-8;
 const position=start.clone();
 const axes=Math.abs(target.x-start.x)>=Math.abs(target.z-start.z)?['x','z']:['z','x'];
 for(const axis of axes){
  const end=position.clone();
  end[axis]=target[axis];
  if(Math.abs(end[axis]-position[axis])<1e-8)continue;
  const movingStart=orientedFootprint(size,position,rotation);
  const movingEnd=orientedFootprint(size,end,rotation);
  let collisionTime=null;
  for(const furniture of objects){
   if(furniture===item)continue;
   const stationary=orientedFootprint(
    furnitureCollisionSize(furniture.userData.kind,furniture),furniture.position,furniture.rotation.y
   );
   const time=sweptObbsCollisionTime(movingStart,movingEnd,stationary,furnitureGap);
   if(time!==null&&(collisionTime===null||time<collisionTime))collisionTime=time;
  }
  const characterTime=firstCharacterCollisionTime(type,item,position,end);
  if(characterTime!==null&&(collisionTime===null||characterTime<collisionTime))collisionTime=characterTime;
  if(collisionTime===null)position.copy(end);
  else{
   position.lerp(end,Math.max(0,collisionTime-1e-4));
   blocked=true;
  }
 }
 return{position,blocked};
}
function updateFurnitureDrag(e){
 if(!dragState||dragState.pointerId!==e.pointerId)return;
 const point=floorPointFromPointer(e);
 if(!point)return;
 const proposed=point.add(dragState.grabOffset);
 const resolved=resolveFurnitureDragPosition(dragState.item,dragState.lastValidPosition,proposed);
 dragState.item.position.copy(resolved.position);
 dragState.valid=isFurniturePositionFree(dragState.item.userData.kind,dragState.item.position,dragState.item);
 if(!dragState.valid)dragState.item.position.copy(dragState.lastValidPosition);
 else dragState.lastValidPosition.copy(dragState.item.position);
 setFootprintIndicatorColor(dragState.indicator,dragState.valid&&!resolved.blocked?'#8da77e':'#c66e64');
}
function finishFurnitureDrag(commit){
 if(!dragState)return;
 const state=dragState;
 if(!commit||!state.valid)state.item.position.copy(state.lastValidPosition);
 const moved=state.item.position.distanceToSquared(state.startPosition)>.0001;
 state.indicator.visible=false;
 dragState=null;
 controls.enabled=state.controlsEnabled;
 setMoveMode(false);
 if(moved){
  characters.forEach(character=>{
   if(character.interactionObject!==state.item)return;
   const config=interactionConfigFor(state.item,character),anchor=config&&getInteractionAnchor(state.item,config,character);
   if(anchor)moveCharacter(character,anchor,config.type,state.item,getFurnitureInteractionFacing(state.item,config,anchor));
  });
  save();
  toast(commit?'Mueble movido':'Posición válida restaurada');
 }
}
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!moveMode||!selected||(e.pointerType==='mouse'&&e.button!==0))return;
 setPointerRay(e);
 if(!raycaster.intersectObjects([selected],true).length)return;
 const point=floorPointFromPointer(e);
 if(!point)return;
 const startPosition=selected.position.clone();
 dragState={
  pointerId:e.pointerId,item:selected,startPosition,
  lastValidPosition:startPosition.clone(),
  grabOffset:new THREE.Vector3(startPosition.x-point.x,0,startPosition.z-point.z),
  indicator:selected.userData.dragIndicator,valid:true,controlsEnabled:controls.enabled
 };
 controls.enabled=false;
 dragState.indicator.visible=true;
 setFootprintIndicatorColor(dragState.indicator,'#8da77e');
 if(renderer.domElement.setPointerCapture)renderer.domElement.setPointerCapture(e.pointerId);
 e.preventDefault();e.stopImmediatePropagation();
},true);
renderer.domElement.addEventListener('pointermove',e=>{
 if(!dragState||dragState.pointerId!==e.pointerId)return;
 updateFurnitureDrag(e);e.preventDefault();e.stopImmediatePropagation();
},true);
renderer.domElement.addEventListener('pointerup',e=>{
 if(!dragState||dragState.pointerId!==e.pointerId)return;
 updateFurnitureDrag(e);e.preventDefault();e.stopImmediatePropagation();
 finishFurnitureDrag(true);
},true);
renderer.domElement.addEventListener('pointercancel',e=>{
 if(!dragState||dragState.pointerId!==e.pointerId)return;
 e.preventDefault();e.stopImmediatePropagation();finishFurnitureDrag(false);
},true);
renderer.domElement.addEventListener('pointerdown',e=>{
 activePointers.add(e.pointerId);
 if(activePointers.size>1){pointerStart=null;return}
 pointerStart={x:e.clientX,y:e.clientY,pointerId:e.pointerId};
});
renderer.domElement.addEventListener('pointerup',e=>{
 if(!activePointers.delete(e.pointerId))return;
 if(activePointers.size>0){pointerStart=null;return}
 if(!pointerStart||pointerStart.pointerId!==e.pointerId){pointerStart=null;return}
 const moved=Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y);pointerStart=null;
 if(moved>9)return;
 setPointerRay(e);
 const characterHits=raycaster.intersectObjects(characters.filter(c=>c.role==='player').flatMap(c=>c.hitMeshes),false);
 const chosen=getCharacterSelection(e,characterHits);
 if(chosen){hideCharacterDestination();setActiveCharacter(chosen);selectFurniture(null);return}
 const furnitureHits=raycaster.intersectObjects(objects,true);
 if(furnitureHits.length){
  let furniture=furnitureHits[0].object;
  while(furniture.parent&&!objects.includes(furniture))furniture=furniture.parent;
  if(objects.includes(furniture)){
   selectFurniture(furniture);
   const point=floorPointFromPointer(e)||furniture.position;
   if(!requestFurnitureInteraction(furniture,point))toast('No hay un espacio libre cerca del mueble.');
   return;
  }
 }
 const point=floorPointFromPointer(e);
 if(point)resolveFloorTap(point);
});
renderer.domElement.addEventListener('pointercancel',e=>{
 activePointers.delete(e.pointerId);
 if(pointerStart&&pointerStart.pointerId===e.pointerId)pointerStart=null;
});
function addFurniture(type){
 const position=findFurniturePlacement(type);
 if(!position){toast('No hay espacio libre para colocar este mueble.');return}
 const item=makeFurniture(type,position);
 if(!isFurniturePositionFree(type,item.position,item)){
  const adjusted=findFurniturePlacement(type,item.position,item);
  if(!adjusted){scene.remove(item);objects.splice(objects.indexOf(item),1);toast('No hay espacio libre para colocar este mueble.');return}
  item.position.copy(adjusted);
 }
 selectFurniture(item);toast('¡Un nuevo detalle para nuestro rincón!');save();
}
const furnitureList=document.querySelector('#furniture-list');
const categoryFilter=document.querySelector('#furniture-category');
const furnitureSearch=document.querySelector('#furniture-search');
const catalogCount=document.querySelector('#catalog-count');
const categoryLabels={sala:'Sala',dormitorio:'Dormitorio',cocina:'Cocina','baño':'Baño',estudio:'Estudio',decoracion:'Decoración',estructura:'Estructura'};
const categoryIcons={sala:'🛋️',dormitorio:'🛏️',cocina:'🍽️','baño':'🛁',estudio:'📚',decoracion:'🪴',estructura:'🪵'};
FURNITURE_CATEGORIES.forEach(category=>{
 const option=document.createElement('option');option.value=category;option.textContent=categoryLabels[category];categoryFilter.append(option);
});
function furnitureDisplayName(kind){
 return kind.replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/^./,letter=>letter.toUpperCase());
}
function renderFurnitureCatalog(){
 const category=categoryFilter.value,query=furnitureSearch.value.trim().toLowerCase();
 const visible=FURNITURE_KINDS.filter(kind=>{
  const spec=FURNITURE_CATALOG[kind];
  return(category==='all'||spec.category===category)&&(!query||kind.toLowerCase().includes(query)||furnitureDisplayName(kind).toLowerCase().includes(query));
 });
 const fragment=document.createDocumentFragment();
 visible.forEach(kind=>{
  const spec=FURNITURE_CATALOG[kind],button=document.createElement('button');
  button.type='button';button.className='furniture-card';button.dataset.furniture=kind;
  button.title=`${kind}.glb`;
  const icon=document.createElement('span');icon.className='furniture-icon';icon.textContent=categoryIcons[spec.category]||'✿';
  const details=document.createElement('span'),name=document.createElement('strong'),meta=document.createElement('small'),add=document.createElement('b');
  name.textContent=furnitureDisplayName(kind);meta.textContent=`${categoryLabels[spec.category]} · ${kind}.glb`;add.textContent='＋';
  details.append(name,meta);button.append(icon,details,add);fragment.append(button);
 });
 furnitureList.replaceChildren(fragment);
 catalogCount.textContent=`${visible.length} de ${FURNITURE_KINDS.length} muebles`;
}
furnitureList.addEventListener('click',event=>{
 const button=event.target.closest('[data-furniture]');
 if(button)addFurniture(button.dataset.furniture);
});
categoryFilter.addEventListener('change',renderFurnitureCatalog);
furnitureSearch.addEventListener('input',renderFurnitureCatalog);
renderFurnitureCatalog();
moveButton.addEventListener('click',()=>{
 if(!selected)return;
 setMoveMode(!moveMode);
 toast(moveMode?'Arrastra el mueble a una posición libre':'Movimiento cancelado');
});
document.querySelector('#rotate-item').addEventListener('click',()=>{
 if(!selected)return;
 const previousRotation=selected.rotation.y,previousPosition=selected.position.clone();
 selected.rotation.y+=Math.PI/4;
 const position=findFurniturePlacement(selected.userData.kind,previousPosition,selected);
 if(!position){selected.rotation.y=previousRotation;toast('No hay espacio para girar este mueble.');return}
 selected.position.x=position.x;selected.position.z=position.z;
 characters.forEach(character=>{
  if(character.interactionObject!==selected)return;
  const config=interactionConfigFor(selected,character),anchor=config&&getInteractionAnchor(selected,config,character);
  if(anchor)moveCharacter(character,anchor,config.type,selected,getFurnitureInteractionFacing(selected,config,anchor));
 });
 save();toast('Objeto girado');
});
document.querySelector('#remove-item').addEventListener('click',()=>{if(selected){const removed=selected;characters.forEach(character=>{if(character.interactionObject===removed){character.interactionObject=null;character.requestedPose=null;character.interactionSeatHeight=0;character.pose='idle'}});scene.remove(removed);objects.splice(objects.indexOf(removed),1);selectFurniture(null);save();toast('Objeto guardado fuera de la habitación')}});
interactionButton.addEventListener('click',()=>selected?interactWithFurniture():interactWithPartner());
document.querySelector('#rotate-left').addEventListener('click',()=>{camera.position.applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI/8);controls.update()});
document.querySelector('#rotate-right').addEventListener('click',()=>{camera.position.applyAxisAngle(new THREE.Vector3(0,1,0),-Math.PI/8);controls.update()});
document.querySelector('#zoom-in').addEventListener('click',()=>{camera.position.multiplyScalar(.9);controls.update()});
document.querySelector('#zoom-out').addEventListener('click',()=>{camera.position.multiplyScalar(1.1);controls.update()});

function save(){
 const data=objects.map(o=>({
  kind:o.userData.kind==='table'?LEGACY_TABLE_MODEL_KIND:o.userData.kind,
  x:o.position.x,z:o.position.z,rotation:o.rotation.y
 }));
 try{localStorage.setItem('little-us-house-v1',JSON.stringify(data))}catch(e){console.warn('No se pudo guardar',e)}
}
function load(){
 try{
  const data=JSON.parse(localStorage.getItem('little-us-house-v1')||'[]');
  if(!Array.isArray(data))throw new Error('El guardado no contiene una lista de muebles');
  let migratedLegacyKinds=false;
  data.forEach(d=>{
   const legacyType=LEGACY_KIND_MAP[d.kind],type=d.kind===LEGACY_TABLE_MODEL_KIND?'table':(legacyType||d.kind);
   if(!FURNITURE_CATALOG[type]){console.warn(`Mueble guardado desconocido: ${d.kind}`);return}
   if(!Number.isFinite(d.x)||!Number.isFinite(d.z)){console.warn(`Posición inválida para mueble: ${d.kind}`);return}
   const o=makeFurniture(type);
   o.position.set(d.x,0,d.z);
   o.rotation.y=Number.isFinite(d.rotation)?d.rotation:0;
   migratedLegacyKinds=migratedLegacyKinds||Boolean(legacyType);
  });
  if(migratedLegacyKinds)save();
 }catch(e){console.warn('No se pudo cargar el guardado',e)}
}
load();

let toastTimer;
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900)}
function resizeRenderer(){
 const width=container.clientWidth,height=container.clientHeight;
 if(!width||!height)return;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 renderer.setSize(width,height,false);
 camera.aspect=width/height;
 camera.updateProjectionMatrix();
}
window.addEventListener('resize',resizeRenderer,{passive:true});
window.addEventListener('orientationchange',()=>window.setTimeout(resizeRenderer,120),{passive:true});
window.visualViewport?.addEventListener('resize',resizeRenderer,{passive:true});
const containerResizeObserver='ResizeObserver'in window?new ResizeObserver(resizeRenderer):null;
containerResizeObserver?.observe(container);
window.setTimeout(()=>{
 const hint=window.matchMedia('(min-width: 801px)').matches?'Pulsa B para decorar':'Abre Decorar para cambiar el rincón';
 toast(`Toca el suelo para caminar · ${hint}`);
},650);
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),elapsed=clock.elapsedTime;
 characters.forEach(c=>{
  const g=c.group,dx=c.target.x-g.position.x,dz=c.target.z-g.position.z,dist=Math.hypot(dx,dz);
  let movementX=0,movementZ=0;
  const wantsToWalk=dist>.045;
  c.walking=false;
   let advancedToFinalTarget=false;
  if(wantsToWalk){
   const step=Math.min(dist,1.35*dt);
   const desired=g.position.clone().add(new THREE.Vector3(dx/dist*step,0,dz/dist*step));
   const resolved=resolveCharacterMovement(c,g.position,desired);
   movementX=resolved.x-g.position.x;movementZ=resolved.z-g.position.z;
   c.walking=resolved.distanceToSquared(g.position)>.000001;
   g.position.copy(resolved);
  }else if(c.finalTarget){
   c.target.copy(c.finalTarget);c.finalTarget=null;
   advancedToFinalTarget=true;
  }else if(c.requestedPose){c.pose=c.requestedPose;c.requestedPose=null}
  if(!wantsToWalk&&!advancedToFinalTarget&&destinationCharacter===c)hideCharacterDestination(c);
  if(c.exitFurniture){
   const size=furnitureCollisionSize(c.exitFurniture.userData.kind,c.exitFurniture);
   const footprint=orientedFootprint(size,c.exitFurniture.position,c.exitFurniture.rotation.y);
   if(!circleOverlapsObb(footprint,g.position,characterHorizontalRadius(c)))c.exitFurniture=null;
  }
  const cameraFacing=Math.atan2(camera.position.x-g.position.x,camera.position.z-g.position.z);
  const desiredFacing=c.modelRoot
   ?(c.walking?Math.atan2(movementX,movementZ):(c.targetFacing??g.rotation.y))
   :cameraFacing;
  const facingDelta=THREE.MathUtils.euclideanModulo(desiredFacing-g.rotation.y+Math.PI,Math.PI*2)-Math.PI;
  g.rotation.y+=facingDelta*(1-Math.exp(-9*dt));
  const t=elapsed+c.phase;
  const seated=c.pose==='sit'&&!c.walking;
  c.poseBlend=THREE.MathUtils.damp(c.poseBlend,seated?1:0,8,dt);
  const animationState=c.walking?'walk':(c.pose==='sit'?'sit':'idle');
  setCharacterAnimation(c,animationState);
  c.animationMixer?.update(dt);
  c.reactionTimer=Math.max(0,c.reactionTimer-dt);
  c.reactionBlend=THREE.MathUtils.damp(c.reactionBlend,c.reactionTimer>0?1:0,7,dt);
  const personSize=characterSize(c);
  const seatedBaseY=c.interactionSeatHeight>0
   ?Math.max(.02,c.interactionSeatHeight-personSize.y*(c.modelRoot ? .08 : .22))
   :.05;
  g.position.y=c.poseBlend*seatedBaseY;
  c.torso.position.y=-c.poseBlend*.1+(c.walking?Math.abs(Math.sin(t*10))*.045:Math.sin(t*2.1)*.012*(1-c.poseBlend));
  c.headGroup.position.y=-c.poseBlend*.25;
  const inspectMotion=c.pose==='inspect'?Math.sin(t*2.4)*.025:0;
  const socialMotion=Math.sin(t*4)*.06*c.reactionBlend;
  c.headGroup.rotation.z=(c.walking?Math.sin(t*10)*.035:Math.sin(t*1.5)*.018)+inspectMotion+socialMotion;
  if(c.modelRoot){
   const proceduralGait=c.walking&&(!c.animationActions.walk||!c.hasLegBones);
   const bob=proceduralGait?Math.abs(Math.sin(t*10))*.025:0;
   c.modelRoot.position.y=(c.modelBaseY||0)+bob;
   c.modelRoot.rotation.x=inspectMotion+(proceduralGait?Math.sin(t*10)*.025:0);
   c.modelRoot.rotation.z=(proceduralGait?Math.sin(t*10)*.035:0)+Math.sin(t*4)*.035*c.reactionBlend;
   c.legMeshes.forEach(part=>{
    const gait=proceduralGait?Math.sin(t*10+part.phase)*.11:0;
    part.object.rotation.x=THREE.MathUtils.damp(part.object.rotation.x,part.baseX+gait,9,dt);
   });
  }
  c.legs.forEach((leg,i)=>{
   const gait=c.walking?Math.sin(t*10+i*Math.PI)*.48:Math.sin(t*1.8+i*Math.PI)*.015;
   leg.rotation.x=THREE.MathUtils.damp(leg.rotation.x,gait-c.poseBlend*1.15,9,dt);
  });
  const blink=(t%4.3);const blinkScale=(blink>.0&&blink<.14)?Math.max(.12,Math.abs(blink-.07)/.07):1;
  c.eyes.forEach(eye=>{eye.scale.y=blinkScale});
  c.marker.position.x=g.position.x;c.marker.position.z=g.position.z;
 });
 updateDestinationIndicator();
 controls.update();renderer.render(scene,camera)
}
animate();

// Prototype navigation: the other two worlds are clearly marked as upcoming.
const houseTools=document.querySelector('#house-tools'),coming=document.querySelector('#coming-soon');
const drawerClose=document.querySelector('#drawer-close');
const drawerScrim=document.querySelector('#drawer-scrim');
function setDrawerOpen(open,restoreFocus=true){
 houseTools.classList.toggle('open',open);
 houseTools.setAttribute('aria-hidden',String(!open));
 decorateToggle.setAttribute('aria-expanded',String(open));
 drawerScrim.hidden=!open;
 if(open)drawerClose.focus();
 else if(restoreFocus)decorateToggle.focus();
}
decorateToggle.addEventListener('click',()=>setDrawerOpen(!houseTools.classList.contains('open')));
drawerClose.addEventListener('click',()=>setDrawerOpen(false));
drawerScrim.addEventListener('click',()=>setDrawerOpen(false,false));
document.querySelector('.coming-close').addEventListener('click',()=>{
 document.querySelector('.nav-item[data-tab="house"]').click();
});
document.addEventListener('keydown',event=>{
 const target=event.target;
 if(event.key==='Escape'&&houseTools.classList.contains('open')){
  setDrawerOpen(false);return;
 }
 if(event.code==='KeyB'&&window.matchMedia('(min-width: 801px)').matches&&
    !(target instanceof HTMLElement&&target.matches('input,select,textarea,[contenteditable="true"]'))){
  event.preventDefault();
  setDrawerOpen(!houseTools.classList.contains('open'));
 }
});
const tabInfo={cafe:{name:'Nuestro café',icon:'☕',copy:'Un pequeño negocio que crecerá con cada pedido. Estamos preparando esta parte de nuestra historia.'},dates:{name:'Nuestras citas',icon:'♡',copy:'Parques, tardes de playa, picnics y recuerdos que podremos guardar para siempre.'}};
document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b===btn));
 const tab=btn.dataset.tab;
 document.querySelectorAll('.nav-item').forEach(item=>{
  if(item===btn)item.setAttribute('aria-current','page');
  else item.removeAttribute('aria-current');
 });
 setDrawerOpen(false,false);
 if(tab==='house'){coming.classList.add('hidden');document.querySelector('#scene-name').textContent='Nuestro rincón';document.querySelector('#scene-note').textContent='Un lugarcito que construimos juntos.';return}
 coming.classList.remove('hidden');
 document.querySelector('#coming-icon').textContent=tabInfo[tab].icon;
 document.querySelector('#coming-title').textContent=tabInfo[tab].name;
 document.querySelector('#coming-copy').textContent=tabInfo[tab].copy;
 document.querySelector('#scene-name').textContent=tabInfo[tab].name;
 document.querySelector('#scene-note').textContent='Este capítulo llegará muy pronto.';
}));
