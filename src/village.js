import * as T from 'three';

const pi = Math.PI;
const walnut = 0x844837, oak = 0xc57b45, honey = 0xefab61, bark = 0x613e36;
const cream = 0xffe5ac, white = 0xfff3ce, teal = 0x309f90, pine = 0x226e6b;
const paint = new Map();

function part(parent, shape, color, x, y, z) {
  if (!paint.has(color)) paint.set(color, new T.MeshLambertMaterial({color, flatShading: true}));
  const mesh = new T.Mesh(shape, paint.get(color));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function group(parent, x, y, z, yaw = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return g;
}
function box(g, color, x, y, z, w, h, d) {
  return part(g, new T.BoxGeometry(w, h, d), color, x, y, z);
}
function gem(g, color, x, y, z, a, b = a, c = a) {
  const m = part(g, new T.IcosahedronGeometry(1, 0), color, x, y, z);
  m.scale.set(a,b,c);
  return m;
}
function pot(g, color, x, y, z, r, base, h, n = 8) {
  return part(g, new T.CylinderGeometry(r, base, h, n), color, x, y, z);
}
function disc(g, color, x, y, z, r, d, n = 12) {
  const m = pot(g, color, x, y, z, r, r, d, n);
  m.rotation.x = pi/2;
  return m;
}
function profile(g, color, x, y, z, pts, depth) {
  const path = new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b)));
  const geo = new T.ExtrudeGeometry(path, {depth, bevelEnabled:false});
  return part(g, geo, color, x, y, z);
}
function arch(g, color, x, y, z, r, h, d) {
  const p = [[-r,0],[r,0]];
  for(let i=0;i<=10;i++) p.push([r*Math.cos(i*pi/10),h+r*Math.sin(i*pi/10)]);
  return profile(g,color,x,y,z,p,d);
}

function blooms(g, x, y, z, width) {
  for(let i=-1;i<=1;i++){
    const px=x+width*i;
    gem(g,0x699b42,px,y,z,.18,.12,.14);
    gem(g,0x90c54d,px+.045,y+.09,z,.085,.16,.07).rotation.z=-.8;
    gem(g,[0xff8d78,0xffda44,0xfff9e4][i+1],px-.03,y+.14+(i===0?.06:0),z+.045,.107);
  }
}
function windowBox(g, x, y, z, withFlowers) {
  box(g,walnut,x,y,z,.77,.83,.12);
  box(g,0xffad47,x,y,z+.062,.63,.67,.04);
  box(g,0xffdf77,x,y-.045,z+.085,.56,.53,.02);
  box(g,oak,x,y,z+.1,.056,.7,.06);
  box(g,oak,x,y,z+.1,.67,.055,.06);
  box(g,honey,x,y+.43,z,.91,.085,.24);
  box(g,walnut,x,y-.425,z,.9,.11,.3);
  if(withFlowers){
    box(g,0xbd5342,x,y-.42,z+.16,.84,.245,.24);
    box(g,0xf38054,x,y-.334,z+.16,.9,.077,.27);
    blooms(g,x,y-.27,z+.19,.26);
  }
}

function roof(g,bear) {
  // Each course overhangs the one below it. Raised ridge caps cover the seam.
  const tile = bear ? [0x3099a9,0x3aacbc,0x39a0b7,0x55bbc8,0x2f93a6] : [0xe35545,0xf4694e,0xef604b,0xf97b59,0xed5848];
  const ridge = bear ? [0x60cdd3,0x369ea7] : [0xff7752,0xeb5846];
  const angle = Math.atan2(1.54,1.76), length = Math.hypot(1.54,1.76);
  for(const sign of [-1,1]){
    const side = group(g,0,3.31,0,sign===1?0:pi);
    side.rotateZ(-angle);
    box(side,bear?0x266683:0xa13f37,length*.5,-.003,0,length+.07,.172,2.82);
    for(const end of [-1,1]) {
      box(side,walnut,length*.5,-.072,end*1.35,length+.09,.2,.145);
      box(side,cream,length*.5,-.072,end*1.429,length+.105,.11,.051);
    }
    for(let row=0;row<5;row++) {
      for(let col=0;col<7;col++){
        const w=.208, len=length/5+.07;
        const m=profile(side,tile[(row*3+col*2+(row*col)%3)%tile.length],
          row*length/5-.03,.072+(4-row)*.021,(col-3)*.417,
          [[0,-w],[len-.075,-w],[len-.012,-w*.68],[len,0],[len-.012,w*.68],[len-.075,w],[0,w]],.091);
        m.rotation.x=-pi/2;
      }
    }
    box(g,walnut,sign*1.45,1.676,0,.115,.17,2.58);
  }
  for(let i=-3;i<=3;i++) disc(g,ridge[Math.abs(i)%2],0,3.455,i*.424,.155,.426,8);
  box(g,0xc37755,-.82,2.981,-.47,.433,.857,.43);
  box(g,0x89463b,-.82,3.379,-.47,.5,.092,.49);
  box(g,0xe79764,-.82,3.453,-.47,.56,.124,.55);
  box(g,0x5a3a35,-.82,3.513,-.47,.355,.014,.347);
  for(const [x,y] of [[-.89,3.17],[-.733,3.065],[-.953,2.941]])
    box(g,0xf4a470,x,y,-.252,.145,.067,.019);
}

function house(bear){
  const g = new T.Group();
  // Extend the plinth into the planet so all four corners meet the curved turf.
  box(g,0xa8806a,0,-.041,0,3.035,.416,2.45);
  profile(g,cream,0,0,-1.18,[[-1.46,.12],[1.46,.12],[1.46,1.995],[0,3.295],[-1.46,1.995]],2.36);
  for(const sign of [-1,1]){
    box(g,oak,0,1.885,sign*1.182,2.89,.097,.07);
    for(const z of [-1.155,1.155]) box(g,oak,sign*1.385,1.031,z,.145,1.83,.126);
    const wall=group(g,sign*1.46,0,0,sign*pi/2);
    windowBox(wall,0,1.029,0,true);
    for(const a of [-1,1]){
      box(wall,teal,a*.52,1.029,.013,.222,.756,.064);
      for(const b of [-1,1]) box(wall,pine,a*.52,1.029+b*.232,.052,.24,.052,.028);
    }
  }
  roof(g,bear);
  const face = group(g,0,0,1.18);
  if(bear){
    const sign=group(face,0,2.338,.05);
    disc(sign,walnut,0,0,.042,.384,.112,16);
    disc(sign,honey,0,0,.108,.331,.066,16);
    for(const s of [-1,1]){
      disc(sign,walnut,s*.298,.232,0,.151,.148);
      disc(sign,0xffb28a,s*.298,.232,.084,.086,.047);
      disc(sign,0x4c352c,s*.143,.058,.142,.039,.026,8);
    }
    disc(sign,white,0,-.104,.146,.146,.028);
    disc(sign,0x4c352c,0,-.062,.172,.056,.025,8);
  } else {
    disc(face,walnut,0,2.348,.037,.351,.137,16);
    disc(face,honey,0,2.348,.103,.289,.042,16);
    disc(face,0xffdc69,0,2.348,.125,.245,.04,16);
    for(let i=0;i<2;i++) box(face,oak,0,2.348,.146,.507,.052,.042).rotation.z=i*pi/2;
  }

  const door = group(face,-.33,0,0);
  arch(door,walnut,0,.092,.015,.55,1.054,.128);
  arch(door,honey,0,.095,.131,.492,1.048,.05);
  arch(door,bear?0x954831:pine,0,.096,.18,.436,1.038,.018);
  arch(door,bear?0xec814d:teal,0,.124,.198,.397,.993,.018);
  for(let i=-1;i<2;i++) box(door,bear?0xd46d3b:0x2a9185,i*.2,.586,.216,.019,.907,.012);
  disc(door,bear?0x954831:pine,0,1.222,.224,.21,.046);
  disc(door,0xffcd61,0,1.222,.249,.151,.021);
  gem(door,0xffdb64,.281,.783,.273,.074);
  box(door,0xbc9074,0,-.055,.272,1.26,.287,.552);
  box(door,0xffdb9b,0,.086,.272,1.26,.063,.552);
  windowBox(face,.755,1.018,.02,true);
  box(face,walnut,-1.102,1.524,.107,.063,.091,.236);
  pot(face,0xffd651,-1.102,1.299,.208,.126,.096,.293,6);
  pot(face,bark,-1.102,1.485,.208,.055,.164,.118,6);
  pot(face,walnut,-1.102,1.134,.208,.123,.066,.074,6);
  pot(face,0xd06747,-1.146,.136,.255,.216,.139,.415);
  pot(face,0xff9656,-1.146,.329,.255,.254,.248,.103);
  blooms(face,-1.147,.412,.255,.145);
  windowBox(group(g,0,0,-1.18,pi),0,1.035,0,false);
  return g;
}

export function cabin(){ return house(false); }
export function cottage(){
  const g = new T.Group(), lodge = house(true);
  lodge.scale.set(.7,.73,.68);
  g.add(lodge);
  return g;
}

function stock(g,x,k){
  const tray = group(g,x,.885,.531);
  tray.rotation.x=.19;
  box(tray,walnut,0,.01,0,.761,.102,.583);
  for(const s of [-1,1]){
    box(tray,honey,0,.094,s*.274,.757,.139,.05);
    box(tray,oak,s*.362,.101,0,.048,.182,.582);
  }
  for(let i=0;i<6;i++){
    const u=(i%3-1)*.224, v=.178+(i%2)*.027, w=i<3?-.117:.109;
    const fruit=[0xff5942,0xffbe26,0x95ce49][k];
    gem(tray,fruit,u,v,w,.144,.147,.139).rotation.y=i;
    if(i%2===0) gem(tray,0x559540,u+.04,v+.119,w,.098,.045,.047).rotation.z=.52;
  }
}

export function market(){
  const g = new T.Group();
  box(g,walnut,0,-.064,-.06,2.73,.297,1.79);
  for(let i=0;i<6;i++) box(g,i%2?oak:honey,0,.095,-.795+i*.29,2.76,.077,.282);
  for(const s of [-1,1]){
    for(const z of [-.708,.602]){
      const height = z>0?2.173:2.33;
      box(g,oak,s*1.234,height/2-.01,z,.129,height,.125);
      box(g,walnut,s*1.234,.239,z,.166,.264,.164);
      box(g,honey,s*1.234,1.945,z,.161,.112,.158);
    }
    box(g,walnut,s*1.236,2.221,-.04,.109,.152,1.55).rotation.x=.204;
    box(g,oak,s*1.036,1.887,.6,.097,.667,.084).rotation.z=-s*.75;
  }
  box(g,walnut,0,2.324,-.705,2.924,.127,.131);
  box(g,honey,0,2.041,.604,2.968,.135,.128);
  for(let i=0;i<4;i++) box(g,i%2?honey:oak,0,.263+.194*i,-.738,2.42,.182,.093);
  box(g,walnut,0,.441,.516,2.625,.701,.609);
  for(let i=0;i<9;i++) box(g,i%2?0xd48949:0xe29952,(i-4)*.288,.449,.823,.277,.616,.048);
  box(g,oak,0,.199,.856,2.663,.102,.07);
  box(g,honey,0,.824,.494,2.808,.136,.811);
  for(let i=0;i<3;i++) stock(g,(i-1)*.81,i);

  // The awning has a shallow sag and a rounded, scalloped valance.
  const w=3.132/9;
  for(let i=-4;i<=4;i++){
    const tint=i%2===0?0x34b6a0:white;
    const stripe=group(g,i*w,0,0);
    const line=[[-.968,2.386],[-.542,2.622],[.392,2.289],[.982,2.174]];
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1], [c,d]=line[j];
      box(stripe,tint,0,(b+d)/2,(a+c)/2,w,.084,Math.hypot(c-a,d-b)+.018).rotation.x=Math.atan2(b-d,c-a);
    }
    arch(stripe,tint,0,2.18,1.019,w/2,.136,.073).rotation.x=pi;
  }
  // A pierced wooden sign and a bright gold star, legible even from far away.
  const sign=group(g,-1.244,1.546,.954);
  for(const s of [-1,1]) pot(sign,walnut,s*.111,.303,0,.019,.019,.377,5);
  disc(sign,walnut,0,0,0,.297,.092);
  disc(sign,0xffac32,0,0,.047,.245,.037);
  const star=[];
  for(let i=0;i<10;i++){
    const r=i%2?.087:.192;
    star.push([Math.sin(i*pi/5)*r,Math.cos(i*pi/5)*r]);
  }
  profile(sign,white,0,0,.064,star,.029);
  return g;
}

export function fence(){
  const g = new T.Group();
  for(const h of [.207,.49]) box(g,oak,0,h,-.029,1.446,.125,.095);
  for(const s of [-1,1]){
    box(g,0xe9ab64,s*.627,.25,.029,.182,.778,.161);
    box(g,honey,s*.627,.607,.029,.199,.069,.178);
    pot(g,0xffce84,s*.627,.687,.029,.064,.134,.103,4).rotation.y=pi/4;
    for(const h of [.207,.49]) disc(g,walnut,s*.627,h,.112,.023,.016,6);
  }
  return g;
}

export function bench(){
  const g = new T.Group();
  for(const s of [-1,1]){
    for(const a of [-1,1]) box(g,walnut,s*.566,.128,a*.193,.106,.49,.106).rotation.x=-a*.137;
    box(g,oak,s*.566,.344,.01,.133,.107,.604);
    box(g,walnut,s*.566,.648,-.232,.099,.615,.084).rotation.x=-.171;
    box(g,oak,s*.648,.508,.17,.076,.236,.085);
    box(g,honey,s*.648,.64,.012,.125,.087,.514);
  }
  for(let i=-1;i<=1;i++)
    box(g,i?0xe09957:0xf3ac65,0,.422,.068+i*.176,1.51,.081,.157);
  for(const i of [0,1]){
    const slat=group(g,0,.686+i*.193,-.153-i*.035);
    slat.rotation.x=-.171;
    box(slat,i?honey:0xe09957,0,0,0,1.51,.166,.081);
    for(const s of [-1,1]) disc(slat,walnut,s*.565,0,.044,.021,.014,6);
  }
  return g;
}

export function lamp(){
  const g = new T.Group(), iron=0x325458, trim=0x487c74, brass=0xf3b254;
  pot(g,iron,0,.021,0,.145,.203,.255);
  pot(g,trim,0,.195,0,.077,.145,.153);
  pot(g,brass,0,.287,0,.096,.096,.053);
  pot(g,iron,0,.837,0,.053,.072,1.113);
  pot(g,brass,0,1.329,0,.083,.083,.062);
  pot(g,trim,0,1.412,0,.181,.062,.126);
  pot(g,iron,0,1.481,0,.193,.193,.056);
  pot(g,0xffdd75,0,1.7,0,.234,.172,.406,6);
  for(let i=0;i<6;i++){
    const strut=group(g,0,1.7,0,i*pi/3);
    box(strut,iron,0,0,.201,.024,.443,.026).rotation.x=.15;
  }
  pot(g,iron,0,1.909,0,.304,.259,.074,6);
  pot(g,trim,0,1.996,0,.069,.311,.139,6);
  gem(g,brass,0,2.078,0,.063);
  return g;
}

export function road(){
  const g = new T.Group();
  const joints = [[-.59,-.079,.59],[-.59,-.241,.181,.59],[-.59,.083,.59]];
  const stone = [0xc8a589,0xe4c1a0,0xd4b28e,0xf3d5ad,0xd6b89c,0xeac6a5,0xd4ad85];
  let k=0;
  for(let row=0;row<3;row++){
    const xs=joints[row];
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1]+.009,b=xs[i]-.009;
      const c=-.581+row*.393,d=c+.375;
      const pts=[[a+.06,c],[b-.046,c],[b,c+.043],[b,d-.08],[b-.085,d],[a+.041,d],[a,d-.051],[a,c+.074]];
      const piece=profile(g,stone[k],0,-.083,0,pts,.118+.006*(k%3));
      piece.rotation.x=-pi/2;
      k++;
    }
  }
  return g;
}
