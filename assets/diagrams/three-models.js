import {THREE as T,render,sphere,cylinder,rod,rim,dispose} from "./three-runtime.js";
function screenCamera(w,h){const c=new T.OrthographicCamera(0,w,h,0,.1,20000);c.position.z=10000;c.updateMatrixWorld();return c;}
function wireSphere(){const pts=[];const line=(a,b)=>pts.push(...a,...b);for(let i=0;i<8;i++){let az=i*Math.PI/4;for(let j=0;j<48;j++){let a=j*Math.PI/48,b=(j+1)*Math.PI/48;const p=t=>[Math.sin(t)*Math.cos(az),Math.cos(t),Math.sin(t)*Math.sin(az)];line(p(a),p(b));}}for(let i=1;i<6;i++){let a=i*Math.PI/6;for(let j=0;j<48;j++){const p=t=>[Math.sin(a)*Math.cos(t),Math.cos(a),Math.sin(a)*Math.sin(t)];line(p(j*Math.PI/24),p((j+1)*Math.PI/24));}}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));return g;}
const wire=wireSphere();
class MoleculeScene{
 constructor(model,data){this.scene=new T.Scene();this.data=data;this.model=model;this.atoms=model.atoms.map(a=>{const color=data.elements[a[0]].color,g=new T.Group(),shell=new T.Mesh(sphere,rim(color)),lines=new T.LineSegments(wire,new T.LineBasicMaterial({color,transparent:true,opacity:.42,depthWrite:false}));lines.scale.setScalar(1.003);g.add(shell,lines);this.scene.add(g);return {g,shell,lines};});this.bonds=model.bonds.flatMap(([i,j,n])=>Array.from({length:n},(_,k)=>{const m=new T.Mesh(cylinder,new T.MeshBasicMaterial({color:data.style.bond_color}));this.scene.add(m);return {i,j,k,n,m};}));}
 draw(canvas,ctx,w,h,p,scale,mode,yaw,pitch){const camera=screenCamera(w,h);
  for(let i=0;i<p.length;i++){const a=p[i],o=this.atoms[i];o.g.position.set(a.x,h-a.y,a.z*scale);o.g.scale.setScalar(Math.max(2,a.r));o.g.rotation.set(pitch,yaw,0);o.lines.visible=mode!=="space";o.lines.material.opacity=mode==="wire"?.78:.40;}
  for(const b of this.bonds){b.m.visible=mode!=="space";if(!b.m.visible)continue;let a=p[b.i],z=p[b.j],dx=z.x-a.x,dy=z.y-a.y,L=Math.hypot(dx,dy)||1,offset=(b.k-(b.n-1)/2)*Math.max(2,scale*.105),ox=-dy/L*offset,oy=dx/L*offset;rod(b.m,new T.Vector3(a.x+ox,h-a.y-oy,a.z*scale),new T.Vector3(z.x+ox,h-z.y-oy,z.z*scale),Math.max(.6,scale*this.data.style.stick_radius_angstrom*.76));}
  render(this.scene,camera,canvas,ctx);
 }
 destroy(){this.scene.traverse(o=>{if(o.material)o.material.dispose();});}
}
class AtlasScene{
 constructor(registry,palette){this.scene=new T.Scene();this.registry=registry;this.palette=palette;this.cache=new Map();this.pool=[];this.used=0;}
 template(id){if(this.cache.has(id))return this.cache.get(id);const model=this.registry.models[id],verts=[],colors=[],edges=[];if(!model)return null;
  const at=i=>{const p=model.vertices[i];return [p[0],-p[1],p[2]];};
  for(const f of model.faces){const c=new T.Color(this.palette[this.registry.materials[f.material]?.color]||this.palette.lattice);for(let i=1;i<f.v.length-1;i++)for(const k of [f.v[0],f.v[i],f.v[i+1]]){verts.push(...at(k));colors.push(c.r,c.g,c.b);}for(let i=0;i<f.v.length;i++)edges.push(...at(f.v[i]),...at(f.v[(i+1)%f.v.length]));}
  for(const [a,b] of model.edges||[])edges.push(...at(a),...at(b));
  const face=new T.BufferGeometry();face.setAttribute("position",new T.Float32BufferAttribute(verts,3));face.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const wire=new T.BufferGeometry();wire.setAttribute("position",new T.Float32BufferAttribute(edges,3));let t={face,wire};this.cache.set(id,t);return t;
 }
 begin(){this.used=0;}
 add(id,x,y,z,scale,yaw,alpha){const t=this.template(id);if(!t)return;const i=this.used++;let o=this.pool[i];if(!o||o.id!==id){if(o){this.scene.remove(o.group);o.face.material.dispose();o.wire.material.dispose();}const group=new T.Group(),face=new T.Mesh(t.face,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:true,opacity:.52})),wire=new T.LineSegments(t.wire,new T.LineBasicMaterial({color:this.palette.lattice,transparent:true,depthWrite:false,opacity:.7}));face.material.polygonOffset=true;face.material.polygonOffsetFactor=1;face.material.polygonOffsetUnits=1;group.add(face,wire);this.scene.add(group);o={id,group,face,wire};this.pool[i]=o;}
  o.group.visible=true;o.group.position.set(x,y,z);o.group.rotation.set(.18,yaw,0,"XYZ");o.group.scale.setScalar(scale);o.face.material.opacity=alpha*this.registry.theme.material_style.face_opacity;o.wire.material.opacity=alpha*this.registry.theme.material_style.edge_opacity;
 }
 draw(canvas,ctx,w,h){for(let i=this.used;i<this.pool.length;i++)this.pool[i].group.visible=false;render(this.scene,screenCamera(w,h),canvas,ctx);}
 destroy(){dispose(this.scene);for(const t of this.cache.values()){t.face.dispose();t.wire.dispose();}}
}
export {MoleculeScene,AtlasScene};
