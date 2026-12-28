(function(){var e=Object.defineProperty,t=(t,n)=>{let r={};for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n||e(r,Symbol.toStringTag,{value:`Module`}),r}
/**
* @license
* Copyright 2010-2024 Three.js Authors
* SPDX-License-Identifier: MIT
*/
;let n=1e3,r=1001,i=1002,a=1003,o=1006,s=2300,c=2301,l=2302,u=2400,d=2401,f=2402,p=`srgb`,m=`srgb-linear`,h=`linear`,g=2e3;var _=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}};let v=/* @__PURE__ */ `00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`);function y(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(v[e&255]+v[e>>8&255]+v[e>>16&255]+v[e>>24&255]+`-`+v[t&255]+v[t>>8&255]+`-`+v[t>>16&15|64]+v[t>>24&255]+`-`+v[n&63|128]+v[n>>8&255]+`-`+v[n>>16&255]+v[n>>24&255]+v[r&255]+v[r>>8&255]+v[r>>16&255]+v[r>>24&255]).toLowerCase()}function b(e,t,n){return Math.max(t,Math.min(n,e))}function x(e,t){return(e%t+t)%t}function S(e,t,n){return(1-n)*e+n*t}function C(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function w(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var ee=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(b(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},T=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(te.makeScale(e,t)),this}rotate(e){return this.premultiply(te.makeRotation(-e)),this}translate(e,t){return this.premultiply(te.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};let te=/*@__PURE__*/ new T;function ne(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function re(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}let ie={enabled:!0,workingColorSpace:m,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=ae(e.r),e.g=ae(e.g),e.b=ae(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=oe(e.r),e.g=oe(e.g),e.b=oe(e.b))),e},fromWorkingColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?h:this.spaces[e].transfer},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}};function ae(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function oe(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}let se=[.64,.33,.3,.6,.15,.06],ce=[.2126,.7152,.0722],le=[.3127,.329],ue=/*@__PURE__*/ new T().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),de=/*@__PURE__*/ new T().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ie.define({[m]:{primaries:se,whitePoint:le,transfer:h,toXYZ:ue,fromXYZ:de,luminanceCoefficients:ce,workingColorSpaceConfig:{unpackColorSpace:p},outputColorSpaceConfig:{drawingBufferColorSpace:p}},[p]:{primaries:se,whitePoint:le,transfer:`srgb`,toXYZ:ue,fromXYZ:de,luminanceCoefficients:ce,outputColorSpaceConfig:{drawingBufferColorSpace:p}}});let fe;var pe=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{fe===void 0&&(fe=re(`canvas`)),fe.width=e.width,fe.height=e.height;let n=fe.getContext(`2d`);e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=fe}return t.width>2048||t.height>2048?(console.warn(`THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons`,e),t.toDataURL(`image/jpeg`,.6)):t.toDataURL(`image/png`)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=re(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=ae(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(ae(t[e]/255)*255):t[e]=ae(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}};let me=0;var he=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:me++}),this.uuid=y(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ge(r[t].image)):e.push(ge(r[t]))}else e=ge(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ge(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?pe.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}let _e=0;var ve=class e extends _{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,i=r,a=r,s=o,c=1008,l=1023,u=1009,d=e.DEFAULT_ANISOTROPY,f=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_e++}),this.uuid=y(),this.name=``,this.source=new he(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=c,this.anisotropy=d,this.format=l,this.internalFormat=null,this.type=u,this.offset=new ee(0,0),this.repeat=new ee(1,1),this.center=new ee(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new T,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case n:e.x-=Math.floor(e.x);break;case r:e.x=e.x<0?0:1;break;case i:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case n:e.y-=Math.floor(e.y);break;case r:e.y=e.y<0?0:1;break;case i:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};ve.DEFAULT_IMAGE=null,ve.DEFAULT_MAPPING=300,ve.DEFAULT_ANISOTROPY=1;var E=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0)e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;else if(o===1)e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;else{if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(b(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(be.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(be.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ye.copy(this).projectOnVector(e),this.sub(ye)}reflect(e){return this.sub(ye.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(b(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};let ye=/*@__PURE__*/ new D,be=/*@__PURE__*/ new E;var xe=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ce.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ce.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ce.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Ce):Ce.fromBufferAttribute(r,t),Ce.applyMatrix4(e.matrixWorld),this.expandByPoint(Ce);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),we.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),we.copy(e.boundingBox)),we.applyMatrix4(e.matrixWorld),this.union(we)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ce),Ce.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(je),Me.subVectors(this.max,je),Te.subVectors(e.a,je),Ee.subVectors(e.b,je),De.subVectors(e.c,je),Oe.subVectors(Ee,Te),ke.subVectors(De,Ee),Ae.subVectors(Te,De);let t=[0,-Oe.z,Oe.y,0,-ke.z,ke.y,0,-Ae.z,Ae.y,Oe.z,0,-Oe.x,ke.z,0,-ke.x,Ae.z,0,-Ae.x,-Oe.y,Oe.x,0,-ke.y,ke.x,0,-Ae.y,Ae.x,0];return!Fe(t,Te,Ee,De,Me)||(t=[1,0,0,0,1,0,0,0,1],!Fe(t,Te,Ee,De,Me))?!1:(Ne.crossVectors(Oe,ke),t=[Ne.x,Ne.y,Ne.z],Fe(t,Te,Ee,De,Me))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ce).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ce).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Se[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Se[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Se[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Se[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Se[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Se[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Se[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Se[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Se)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}};let Se=[/*@__PURE__*/ new D,/*@__PURE__*/ new D,/*@__PURE__*/ new D,/*@__PURE__*/ new D,/*@__PURE__*/ new D,/*@__PURE__*/ new D,/*@__PURE__*/ new D,/*@__PURE__*/ new D],Ce=/*@__PURE__*/ new D,we=/*@__PURE__*/ new xe,Te=/*@__PURE__*/ new D,Ee=/*@__PURE__*/ new D,De=/*@__PURE__*/ new D,Oe=/*@__PURE__*/ new D,ke=/*@__PURE__*/ new D,Ae=/*@__PURE__*/ new D,je=/*@__PURE__*/ new D,Me=/*@__PURE__*/ new D,Ne=/*@__PURE__*/ new D,Pe=/*@__PURE__*/ new D;function Fe(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Pe.fromArray(e,a);let o=i.x*Math.abs(Pe.x)+i.y*Math.abs(Pe.y)+i.z*Math.abs(Pe.z),s=t.dot(Pe),c=n.dot(Pe),l=r.dot(Pe);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}let Ie=/*@__PURE__*/ new xe,Le=/*@__PURE__*/ new D,Re=/*@__PURE__*/ new D;var ze=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Ie.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Le.subVectors(e,this.center);let t=Le.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Le,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Re.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Le.copy(e.center).add(Re)),this.expandByPoint(Le.copy(e.center).sub(Re))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Be=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/Ve.setFromMatrixColumn(e,0).length(),i=1/Ve.setFromMatrixColumn(e,1).length(),a=1/Ve.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ue,e,We)}lookAt(e,t,n){let r=this.elements;return qe.subVectors(e,t),qe.lengthSq()===0&&(qe.z=1),qe.normalize(),Ge.crossVectors(n,qe),Ge.lengthSq()===0&&(Math.abs(n.z)===1?qe.x+=1e-4:qe.z+=1e-4,qe.normalize(),Ge.crossVectors(n,qe)),Ge.normalize(),Ke.crossVectors(qe,Ge),r[0]=Ge.x,r[4]=Ke.x,r[8]=qe.x,r[1]=Ge.y,r[5]=Ke.y,r[9]=qe.y,r[2]=Ge.z,r[6]=Ke.z,r[10]=qe.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],ee=r[1],T=r[5],te=r[9],ne=r[13],re=r[2],ie=r[6],ae=r[10],oe=r[14],se=r[3],ce=r[7],le=r[11],ue=r[15];return i[0]=a*x+o*ee+s*re+c*se,i[4]=a*S+o*T+s*ie+c*ce,i[8]=a*C+o*te+s*ae+c*le,i[12]=a*w+o*ne+s*oe+c*ue,i[1]=l*x+u*ee+d*re+f*se,i[5]=l*S+u*T+d*ie+f*ce,i[9]=l*C+u*te+d*ae+f*le,i[13]=l*w+u*ne+d*oe+f*ue,i[2]=p*x+m*ee+h*re+g*se,i[6]=p*S+m*T+h*ie+g*ce,i[10]=p*C+m*te+h*ae+g*le,i[14]=p*w+m*ne+h*oe+g*ue,i[3]=_*x+v*ee+y*re+b*se,i[7]=_*S+v*T+y*ie+b*ce,i[11]=_*C+v*te+y*ae+b*le,i[15]=_*w+v*ne+y*oe+b*ue,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=Ve.set(r[0],r[1],r[2]).length(),a=Ve.set(r[4],r[5],r[6]).length(),o=Ve.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],He.copy(this);let s=1/i,c=1/a,l=1/o;return He.elements[0]*=s,He.elements[1]*=s,He.elements[2]*=s,He.elements[4]*=c,He.elements[5]*=c,He.elements[6]*=c,He.elements[8]*=l,He.elements[9]*=l,He.elements[10]*=l,t.setFromRotationMatrix(He),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=g){let s=this.elements,c=2*i/(t-e),l=2*i/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),f,p;if(o===2e3)f=-(a+i)/(a-i),p=-2*a*i/(a-i);else if(o===2001)f=-a/(a-i),p=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return s[0]=c,s[4]=0,s[8]=u,s[12]=0,s[1]=0,s[5]=l,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=f,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=g){let s=this.elements,c=1/(t-e),l=1/(n-r),u=1/(a-i),d=(t+e)*c,f=(n+r)*l,p,m;if(o===2e3)p=(a+i)*u,m=-2*u;else if(o===2001)p=i*u,m=-1*u;else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return s[0]=2*c,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*l,s[9]=0,s[13]=-f,s[2]=0,s[6]=0,s[10]=m,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};let Ve=/*@__PURE__*/ new D,He=/*@__PURE__*/ new Be,Ue=/*@__PURE__*/ new D(0,0,0),We=/*@__PURE__*/ new D(1,1,1),Ge=/*@__PURE__*/ new D,Ke=/*@__PURE__*/ new D,qe=/*@__PURE__*/ new D,Je=/*@__PURE__*/ new Be,Ye=/*@__PURE__*/ new E;var Xe=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(b(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-b(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(b(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-b(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(b(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-b(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Je.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Je,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ye.setFromEuler(this),this.setFromQuaternion(Ye,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Xe.DEFAULT_ORDER=`XYZ`;var Ze=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}};let Qe=0,$e=/*@__PURE__*/ new D,et=/*@__PURE__*/ new E,tt=/*@__PURE__*/ new Be,nt=/*@__PURE__*/ new D,rt=/*@__PURE__*/ new D,it=/*@__PURE__*/ new D,at=/*@__PURE__*/ new E,ot=/*@__PURE__*/ new D(1,0,0),st=/*@__PURE__*/ new D(0,1,0),ct=/*@__PURE__*/ new D(0,0,1),lt={type:`added`},ut={type:`removed`},dt={type:`childadded`,child:null},ft={type:`childremoved`,child:null};var pt=class e extends _{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Qe++}),this.uuid=y(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new D,n=new Xe,r=new E,i=new D(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Be},normalMatrix:{value:new T}}),this.matrix=new Be,this.matrixWorld=new Be,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ze,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return et.setFromAxisAngle(e,t),this.quaternion.multiply(et),this}rotateOnWorldAxis(e,t){return et.setFromAxisAngle(e,t),this.quaternion.premultiply(et),this}rotateX(e){return this.rotateOnAxis(ot,e)}rotateY(e){return this.rotateOnAxis(st,e)}rotateZ(e){return this.rotateOnAxis(ct,e)}translateOnAxis(e,t){return $e.copy(e).applyQuaternion(this.quaternion),this.position.add($e.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ot,e)}translateY(e){return this.translateOnAxis(st,e)}translateZ(e){return this.translateOnAxis(ct,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(tt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?nt.copy(e):nt.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),rt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?tt.lookAt(rt,nt,this.up):tt.lookAt(nt,rt,this.up),this.quaternion.setFromRotationMatrix(tt),r&&(tt.extractRotation(r.matrixWorld),et.setFromRotationMatrix(tt),this.quaternion.premultiply(et.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(lt),dt.child=e,this.dispatchEvent(dt),dt.child=null):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ut),ft.child=e,this.dispatchEvent(ft),ft.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),tt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),tt.multiply(e.parent.matrixWorld)),e.applyMatrix4(tt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(lt),dt.child=e,this.dispatchEvent(dt),dt.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rt,e,it),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rt,at,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(e=>({boxInitialized:e.boxInitialized,boxMin:e.box.min.toArray(),boxMax:e.box.max.toArray(),sphereInitialized:e.sphereInitialized,sphereRadius:e.sphere.radius,sphereCenter:e.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};pt.DEFAULT_UP=/*@__PURE__*/ new D(0,1,0),pt.DEFAULT_MATRIX_AUTO_UPDATE=!0,pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;let mt={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ht={h:0,s:0,l:0},gt={h:0,s:0,l:0};function _t(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var vt=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=p){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ie.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=ie.workingColorSpace){return this.r=e,this.g=t,this.b=n,ie.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=ie.workingColorSpace){if(e=x(e,1),t=b(t,0,1),n=b(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=_t(i,r,e+1/3),this.g=_t(i,r,e),this.b=_t(i,r,e-1/3)}return ie.toWorkingColorSpace(this,r),this}setStyle(e,t=p){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=p){let n=mt[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ae(e.r),this.g=ae(e.g),this.b=ae(e.b),this}copyLinearToSRGB(e){return this.r=oe(e.r),this.g=oe(e.g),this.b=oe(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=p){return ie.fromWorkingColorSpace(yt.copy(this),e),Math.round(b(yt.r*255,0,255))*65536+Math.round(b(yt.g*255,0,255))*256+Math.round(b(yt.b*255,0,255))}getHexString(e=p){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ie.workingColorSpace){ie.fromWorkingColorSpace(yt.copy(this),t);let n=yt.r,r=yt.g,i=yt.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=ie.workingColorSpace){return ie.fromWorkingColorSpace(yt.copy(this),t),e.r=yt.r,e.g=yt.g,e.b=yt.b,e}getStyle(e=p){ie.fromWorkingColorSpace(yt.copy(this),e);let t=yt.r,n=yt.g,r=yt.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ht),this.setHSL(ht.h+e,ht.s+t,ht.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ht),e.getHSL(gt);let n=S(ht.h,gt.h,t),r=S(ht.s,gt.s,t),i=S(ht.l,gt.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}};let yt=/*@__PURE__*/ new vt;vt.NAMES=mt;let bt=/*@__PURE__*/ xt();function xt(){let e=/* @__PURE__ */ new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=/* @__PURE__ */ new Uint32Array(512),i=/* @__PURE__ */ new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=/* @__PURE__ */ new Uint32Array(2048),o=/* @__PURE__ */ new Uint32Array(64),s=/* @__PURE__ */ new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=1199570944,o[32]=2147483648;for(let e=33;e<63;++e)o[e]=2147483648+(e-32<<23);o[63]=3347054592;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}function St(e){Math.abs(e)>65504&&console.warn(`THREE.DataUtils.toHalfFloat(): Value out of range.`),e=b(e,-65504,65504),bt.floatView[0]=e;let t=bt.uint32View[0],n=t>>23&511;return bt.baseTable[n]+((t&8388607)>>bt.shiftTable[n])}function Ct(e){let t=e>>10;return bt.uint32View[0]=bt.mantissaTable[bt.offsetTable[t]+(e&1023)]+bt.exponentTable[t],bt.floatView[0]}let wt={toHalfFloat:St,fromHalfFloat:Ct},Tt=/*@__PURE__*/ new D,Et=/*@__PURE__*/ new ee;var Dt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix3(e),this.setXY(t,Et.x,Et.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyMatrix3(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyMatrix4(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.applyNormalMatrix(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Tt.fromBufferAttribute(this,t),Tt.transformDirection(e),this.setXYZ(t,Tt.x,Tt.y,Tt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=C(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=w(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=C(t,this.array)),t}setX(e,t){return this.normalized&&(t=w(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=C(t,this.array)),t}setY(e,t){return this.normalized&&(t=w(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=C(t,this.array)),t}setZ(e,t){return this.normalized&&(t=w(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=C(t,this.array)),t}setW(e,t){return this.normalized&&(t=w(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=w(t,this.array),n=w(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=w(t,this.array),n=w(n,this.array),r=w(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=w(t,this.array),n=w(n,this.array),r=w(r,this.array),i=w(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},Ot=class extends Dt{constructor(e,t,n){super(new Uint16Array(e),t,n)}},kt=class extends Dt{constructor(e,t,n){super(new Uint32Array(e),t,n)}},At=class extends Dt{constructor(e,t,n){super(new Float32Array(e),t,n)}};let jt=0,Mt=/*@__PURE__*/ new Be,Nt=/*@__PURE__*/ new pt,Pt=/*@__PURE__*/ new D,Ft=/*@__PURE__*/ new xe,It=/*@__PURE__*/ new xe,Lt=/*@__PURE__*/ new D;var Rt=class e extends _{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:jt++}),this.uuid=y(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(ne(e)?kt:Ot)(e,1):e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new T().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Mt.makeRotationFromQuaternion(e),this.applyMatrix4(Mt),this}rotateX(e){return Mt.makeRotationX(e),this.applyMatrix4(Mt),this}rotateY(e){return Mt.makeRotationY(e),this.applyMatrix4(Mt),this}rotateZ(e){return Mt.makeRotationZ(e),this.applyMatrix4(Mt),this}translate(e,t,n){return Mt.makeTranslation(e,t,n),this.applyMatrix4(Mt),this}scale(e,t,n){return Mt.makeScale(e,t,n),this.applyMatrix4(Mt),this}lookAt(e){return Nt.lookAt(e),Nt.updateMatrix(),this.applyMatrix4(Nt.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Pt).negate(),this.translate(Pt.x,Pt.y,Pt.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new At(t,3))}else{for(let n=0,r=t.count;n<r;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn(`THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xe);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Ft.setFromBufferAttribute(n),this.morphTargetsRelative?(Lt.addVectors(this.boundingBox.min,Ft.min),this.boundingBox.expandByPoint(Lt),Lt.addVectors(this.boundingBox.max,Ft.max),this.boundingBox.expandByPoint(Lt)):(this.boundingBox.expandByPoint(Ft.min),this.boundingBox.expandByPoint(Ft.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ze);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new D,1/0);else if(e){let n=this.boundingSphere.center;if(Ft.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];It.setFromBufferAttribute(n),this.morphTargetsRelative?(Lt.addVectors(Ft.min,It.min),Ft.expandByPoint(Lt),Lt.addVectors(Ft.max,It.max),Ft.expandByPoint(Lt)):(Ft.expandByPoint(It.min),Ft.expandByPoint(It.max))}Ft.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Lt.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Lt));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Lt.fromBufferAttribute(a,t),o&&(Pt.fromBufferAttribute(e,t),Lt.add(Pt)),r=Math.max(r,n.distanceToSquared(Lt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new Dt(new Float32Array(4*n.count),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new D,s[e]=new D;let c=new D,l=new D,u=new D,d=new ee,f=new ee,p=new ee,m=new D,h=new D;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new D,y=new D,b=new D,x=new D;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new Dt(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new D,i=new D,a=new D,o=new D,s=new D,c=new D,l=new D,u=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Lt.fromBufferAttribute(e,t),Lt.normalize(),e.setXYZ(t,Lt.x,Lt.y,Lt.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Dt(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.6,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}};function zt(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function Bt(e){let t={};for(let n=0;n<e.length;n++){let r=zt(e[n]);for(let e in r)t[e]=r[e]}return t}let Vt=/*@__PURE__*/ new D,Ht=/*@__PURE__*/ new D,Ut=/*@__PURE__*/ new T;var Wt=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Vt.subVectors(n,t).cross(Ht.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Vt),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ut.getNormalMatrix(e),r=this.coplanarPoint(Vt).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}};let Gt=/*@__PURE__*/ new ze,Kt=/*@__PURE__*/ new D;var qt=class{constructor(e=new Wt,t=new Wt,n=new Wt,r=new Wt,i=new Wt,a=new Wt){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=g){let n=this.planes,r=e.elements,i=r[0],a=r[1],o=r[2],s=r[3],c=r[4],l=r[5],u=r[6],d=r[7],f=r[8],p=r[9],m=r[10],h=r[11],_=r[12],v=r[13],y=r[14],b=r[15];if(n[0].setComponents(s-i,d-c,h-f,b-_).normalize(),n[1].setComponents(s+i,d+c,h+f,b+_).normalize(),n[2].setComponents(s+a,d+l,h+p,b+v).normalize(),n[3].setComponents(s-a,d-l,h-p,b-v).normalize(),n[4].setComponents(s-o,d-u,h-m,b-y).normalize(),t===2e3)n[5].setComponents(s+o,d+u,h+m,b+y).normalize();else if(t===2001)n[5].setComponents(o,u,m,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Gt.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Gt.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Gt)}intersectsSprite(e){return Gt.center.set(0,0,0),Gt.radius=.7071067811865476,Gt.applyMatrix4(e.matrixWorld),this.intersectsSphere(Gt)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Kt.x=r.normal.x>0?e.max.x:e.min.x,Kt.y=r.normal.y>0?e.max.y:e.min.y,Kt.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Kt)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};let O={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},k={common:{diffuse:{value:/*@__PURE__*/ new vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:/*@__PURE__*/ new T},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new T},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:/*@__PURE__*/ new T}},envmap:{envMap:{value:null},envMapRotation:{value:/*@__PURE__*/ new T},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:/*@__PURE__*/ new T}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:/*@__PURE__*/ new T}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:/*@__PURE__*/ new T},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:/*@__PURE__*/ new T},normalScale:{value:/*@__PURE__*/ new ee(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:/*@__PURE__*/ new T},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:/*@__PURE__*/ new T}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:/*@__PURE__*/ new T}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:/*@__PURE__*/ new T}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:/*@__PURE__*/ new vt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:/*@__PURE__*/ new vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new T},alphaTest:{value:0},uvTransform:{value:/*@__PURE__*/ new T}},sprite:{diffuse:{value:/*@__PURE__*/ new vt(16777215)},opacity:{value:1},center:{value:/*@__PURE__*/ new ee(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:/*@__PURE__*/ new T},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new T},alphaTest:{value:0}}},Jt={basic:{uniforms:/*@__PURE__*/ Bt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.fog]),vertexShader:O.meshbasic_vert,fragmentShader:O.meshbasic_frag},lambert:{uniforms:/*@__PURE__*/ Bt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.fog,k.lights,{emissive:{value:/*@__PURE__*/ new vt(0)}}]),vertexShader:O.meshlambert_vert,fragmentShader:O.meshlambert_frag},phong:{uniforms:/*@__PURE__*/ Bt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.fog,k.lights,{emissive:{value:/*@__PURE__*/ new vt(0)},specular:{value:/*@__PURE__*/ new vt(1118481)},shininess:{value:30}}]),vertexShader:O.meshphong_vert,fragmentShader:O.meshphong_frag},standard:{uniforms:/*@__PURE__*/ Bt([k.common,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.roughnessmap,k.metalnessmap,k.fog,k.lights,{emissive:{value:/*@__PURE__*/ new vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:O.meshphysical_vert,fragmentShader:O.meshphysical_frag},toon:{uniforms:/*@__PURE__*/ Bt([k.common,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.gradientmap,k.fog,k.lights,{emissive:{value:/*@__PURE__*/ new vt(0)}}]),vertexShader:O.meshtoon_vert,fragmentShader:O.meshtoon_frag},matcap:{uniforms:/*@__PURE__*/ Bt([k.common,k.bumpmap,k.normalmap,k.displacementmap,k.fog,{matcap:{value:null}}]),vertexShader:O.meshmatcap_vert,fragmentShader:O.meshmatcap_frag},points:{uniforms:/*@__PURE__*/ Bt([k.points,k.fog]),vertexShader:O.points_vert,fragmentShader:O.points_frag},dashed:{uniforms:/*@__PURE__*/ Bt([k.common,k.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:O.linedashed_vert,fragmentShader:O.linedashed_frag},depth:{uniforms:/*@__PURE__*/ Bt([k.common,k.displacementmap]),vertexShader:O.depth_vert,fragmentShader:O.depth_frag},normal:{uniforms:/*@__PURE__*/ Bt([k.common,k.bumpmap,k.normalmap,k.displacementmap,{opacity:{value:1}}]),vertexShader:O.meshnormal_vert,fragmentShader:O.meshnormal_frag},sprite:{uniforms:/*@__PURE__*/ Bt([k.sprite,k.fog]),vertexShader:O.sprite_vert,fragmentShader:O.sprite_frag},background:{uniforms:{uvTransform:{value:/*@__PURE__*/ new T},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:O.background_vert,fragmentShader:O.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:/*@__PURE__*/ new T}},vertexShader:O.backgroundCube_vert,fragmentShader:O.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:O.cube_vert,fragmentShader:O.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:O.equirect_vert,fragmentShader:O.equirect_frag},distanceRGBA:{uniforms:/*@__PURE__*/ Bt([k.common,k.displacementmap,{referencePosition:{value:/*@__PURE__*/ new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:O.distanceRGBA_vert,fragmentShader:O.distanceRGBA_frag},shadow:{uniforms:/*@__PURE__*/ Bt([k.lights,k.fog,{color:{value:/*@__PURE__*/ new vt(0)},opacity:{value:1}}]),vertexShader:O.shadow_vert,fragmentShader:O.shadow_frag}};Jt.physical={uniforms:/*@__PURE__*/ Bt([Jt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:/*@__PURE__*/ new T},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:/*@__PURE__*/ new T},clearcoatNormalScale:{value:/*@__PURE__*/ new ee(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:/*@__PURE__*/ new T},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:/*@__PURE__*/ new T},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:/*@__PURE__*/ new T},sheen:{value:0},sheenColor:{value:/*@__PURE__*/ new vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:/*@__PURE__*/ new T},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:/*@__PURE__*/ new T},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:/*@__PURE__*/ new T},transmissionSamplerSize:{value:/*@__PURE__*/ new ee},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:/*@__PURE__*/ new T},attenuationDistance:{value:0},attenuationColor:{value:/*@__PURE__*/ new vt(0)},specularColor:{value:/*@__PURE__*/ new vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:/*@__PURE__*/ new T},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:/*@__PURE__*/ new T},anisotropyVector:{value:/*@__PURE__*/ new ee},anisotropyMap:{value:null},anisotropyMapTransform:{value:/*@__PURE__*/ new T}}]),vertexShader:O.meshphysical_vert,fragmentShader:O.meshphysical_frag};let Yt=(1+Math.sqrt(5))/2,Xt=1/Yt;-Yt,-Xt,-Xt;var Zt=class extends ve{constructor(e=null,t=1,n=1,r,i,o,s,c,l=a,u=a,d,f){super(null,o,s,c,l,u,r,i,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};let Qt={triangulate:function(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=$t(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l,u,d,f,p;if(r&&(a=sn(e,t,a,n)),e.length>80*n){s=l=e[0],c=u=e[1];for(let t=n;t<i;t+=n)d=e[t],f=e[t+1],d<s&&(s=d),f<c&&(c=f),d>l&&(l=d),f>u&&(u=f);p=Math.max(l-s,u-c),p=p===0?0:32767/p}return tn(a,o,n,s,c,p,0),o}};function $t(e,t,n,r,i){let a,o;if(i===An(e,t,n,r)>0)for(a=t;a<n;a+=r)o=Dn(a,e[a],e[a+1],o);else for(a=n-r;a>=t;a-=r)o=Dn(a,e[a],e[a+1],o);return o&&yn(o,o.next)&&(On(o),o=o.next),o}function en(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(yn(n,n.next)||vn(n.prev,n,n.next)===0)){if(On(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function tn(e,t,n,r,i,a,o){if(!e)return;!o&&a&&fn(e,r,i,a);let s=e,c,l;for(;e.prev!==e.next;)if(c=e.prev,l=e.next,a?rn(e,r,i,a):nn(e))t.push(c.i/n|0),t.push(e.i/n|0),t.push(l.i/n|0),On(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=an(en(e),t,n),tn(e,t,n,r,i,a,2)):o===2&&on(e,t,n,r,i,a):tn(en(e),t,n,r,i,a,1);break}}function nn(e){let t=e.prev,n=e,r=e.next;if(vn(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=i<a?i<o?i:o:a<o?a:o,d=s<c?s<l?s:l:c<l?c:l,f=i>a?i>o?i:o:a>o?a:o,p=s>c?s>l?s:l:c>l?c:l,m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&gn(i,s,a,c,o,l,m.x,m.y)&&vn(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function rn(e,t,n,r){let i=e.prev,a=e,o=e.next;if(vn(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=s<c?s<l?s:l:c<l?c:l,m=u<d?u<f?u:f:d<f?d:f,h=s>c?s>l?s:l:c>l?c:l,g=u>d?u>f?u:f:d>f?d:f,_=mn(p,m,t,n,r),v=mn(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&gn(s,u,c,d,l,f,y.x,y.y)&&vn(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&gn(s,u,c,d,l,f,b.x,b.y)&&vn(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&gn(s,u,c,d,l,f,y.x,y.y)&&vn(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&gn(s,u,c,d,l,f,b.x,b.y)&&vn(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function an(e,t,n){let r=e;do{let i=r.prev,a=r.next.next;!yn(i,a)&&bn(i,r,r.next,a)&&wn(i,a)&&wn(a,i)&&(t.push(i.i/n|0),t.push(r.i/n|0),t.push(a.i/n|0),On(r),On(r.next),r=e=a),r=r.next}while(r!==e);return en(r)}function on(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&_n(o,e)){let s=En(o,e);o=en(o,o.next),s=en(s,s.next),tn(o,t,n,r,i,a,0),tn(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function sn(e,t,n,r){let i=[],a,o,s,c,l;for(a=0,o=t.length;a<o;a++)s=t[a]*r,c=a<o-1?t[a+1]*r:e.length,l=$t(e,s,c,r,!1),l===l.next&&(l.steiner=!0),i.push(hn(l));for(i.sort(cn),a=0;a<i.length;a++)n=ln(i[a],n);return n}function cn(e,t){return e.x-t.x}function ln(e,t){let n=un(e,t);if(!n)return t;let r=En(n,e);return en(r,r.next),en(n,n.next)}function un(e,t){let n=t,r=-1/0,i,a=e.x,o=e.y;do{if(o<=n.y&&o>=n.next.y&&n.next.y!==n.y){let e=n.x+(o-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=a&&e>r&&(r=e,i=n.x<n.next.x?n:n.next,e===a))return i}n=n.next}while(n!==t);if(!i)return null;let s=i,c=i.x,l=i.y,u=1/0,d;n=i;do a>=n.x&&n.x>=c&&a!==n.x&&gn(o<l?a:r,o,c,l,o<l?r:a,o,n.x,n.y)&&(d=Math.abs(o-n.y)/(a-n.x),wn(n,e)&&(d<u||d===u&&(n.x>i.x||n.x===i.x&&dn(i,n)))&&(i=n,u=d)),n=n.next;while(n!==s);return i}function dn(e,t){return vn(e.prev,e,t.prev)<0&&vn(t.next,e,e.next)<0}function fn(e,t,n,r){let i=e;do i.z===0&&(i.z=mn(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,pn(i)}function pn(e){let t,n,r,i,a,o,s,c,l=1;do{for(n=e,e=null,a=null,o=0;n;){for(o++,r=n,s=0,t=0;t<l&&(s++,r=r.nextZ,r);t++);for(c=l;s>0||c>0&&r;)s!==0&&(c===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,s--):(i=r,r=r.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;n=r}a.nextZ=null,l*=2}while(o>1);return e}function mn(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function hn(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function gn(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function _n(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!Cn(e,t)&&(wn(e,t)&&wn(t,e)&&Tn(e,t)&&(vn(e.prev,e,t.prev)||vn(e,t.prev,t))||yn(e,t)&&vn(e.prev,e,e.next)>0&&vn(t.prev,t,t.next)>0)}function vn(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function yn(e,t){return e.x===t.x&&e.y===t.y}function bn(e,t,n,r){let i=Sn(vn(e,t,n)),a=Sn(vn(e,t,r)),o=Sn(vn(n,r,e)),s=Sn(vn(n,r,t));return!!(i!==a&&o!==s||i===0&&xn(e,n,t)||a===0&&xn(e,r,t)||o===0&&xn(n,e,r)||s===0&&xn(n,t,r))}function xn(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Sn(e){return e>0?1:e<0?-1:0}function Cn(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&bn(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function wn(e,t){return vn(e.prev,e,e.next)<0?vn(e,t,e.next)>=0&&vn(e,e.prev,t)>=0:vn(e,t,e.prev)<0||vn(e,e.next,t)<0}function Tn(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function En(e,t){let n=new kn(e.i,e.x,e.y),r=new kn(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Dn(e,t,n,r){let i=new kn(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function On(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function kn(e,t,n){this.i=e,this.x=t,this.y=n,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function An(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var jn=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];Mn(e),Nn(n,e);let a=e.length;t.forEach(Mn);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Nn(n,t[e]);let o=Qt.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function Mn(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Nn(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}function Pn(e,t,n){return!e||!n&&e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Fn(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}var In=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},Ln=class extends In{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:u,endingEnd:u}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case d:i=e,o=2*t-n;break;case f:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case d:a=e,s=2*n-t;break;case f:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Rn=class extends In{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},zn=class extends In{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Bn=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Pn(t,this.TimeBufferType),this.values=Pn(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Pn(e.times,Array),values:Pn(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new zn(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Rn(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ln(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case s:t=this.InterpolantFactoryMethodDiscrete;break;case c:t=this.InterpolantFactoryMethodLinear;break;case l:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return s;case this.InterpolantFactoryMethodLinear:return c;case this.InterpolantFactoryMethodSmooth:return l}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Fn(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===l,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};Bn.prototype.TimeBufferType=Float32Array,Bn.prototype.ValueBufferType=Float32Array,Bn.prototype.DefaultInterpolation=c;var Vn=class extends Bn{constructor(e,t,n){super(e,t,n)}};Vn.prototype.ValueTypeName=`bool`,Vn.prototype.ValueBufferType=Array,Vn.prototype.DefaultInterpolation=s,Vn.prototype.InterpolantFactoryMethodLinear=void 0,Vn.prototype.InterpolantFactoryMethodSmooth=void 0;var Hn=class extends Bn{};Hn.prototype.ValueTypeName=`color`;var Un=class extends Bn{};Un.prototype.ValueTypeName=`number`;var Wn=class extends In{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)E.slerpFlat(i,0,a,c-o,a,c,s);return i}},Gn=class extends Bn{InterpolantFactoryMethodLinear(e){return new Wn(this.times,this.values,this.getValueSize(),e)}};Gn.prototype.ValueTypeName=`quaternion`,Gn.prototype.InterpolantFactoryMethodSmooth=void 0;var Kn=class extends Bn{constructor(e,t,n){super(e,t,n)}};Kn.prototype.ValueTypeName=`string`,Kn.prototype.ValueBufferType=Array,Kn.prototype.DefaultInterpolation=s,Kn.prototype.InterpolantFactoryMethodLinear=void 0,Kn.prototype.InterpolantFactoryMethodSmooth=void 0;var qn=class extends Bn{};qn.prototype.ValueTypeName=`vector`;let Jn=/* @__PURE__ */ RegExp(`[\\[\\]\\.:\\/]`,`g`),Yn=/* @__PURE__ */ RegExp(`^((?:[^\\[\\]\\.:\\/]+[\\/:])*)([^\\[\\]:\\/]+)?(?:\\.([^\\[\\]\\.:\\/]+)(?:\\[(.+)\\])?)?\\.([^\\[\\]\\.:\\/]+)(?:\\[(.+)\\])?$`),Xn=[`material`,`materials`,`bones`,`map`];var Zn=class{constructor(e,t,n){let r=n||Qn.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Qn=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Jn,``)}static parseTrackName(e){let t=Yn.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Xn.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.needsUpdate===void 0?t.matrixWorldNeedsUpdate!==void 0&&(s=this.Versioning.MatrixWorldNeedsUpdate):s=this.Versioning.NeedsUpdate;let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Qn.Composite=Zn,Qn.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Qn.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Qn.prototype.GetterByBindingType=[Qn.prototype._getValue_direct,Qn.prototype._getValue_array,Qn.prototype._getValue_arrayElement,Qn.prototype._getValue_toArray],Qn.prototype.SetterByBindingTypeAndVersioning=[[Qn.prototype._setValue_direct,Qn.prototype._setValue_direct_setNeedsUpdate,Qn.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Qn.prototype._setValue_array,Qn.prototype._setValue_array_setNeedsUpdate,Qn.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Qn.prototype._setValue_arrayElement,Qn.prototype._setValue_arrayElement_setNeedsUpdate,Qn.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Qn.prototype._setValue_fromArray,Qn.prototype._setValue_fromArray_setNeedsUpdate,Qn.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`170`}})),typeof window<`u`&&(window.__THREE__?console.warn(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`170`);let[$n,er]=[`crate-shape`,`crate-ball`],tr=({center:{x:e,y:t,z:n},radius:r})=>[e,t,n,r],nr=e=>typeof e==`object`&&!!e&&Object.getPrototypeOf(e)===Object.prototype,rr=(e,t)=>Object.fromEntries(Object.entries(e).map(([e,n])=>[e,t(n)]));function ir(e,t){if(e instanceof Rt){let n=e=>{let n=e.array;return t.add(n.buffer),n},{index:r,boundingSphere:i}=e,a=Object.entries(e.attributes).map(([e,t])=>[e,n(t),t.itemSize]);return{[$n]:{attributes:a,index:r&&n(r),ball:i&&tr(i)}}}return e instanceof ze?{[er]:tr(e)}:Array.isArray(e)?e.map(e=>ir(e,t)):nr(e)?rr(e,e=>ir(e,t)):e}function ar(e,t=1/0){let n=Object.entries(e.attributes).map(([e,t])=>({name:e,from:t.array,n:t.itemSize})),r=e.getAttribute(`position`).array,i=/* @__PURE__ */ new Map;for(let e=0;e<r.length/3;e+=3){let n=t=>(r[e*3+t]+r[e*3+3+t]+r[e*3+6+t])/3,a=t===1/0?``:`${Math.floor(n(0)/t)}/${Math.floor(n(2)/t)}`,o=i.get(a);o?o.push(e):i.set(a,[e])}let a=(e,t)=>{for(let{from:r,n:i}of n)for(let n=0;n<i;n++)if(r[e*i+n]!==r[t*i+n])return!1;return!0};return[...i.values()].map(e=>{let t=[],r=[];for(let n of e)for(let e=n;e<n+3;e++){let n=t.length-1,i=Math.max(t.length-8,0);for(;n>=i&&!a(t[n],e);)n--;n<i&&(n=t.push(e)-1),r.push(n)}let i=new Rt;for(let{name:e,from:r,n:a}of n){let n=new Float32Array(t.length*a);t.forEach((e,t)=>{for(let i=0;i<a;i++)n[t*a+i]=r[e*a+i]}),i.setAttribute(e,new Dt(n,a))}return i.setIndex(new Dt(t.length<65536?new Uint16Array(r):new Uint32Array(r),1)),i.computeBoundingSphere(),i})}function or(e){return e.index||e.getAttribute(`position`).count===0?e:ar(e)[0]}let sr=Math.PI/180,cr=(e,t,n)=>Math.min(Math.max(e,t),n),A=(e,t,n)=>e+(t-e)*n,lr=e=>{let t=cr(e,0,1);return t*t*(3-2*t)},ur={linear:e=>e,in:e=>e*e,in3:e=>e*e*e,out:e=>1-(1-e)*(1-e),out3:e=>1-(1-e)**3,inout:e=>e*e*(3-2*e),hold:e=>e<1?0:1};function dr(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,t|1);return e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function fr(e,t){let n=e.clone(),r=n.getAttribute(`color`),i=n.getAttribute(`aSurf`),a=(e,t)=>Math.abs(e-t)<1e-4,o=t.map(([e,t])=>({from:new vt(e.color),to:new vt(t.color),paint:t}));for(let e=0;e<r.count;e++){let t=o.find(t=>a(r.getX(e),t.from.r)&&a(r.getY(e),t.from.g)&&a(r.getZ(e),t.from.b));t&&(r.setXYZ(e,t.to.r,t.to.g,t.to.b),i.setX(e,t.paint.metal),i.setY(e,t.paint.rough),i.setZ(e,t.paint.glow??0))}return n}let pr=[`ko`,`en`];function mr(e,t){for(let n of e===null?t:[e,...t]){let e=pr.find(e=>n.toLowerCase().split(`-`)[0]===e);if(e)return e}return`en`}function hr(){try{return localStorage.getItem(`yeomyeong.tongue`)}catch{return null}}let gr=typeof document>`u`?`ko`:mr(hr(),navigator.languages);function _r(e,t){return gr===`ko`?e:t}let vr=_r({title:`여명`,cleft:.88,opening:`달력에서 사라진 날`,boot:`식은 황동에 불을 넣고 있습니다`,hero:`여명`,bay:`황동 공방`,foes:{mute:{name:`묵언`,what:`두 번째 황동 신`},after:{name:`잔광`,what:`심장 없이 지은 시제품`}},lines:{dawn:{name:`여명`,from:`부서진 날 흩어진 여명의 몸`},mute:{name:`묵언`,from:`화산 밑에서 짓다 만 묵언의 몸`},after:{name:`잔광`,from:`심장을 쓰지 않으려던 이들이 지은 잔광의 몸`}},relics:{dawn:{blade:`한 번의 울림을 여러 갈래로 가르려고 벼린 칼. 거신의 손에 맞는 크기다`,arms:`심장을 만져도 손이 타지 않게 지은 장갑. 거신의 손에 맞는 크기다`},mute:{blade:`멎은 심장을 쳐서 울리려고 벼린 망치. 거신의 손에 맞는 크기다`}},slots:{blade:`무기`,arms:`팔`,shoulders:`어깨`,legs:`다리`,back:`등`,jets:`추진기`,core:`화로`},grades:{stock:`주조품`,tuned:`단조품`,custom:`장인품`,proto:`유물`},parts:{dawn:{blade:[`수정 칼`,`갈래 지은 새벽`],arms:[`황동 주먹`,`타지 않는 손`],shoulders:[`황동 어깨 탑`,`일곱 부름의 관`],legs:[`황동 기둥 다리`,`바다를 건넌 발`],back:[`황동 증기로`,`새벽의 집`],jets:[`황동 분사통`,`새벽을 민 숨`],core:[`새벽 보석`,`멎지 않는 심장`]},mute:{blade:[`검은 쇠망치`,`첫 울림`],arms:[`그을린 손아귀`,`불을 쥔 손`],shoulders:[`그을린 어깨 벽`,`닫힌 분화구`],legs:[`그을린 말뚝 다리`,`뿌리내린 산`],back:[`붉은 증기로`,`심장의 메아리`],jets:[`그을린 분사통`,`산을 든 숨`],core:[`붉은 가마`,`이름 없는 불`]},after:{blade:[`얇은 시험 날`,`첫 번째 획`],arms:[`빈 뼈대 팔`,`먼저 뻗은 손`],shoulders:[`바람 깃 어깨`,`소리 없는 날개`],legs:[`빈 뼈대 다리`,`땅을 잊은 발`],back:[`작은 증기로`,`비워 둔 심장 자리`],jets:[`긴 꼬리 깃`,`바람을 앞선 깃`],core:[`가둔 불`,`빌려 온 심장`]}},weapons:{gun:{dawn:{name:`증기 연발포`,what:`멀리서도 고르게 맞고 꾸준히 울린다`},mute:{name:`증기 산탄포`,what:`가까울수록 크게 울린다`},after:{name:`빛살포`,what:`빠르고 아프지만 덜 울린다`}},pod:{dawn:{name:`구체 발사통`,what:`구체 여덟 개가 솟았다가 적에게 꽂힌다`},mute:{name:`쌍둥이 구체`,what:`느린 두 개. 맞으면 크게 울린다`},after:{name:`구체 떼`,what:`열여섯 개가 사방에서 한꺼번에 모인다`}},cannon:{dawn:{name:`음조포`,what:`멈춰 서서 울리는 한 음. 땅에 맞아도 터진다`},mute:{name:`저음포`,what:`오래 버티고 울리는 가장 낮고 무거운 한 음`},after:{name:`고음포`,what:`거의 멈추지 않고 쏘는, 창처럼 곧은 한 음`}}},blades:{dawn:`수정 칼`,mute:`망치`,after:`시험 날`},edges:{dawn:`세 번을 고르게 잇는다`,mute:`느리지만 두 번에 크게 울리고 천천히 식는다`,after:`가볍게 다섯 번을 잇고 빨리 식는다`},poise:{name:`울림`,force:`울리는 힘`,broken:`울려 무너짐`},surge:`고동`,traits:{echo:{name:`겹울림`,what:`내리찍기가 한 박자 뒤 같은 자리를 한 번 더 때린다`},quake:{name:`여진`,what:`내리찍기가 적을 더 크게 울린다`},stand:{name:`버팀쇠`,what:`한 판에 한 번, 쓰러질 공격을 맞고도 잠시 더 버틴다`},ram:{name:`돌입`,what:`돌격 분사로 달려들어 처음 맞힌 공격의 피해가 크게 오른다`},twice:{name:`이어 뿜기`,what:`회피를 곧바로 한 번 더 쓴다`},gust:{name:`몰아 뿜기`,what:`회피하자마자 돌격하면 곧바로 튀어 나간다`},linger:{name:`긴 울림`,what:`무너진 상대가 더 오래 굳어 있다`},mend:{name:`되살아난 불`,what:`간파하면 AP가 돌아온다`},steady:{name:`부동`,what:`무기를 휘두르는 동안에는 맞아도 동작이 끊기지 않는다`},wake:{name:`잔상`,what:`회피하고 처음 맞힌 무기 공격의 피해가 오른다`}},sorties:{raid:{name:`돌파`,what:`거리를 뚫고 간다`},duel:{name:`결투`,what:`곧바로 맞붙는다`}},seeker:`구체`,calls:{hunted:`구체는 닿기 직전에 Shift`,bound:`더 나아갈 수 없습니다. 하루가 여기서 끊깁니다`,slipped:`제때 피하거나 모아쳐야 울린다`,ignite:{mute:`심장이 깨어난다`,after:`가둔 불이 모두 켜진다`},gambit:{mute:`남은 힘으로 세 번 뛴다`,after:`남은 불을 모두 날린다`},read:{guns:`막고 온다. 모아치기나 어깨 포로 걷어 낸다`,whirl:`한쪽으로만 돌면 앞질러 온다`,rash:`서두르면 멈칫한다. 눈이 번쩍일 때 피한다`,coiled:`쥐고 기다리면 먼저 흔든다`}},losses:{mute:{arms:`왼팔 연발포`,shoulders:`내려찍기와 퍼올리기`,legs:`돌진과 발구르기`,back:`떼지어 쏘기`,jets:`도약`,core:`침묵`},after:{arms:`왼팔 포`,shoulders:`쫓아오는 구체`,legs:`흘려 피하기`,back:`칼바람`,jets:`내리꽂기`,core:`폭풍`}},troops:{drone:{name:`떠도는 구체`},walker:{name:`파수병`},turret:{name:`신상 쇠뇌`},bastion:{name:`문지기 거상`,what:`안쪽 문을 지키는 네 발 기계`}},places:[{name:`종의 도시, 바깥 뜰`,order:`바깥 뜰의 기계를 모두 부순다`,next:`열린 문을 지나 버려진 거리로 들어간다`},{name:`버려진 거리`,order:`지붕 위의 신상 쇠뇌를 부순다`,next:`안쪽 문으로 나아간다`},{name:`안쪽 문`,order:`파수병을 뚫고 문지기 거상을 부순다`,next:`신의 광장으로 들어간다`}],arena:`종의 도시, 신의 광장`,ends:{win:{name:`격파`,line:`이 결말을 남긴다. 하루는 아직 닫히지 않았다`},lose:{name:`쓰러짐`,line:`이 결말은 버린다. 같은 날이 다시 열린다`},quit:{name:`물러남`,line:`결말을 보지 않았다. 같은 날이 그대로 열려 있다`}},tips:{places:[`건물 뒤로 숨어 사격을 끊고, 떠도는 구체는 포로, 파수병은 무기로 내리쳐 부수세요. AP가 줄면 R로 수리하세요.`,`붉은 줄이 그어지면 곧 화살이 날아옵니다. 건물 뒤로 숨으면 쇠뇌가 쏘지 못합니다.`,`문지기 거상이 앞발을 들면 뛰어오르고, 붉은 줄이 그어지면 건물 뒤로 숨으세요. 울려서 무너지면 다가가 몰아치세요.`],duel:`포와 구체로 몸을 울리고, 무너지면 다가가 몰아치세요. 붉은 표시가 조여들면 Shift로 피하고, AP가 줄면 R로 수리하세요.`}},{title:`Daybreak`,cleft:.375,opening:`The day no calendar remembers`,boot:`Lighting the cold brass`,hero:`Daybreak`,bay:`Brass Workshop`,foes:{mute:{name:`Unspoken`,what:`The second brass god`},after:{name:`Afterglow`,what:`A heartless prototype`}},lines:{dawn:{name:`Daybreak`,from:`The body of Daybreak, scattered on the day that broke`},mute:{name:`Unspoken`,from:`The body of Unspoken, left unfinished under a volcano`},after:{name:`Afterglow`,from:`The body of Afterglow, built by those who refused to use the heart`}},relics:{dawn:{blade:`Forged to split a single toll into many. It is sized for the hand of a titan`,arms:`Made so that hands can touch the heart and not burn. They are sized for a titan`},mute:{blade:`Forged to strike a stopped heart until it rings. It is sized for the hand of a titan`}},slots:{blade:`Weapon`,arms:`Arms`,shoulders:`Shoulders`,legs:`Legs`,back:`Back`,jets:`Thrusters`,core:`Furnace`},grades:{stock:`Cast`,tuned:`Forged`,custom:`Masterwork`,proto:`Relic`},parts:{dawn:{blade:[`Crystal Blade`,`Dawn Divided`],arms:[`Brass Fists`,`Unburnt Hands`],shoulders:[`Shoulder Towers`,`Crown of Seven Calls`],legs:[`Brass Pillar Legs`,`Feet Across the Sea`],back:[`Brass Boiler`,`House of Dawn`],jets:[`Brass Jets`,`Breath Behind Dawn`],core:[`Dawn Gem`,`Unstopped Heart`]},mute:{blade:[`Black Iron Hammer`,`First Toll`],arms:[`Scorched Grip`,`Hand That Held Fire`],shoulders:[`Scorched Pauldrons`,`Sealed Crater`],legs:[`Scorched Pile Legs`,`Rooted Mountain`],back:[`Red Boiler`,`Echo of the Heart`],jets:[`Scorched Jets`,`Mountain-Moving Breath`],core:[`Red Kiln`,`Nameless Fire`]},after:{blade:[`Thin Test Blade`,`First Stroke`],arms:[`Bare Frame Arms`,`First Hand to Land`],shoulders:[`Windfeather Mantle`,`Silent Wings`],legs:[`Bare Frame Legs`,`Groundless Feet`],back:[`Small Boiler`,`Room for a Heart`],jets:[`Long Tail Feathers`,`Ahead of the Wind`],core:[`Caged Fire`,`Borrowed Heart`]}},weapons:{gun:{dawn:{name:`Steam Repeater`,what:`Steady at any range, and keeps the enemy ringing`},mute:{name:`Steam Scattergun`,what:`The closer it hits, the louder it rings`},after:{name:`Light Lance`,what:`Fast and painful, but rings less`}},pod:{dawn:{name:`Sphere Launcher`,what:`Eight spheres rise, then dive at the enemy`},mute:{name:`Twin Spheres`,what:`Two slow ones. A hit rings loud`},after:{name:`Sphere Swarm`,what:`Sixteen close in from every side at once`}},cannon:{dawn:{name:`Tone Cannon`,what:`Stand still and sound one note. It bursts even when it hits the ground`},mute:{name:`Bass Cannon`,what:`Brace long, then sound the lowest and heaviest note`},after:{name:`Treble Cannon`,what:`One note, straight as a spear, fired with hardly a pause`}}},blades:{dawn:`Crystal Blade`,mute:`Hammer`,after:`Test Blade`},edges:{dawn:`An even chain of three`,mute:`Slow, but rings loud in two swings and cools slowly`,after:`A light chain of five that cools fast`},poise:{name:`Resonance`,force:`Resonance dealt`,broken:`Staggered`},surge:`Surge`,traits:{echo:{name:`Double Toll`,what:`Your slam strikes the same spot again one beat later`},quake:{name:`Aftershock`,what:`Your slam makes the enemy ring louder`},stand:{name:`Bracing Iron`,what:`Once per run, you stand a while longer after a killing blow`},ram:{name:`Breach`,what:`Your first hit out of an assault dash does far more damage`},twice:{name:`Second Breath`,what:`You can dodge once more right after a dodge`},gust:{name:`Slingshot`,what:`An assault dash right after a dodge starts at once`},linger:{name:`Long Toll`,what:`A staggered enemy stays frozen longer`},mend:{name:`Rekindled Fire`,what:`Breaking a gambit gives AP back`},steady:{name:`Immovable`,what:`Hits do not interrupt you while you swing your weapon`},wake:{name:`Afterimage`,what:`Your first weapon hit after a dodge does more damage`}},sorties:{raid:{name:`Breakthrough`,what:`Through the streets`},duel:{name:`Duel`,what:`Straight to the fight`}},seeker:`Sphere`,calls:{hunted:`Shift just before the spheres hit`,bound:`You can go no farther. The day breaks off here`,slipped:`Dodge in time or charge a strike to make it ring`,ignite:{mute:`The heart wakes`,after:`Every caged fire is lit`},gambit:{mute:`Three leaps, all or nothing`,after:`It lets loose every last flame`},read:{guns:`It comes on behind its guard. Break it with a charged strike or the cannon`,whirl:`Circle one way only and it will cut you off`,rash:`Rush in and it will hesitate. Dodge when its eyes flash`,coiled:`Hold and wait, and it will strike first`}},losses:{mute:{arms:`its left-arm repeater`,shoulders:`its slam and upswing`,legs:`its charge and stomp`,back:`its sphere volley`,jets:`its leap`,core:`its Hush`},after:{arms:`its left-arm gun`,shoulders:`its homing spheres`,legs:`its sidestep`,back:`its blade wind`,jets:`its dive`,core:`its storm`}},troops:{drone:{name:`Drifting Sphere`},walker:{name:`Sentinel`},turret:{name:`Idol Ballista`},bastion:{name:`Gate Colossus`,what:`The four-legged guard of the inner gate`}},places:[{name:`City of Bells, Outer Court`,order:`Destroy every machine in the outer court`,next:`Go through the open gate into the abandoned street`},{name:`Abandoned Street`,order:`Destroy the idol ballistae on the rooftops`,next:`Advance to the inner gate`},{name:`Inner Gate`,order:`Break past the sentinels and destroy the Gate Colossus`,next:`Enter the plaza of the god`}],arena:`City of Bells, Plaza of the God`,ends:{win:{name:`Victory`,line:`You keep this ending. The day is not over yet`},lose:{name:`Fallen`,line:`This ending is thrown out. The same day begins again`},quit:{name:`Withdrawn`,line:`You never saw the ending. The same day is still waiting`}},tips:{places:[`Break their aim from behind buildings. Shoot down a Drifting Sphere with your guns, and strike a Sentinel with your weapon. Press R to repair when AP runs low.`,`When a red line appears, a bolt is about to fly. A Ballista cannot shoot you behind a building.`,`Jump when the Gate Colossus raises its front feet, and hide behind a building when a red line appears. Once it is staggered, close in and pour it on.`],duel:`Ring the enemy with your guns and spheres, and pour it on once it is staggered. Press Shift to dodge when the red ring closes, and R to repair when AP runs low.`}}),yr=[`blade`,`arms`,`shoulders`,`legs`,`back`,`jets`,`core`],br=[`dawn`,`mute`,`after`];vr.slots.blade,vr.slots.arms,vr.slots.shoulders,vr.slots.legs,vr.slots.back,vr.slots.jets,vr.slots.core,vr.poise.name,vr.poise.force,vr.surge,{...vr.lines.dawn},{...vr.lines.mute},{...vr.lines.after},{...vr.foes.mute},{...vr.foes.after},vr.grades.stock,vr.grades.tuned,vr.grades.custom,vr.grades.proto;let xr={attack:{name:_r(`연격 피해`,`Chain damage`),range:[3,7]},crush:{name:vr.poise.force,range:[3,7]},armor:{name:_r(`장갑`,`Armor`),range:[3,7]},hull:{name:`AP`,range:[3,7]},cannon:{name:_r(`어깨 포 피해`,`Cannon damage`),range:[4,9]},drive:{name:_r(`돌진`,`Drive`),range:[3,7]},output:{name:_r(`모아치기 피해`,`Charge damage`),range:[4,9]},charge:{name:_r(`모으는 시간`,`Charge time`),range:[-4,-9]},cool:{name:_r(`회피 대기`,`Dodge wait`),range:[-4,-9]},boost:{name:_r(`분사 속도`,`Thrust speed`),range:[2,6]},haste:{name:_r(`무기 빠르기`,`Weapon speed`),range:[2,4]},punish:{name:_r(`무너진 적 피해`,`Damage to staggered`),range:[5,12]}};Object.keys(xr),vr.traits,vr.parts;let Sr=Math.PI/180,Cr=1e-6,wr=.42,Tr=.16,Er=1024;function Dr(e){let[t,n,r]=e.rot??[0,0,0],i=new E().setFromEuler(new Xe(t*Sr,n*Sr,r*Sr,`YXZ`)),a=e.at??[0,0,0];return new Be().compose(new D(...a),i,new D(1,1,1))}function Or(e){let t=Math.abs(e.y)>.92?new D(0,0,e.y>0?-1:1):new D(0,1,0),n=new D().crossVectors(t,e).normalize();return[n,new D().crossVectors(e,n)]}let kr=new D(0,1,0),Ar=(e,t)=>e.clone().applyMatrix3(t).normalize().y<-.2?-1:1;function jr(e,t,n){let r={pts:[],nb:[]},i=e.pts.length;for(let a=0;a<i;a++){let o=e.pts[a],s=e.pts[(a+1)%i],c=t.n.dot(o)-t.d,l=t.n.dot(s)-t.d,u=c<=Cr,d=l<=Cr;if(u&&(r.pts.push(o),r.nb.push(e.nb[a])),u!==d){let t=o.clone().lerp(s,c/(c-l));r.pts.push(t),r.nb.push(u?n:e.nb[a])}}return Mr(r)}function Mr(e){let t={pts:[],nb:[]},n=e.pts.length;for(let r=0;r<n;r++){let i=e.pts[r],a=e.pts[(r+1)%n];i.distanceToSquared(a)<1e-9||(t.pts.push(i),t.nb.push(e.nb[r]))}return t}function Nr(e){return e.map((t,n)=>{let[r,i]=Or(t.n),a=t.n.clone().multiplyScalar(t.d),o={pts:[a.clone().addScaledVector(r,-200).addScaledVector(i,-200),a.clone().addScaledVector(r,200).addScaledVector(i,-200),a.clone().addScaledVector(r,200).addScaledVector(i,200),a.clone().addScaledVector(r,-200).addScaledVector(i,200)],nb:[-1,-1,-1,-1]};for(let t=0;t<e.length&&o.pts.length>=3;t++)t!==n&&(o=jr(o,e[t],t));return o.pts.length>=3?o:{pts:[],nb:[]}})}function Pr(e){let t=new D,n=0,r=e[0],i=new D,a=new D;for(let o=1;o+1<e.length;o++){i.subVectors(e[o],r),a.subVectors(e[o+1],r);let s=i.cross(a).length()/2;n+=s,t.addScaledVector(r,s/3).addScaledVector(e[o],s/3).addScaledVector(e[o+1],s/3)}return n>0?t.divideScalar(n):r.clone()}function Fr(e,t,n){let r=new D().subVectors(n,t);return new D().subVectors(e,t).cross(r).length()/Math.max(r.length(),Cr)}function Ir(e,t,n){let r=e.length,i=e.map((i,a)=>{let o=e[(a+1)%r],s=new D().crossVectors(t,new D().subVectors(o,i)).normalize();return{n:s.clone().negate(),d:-s.dot(i)-n}}),a={pts:e.map(e=>e.clone()),nb:e.map((e,t)=>t)};for(let e=0;e<r;e++)if(a=jr(a,i[e],e),a.pts.length<3)return null;return a.pts}let Lr=[[`position`,3],[`normal`,3],[`color`,3],[`aSurf`,4],[`aFace`,3],[`aSeed`,1]],Rr=/* @__PURE__ */ new Map;function zr(e){let t=Rr.get(e);return t||Rr.set(e,t=new vt(e)),t}var Br=class{data=/* @__PURE__ */ new Float64Array(8704);size=0;room(e){let t=this.size*17,n=t+e*17;if(n>this.data.length){let e=new Float64Array(Math.max(n,this.data.length*2));e.set(this.data.subarray(0,t)),this.data=e}return this.size+=e,t}put(e,t,n,r,i,a,o,s,c,l,u,d){let f=this.room(1),{data:p}=this,m=zr(o.color);p[f]=e,p[f+1]=t,p[f+2]=n,p[f+3]=r,p[f+4]=i,p[f+5]=a,p[f+6]=m.r,p[f+7]=m.g,p[f+8]=m.b,p[f+9]=o.metal,p[f+10]=o.rough,p[f+11]=o.glow??0,p[f+12]=o.edge??s,p[f+13]=c,p[f+14]=l,p[f+15]=u,p[f+16]=d}append(e){let{data:t,size:n}=e,r=this.room(n);this.data.set(t.subarray(0,n*17),r)}mirror(e){let t=e.data,n=this.room(e.size),{data:r}=this;for(let i=0;i<e.size;i+=3)for(let e of[i,i+2,i+1]){let i=e*17;for(let e=0;e<17;e++)r[n+e]=t[i+e];r[n]=-r[n],r[n+3]=-r[n+3],r[n+13]=-r[n+13],r[n+16]=-r[n+16],n+=17}}corners(e=0){let t=[];for(let n=e*17;n<this.size*17;n+=17)t.push(this.data[n],this.data[n+1],this.data[n+2]);return t}reseed(e,t,n){for(let r=e*17+16;r<t*17;r+=17)this.data[r]=n(Math.fround(this.data[r]))}static geometry(...e){let t=e.reduce((e,t)=>e+t.size,0),n=new Rt,r=0;for(let[i,a]of Lr){let o=new Float32Array(t*a),s=0;for(let{data:t,size:n}of e)for(let e=r;e<n*17;e+=17)for(let n=0;n<a;n++)o[s++]=t[e+n];n.setAttribute(i,new Dt(o,a)),r+=a}return n.computeBoundingSphere(),n}},j=class e{heap=new Br;faces=0;pieces=0;get vertexCount(){return this.heap.size}corners(e=0){return this.heap.corners(e)}mirrored(){let t=new e;return t.heap.mirror(this.heap),t}append(e){return this.heap.append(e.heap),this}toGeometry(){return Br.geometry(this.heap)}box(e){let[t,n,r]=e.size,[i,a]=e.top??[1,1],[o,s]=e.shift??[0,0],c=(e,c,l)=>c<0?new D(e*t/2,-n/2,l*r/2):new D(e*t*i/2+o,n/2,l*r*a/2+s),l=[];for(let e of[-1,1])for(let t of[-1,1])for(let n of[-1,1])l.push(c(e,t,n));let u=(e,t,n,r)=>{let i=new D().subVectors(t,e).cross(new D().subVectors(n,e)).normalize();return i.dot(r)<0&&i.negate(),{n:i,d:i.dot(e)}},d=[u(c(1,-1,-1),c(1,-1,1),c(1,1,1),new D(1,0,0)),u(c(-1,-1,-1),c(-1,-1,1),c(-1,1,1),new D(-1,0,0)),{n:new D(0,1,0),d:n/2},{n:new D(0,-1,0),d:n/2},u(c(-1,-1,1),c(1,-1,1),c(1,1,1),new D(0,0,1)),u(c(-1,-1,-1),c(1,-1,-1),c(1,1,-1),new D(0,0,-1))];for(let[t,n,r,i]of e.cut??[]){let e=new D(t,n,r).normalize(),a=Math.max(...l.map(t=>e.dot(t)));d.push({n:e,d:a*i})}return this.convex(d,e),this}convex(e,t){let n=Dr(t),r=new T().getNormalMatrix(n),i=this.nextSeed(),a=t.bevel??.05,o=Nr(e),s=e.slice(),c=[];for(let t=0;a>0&&t<e.length;t++){let n=o[t];for(let r=0;r<n.pts.length;r++){let i=n.nb[r];if(i<=t)continue;let o=e[t].n,l=e[i].n;if(o.dot(l)>.985)continue;let u=n.pts[r],d=n.pts[(r+1)%n.pts.length],f=new D().crossVectors(o,new D().subVectors(d,u)).normalize(),p=o.clone().add(l).normalize();s.push({n:p,d:p.dot(u.clone().addScaledVector(f,a))}),c.push([t,i])}}let l=a>0?Nr(s):o,u=/* @__PURE__ */ new Map;for(let n of t.faces??[]){let t=new D(...n.dir).normalize(),r=-1,i=.5;for(let n=0;n<e.length;n++){if(l[n].pts.length<3)continue;let a=e[n].n.dot(t);a>i&&(i=a,r=n)}r>=0&&u.set(r,[...u.get(r)??[],n])}let d=t.omit&&new D(...t.omit).normalize();for(let a=0;a<e.length;a++){let o=l[a];if(o.pts.length<3||d&&e[a].n.dot(d)>.9)continue;let s=u.get(a)?.[0];s?this.carved(o.pts,e[a].n,t.paint,s,n,r,i):this.flat(o.pts,e[a].n,t.paint,n,r,i)}for(let a=0;a<c.length;a++){let o=l[e.length+a];if(o.pts.length<3)continue;let s=o.pts.map(t=>{let n=new D;for(let r of e)Math.abs(r.n.dot(t)-r.d)<1e-4&&n.add(r.n);if(n.lengthSq()<1e-6)for(let t of c[a])n.add(e[t].n);return n.normalize()});this.fan(o.pts,s,t.paint,1,n,r,i)}}flat(e,t,n,r,i,a){let o=Pr(e),s=Math.min(...e.map((t,n)=>Fr(o,t,e[(n+1)%e.length]))),c=s>.504?wr:Tr,l=s>.192?Ir(e,t,c):null;if(!l||l.length!==e.length){this.fan(e,e.map(()=>t),n,0,r,i,a,Tr,!0);return}let u=l.reduce((t,n,r)=>n.distanceToSquared(e[0])<l[t].distanceToSquared(e[0])?r:t,0),d=e=>l[(e+u)%l.length],f=this.slide();for(let o=0;o<e.length;o++)this.quad(e[o],e[(o+1)%e.length],d(o+1),d(o),t,t,t,t,n,0,r,i,a,[0,0,c,c],void 0,kr,f);this.fan(l,l.map(()=>t),n,0,r,i,a,c,c===Tr,f)}carved(e,t,n,r,i,a,o){let s=Ir(e,t,r.inset);if(!s||s.length!==e.length){this.flat(e,t,n,i,a,o);return}let c=r.paint??n,l=t.clone().multiplyScalar(-r.depth),u=s.map(e=>e.clone().add(l)),d=0,f=1/0;for(let t=0;t<s.length;t++){let n=s[t].distanceToSquared(e[0]);n<f&&(f=n,d=t)}let p=(e,t)=>e[(t+d)%e.length],m=e.length;for(let l=0;l<m;l++){let d=e[l],f=e[(l+1)%m],h=p(s,l),g=p(s,l+1);this.quad(d,f,g,h,t,t,t,t,n,0,i,a,o,[0,0,r.inset,r.inset]);let _=p(u,l),v=p(u,l+1),y=new D().subVectors(g,h).cross(t).normalize();r.depth>0?(y.negate(),this.quad(h,g,v,_,y,y,y,y,c,.35,i,a,o,[0,0,0,0])):this.quad(h,g,v,_,y,y,t,t,c,1,i,a,o,[0,0,0,0])}r.slats?this.slats(u,t,r,c,i,a,o):r.then?this.carved(u,t,c,r.then,i,a,o):this.flat(u,t,c,i,a,o)}slats(e,t,n,r,i,a,o){let[s,c]=Or(t),l=n.slatsVertical?s:c,u=Math.min(...e.map(e=>l.dot(e))),d=Math.max(...e.map(e=>l.dot(e))),f=n.slats??1,p=(d-u)/f,m=Math.abs(n.depth)*.85;for(let n=0;n<f;n++){let s=u+p*n,c=s+p*.9,d={pts:e.map(e=>e.clone()),nb:e.map((e,t)=>t)};if(d=jr(d,{n:l.clone().negate(),d:-s},-1),d.pts.length>=3&&(d=jr(d,{n:l,d:c},-1)),d.pts.length<3)continue;let f=d.pts.map(e=>e.clone().addScaledVector(t,m*(l.dot(e)-s)/(c-s))),h=t.clone().multiplyScalar(c-s).addScaledVector(l,-m).normalize();this.flat(f,h,r,i,a,o)}this.flat(e,t,{...r,color:526603,rough:.9,metal:.1},i,a,o)}extrude(e){let t=Dr(e),n=new T().getNormalMatrix(t),r=this.nextSeed(),i=e.bevel??.04,a=e.outline.map(([e,t])=>new ee(e,t));jn.area(a)<0&&(a=a.reverse());let o=a.length,s=t=>(typeof e.thick==`number`?e.thick:e.thick(t.x,t.y))/2,c=a.map((e,t)=>{let n=a[(t+1)%o];return new D(n.y-e.y,e.x-n.x,0).normalize()}),l=a.map((e,t)=>{let n=c[(t+o-1)%o],r=c[t],a=new ee(n.x+r.x,n.y+r.y),s=a.length();if(s<1e-4)return e.clone();a.divideScalar(s);let l=Math.max(a.x*r.x+a.y*r.y,.35);return e.clone().addScaledVector(a,-i/l)}),u=jn.triangulateShape(l,[]),d=e.edgePaint??e.paint;for(let f of[1,-1]){let p=new D(0,0,f),m=l.map((e,t)=>new D(e.x,e.y,f*s(a[t])));for(let[i,a,o]of u){let s=(f>0?[i,a,o]:[i,o,a]).map(e=>m[e]),c=new D().subVectors(s[1],s[0]).cross(new D().subVectors(s[2],s[0]));c.lengthSq()<1e-12||(c.normalize(),c.dot(p)<0&&c.negate(),this.tri(s[0],s[1],s[2],c,c,c,e.paint,0,t,n,r,[.3,.3,.3]))}for(let e=0;e<o;e++){let l=(e+1)%o,u=e=>new D(a[e].x,a[e].y,f*Math.max(s(a[e])-i,0)),h=c[e];f>0?this.quad(u(e),u(l),m[l],m[e],h,h,p,p,d,1,t,n,r,[0,0,0,0]):this.quad(u(l),u(e),m[e],m[l],h,h,p,p,d,1,t,n,r,[0,0,0,0])}}for(let e=0;e<o;e++){let l=(e+1)%o,u=Math.max(s(a[e])-i,0),f=Math.max(s(a[l])-i,0);if(u+f<1e-4)continue;let p=new D(a[e].x,a[e].y,-u),m=new D(a[l].x,a[l].y,-f),h=new D(a[l].x,a[l].y,f),g=new D(a[e].x,a[e].y,u),_=c[e];this.quad(p,m,h,g,_,_,_,_,d,0,t,n,r,[0,0,0,0])}return this}lathe(e){let t=Dr(e),n=new T().getNormalMatrix(t),r=this.nextSeed(),i=e.seg??24,a=Math.max(...e.profile.map(([e])=>e)),o=0;for(let s=0;s+1<e.profile.length;s++){let[c,l]=e.profile[s],[u,d]=e.profile[s+1],f=e.paints?.[s]??e.paint,p=Math.hypot(u-c,d-l);if(p<1e-6)continue;let m=(d-l)/p,h=-(u-c)/p,g=+(p<.09),[_,v]=[o,o+=p];for(let e=0;e<i;e++){let o=e/i*Math.PI*2,s=(e+1)/i*Math.PI*2,p=(e,t,n)=>new D(Math.sin(n)*e,t,Math.cos(n)*e),y=e=>new D(Math.sin(e)*m,h,Math.cos(e)*m),b=Math.abs(h)>.7&&a<3?void 0:[[o*a,_],[s*a,_],[s*a,v],[o*a,v]];this.quad(p(c,l,o),p(c,l,s),p(u,d,s),p(u,d,o),y(o),y(s),y(s),y(o),f,g,t,n,r,[.05,.05,.05,.05],b)}}return this}drum(e){let{radius:t,height:n}=e,r=e.bevel??.05,i=e.dish??0,a=[[0,-n/2+i],[t*.62,-n/2+i],[t*.72,-n/2],[t-r,-n/2],[t,-n/2+r],[t,n/2-r],[t-r,n/2],[t*.72,n/2],[t*.62,n/2-i],[0,n/2-i]],o=e.cap;return this.lathe({...e,profile:a,...o?{paints:{0:o,1:o,7:o,8:o}}:{}})}tube(e){let t=Dr(e),n=new T().getNormalMatrix(t),r=this.nextSeed(),i=e.seg??10,a=e.steps??28,o=e.path.map(e=>new D(...e)),s=e=>{let t=e*(o.length-1),n=Math.min(Math.floor(t),o.length-2),r=t-n,i=o[n],a=o[n+1],s=o[n-1]??i.clone().multiplyScalar(2).sub(a),c=o[n+2]??a.clone().multiplyScalar(2).sub(i),l=(e,t,n,i)=>.5*(2*t+(n-e)*r+(2*e-5*t+4*n-i)*r*r+(3*t-e-3*n+i)*r*r*r);return new D(l(s.x,i.x,a.x,c.x),l(s.y,i.y,a.y,c.y),l(s.z,i.z,a.z,c.z))},c=Array.from({length:a+1},(e,t)=>s(t/a)),l=new D(1,0,0),u=0,d=c.map((t,n)=>{let r=new D().subVectors(c[Math.min(n+1,a)],c[Math.max(n-1,0)]).normalize();Math.abs(l.dot(r))>.95&&(l=new D(0,1,0)),l=l.clone().addScaledVector(r,-l.dot(r)).normalize();let o=new D().crossVectors(r,l);n>0&&(u+=t.distanceTo(c[n-1]));let s=e.rib?e.radius*(Math.floor(u/e.rib)%2==0?1:.82):e.radius;return Array.from({length:i},(e,n)=>{let r=n/i*Math.PI*2,a=l.clone().multiplyScalar(Math.cos(r)).addScaledVector(o,Math.sin(r));return{p:t.clone().addScaledVector(a,s),n:a}})}),f=c.map((e,t)=>t>0?e.distanceTo(c[t-1]):0);for(let e=1;e<f.length;e++)f[e]+=f[e-1];let p=new D().subVectors(c[a],c[0]);for(let o=0;o<a;o++)for(let a=0;a<i;a++){let s=d[o][a],c=d[o][(a+1)%i],l=d[o+1][(a+1)%i],u=d[o+1][a],[m,h]=[a/i*Math.PI*2*e.radius,(a+1)/i*Math.PI*2*e.radius];this.quad(s.p,c.p,l.p,u.p,s.n,c.n,l.n,u.n,e.paint,0,t,n,r,[.05,.05,.05,.05],[[m,f[o]],[h,f[o]],[h,f[o+1]],[m,f[o+1]]],p)}return this}nextSeed(){this.pieces++;let e=Math.sin(this.pieces*127.1+11.7)*43758.5453;return e-Math.floor(e)}slide(){return this.faces=(this.faces+1)%61,this.faces*19.3}fan(e,t,n,r,i,a,o,s=0,c=!1,l=this.slide()){let u=Pr(e),d=t.reduce((e,t)=>e.add(t),new D).normalize(),[f,p]=Or(d),m=Ar(p,a);f.multiplyScalar(m),p.multiplyScalar(m);for(let m=0;m<e.length;m++){let h=e[m],g=e[(m+1)%e.length],_=c?s:Fr(u,h,g)+s;this.vertex(u,d,n,r,i,a,o,f.dot(u)+l,p.dot(u),_),this.vertex(h,t[m],n,r,i,a,o,f.dot(h)+l,p.dot(h),s),this.vertex(g,t[(m+1)%e.length],n,r,i,a,o,f.dot(g)+l,p.dot(g),s)}}quad(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h=kr,g=0){this.tri(e,t,n,i,a,o,c,l,u,d,f,[p[0],p[1],p[2]],m&&[m[0],m[1],m[2]],h,g),this.tri(e,n,r,i,o,s,c,l,u,d,f,[p[0],p[2],p[3]],m&&[m[0],m[2],m[3]],h,g)}tri(e,t,n,r,i,a,o,s,c,l,u,d,f,p=kr,m=0){let h=new D().subVectors(t,e).cross(new D().subVectors(n,e));if(h.lengthSq()<1e-14)return;let g=r.clone().add(i).add(a),[_,v]=Or(g.normalize()),y=h.dot(g)<0,b=Ar(f?p:v,l),x=(e,t)=>{let[n,r]=f?.[t]??[_.dot(e),v.dot(e)];return[n*b+m,r*b]},S=[[e,r,d[0],x(e,0)],[t,i,d[1],x(t,1)],[n,a,d[2],x(n,2)]];y&&S.push(S.splice(1,1)[0]);for(let[e,t,n,[r,i]]of S)this.vertex(e,t,o,s,c,l,u,r,i,n)}tmpP=new D;tmpN=new D;vertex(e,t,n,r,i,a,o,s,c,l){let u=this.tmpP.copy(e).applyMatrix4(i),d=this.tmpN.copy(t).applyMatrix3(a).normalize();this.heap.put(u.x,u.y,u.z,d.x,d.y,d.z,n,r,s,c,l,o)}};let Vr=1e-5,Hr=Math.PI/180;var Ur=class{at;sharp;loop;n;constructor(e,t,n=!1){this.at=e,this.sharp=t,this.loop=n,this.n=e.length}weigh(e,t,n){let{n:r,at:i,loop:a}=this;a&&(e-=Math.floor(e));let o=a?r:r-1,s=0;for(;s<o-1&&e>=i[s+1];)s++;let c=e=>a?i[(e%r+r)%r]+Math.floor(e/r):i[e],[l,u]=[c(s),c(s+1)],d=Math.max(u-l,Vr),f=(e-l)/d,[p,m]=[f*f,f*f*f],[h,g,_,v]=[2*m-3*p+1,3*p-2*m,m-2*p+f,m-p],y=e=>a?(e%r+r)%r:e;if(t[0]=t[1]=y(s),t[2]=t[3]=y(s+1),n[0]=0,n[1]=h,n[2]=g,n[3]=0,this.sharp[y(s)]||!a&&s===0)n[1]-=_,n[2]+=_;else{let e=_*d/(u-c(s-1));t[0]=y(s-1),n[0]-=e,n[2]+=e}if(this.sharp[y(s+1)]||!a&&s+1===r-1)n[1]-=v,n[2]+=v;else{let e=v*d/(c(s+2)-l);t[3]=y(s+2),n[1]-=e,n[3]+=e}}};function Wr(e,t){if(!e)return()=>t;let n=new Ur(e.map(([e])=>e),e.map(e=>!!e[2])),r=[],i=[],[a,o]=[e[0][0],e.at(-1)[0]];return t=>(n.weigh(Math.min(Math.max(t,a),o),r,i),i[0]*e[r[0]][1]+i[1]*e[r[1]][1]+i[2]*e[r[2]][1]+i[3]*e[r[3]][1])}var Gr=class{spot;constructor(e){this.spot=e}place(e,t,n,r){let i=this.spot(e,t,n),a=new Xe().setFromRotationMatrix(new Be().makeBasis(...r(i)),`YXZ`);return{at:[i.p.x,i.p.y,i.p.z],rot:[a.x/Hr,a.y/Hr,a.z/Hr]}}stand(e,t,n=0){return this.place(e,t,n,({n:e,t})=>[new D().crossVectors(e,t),e,t])}hang(e,t,n=0){return this.place(e,t,n,({n:e,t})=>[new D().crossVectors(t,e),t,e])}};function Kr(e){e.sort((e,t)=>e-t);let t=[];for(let n of e)(!t.length||n-t.at(-1).x>Vr)&&t.push({x:n});return t}function qr(e,t){let{stations:n,closed:r=!1,thick:i=0,paint:a,bevel:o=.04}=t,s=Dr(t),c=new T().getNormalMatrix(s),l=e.nextSeed(),u=e.slide(),d=n[0].ring.length;for(let e of n)if(e.ring.length!==d)throw Error(`단면의 마디 수가 다르다: ${e.ring.length}, ${d}`);let f=n.map(e=>{let t=new D(...e.at??[0,e.y??0,0]),n=e.rot&&new E().setFromEuler(new Xe(e.rot[0]*Hr,e.rot[1]*Hr,e.rot[2]*Hr,`YXZ`));return e.ring.map(([e,r])=>{let i=new D(e,0,r);return n&&i.applyQuaternion(n),i.add(t)})}),p=(e,t)=>{let n=e[0].length,r=t?n:n-1,i=Array.from({length:r},(t,r)=>e.reduce((e,t)=>e+t[r].distanceTo(t[(r+1)%n]),0)/e.length+Vr),a=i.reduce((e,t)=>e+t,0),o=0,s=i.map(e=>{let t=o/a;return o+=e,t});return t||s.push(1),[s,a]},[m,h]=p(f,r),[g,_]=p(f[0].map((e,t)=>f.map(e=>e[t])),!1),v=n[0].ring.map(e=>e[2]??0),y=n.map(e=>e.crease??0),b=new Ur(m,v.map(e=>e>0),r),x=new Ur(g,y.map(e=>e>0)),S=Wr(t.lo,0),C=Wr(t.hi,1),w=[],te=[],ne=[],re=[],ie=e=>(b.weigh(e,w,te),f.map(e=>new D().addScaledVector(e[w[0]],te[0]).addScaledVector(e[w[1]],te[1]).addScaledVector(e[w[2]],te[2]).addScaledVector(e[w[3]],te[3]))),ae=(e,t,n)=>(x.weigh(Math.min(Math.max(t,0),1),ne,re),n.set(0,0,0).addScaledVector(e[ne[0]],re[0]).addScaledVector(e[ne[1]],re[1]).addScaledVector(e[ne[2]],re[2]).addScaledVector(e[ne[3]],re[3])),oe=(e,t,n,r)=>{let[i,a]=[r?e-.001:Math.max(e-.001,0),r?e+.001:Math.min(e+.001,1)];return t.forEach((o,s)=>{if(n[s]&&(r||s!==0&&s!==t.length-1))for(let t of r?[o-1,o,o+1]:[o])t>i&&t<=e&&(i=t),t<a&&t>e&&(a=t)}),[i,a]},se=e=>{let[t,n]=oe(e,m,v,r);return{s:e,mid:ie(e),near:ie(t),far:ie(n-(n<1||r?1e-7:0)),lo:S(e),hi:C(e)}},ce=1,le={p:new D,n:new D,s:new D,t:new D},[ue,de]=[new D,new D],fe=(e,t,n={p:new D,n:new D,s:new D,t:new D})=>{let r=Math.min(Math.max(e.lo+(e.hi-e.lo)*t,0),1),[i,a]=oe(r,g,y,!1);return ae(e.mid,r,n.p),n.s.subVectors(ae(e.far,r,ue),ae(e.near,r,de)),n.t.subVectors(ae(e.mid,a-1e-7,ue),ae(e.mid,i,de)),n.n.crossVectors(n.t,n.s),n.n.lengthSq()<1e-20&&n.n.copy(n.p).setY(0),n.n.normalize().multiplyScalar(ce),n.s.normalize(),n.t.normalize(),n};{let e=new D;f.forEach(t=>t.forEach(t=>e.add(t))),e.divideScalar(f.length*d);let n=0;for(let e of[.1,.3,.5,.7,.9]){let i=se(e);for(let e of[.2,.5,.8]){fe(i,e,le);let a=r?f.map((e,t)=>f[t].reduce((e,t)=>e.add(t),new D).divideScalar(d)):null;n+=t.out?le.n.dot(ue.set(...t.out)):le.n.dot(ue.subVectors(le.p,a?ae(a,e,de):de.set(0,le.p.y,0)))}}n<0&&(ce=-1)}let pe=t.hem&&{...t.hem,width:typeof t.hem.width==`number`?[t.hem.width,t.hem.width,t.hem.width,t.hem.width]:t.hem.width},me=(t.marks??[]).map(e=>{let t=Math.min((e.s[1]-e.s[0])*h,(e.t[1]-e.t[0])*_),n=Math.min(e.slope??Math.min(.05,e.depth===`open`?.05:Math.max(Math.abs(e.depth),.02)),t*.3);return{...e,slope:n,ds:n/h,dt:n/_,cs:(e.corner??0)/h,ct:(e.corner??0)/_}}),he=!t.plain,ge=(e,t)=>Math.min(e,t)>1.008?wr:Tr,_e=ge(r?1/0:h,_),ve=r?[]:[0,1],ye=[0,1];!r&&i>0&&ve.push(o/h,1-o/h);let be=({ring:e})=>Math.min(...[0,1].map(t=>{let n=e.map(e=>e[t]);return(Math.max(...n)-Math.min(...n))/2})),[xe,Se]=[n[0],n.at(-1)].map(e=>r?Math.min(o,be(e)*.6):o);(i>0||r)&&ye.push(xe/_,1-Se/_);let Ce=Math.max(o*.7,.002);if(pe){let[e,t,n,r]=pe.width;e&&ve.push(e/h,(e+Ce)/h),t&&ve.push(1-t/h,1-(t+Ce)/h),n&&ye.push(n/_,(n+Ce)/_),r&&ye.push(1-r/_,1-(r+Ce)/_)}he&&_e===.42&&(r||ve.push(_e/h,1-_e/h),ye.push(_e/_,1-_e/_)),m.forEach((e,t)=>{let n=v[t];n&&(r||t!==0&&t!==d-1)&&ve.push(e-n/h,e+n/h)}),g.forEach((e,t)=>{let r=y[t];r&&t>0&&t<n.length-1&&ye.push(e-r/_,e+r/_)});for(let e of[t.lo,t.hi])for(let t of e??[])t[2]&&!m.some((e,n)=>v[n]>0&&Math.abs(e-t[0])<v[n]/h)&&ve.push(t[0]);for(let e of me){ve.push(e.s[0],e.s[0]+e.ds,e.s[1]-e.ds,e.s[1]),ye.push(e.t[0],e.t[0]+e.dt,e.t[1]-e.dt,e.t[1]),e.corner&&(ve.push(e.s[0]+e.cs,e.s[1]-e.cs),ye.push(e.t[0]+e.ct,e.t[1]-e.ct));let t=ge((e.s[1]-e.s[0])*h,(e.t[1]-e.t[0])*_);he&&!e.plain&&e.depth!==`open`&&t===.42&&(ve.push(e.s[0]+t/h,e.s[1]-t/h),ye.push(e.t[0]+t/_,e.t[1]-t/_))}if(r)for(let e=0;e<ve.length;e++)ve[e]-=Math.floor(ve[e]);r&&Kr(ve).length<3&&ve.push(0,1/3,2/3);let we=Kr(ve),Te=Kr(ye.map(e=>Math.min(Math.max(e,0),1))),Ee=(t.bend??11)*Hr,De=(e,t,n,r)=>n.some((n,i)=>r[i]>0&&[n-1,n,n+1].some(n=>n>e+Vr&&n<t-Vr)),Oe=e=>{let t=0;for(let n=2;n<e.length;n++)ue.subVectors(e[n-1],e[n-2]),de.subVectors(e[n],e[n-1]),ue.lengthSq()>1e-12&&de.lengthSq()>1e-12&&(t+=ue.angleTo(de));return t},ke=(e,t,n,r,i)=>{let a=[],o=e.length;for(let s=0;s<(t?o:o-1);s++){let t=e[s].x,c=s+1<o?e[s+1].x:e[0].x+1;if(a.push(t),De(t,c,n,r))continue;let l=Math.max(...i(t,c).map(Oe)),u=Math.max(1,Math.ceil(l/Ee-.05));for(let e=1;e<u;e++)a.push(t+(c-t)*e/u)}return t||a.push(1),a},Ae=(e,t,n)=>Array.from({length:n+1},(r,i)=>e+(t-e)*i/n),je=ke(we,r,m,v,(e,t)=>{let n=Ae(e,t,8).map(e=>({c:ie(e),lo:S(e),hi:C(e)}));return[0,.5,1].map(e=>n.map(({c:t,lo:n,hi:r})=>ae(t,n+(r-n)*e,new D)))}),Me=ke(Te,!1,g,y,(e,t)=>Ae(0,1,r?5:4).map(n=>{let[r,i,a]=[ie(n),S(n),C(n)];return Ae(e,t,8).map(e=>ae(r,i+(a-i)*e,new D))})),Ne=i>0?-i:-1/0,Pe=(e,t)=>{let n=0;if(pe){let[r,i,a,o]=pe.width,s=Math.min(r?(e*h-r)/Ce:1,i?((1-e)*h-i)/Ce:1,a?(t*_-a)/Ce:1,o?((1-t)*_-o)/Ce:1);n=pe.height*(1-Math.min(Math.max(s,0),1))}for(let r of me){let i=Math.min((e-r.s[0])/r.ds,(r.s[1]-e)/r.ds,(t-r.t[0])/r.dt,(r.t[1]-t)/r.dt,1);i>1e-6&&(n-=(r.depth===`open`?r.slope*.8:r.depth)*i)}if(i>0||r){let i=r?0:o-Math.min(e,1-e)*h;n-=Math.min(Math.max(i,xe-t*_,Se-(1-t)*_,0),o)}return Math.max(n,Ne)},Fe=(e,t,n,r=1)=>t>e.s[0]+e.ds*r-Vr&&t<e.s[1]-e.ds*r+Vr&&n>e.t[0]+e.dt*r-Vr&&n<e.t[1]-e.dt*r+Vr,Ie=(e,t)=>{for(let n of me.toReversed())if(n.corner)for(let r of[1,0]){let[i,a]=[n.cs-n.ds*r,n.ct-n.dt*r];if(i<Vr||a<Vr)continue;let o=e>(n.s[0]+n.s[1])/2,s=t>(n.t[0]+n.t[1])/2,c=(o?n.s[1]-n.ds*r-e:e-n.s[0]-n.ds*r)/i,l=(s?n.t[1]-n.dt*r-t:t-n.t[0]-n.dt*r)/a;if(c<-1e-4||l<-1e-4||c+l>=1)continue;let u=(1-c-l)/2;return[e+(o?-1:1)*u*i,t+(s?-1:1)*u*a]}return[e,t]},Le=je.map(se),Re=me.some(e=>e.corner),ze=Le.map(e=>Me.map(t=>{let[n,r]=[e.s,t],i=e;Re&&([n,r]=Ie(e.s,t),n!==e.s&&(i=se(n)));let a=fe(i,r),o=Pe(e.s,t);return{base:a.p,p:a.p.clone().addScaledVector(a.n,o),n:a.n,h:o,u:0,v:0,s:e.s,t}})),Be=Math.floor(je.length/2),Ve=Math.floor(Me.length/2);for(let e=0;e<Me.length;e++){for(let t=Be+1;t<je.length;t++)ze[t][e].u=ze[t-1][e].u+ze[t][e].base.distanceTo(ze[t-1][e].base);for(let t=Be-1;t>=0;t--)ze[t][e].u=ze[t+1][e].u-ze[t][e].base.distanceTo(ze[t+1][e].base)}for(let e of ze){for(let t=Ve+1;t<Me.length;t++)e[t].v=e[t-1].v+e[t].base.distanceTo(e[t-1].base);for(let t=Ve-1;t>=0;t--)e[t].v=e[t+1].v-e[t].base.distanceTo(e[t+1].base)}let He=ze[Be],Ue=Ar(ue.subVectors(He.at(-1).base,He[0].base).normalize(),c),We=ce<0?1:-1,Ge=new D,Ke=new D,qe=new D,Je=new D,Ye=(t,n,r,i,a,o,d)=>{Ge.copy(t).applyMatrix4(s),Ke.copy(n).applyMatrix3(c).normalize(),e.heap.put(Ge.x,Ge.y,Ge.z,Ke.x,Ke.y,Ke.z,r,i,a*Ue*We+u,o*Ue,d,l)},Ze=(e,t,n,r,i)=>{if(qe.subVectors(t.p,e.p).cross(Je.subVectors(n.p,e.p)),!(qe.lengthSq()<1e-13)){qe.dot(Je.copy(e.n).add(t.n).add(n.n))<0&&([t,n]=[n,t]);for(let a of[e,t,n])Ye(a.p,a.n,r,i,a.u,a.v,a.d)}},Qe=(e,t,n,r,i,a,o)=>{o?(Ze(e,t,r,i,a),Ze(t,n,r,i,a)):(Ze(e,t,n,i,a),Ze(e,n,r,i,a))},$e=t.back??{...a,color:2366485,rough:.6},et=r?je.length:je.length-1,tt=!r&&je.some(e=>e>.25&&e<.75),nt=Me.some(e=>e>.25&&e<.75),rt=me.filter(e=>e.depth===`open`),it=(e,t)=>Math.min(Er,...rt.map(n=>Math.hypot(Math.max(n.s[0]-e,e-n.s[1],0)*h,Math.max(n.t[0]-t,t-n.t[1],0)*_))),at=(e,t)=>Er+Math.max(0,Math.min(it(e,t),tt?Math.min(e,1-e)*h:Er,nt?Math.min(t,1-t)*_:Er)),ot=(e,t)=>me.some(n=>n.depth===`open`&&Fe(n,e,t));for(let e=0;e<et;e++){let t=ze[e],n=ze[(e+1)%je.length],i=r&&e===je.length-1?1:0,o=(t[0].s+n[0].s+i)/2-(t[0].s+n[0].s+i>=2),s=i?e=>t[e].u+t[e].base.distanceTo(n[e].base):null;for(let e=0;e+1<Me.length;e++){let c=(Me[e]+Me[e+1])/2;if(ot(o,c))continue;let l=[t[e],n[e],n[e+1],t[e+1]],u=l.map(e=>e.h),d=me.findLast(e=>Fe(e,o,c,0)),f=!d&&pe!==void 0&&Pe(o,c)>1e-4,p=d?.depth!==`open`&&d?.paint?d.paint:f&&pe?.paint?pe.paint:a,b=Math.max(...u)-Math.min(...u)>1e-4,x=De(t[0].s,n[0].s+i,m,v)||De(Me[e],Me[e+1],g,y),S=!he&&!b&&!x&&!d&&!f,C=b||x||!he||(d?d.plain||d.depth===`open`:!1),w=d?ge((d.s[1]-d.s[0])*h,(d.t[1]-d.t[0])*_):_e,ee=(e,t)=>{if(S)return at(t,e.t);if(C||w===.16)return b||x?0:Tr;let[n,i,a,o]=d?[t-d.s[0],d.s[1]-t,e.t-d.t[0],d.t[1]-e.t]:[r?9:t,r?9:1-t,e.t,1-e.t];return Math.max(0,Math.min(n*h,i*h,a*_,o*_,w))},T=null;b&&(T=new D().subVectors(l[2].p,l[0].p).cross(Je.subVectors(l[3].p,l[1].p)).normalize(),qe.subVectors(l[2].base,l[0].base).cross(Je.subVectors(l[3].base,l[1].base)),qe.dot(l[0].n)<0&&T.negate(),T.dot(qe.copy(l[0].n).add(l[1].n).add(l[2].n).add(l[3].n).normalize())<-.2&&T.negate());let te=Math.max(...u),ne=l.map((t,n)=>{let r=t.s+(n===1||n===2?i:0),a=T?t.h>te-1e-4?T.clone().addScaledVector(t.n,.8).normalize():T:t.n;return{p:t.p,n:a,u:s&&(n===1||n===2)?s(n===1?e:e+1):t.u,v:t.v,d:ee(t,r)}}),re=ne.map(e=>e.d),ie=Math.abs(u[1]-u[3])-Math.abs(u[0]-u[2]),ae=S?0:Math.abs(re[1]-re[3])-Math.abs(re[0]-re[2]),oe=Math.abs(ie)>1e-5?ie>0:Math.abs(ae)>1e-5?ae>0:l[0].p.distanceToSquared(l[2].p)>l[1].p.distanceToSquared(l[3].p);Qe(ne[0],ne[1],ne[2],ne[3],p,b?d&&d.depth!==`open`&&d.depth>0?.6:1:+!!x,oe)}}let st=(e,t,n,r)=>({p:e,n:t,u:n,v:r,d:Tr}),ct=e=>e.base.clone().addScaledVector(e.n,-i);if(i>0){let e=pe?.paint??a,[n,s]=[je.length-1,Me.length-1],c=/* @__PURE__ */ new Set([0,n]),l=/* @__PURE__ */ new Set([0,s]),u=me.filter(e=>e.depth===`open`);je.forEach((e,t)=>{u.some(t=>Math.abs(e-t.s[0]-t.ds)<Vr||Math.abs(e-t.s[1]+t.ds)<Vr||t.corner&&(Math.abs(e-t.s[0]-t.cs)<Vr||Math.abs(e-t.s[1]+t.cs)<Vr))&&c.add(t)}),Me.forEach((e,t)=>{u.some(t=>Math.abs(e-t.t[0]-t.dt)<Vr||Math.abs(e-t.t[1]+t.dt)<Vr||t.corner&&(Math.abs(e-t.t[0]-t.ct)<Vr||Math.abs(e-t.t[1]+t.ct)<Vr))&&l.add(t)});for(let[e]of[...t.lo??[],...t.hi??[]]){let t=r?e%1:e;c.add(je.reduce((e,n,r)=>Math.abs(n-t)<Math.abs(je[e]-t)?r:e,0))}let d=Math.min(.05,Math.max(i-o,i*.2)*.6),f=(e,t,n)=>n.some(n=>{let r=ct(n(e)),i=ct(n(t)).sub(r).normalize();for(let a=e+1;a<t;a++)if(ct(n(a)).sub(r).cross(i).length()>d)return!0;return!1}),p=(e,t,n,r)=>{let i=[0];for(let a=1;a<e;a++)(t.has(a)||n(i.at(-1)).angleTo(n(a+1))>.32||f(i.at(-1),a+1,r))&&i.push(a);return i},m=p(je.length,c,e=>ze[e][Ve].n,[0,s].map(e=>t=>ze[t][e])),h=p(Me.length,l,e=>He[e].n,(r?[0,1,2,3].map(e=>e*je.length>>2):[0,n]).map(e=>t=>ze[e][t])),g=(e,t,n)=>{let r=e.findLastIndex(e=>e<=n),[i,a]=[e[r],e[r+1]];return a===void 0?[i,i,0]:[i,a,(t[n]-t[i])/(t[a]-t[i])]},_=(e,t)=>{let[n,r,i]=g(m,je,e%je.length),[a,o,s]=g(h,Me,t),c=(e,t)=>ct(ze[e][t]);return c(n,a).lerp(c(r,a),i).lerp(c(n,o).lerp(c(r,o),i),s)},v=(e,t,n,r,a)=>{let[o,s,c,l]=[e,t,n,r].map(([e,t])=>ze[e%je.length][t]),u=ue.subVectors(l.base,c.base),d=t[0]<je.length?s.u:o.u+o.base.distanceTo(s.base),f=new D().subVectors(s.p,o.p).cross(Je.addVectors(o.n,s.n)).normalize();f.lengthSq()<.5?f.copy(u).addScaledVector(o.n,-u.dot(o.n)).normalize():f.dot(u)<0&&f.negate(),Qe(st(o.p,f,o.u,o.v),st(s.p,f,d,s.v),st(_(...t),f,d,s.v-i),st(_(...e),f,o.u,o.v-i),a,0,!1)};for(let t=0;t<s;t++)r||(v([0,t],[0,t+1],[1,t],[0,t],e),v([n,t],[n,t+1],[n-1,t],[n,t],e));for(let t=0;t<et;t++)v([t,0],[t+1,0],[t,1],[t,0],e),v([t,s],[t+1,s],[t,s-1],[t,s],e);for(let e of u){let t=(e,t)=>e.reduce((n,r,i)=>Math.abs(r-t)<Math.abs(e[n]-t)?i:n,0),[n,r,i,o]=[t(je,e.s[0]+e.ds),t(je,e.s[1]-e.ds),t(Me,e.t[0]+e.dt),t(Me,e.t[1]-e.dt)],s=e.paint??a;for(let e=i;e<o;e++)v([n,e],[n,e+1],[n,e],[r,e],s),v([r,e],[r,e+1],[r,e],[n,e],s);for(let e=n;e<r;e++)v([e,i],[e+1,i],[e,i],[e,o],s),v([e,o],[e+1,o],[e,o],[e,i],s)}let y=(e,t=e.u)=>st(ct(e),e.n.clone().negate(),t,e.v),b=r?m.length:m.length-1;for(let e=0;e<b;e++)for(let t=0;t+1<h.length;t++){let[n,i]=[m[e],m[(e+1)%m.length]],a=r&&e===m.length-1?1:0;if(ot((je[n]+je[i]+a)/2%1,(Me[h[t]]+Me[h[t+1]])/2))continue;let[o,s,c,l]=[ze[n][h[t]],ze[i][h[t]],ze[i][h[t+1]],ze[n][h[t+1]]];Qe(y(o),y(s,a?o.u+o.base.distanceTo(s.base):s.u),y(c,a?l.u+l.base.distanceTo(c.base):c.u),y(l),$e,0,!1)}}else r&&(t.caps??[!0,!0]).forEach((e,t)=>{if(e===!1)return;let n=e===!0?a:e,r=t?Me.length-1:0,i=ze.map(e=>e[r]),o=i.reduce((e,t)=>e.add(t.p),new D).divideScalar(i.length),s=new D;i.forEach((e,t)=>s.add(qe.subVectors(e.p,o).cross(Je.subVectors(i[(t+1)%i.length].p,o)))),s.normalize();let c=ue.subVectors(o,ze[Be][Ve].base),l=e=>ze.reduce((t,n)=>t.add(n[e].base),new D).divideScalar(i.length),u=de.subVectors(l(t?r-1:1),l(r));(u.lengthSq()>1e-10?s.dot(u)>0:s.dot(c)<0)&&s.negate();let d=new D().subVectors(i[0].p,o).normalize(),f=new D().crossVectors(s,d),p=i.map(e=>new ee(ue.subVectors(e.p,o).dot(d),ue.dot(f)));for(let[e,t,r]of jn.triangulateShape(p,[]))Ze(...[e,t,r].map(e=>st(i[e].p,s,p[e].x,p[e].y)),n,0)});return new Gr((e,t,n=0)=>{let r=fe(se(e),t);return r.p.addScaledVector(r.n,Pe(e,t)+n).applyMatrix4(s),r.n.applyMatrix3(c).normalize(),r.s.transformDirection(s),r.t.transformDirection(s).addScaledVector(r.n,-r.n.dot(r.t)).normalize(),r})}function M(e,t,n,r,{pow:i=2,n:a=7,sharp:o={}}={}){return Array.from({length:a},(s,c)=>{let l=(e+(t-e)*c/(a-1))*Hr,[u,d]=[Math.sin(l),Math.cos(l)],f=e=>Math.sign(e)*Math.abs(e)**(2/i);return o[c]?[f(u)*n,f(d)*r,o[c]]:[f(u)*n,f(d)*r]})}let N=(e,t,n=2,r=12)=>M(-180,180-360/r,e,t,{pow:n,n:r}),Jr=(e,t=.05)=>e.map(([e,n])=>[e,n,t]),Yr=(e,t,n=t,r=0,i=0)=>e.map(e=>e[2]?[e[0]*t+r,e[1]*n+i,e[2]]:[e[0]*t+r,e[1]*n+i]);function Xr(e,t,n){let{path:r,width:i,height:a,paint:o,loop:s=!1}=n,c=Math.min(n.slope??a*.8,i*.45),l=e.nextSeed(),u=e.slide(),d=r.map(([e,n])=>t.spot(e,n,-.01)),f=d.length,p=s?f:f-1,m=Array.from({length:p},(e,t)=>new D().subVectors(d[(t+1)%f].p,d[t].p).normalize()),h=0,g=d.map((e,t)=>{let n=m[s?(t+p-1)%p:Math.max(t-1,0)],r=m[s?t%p:Math.min(t,p-1)],o=new D().crossVectors(e.n,n.clone().add(r)).normalize(),l=1/Math.max(Math.abs(new D().crossVectors(e.n,r).normalize().dot(o)),.4);t>0&&(h+=e.p.distanceTo(d[t-1].p));let u=(t,n)=>e.p.clone().addScaledVector(o,t*l).addScaledVector(e.n,n),f=i/2;return{o:e,side:o,run:h,line:[u(-f,0),u(-f+c,a),u(f-c,a),u(f,0)]}});for(let t=0;t<p;t++){let[n,r]=[g[t],g[(t+1)%f]],a=t+1<f?r.run:n.run+n.o.p.distanceTo(r.o.p);for(let t=0;t<3;t++){let s=t===1?0:t===0?-1:1,c=(e,t)=>e.o.n.clone().multiplyScalar(s?t?1.2:.7:1).addScaledVector(e.side,s).normalize(),d=[[n,t,s===1],[r,t,s===1],[r,t+1,s===-1],[n,t+1,s===-1]],[f,p,m]=[n.line[t],r.line[t],r.line[t+1]],h=new D().subVectors(p,f).cross(new D().subVectors(m,f)).dot(n.o.n.clone().addScaledVector(n.side,s))<0;for(let t of h?[0,2,1,0,3,2]:[0,1,2,0,2,3]){let[r,f,p]=d[t],[m,h]=[r.line[f],c(r,p)];e.heap.put(m.x,m.y,m.z,h.x,h.y,h.z,o,+!!s,(f-1.5)*i*.5+u,r===n?n.run:a,Tr,l)}}}}let P={ivory:{color:14864294,metal:.12,rough:.44},bronze:{color:11043136,metal:.92,rough:.36},trim:{color:14265944,metal:.95,rough:.26},gold:{color:15780988,metal:.97,rough:.2},dark:{color:2434860,metal:.8,rough:.48},pit:{color:1314829,metal:0,rough:.8,glow:.012},iron:{color:5000786,metal:.9,rough:.4},rod:{color:10260348,metal:1,rough:.16},amber:{color:16753212,metal:0,rough:.4,glow:5},heart:{color:8257487,metal:0,rough:.2,glow:9},vein:{color:5828797,metal:0,rough:.3,glow:3},crystal:{color:9428214,metal:.1,rough:.06,glow:1}},F={stone:{color:9210500,metal:0,rough:.86},stoneDark:{color:5592143,metal:0,rough:.9},stoneWarm:{color:10129276,metal:0,rough:.86},brass:{color:10779967,metal:.92,rough:.42},bronze:{color:7032364,metal:.9,rough:.5},verdigris:{color:5081720,metal:.2,rough:.74},iron:{color:3814961,metal:.8,rough:.56},dark:{color:1381135,metal:.3,rough:.8},lamp:{color:16754756,metal:0,rough:.4,glow:9},window:{color:16751160,metal:0,rough:.4,glow:3}},I=Math.PI/180;var L=class e{s;m;q;constructor(e,t,n=[0,0,0]){this.s=e,this.q=new E().setFromEuler(new Xe(n[0]*I,n[1]*I,n[2]*I,`YXZ`)),this.m=new Be().compose(new D(...t),this.q,new D(1,1,1))}at(e){let t=new D(...e).applyMatrix4(this.m);return[t.x,t.y,t.z]}rot(e=[0,0,0]){let t=this.q.clone().multiply(new E().setFromEuler(new Xe(e[0]*I,e[1]*I,e[2]*I,`YXZ`))),n=new Xe().setFromQuaternion(t,`YXZ`);return[n.x/I,n.y/I,n.z/I]}back(e){let t=new D(...e).applyMatrix4(this.m.clone().invert());return[t.x,t.y,t.z]}undo(e){let t=this.q.clone().invert().multiply(new E().setFromEuler(new Xe(e[0]*I,e[1]*I,e[2]*I,`YXZ`))),n=new Xe().setFromQuaternion(t,`YXZ`);return[n.x/I,n.y/I,n.z/I]}box(e,t,n,r={}){return this.s.box({bevel:Math.min(...e)*.12,...r,size:e,paint:n,at:this.at(t),rot:this.rot(r.rot)}),this}lathe(e,t,n,r={}){return this.s.lathe({seg:24,...r,profile:t,paint:n,at:this.at(e),rot:this.rot(r.rot)}),this}tube(e,t,n,r={}){return this.s.tube({steps:24,seg:10,...r,path:e.map(e=>this.at(e)),radius:t,paint:n}),this}extrude(e,t,n,r,i={}){return this.s.extrude({bevel:t*.2,...i,outline:e,thick:t,paint:r,at:this.at(n),rot:this.rot(i.rot)}),this}shell(e){return qr(this.s,{...e,at:this.at(e.at??[0,0,0]),rot:this.rot(e.rot)})}ribbon(e,t){return Xr(this.s,e,t),this}sub(t,n=[0,0,0]){return new e(this.s,this.at(t),this.rot(n))}onto({at:t,rot:n}){return new e(this.s,t,n)}toward(t,n,r=0){let[i,a]=[new D(...this.at(t)),new D(...this.at(n))],o=new Xe().setFromQuaternion(new E().setFromUnitVectors(new D(0,1,0),a.sub(i).normalize()).multiply(new E().setFromAxisAngle(new D(0,1,0),r*I)),`YXZ`);return new e(this.s,[i.x,i.y,i.z],[o.x/I,o.y/I,o.z/I])}stud(e,t=.06,n=P.gold){return this.lathe(e,[[t,0],[t,t*.35],[t*.62,t*.8],[0,t*.95]],n,{rot:[90,0,0],seg:8})}studs(e,t,n,r=.06,i=P.gold){for(let a=0;a<n;a++){let o=n>1?a/(n-1):.5;this.stud([e[0]+(t[0]-e[0])*o,e[1]+(t[1]-e[1])*o,e[2]+(t[2]-e[2])*o],r,i)}return this}steps(e,t,n,r,i=.12,a=.06,o=.8){return r.forEach((r,s)=>{let[c,l]=[e-i*2*s,t-i*2*s];if(c<=.03||l<=.03)return;let u=a*(s+1)*2;this.box([c,l,u],n,r,{bevel:Math.min(a*.45,c*.2),cut:[[1,1,0,o],[-1,1,0,o],[1,-1,0,o],[-1,-1,0,o]]})}),this}fret(e,t,n,r,i=P.gold,a=.05,o=.05){let s=e/r,[c,l,u]=[n[0]-e/2,n[1]-t/2,n[2]],d=(e,t,n,r)=>void this.box([n,r,o*2],[e,t,u],i,{bevel:o*.35});for(let e=0;e<r;e++){let n=c+s*e,i=e%2==1,o=e=>l+t*(i?1-e:e);d(n+s*.12,o(.5),a,t),d(n+s*.46,o(1),s*.68+a,a),d(n+s*.8,o(.62),a,t*.76),d(n+s*.63,o(.24),s*.34+a,a),d(n+s*.46,o(.42),a,t*.36+a),e+1<r&&d(n+s*1,o(1),s*.4,a)}return this}gear(t,n,r,i,a,o=0,s=[0,0,0],c=a){let l=new e(this.s,this.at(t),this.rot(s)),u=i/2,d=Math.min(i*.2,(n-r)*.2);l.lathe([0,0,0],[[r,-u+d],[r+d,-u],[n-d,-u],[n,-u+d],[n,u-d],[n-d,u],[r+d,u],[r,u-d],[r,-u+d]],a,{rot:[90,0,0],seg:Math.max(28,Math.min(o*2,72))});let f=Math.PI*2*n/Math.max(o,1)*.5,p=Math.min(f*.9,n*.2);for(let e=0;e<o;e++){let t=e/o*Math.PI*2;l.box([f,p*1.3,i*.86],[Math.sin(t)*(n+p*.35),Math.cos(t)*(n+p*.35),0],c,{rot:[0,0,-t/I],top:[.66,.9],bevel:f>.3?Math.min(f,p)*.12:0})}return this}gem(e,t,n,r,i=[0,0,0],a=6){return this.lathe(e,[[0,-n*.5],[t*.72,-n*.26],[t,n*.02],[t*.62,n*.34],[0,n*.5]],r,{rot:i,seg:a})}};function Zr(e,t){let n=new j;t(new L(n,[0,0,0])),e.append(n).append(n.mirrored())}function Qr(e,t,n,{span:r=118,pow:i=2.2,crease:a=.06,near:o=26,n:s=4,dz:c=0}={}){return Yr([...M(-r,-o,e,t,{n:s,pow:i}),[0,t+n,a],...M(o,r,e,t,{n:s,pow:i})],1,1,0,c)}function $r(e,t,n,r,i,{pow:a=2.3,near:o=16,n:s=4,crease:c=.06}={}){return[...M(e,90-o,n,r,{n:s,pow:a}),[n+i,0,c],...M(90+o,t,n,r,{n:s,pow:a})]}function ei(e,t,n,r,i,a,{flare:o=1.12,paint:s=P.ivory,trim:c=P.trim,back:l=P.dark,point:u=.12,marks:d,keel:f=.08,span:p=62,hem:m=[.1,.1,.13,.1],thick:h=.12,plain:g}={}){let _=e=>Qr(r*e,i*e,f,{span:p,near:18,n:3,dz:-i});return e.sub(t,n).shell({thick:h,paint:s,back:l,bevel:.045,marks:d,plain:g,stations:[{y:-a,ring:_(o)},{y:-a*.5,ring:_((1+o)/2-.02)},{y:0,ring:_(1)}],lo:[[0,u],[.5,0,1],[1,u]],hem:{width:m,height:.055,paint:c}})}function ti(e,t,n,r,i,{body:a,lip:o,fire:s}={body:P.bronze,lip:P.trim,fire:P.amber}){let c=e.sub(t,n);if(c.lathe([0,0,0],[[0,-i*.3],[r*.28,-i*.32],[r*.32,-i*.46],[r*.5,-i*.34],[r*.7,-i*.4],[r*.8,-i*.92],[r*.9,-i*.98],[r*1,-i*.92],[r*.98,-i*.4],[r*1.12,-i*.34],[r*1.12,-i*.08],[r*.7,i*.12],[0,i*.14]],a,{seg:Math.max(16,Math.round(16+r*14)),paints:{0:o,1:o,2:s,3:s,4:P.dark,5:o,6:o,9:o}}),!(r<.26))for(let e=0;e<8;e++){let t=e/8*Math.PI*2,[n,s]=[Math.sin(t),Math.cos(t)];c.box([r*.05,i*.34,r*.4],[n*r*.54,-i*.58,s*r*.54],P.iron,{rot:[0,e/8*360,0],bevel:0}),c.box([r*.66,i*.52,r*.1],[n*r*1.03,-i*.82,s*r*1.03],e%2?a:o,{rot:[-7,e/8*360,0],top:[.8,1],cut:[[1,-1,0,.84],[-1,-1,0,.84]],bevel:r>.4?r*.03:0})}}function ni(e,t,n){let r=new D(t[0]-e[0],t[1]-e[1],t[2]-e[2]).normalize(),i=new D(...n);i.addScaledVector(r,-i.dot(r)).normalize();let a=new Xe().setFromRotationMatrix(new Be().makeBasis(new D().crossVectors(r,i),r,i),`YXZ`);return[a.x/I,a.y/I,a.z/I]}function ri(e,t,n,r,i,a={}){let o=t.length;return e.shell({bend:13,bevel:.05,...a.closed||typeof i==`function`?{}:{out:i},...a,paint:r,stations:t.map((e,r)=>({at:e,rot:ni(t[Math.max(r-1,0)],t[Math.min(r+1,o-1)],typeof i==`function`?i(r):i),ring:n(r/(o-1),r)}))})}let ii={iron:P.iron,rod:P.rod,trim:P.trim,cast:P.bronze,dark:P.dark},ai=(e,t)=>Math.hypot(t[0]-e[0],t[1]-e[1],t[2]-e[2]),oi=e=>Math.max(10,Math.min(44,Math.round(14+e*16)));function R(e,t,n,r=P.trim,i=0){let a=e.sub(t,[0,i,0]);n>.065&&a.lathe([0,0,0],[[n*1.35,-n*.3],[n*1.35,n*.12],[n,n*.12]],r,{seg:10}),a.lathe([0,0,0],[[n*1.12,-n*.1],[n,n*.6],[n*.78,n*.82],[0,n*.82]],r,{seg:6})}function si(e,t,n,r,i,a=P.trim,o=0,s=360){for(let c=0;c<r;c++){let l=o+s*c/(s===360?r:Math.max(r-1,1));R(e,[t[0]+Math.sin(l*Math.PI/180)*n,t[1],t[2]+Math.cos(l*Math.PI/180)*n],i,a,l)}}function ci(e,t,n,r,i=ii,{barrel:a=.5,studs:o=6,crown:s=1.18}={}){let c=e.sub(t,[0,0,-90]),[l,u]=[r/2,r/2*a],d=oi(n),f=n>=.28;f?c.lathe([0,0,0],[[n*.8,-u],[n*.92,-u+.04],[n*.92,-u*.5],[n*.84,-u*.46],[n*.84,-u*.36],[n*.92,-u*.32],[n*.92,u*.32],[n*.84,u*.36],[n*.84,u*.46],[n*.92,u*.5],[n*.92,u-.04],[n*.8,u]],i.iron,{seg:d}):c.lathe([0,0,0],[[n*.8,-u],[n*.92,-u+.03],[n*.92,u-.03],[n*.8,u]],i.iron,{seg:d});for(let e of[-1,1]){let t=c.sub([0,e*u,0],e>0?[0,0,0]:[180,0,0]),r=l-u;t.lathe([0,0,0],[[n*.66,-.02],[n*.66,r*.5]],i.rod,{seg:d}),f?t.lathe([0,0,0],[[n*.7,r*.42],[n*s,r*.42],[n*s,r*.72],[n*(s-.1),r*.84],[n*.62,r*.84],[n*.56,r*.74],[n*.34,r*.74],[n*.3,r],[0,r*1.04]],i.cast,{seg:d,paints:{2:i.trim,5:i.dark,6:i.dark,7:i.trim,8:i.trim}}):t.lathe([0,0,0],[[n*.7,r*.42],[n*s,r*.42],[n*s,r*.8],[n*.66,r*.88],[n*.5,r*.74],[0,r*.74]],i.cast,{seg:d,paints:{2:i.trim,4:i.dark}}),o&&si(t,[0,r*.84,0],n*(s+.52)*.5,o,n*.09,i.trim)}}function li(e,t,n,r,i,a=ii,{foot:o=1.1,rot:s=[0,0,0],holes:c=!0,paint:l=a.cast}={}){let u=[];for(let e=0;e<=14;e++){let t=(-105+210*e/14)*(Math.PI/180);u.push([Math.sin(t)*n,Math.cos(t)*n])}u.push([n*o*.78,-r*.62],[n*o,-r*.9],[n*o,-r],[-n*o,-r],[-n*o,-r*.9],[-n*o*.78,-r*.62]);let d=e.sub(t,s);if(d.extrude(u,i,[0,0,0],l,{rot:[0,90,0],bevel:Math.min(.06,i*.25),edgePaint:a.trim}),c&&r>n*1.9)for(let e of[-1,1])d.lathe([e*i*.5,-r*.66,0],[[n*.3,.02],[n*.42,.02],[n*.42,.05],[n*.3,.05],[n*.24,-.04],[0,-.04]],a.trim,{rot:[0,0,-e*90],seg:14,paints:{4:a.dark,5:a.dark}})}function ui(e,t,n,r,i=ii,a=.58){let o=ai(t,n),s=e.toward(t,n),c=o*a,l=oi(r),u=r>=.13;u?s.lathe([0,0,0],[[r*.5,-r*.2],[r*.9,0],[r,r*.16],[r,c*.2],[r*1.12,c*.22],[r*1.12,c*.27],[r,c*.29],[r,c-r*.7],[r*1.2,c-r*.62],[r*1.2,c-r*.1],[r*1.05,c],[r*.6,c],[r*.6,c+r*.2],[r*.46,c+r*.2]],i.iron,{seg:l,paints:{3:i.trim,4:i.trim,5:i.trim,7:i.trim,8:i.trim,9:i.trim,11:i.cast,12:i.cast}}):s.lathe([0,0,0],[[r*.5,-r*.2],[r,r*.1],[r,c-r*.7],[r*1.2,c-r*.62],[r*1.2,c-r*.1],[r*.56,c+r*.1]],i.iron,{seg:l,paints:{2:i.trim,3:i.trim,4:i.trim}}),s.lathe([0,0,0],[[r*.46,c],[r*.46,o]],i.rod,{seg:Math.max(10,l-6)}),u&&s.tube([[0,c*.12,r*.9],[0,c*.12,r*1.36],[0,c*.5,r*1.42],[0,c*.86,r*1.36],[0,c*.86,r*.9]],r*.15,i.trim,{seg:6,steps:12});for(let[e,t]of[[0,1],[o,.86]])s.lathe([0,e,0],[[r*.3,-r*.62*t],[r*.78*t,-r*.62*t],[r*.86*t,-r*.5*t],[r*.86*t,r*.5*t],[r*.78*t,r*.62*t],[r*.3,r*.62*t],[0,r*.5*t]],i.cast,{rot:[0,0,90],seg:u?14:10,paints:{5:i.rod}})}function di(e,t,n,r,i,a,o=P.iron){let s=ai(t,n),c=e.toward(t,n),l=Math.round(a*8),u=Array.from({length:l+1},(e,t)=>{let n=t/l*a*Math.PI*2;return[Math.sin(n)*r,i+(s-i*2)*t/l,Math.cos(n)*r]});c.tube(u,i,o,{seg:6,steps:l*2})}function fi(e,t,n,r,i,a,o=P.dark,s=oi(r)){let c=ai(t,n),l=e.toward(t,n),u=c/a*.42,d=[];for(let e=0;e<=a*2;e++){let t=e/(a*2);d.push([r+(i-r)*t-(e%2?0:u),c*t])}l.lathe([0,0,0],d,o,{seg:s})}function pi(e,t,n,r=ii,{paint:i=r.dark,rib:a=0,ends:o=2,steps:s=15}={}){e.tube(t,n,i,{rib:a,seg:n>.16?12:9,steps:a?36:s});let c=[[t[0],t[1]],[t.at(-1),t.at(-2)]];for(let[t,i]of c.slice(0,o)){let a=e.toward(t,i);a.lathe([0,0,0],[[0,-n*.4],[n*1.5,-n*.4],[n*1.5,n*.5],[n*1.3,n*.6]],r.trim,{seg:6}),a.lathe([0,0,0],[[n*1.3,n*.5],[n*1.3,n*1.7],[n*1.12,n*1.9],[n*.9,n*1.9]],r.cast,{seg:12})}}function mi(e,t,n,r,i=ii,{rollers:a=18,studs:o=12,deep:s=.26}={}){let c=e.sub(t),l=Math.max(oi(n),32),u=r/2,d=Math.min(s,n*.4);for(let e of[-1,1]){let t=c.sub([0,0,0],e>0?[0,0,0]:[180,0,0]);t.lathe([0,0,0],[[n-d,u*.28],[n*.97,u*.28],[n,u*.4],[n,u*.86],[n*.97,u],[n-d*.62,u],[n-d*.7,u*.82],[n-d,u*.82]],i.cast,{seg:l,paints:{1:i.trim,3:i.trim}}),o&&si(t,[0,u,0],n-d*.3,o,Math.min(d*.17,.07),i.trim,e>0?0:180/o)}for(let e=0;e<a;e++){let t=e/a*Math.PI*2;c.lathe([Math.sin(t)*(n-d*.4),0,Math.cos(t)*(n-d*.4)],[[d*.24,-u*.3],[d*.24,u*.3]],i.rod,{seg:8})}}function hi(e,t,n,r,i,a,o,s,c=1){let l=e.sub(t),u=(r-1)*i+a;l.shell({closed:!0,plain:!0,paint:s,caps:[!1,!1],bevel:.02,stations:[{y:0,ring:Yr(n,.72)},{y:u,ring:Yr(n,.72*c)}],bend:18});for(let e=0;e<r;e++){let t=1+(c-1)*e/Math.max(r-1,1);l.shell({closed:!0,plain:!0,paint:o,bevel:a*.25,stations:[{y:e*i,ring:Yr(n,t)},{y:e*i+a,ring:Yr(n,t)}],bend:14})}}function gi(e,t,n,r,i,a=ii,{rot:o=[0,0,0],hub:s=.3,spokes:c=5,rim:l=.2,paint:u=a.cast,tooth:d=u}={}){let f=e.sub(t,o),p=r/2,m=Math.PI*2/i,h=Math.min(n*m*.72,n*.2),g=n-h,[_,v]=[g*Math.cos(.3*m)-h*.1,n*Math.cos(.17*m)],y=2*g*Math.sin(.3*m);for(let e=0;e<i;e++){let t=e*m,i=(_+v)/2;f.box([y,v-_,r],[Math.sin(t)*i,Math.cos(t)*i,0],d,{rot:[0,0,-t*180/Math.PI],top:[2*n*Math.sin(.17*m)/y,1],bevel:0,omit:[0,-1,0]})}let b=g-n*l,x=oi(n);for(let e of[1,-1])f.lathe([0,0,0],[[g,0],[g,p-.004],[b,p-.004],[b,p*.4]],u,{rot:[e*90,0,0],seg:x,paints:{0:d,2:a.trim}});if(c){f.lathe([0,0,0],[[b,p*.4],[b-.02,p*.4],[b-.02,-p*.4],[b,-p*.4]],u,{rot:[90,0,0],seg:x});for(let e=0;e<c;e++){let t=e/c*360;f.box([n*.2,b-n*s*.6,r*.6],[Math.sin(t*Math.PI/180)*(b+n*s*.6)*.5,Math.cos(t*Math.PI/180)*(b+n*s*.6)*.5,0],u,{rot:[0,0,-t],top:[1.35,1],bevel:.03})}}else for(let e of[1,-1])f.lathe([0,0,0],[[b,p*.4],[n*s,p*.4]],u,{rot:[e*90,0,0],seg:x});for(let e of[1,-1])f.lathe([0,0,0],[[n*s,0],[n*s,p*1.05],[n*s*.86,p*1.25],[n*s*.5,p*1.25],[n*s*.42,p*1.05],[0,p*1.05]],a.trim,{rot:[e*90,0,0],seg:oi(n*s),paints:{4:a.dark,5:a.iron}})}function _i(e,t,n,r,i,a,o,s,{roll:c=0,pow:l=3.4,marks:u}={}){let d=e.toward(t,n,c),f=ai(t,n);return d.shell({closed:!0,plain:!0,bevel:Math.min(r,i,a,o)*.16,paint:s,marks:u,bend:14,stations:[{y:0,ring:N(r/2,i/2,l,12)},{y:f*.5,ring:N((r+a)*.265,(i+o)*.265,l,12)},{y:f,ring:N(a/2,o/2,l,12)}]})}let vi=[90,0,0],yi=[180,0,0];function bi(e,t,n,r,i,a=0,o={}){return ri(e.sub([0,0,0],[0,t,0]),n.map(([e,t])=>[0,t,e]),(e,t)=>[-1,-.68,-.34,0,.34,.68,1].map(e=>{let i=n[t][0],o=e*r[t]*I,s=[Math.sin(o)*i,(Math.cos(o)-1)*i+a*(1-Math.abs(e))**1.9];return a&&!e?[...s,.05]:s}),i,[0,0,1],{thick:.12,...o})}let xi=new T;function Si(e,t,n,{closed:r=!0,hard:i=[],folds:a=[],paints:o={},strips:s={},caps:c=[!1,!1],out:l}={}){let{s:u}=e,[d,f]=[u.nextSeed(),u.slide()],p=t.map(t=>t.map(t=>new D(...e.at(t)))),m=p[0].length,h=r?m:m-1,g=p.length-1,_=p.flat().reduce((e,t)=>e.add(t),new D).divideScalar(m*p.length),v=p.slice(1).map((e,t)=>Array.from({length:h},(n,r)=>new D().subVectors(e[(r+1)%m],p[t][r]).cross(new D().subVectors(e[r],p[t][(r+1)%m])))),y=l&&new D(...e.at(l)).sub(new D(...e.at([0,0,0]))),b=v.reduce((e,t,n)=>e+t.reduce((e,t,r)=>e+t.dot(y??new D().subVectors(p[n][r],_)),0),0)<0?-1:1,x=(e,t,n,o)=>{let s=new D,[c,l]=[n===e?e-1:e+1,o===t?t-1:t+1],u=a.includes(n)||c<0||c>=g?[e]:[e,c],d=i.includes(o%m)||!r&&(l<0||l>=h)?[t]:[t,(l+h)%h];for(let e of u)for(let t of d)s.add(v[e][t]);return(s.lengthSq()>1e-14?s:s.copy(v[e][t])).normalize().multiplyScalar(b)},S=p[Math.floor(p.length/2)],C=[0],w=[0];for(let e=0;e<h;e++)C.push(C[e]+S[e].distanceTo(S[(e+1)%m]));for(let e=0;e<g;e++)w.push(w[e]+p[e][0].distanceTo(p[e+1][0]));let ee=Ar(new D().subVectors(p[g][0],p[0][0]).normalize(),xi),T=(e,t,n,r,i)=>u.heap.put(e.x,e.y,e.z,t.x,t.y,t.z,n,0,r*ee+f,i*ee,.05,d),te=(e,t)=>{let[n,r,i]=e,a=new D().subVectors(r[0],n[0]).cross(new D().subVectors(i[0],n[0]));if(!(a.lengthSq()<1e-13))for(let[e,o,s,c]of a.dot(new D().add(n[1]).add(r[1]).add(i[1]))<0?[n,i,r]:[n,r,i])T(e,o,t,s,c)};for(let e=0;e<g;e++)for(let t=0;t<h;t++){let r=(n,r)=>[p[n][r%m],x(e,t,n,r),C[r],w[n]],[i,a,c,l]=[r(e,t),r(e,t+1),r(e+1,t+1),r(e+1,t)],u=o[e]??s[t]??n;te([i,a,c],u),te([i,c,l],u)}c.forEach((e,t)=>{if(!e)return;let[r,i]=t?[p[g],p[g-1]]:[p[0],p[1]],a=e=>e.reduce((e,t)=>e.add(t),new D).divideScalar(m),o=a(r),s=a(r).sub(a(i)).normalize();r.forEach((e,t)=>te([[o,s,0,0],[e,s,C[t],.1],[r[(t+1)%m],s,C[t+1],.1]],n))})}let Ci=(e,t)=>{let n=e.length-1,r=Math.min(Math.max(t,0),1)*n,i=Math.min(Math.floor(r),n-1),a=r-i,[o,s]=[e[i],e[i+1]],[c,l]=[e[i-1]??2*o-s,e[i+2]??2*s-o];return .5*(2*o+(s-c)*a+(2*c-5*o+4*s-l)*a*a+(3*o-c-3*s+l)*a**3)};function wi(e,t,n,r,{seg:i=9,steps:a=(t.length-1)*2,pow:o=2,squash:s=[1,1],caps:c=[!1,!1],mouth:l}={}){let[u,d,f]=[0,1,2].map(e=>t.map(t=>t[e])),p=e=>new D(Ci(u,e),Ci(d,e),Ci(f,e)),m=Array.from({length:a+1},(e,t)=>p(t/a)),h=e=>Math.sign(e)*Math.abs(e)**(2/o),g=new D(0,0,1),_=new D,v=m.map((e,t)=>{let n=new D().subVectors(m[Math.min(t+1,a)],m[Math.max(t-1,0)]).normalize();return t&&g.applyQuaternion(new E().setFromUnitVectors(_,n)),_=n,g=g.addScaledVector(_,-g.dot(_)).normalize(),{o:e,way:_.clone(),z:g.clone(),x:new D().crossVectors(_,g)}}),y=({o:e,way:t,z:n,x:r},a,o=()=>0)=>Array.from({length:i},(c,l)=>{let u=l/i*Math.PI*2,d=e.clone().addScaledVector(r,h(Math.sin(u))*a*s[0]).addScaledVector(n,h(Math.cos(u))*a*s[1]).addScaledVector(t,o(u));return[d.x,d.y,d.z]}),b=v.map((e,t)=>y(e,Ci(n,t/a)));if(!l)return Si(e,b,r,{caps:c});let{wall:x,deep:S,lip:C,slant:[w,ee]=[0,0]}=l,T=v[a],te=n.at(-1),ne=e=>t=>w*(Math.cos(t-ee*I)-1)/2-e;b[a]=y(T,te,ne(x*.35)),b.push(y(T,te-x*.35,ne(0)),y(T,te-x,ne(x*.2)),y(T,(te-x)*.94,()=>-S),y(T,0,()=>-S)),Si(e,b,r,{caps:[c[0],!1],folds:[a,a+1,a+2,a+3],paints:{[a]:C,[a+1]:C,[a+2]:P.pit,[a+3]:P.pit}})}function Ti(e,t,n,r,{seg:i=24,folds:a,paints:o}={}){Si(e.sub(t),n.map(([e,t])=>Array.from({length:i},(n,r)=>[Math.sin(r/i*Math.PI*2)*e,t,Math.cos(r/i*Math.PI*2)*e])),r,{folds:a,paints:o})}function Ei(e,t,n,r,i,a,o=a,s=24){let[c,l]=[i/2,Math.min(i*.26,(r-n)*.5)];e.lathe([0,t,0],[[n,-c],[r-l,-c],[r,-c+l],[r,c-l],[r-l,c],[n,c]],a,{seg:s,paints:{1:o,3:o}})}function Di(e,t,n,r,i,a,o,s,c=[],l=28){let u=e.sub([0,t,0]),d=Math.PI*2*r/a*.52,f=d*.72;u.lathe([0,0,0],[[n,-i*.36],[n+.03,-i/2],[r-.02,-i/2],[r,-i*.4],[r,i*.4],[r-.02,i/2],[n+.03,i/2],[n,i*.36],[n,-i*.36]],o,{seg:l,paints:{0:s,6:s}});for(let e=0;e<a;e++){let t=c.includes(e)?.3:1;u.sub([0,0,0],[0,e*360/a,0]).box([d,f*t+.06,i*.84],[0,0,r+f*t/2-.03],s,{rot:[90,0,0],top:t<1?[.9,1]:[.58,.88],bevel:0,omit:[0,-1,0]})}}function Oi(e,t,n,r,i,a,o=44){let s=Math.round(r*9);e.tube(Array.from({length:s+1},(e,i)=>{let[a,o]=[i/s*r*Math.PI*2,t+(n-t)*i/s];return[Math.sin(a)*o,0,Math.cos(a)*o]}),i,a,{seg:5,steps:o})}function ki(e,t,[n,r],i,a,o,{pow:s=3,thick:c=.13,lugs:l=[28,152],seg:u=20}={}){let d=e.sub(t),[f,p]=[i/2,.045],m=e=>Math.sign(e)*Math.abs(e)**(2/s),h=(e,t)=>Array.from({length:u},(i,a)=>{let o=(a+.5)/u*Math.PI*2;return[m(Math.sin(o))*(n+t),e,m(Math.cos(o))*(r+t)]});Si(d,[h(-f,-c),h(-f,-p),h(-f+p,0),h(-f*.62,0),h(-f*.58,-.035),h(f*.58,-.035),h(f*.62,0),h(f-p,0),h(f,-p),h(f,-c),h(-f,-c)],a,{folds:[0,1,2,3,4,5,6,7,8,9,10],paints:{0:o.trim,1:o.trim,2:o.trim,6:o.trim,7:o.trim,8:o.trim,9:o.dark}});for(let e of l){let t=d.sub([m(Math.sin(e*I))*n,0,m(Math.cos(e*I))*r],[0,e,0]);for(let e of[-.12,.12])t.box([.14,i*1.12,.3],[e,0,.1],o.cast,{bevel:0,omit:[0,0,-1]});let a=t.sub([0,0,.15],[0,0,-90]);a.lathe([0,0,0],[[.055,-.26],[.055,.26]],o.rod,{seg:8});for(let e of[0,180])R(a.sub([0,0,0],[e,0,0]),[0,.2,0],.085,o.trim)}}function Ai(e,t){let n=e.map(e=>new D(...e)),r=n.slice(1).map((e,t)=>e.distanceTo(n[t])),i=r.reduce((e,t)=>e+t,0);return Array.from({length:t},(e,a)=>{let o=i*a/Math.max(t-1,1),s=0;for(;s<r.length-1&&o>r[s];)o-=r[s++];let c=new D().subVectors(n[s+1],n[s]).normalize(),l=n[s].clone().addScaledVector(c,o);return[[l.x,l.y,l.z],[l.x+c.x,l.y+c.y,l.z+c.z]]})}function ji(e,t){let n=new L(e,[2.94,4.6,0]),r=n.sub([0,0,0],[0,0,-10]);r.lathe([0,0,0],[[0,.02],[.3,.02],[.62,-.06],[.78,-.06],[.84,0],[.84,.08],[.76,.14],[.6,.14],[.6,.24],[.46,.24],[.4,.17],[0,.17]],t.cast,{seg:26,paints:{0:t.dark,1:t.dark,3:t.trim,4:t.trim,5:t.trim,7:t.iron,9:t.iron,10:t.dark}}),si(r,[0,.14,0],.69,6,.06),Ni(n,[[-1.64,-1.68,-1],[-1.5,-1.5,-1.3],[-1,-.72,-1.36],[-.36,-.06,-1.02],[0,.06,-.5]],t)}function Mi(e,t){let n=new L(e,[-2.82,4.24,.42],[0,0,12]),[r,i]=[12,.98],a=(e,t)=>Array.from({length:r+1},(n,a)=>{let o=(160+a/r*146)*I;return[Math.sin(o)*(i+e),t,Math.cos(o)*(i+e)]}),o=[a(0,-.1),a(.2,-.13),a(.26,-.07),a(.26,.05),a(.2,.11),a(0,.11),a(0,-.1)];Si(n,o[0].map((e,t)=>o.slice(0,6).map(e=>e[t])),t.cast,{hard:[0,1,2,3,4,5],caps:[!0,!0],strips:{1:t.trim,3:t.trim}});for(let e=0;e<6;e++){let r=(173+e*24)*I;R(n,[Math.sin(r)*(i+.1),.11,Math.cos(r)*(i+.1)],.055,t.trim)}Ni(new L(e,[-2.82,4.24,.42]),[[1.52,-1.32,-1.42],[1.38,-1.14,-1.72],[.9,-.5,-1.86],[.2,-.06,-1.5],[-.12,0,-1.02]],t)}function Ni(e,t,n){wi(e,t,[.26,.26,.2,.18,.2],n.iron,{seg:10,steps:8,pow:3,caps:[!0,!0]}),e.toward(t[0],t[1]).lathe([0,0,0],[[.22,.02],[.36,.06],[.36,.26],[.22,.32]],n.cast,{seg:16,paints:{1:n.trim}})}let Pi=[{y:.8,x:.22,z:-.1,rx:1.24,rz:1.16},{y:2.04,x:.22,z:-.1,rx:1.2,rz:1.16}];function Fi(e,t,n=P.iron,r=Pi){for(let{y:i,x:a,z:o,rx:s,rz:c}of r){ki(e,[t+a,i,o],[s,c],.36,P.bronze,ii,{lugs:[22,158]});let[r,l]=[Math.min(a+s-.1,1.1),1.6];e.box([l-r,.42,Math.min(c,.9)],[t+(r+l)/2,i,0],n,{bevel:.05})}}function Ii(e,t){wi(e,[[-.98,-1.06,.1],[-1.1,-.62,.02],[-1,0,0]],[.34,.28,.34],t.iron,{seg:10,steps:5,pow:3,squash:[.75,1.15],caps:[!0,!1]}),e.lathe([-.58,0,0],[[.32,0],[.44,.04],[.44,.24],[.36,.3],[.36,.44]],t.iron,{rot:[0,0,90],seg:20,paints:{1:t.trim}})}let Li=[1.95,-6.4,.1],Ri=[2.05,-6.1,.1],zi=[2.3,6.2,-.5],Bi={small:.42,deep:.4,big:1.16},Vi=e=>e<4?[e,1]:[4,Math.ceil(e/4)];function Hi(e,t){let[n,r]=Vi(e),i=t%n-(n-1)/2,a=Math.floor(t/n)-(r-1)/2;return[zi[0]+i*(n<4?Bi.big:Bi.small),zi[1],zi[2]-a*Bi.deep]}let Ui={axis:[-2.55,5.1,-.6],reach:6.6},Wi={axis:[-2.9,5.9,-1.6],reach:5.2},z={hull:{color:8270882,metal:.92,rough:.42},worn:{color:9717036,metal:.92,rough:.46},under:{color:3938835,metal:.9,rough:.5},rim:{color:10244656,metal:.95,rough:.34},frame:{color:1577746,metal:.7,rough:.54,edge:0},iron:{color:2631210,metal:.88,rough:.46,edge:0},rod:{color:9732718,metal:1,rough:.2},shaft:{color:6181191,metal:1,rough:.28,edge:0},pit:{color:920330,metal:.3,rough:.8,glow:.012},skull:{color:15126440,metal:.56,rough:.5},bone:{color:6707794,metal:.58,rough:.56,edge:0},soot:{color:2760475,metal:.72,rough:.6,edge:0},ash:{color:4600618,metal:.82,rough:.5,edge:0},hot:{color:5642761,metal:1,rough:.95,glow:1.5},flesh:{color:8132368,metal:.1,rough:.62,glow:.16},clot:{color:3936781,metal:.3,rough:.6,glow:.05},fire:{color:6165765,metal:1,rough:.9,glow:15},core:{color:7607562,metal:1,rough:.9,glow:13},eye:{color:7608330,metal:1,rough:.9,glow:22},ember:{color:13125658,metal:1,rough:.9,glow:12}},Gi={head:z.rim,seat:z.under},Ki={iron:z.iron,rod:z.shaft,trim:z.iron,cast:z.under,dark:z.frame},qi={iron:z.iron,rod:z.iron,trim:z.iron,cast:z.frame,dark:z.frame},B={hull:{color:11684398,metal:.8,rough:.36},under:{color:6039579,metal:.9,rough:.42},rim:P.trim,frame:P.dark,iron:P.iron,rod:z.rod},Ji={head:B.rim,seat:B.under},Yi={iron:B.iron,rod:B.rod,trim:B.rim,cast:B.under,dark:B.frame},Xi={shell:{color:9401168,metal:.9,rough:.44},under:{color:4864298,metal:.88,rough:.5},rim:{color:11572060,metal:.95,rough:.32},eye:{color:16730652,metal:0,rough:.3,glow:14},ember:{color:16738858,metal:0,rough:.4,glow:3.5},hot:{color:16738858,metal:0,rough:.4,glow:1.6}},V={silver:{color:5222044,metal:.45,rough:.4},indigo:{color:2317397,metal:.6,rough:.44},deep:{color:2764080,metal:.8,rough:.48},pale:{color:13950678,metal:.85,rough:.26},copper:{color:13870418,metal:.95,rough:.28},shade:{color:4430218,metal:.45,rough:.44},steel:{color:12568255,metal:.88,rough:.28},mask:{color:15261638,metal:.1,rough:.46}},Zi={eye:{color:11902207,metal:0,rough:.3,glow:18},heart:{color:10123519,metal:0,rough:.3,glow:11},core:{color:12429567,metal:0,rough:.3,glow:5},line:{color:10915071,metal:0,rough:.3,glow:3.4}},Qi={color:16747060,metal:0,rough:.5,glow:.9},$i={silver:{color:5017474,metal:.5,rough:.5},indigo:{color:2050629,metal:.5,rough:.52},deep:{color:1317916,metal:.7,rough:.52},pale:{color:12371648,metal:.88,rough:.28},copper:{color:3503980,metal:.5,rough:.5},shade:{color:4489076,metal:.5,rough:.54},steel:{color:10660518,metal:.84,rough:.34},trim:{color:9675934,metal:.86,rough:.34},iron:{color:3555906,metal:.9,rough:.42}},ea=[[V.silver,$i.silver],[V.indigo,$i.indigo],[V.deep,$i.deep],[V.pale,$i.pale],[V.copper,$i.copper],[V.shade,$i.shade],[V.steel,$i.steel],[Qi,{...Zi.heart,glow:.9}],[P.ivory,$i.silver],[P.bronze,$i.indigo],[P.gold,$i.trim],[P.trim,$i.trim],[P.dark,$i.deep],[P.iron,$i.iron],[P.heart,Zi.eye],[P.amber,Zi.core],[P.vein,Zi.line]];B.hull,z.hull,B.under,z.under,B.rim,z.rim,P.ivory,z.hull,P.bronze,z.under,B.frame,z.frame,B.iron,z.iron;let ta=[[P.ivory,{color:3105454,metal:.2,rough:.34}],[P.bronze,{color:1914214,metal:.6,rough:.4}],[P.crystal,{color:5211903,metal:.1,rough:.06,glow:1}]],na={color:15249484,metal:.62,rough:.3},ra={color:16774880,metal:.05,rough:.22},ia={color:16309394,metal:.92,rough:.18},aa={color:1970194,metal:.82,rough:.26},oa={color:11558970,metal:.95,rough:.28},sa={color:1449520,metal:.8,rough:.24},ca=[[P.ivory,na],[P.bronze,ra],[P.trim,ia],[B.hull,na],[B.under,ra],[V.silver,na],[V.shade,na],[V.steel,na],[V.indigo,ra],[V.pale,ra],[V.copper,ia],[z.hull,aa],[z.worn,aa],[z.soot,aa],[z.under,oa],[z.rim,oa],[z.skull,oa],[z.bone,z.hull],[z.ash,z.hull],[z.iron,z.under],[$i.silver,sa],[$i.shade,sa],[$i.copper,$i.trim],[$i.indigo,$i.steel]],la={plain:[],regained:ta,relic:ca},H=V.copper,ua={iron:V.deep,rod:V.pale,trim:H,cast:V.indigo,dark:P.dark},da=(e,t,n,r=.018,i=V.pale)=>{e.toward(t,n).lathe([0,0,0],[[r,0],[r,Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2])]],i,{seg:4})},fa=(e,t,n,r,i)=>ri(e,t,(e,t)=>{let[r,i]=n[t];return[[-r,0,.01],[-r*.5,i*.72],[0,i,.01],[r*.5,i*.72],[r,0,.01],[r*.5,-i*.72],[0,-i,.01],[-r*.5,-i*.72]]},r,i,{closed:!0,plain:!0,bevel:.01,bend:13}),pa=(e,t)=>{e.lathe(t,[[.03,-.1],[.06,-.08],[.06,.06],[.03,.1],[0,.1]],H,{seg:7})};function ma(){let e=new j,t=new L(e,[Li[0],-3,Li[2]]),n=(e,t)=>$r(-58,238,e,t,.05,{n:5,near:14,pow:2.1}),r=t.shell({thick:.1,paint:V.indigo,back:P.dark,bevel:.04,bend:12,stations:[{y:.42,ring:n(.38,.42)},{y:.8,ring:n(.48,.54)},{y:1.3,ring:n(.68,.74)},{y:1.85,ring:n(.78,.84)},{y:2.4,ring:n(.68,.74)},{y:2.8,ring:n(.44,.5)}],hem:{width:[.08,.08,.1,.08],height:.04,paint:H}}),i=(e,t)=>Array.from({length:9},(n,r)=>{let i=r/8;return[.56+.06*Math.sin(i*Math.PI),e+(t-e)*i]});for(let[e,n,a,o,s]of[[.3,.84,.18,.045,H],[.33,.81,.11,.05,P.dark],[.37,.77,.04,.056,P.vein]])t.ribbon(r,{path:i(e,n),width:a,height:o,paint:s});t.lathe([0,0,0],[[.3,.4],[.38,.8],[.58,1.3],[.67,1.85],[.56,2.4],[.34,2.8]],P.dark,{seg:14});let a=t.sub([0,0,0],yi);a.lathe([0,0,0],[[.36,-.5],[.48,-.46],[.52,-.38],[.52,-.24],[.44,-.18],[.42,-.06],[.34,-.04],[.32,-.3]],V.silver,{seg:22,paints:{1:H,3:H,6:P.dark}}),a.lathe([0,0,0],[[0,-3.3],[.06,-3.26],[.1,-3.14],[.06,-3.04],[.3,-2.98],[.46,-2.9],[.46,-2.78],[.36,-2.7]],V.silver,{seg:18,paints:{0:H,1:H,2:H,5:H}});let o=(e,t)=>{let n=e=>-2.5+(t+2.5)*e;bi(a,e,[[.66,n(0)],[.86,n(.16)],[.88,n(.34)],[.76,n(.54)],[.64,n(.74)],[.6,n(.9)],[.64,n(1)]],[30,42,46,46,42,32,20],V.silver,.08,{thick:.07,back:V.deep,bevel:.03,bend:11,lo:[[0,.1],[.5,0,1],[1,.1]],hi:[[0,.62],[.2,.8],[.5,1,1],[.8,.8],[1,.62]],hem:{width:.06,height:.035,paint:H}})};o(146,1.3),o(30,.35),Fi(t.sub([0,-.3,0]),-Li[0],V.deep,[{y:.8,x:.1,z:-.2,rx:.46,rz:.74},{y:2.04,x:.15,z:-.42,rx:.68,rz:1.18}]);let s=new j;return ha(new L(s,[0,0,0],yi),-(Li[1]- -3)),{still:e,moving:s}}function ha(e,t){e.lathe([0,0,0],[[.2,-1.1],[.2,-.3],[.26,-.25],[.26,-.14],[.14,-.08]],V.pale,{seg:14,paints:{2:H}});for(let n of[-1,1])fa(e,[[0,-.7,.12*n],[0,-.1,.26*n],[0,.7,.45*n],[0,1.6,.52*n],[0,2.5,.42*n],[0,t,.24*n]],[[.1,.17],[.12,.2],[.13,.22],[.12,.2],[.09,.16],[.03,.05]],V.silver,[1,0,0]),e.box([.3,.26,.2],[0,2.62,.4*n],H,{bevel:.035});e.lathe([0,0,0],[[.045,-.1],[.045,2.7]],P.vein,{seg:6});for(let[t,n,r]of[[.6,.18,.42],[1.6,.16,.5],[2.62,.14,.38]]){e.lathe([0,t,0],[[.07,-.05],[n,-.05],[n+.03,0],[n,.05],[.07,.05]],H,{seg:12});for(let n of[-1,1])e.box([.06,.06,r-.12],[0,t,n*(r+.12)/2],V.pale,{bevel:0})}e.lathe([0,0,0],[[.06,2.66],[.1,2.8],[.04,3.2],[0,3.24]],P.heart,{seg:6})}let ga=[0,.02,-1.01],_a=(e,t)=>(e-3)*.14-(3-t)*.17;function va(){let e=new j;ji(e,ii);let t=new L(e,zi);t.lathe([.64,0,.36],[[.46,-1.56],[.34,-1.48],[.3,-1.3]],V.deep,{seg:16}),ri(t,[[-.96,-1.06,.02],[-.5,-1.27,.02],[.1,-1.4,.04],[.7,-1.36,.06],[1.24,-1.16,.08]],(e,t)=>N([.3,.5,.58,.56,.38][t],[.05,.11,.15,.13,.06][t],2.4,12),V.indigo,[0,1,0],{closed:!0,plain:!0,bend:16,hem:{width:[0,0,.09,.09],height:.03,paint:H}});for(let e=0;e<16;e++){let n=Hi(16,e),r=Math.floor(e/4),[i,a]=[n[0]-zi[0],n[2]-zi[2]],o=[.1+i*.82,-1.24+.1*Math.abs(i-.2),.04+a*.66],s=[i,_a(e%4,r),a],c=Math.hypot(s[0]-o[0],s[1]-o[1],s[2]-o[2]);t.toward(o,s).lathe([0,0,0],[[.05,-.06],[.1,.1],[.1,c-.12],[.145,c-.03],[.145,c],[.1,c],[.09,c-.2],[0,c-.2]],r%2?V.indigo:V.silver,{seg:9,paints:{0:H,3:H,4:H,5:P.dark,6:P.dark}})}let n=(e,t)=>$r(26,200,e,t,.1,{n:4,near:14}),r=t.shell({thick:.09,paint:V.silver,back:V.deep,bevel:.035,bend:11,stations:[{at:[.6,-1.88,.12],rot:[0,0,-14],ring:n(.94,.94)},{at:[.58,-1.3,.04],rot:[0,0,-8],ring:n(1,1.02)},{at:[.52,-.74,-.06],ring:n(.92,1.02)},{at:[.44,-.3,-.12],ring:n(.84,1)}],hi:[[0,.06],[.24,.24],[.44,.5],[.62,.84],[.74,1,1],[.86,.8],[1,.62]],hem:{width:[.07,.07,.1,.07],height:.04,paint:H}});for(let e of[.44,.5,.56]){let[n,i]=[t.back(t.onto(r.stand(e,.08)).at([0,.05,0])),t.back(t.onto(r.stand(e+.1,.62)).at([0,.06,0]))];da(t,n,i);for(let e of[n,i])t.lathe(e,[[0,-.05],[.045,-.02],[.045,.02],[0,.05]],H,{seg:6})}for(let e of[.02,.84])wi(t,[[e,-1.1,-.5],[e,-.5,-.98],[e,.02,-1.01]],[.075,.055,.055],V.deep,{seg:7,steps:5}),t.lathe([e,.02,-1.01],[[.06,-.06],[.12,-.05],[.12,.05],[.06,.06]],H,{rot:[0,0,-90],seg:10});return ui(t,[.43,-1.1,-.72],[.43,-.2,-1.24],.07,ua),{still:e,moving:ya()}}function ya(){let e=new j,t=new L(e,[0,0,0]);t.lathe([0,0,0],[[0,-.8],[.055,-.8],[.055,.96],[0,.96]],V.deep,{rot:[0,0,-90],seg:8}),t.box([.08,.32,.1],[.43,-.1,-.12],V.deep,{rot:[50,0,0],bevel:0});for(let e=0;e<4;e++){let n=(e-1.5)*.42,r=t=>_a(e,t)+.085-ga[1];fa(t,[[n,-.02,-.04],[n,r(3)+.05,.2],[n,r(3),.45],[n,r(2),.81],[n,r(1),1.21],[n,r(0),1.61],[n,r(0)-.13,1.9]],[[.05,.05],[.1,.055],[.18,.06],[.195,.065],[.19,.06],[.16,.055],[.03,.025]],V.silver,[0,1,0]),wi(t,[[n,.03,0],[n,r(3)+.12,.3],[n,r(2)+.07,.81],[n,r(0)+.06,1.55]],[.065,.045,.035,.015],H,{seg:6,steps:5})}return e}function ba(){let e=new j;Mi(e,ii);let t=new L(e,Ui.axis);Ii(t,ua),t.lathe([-.42,0,0],[[.17,0],[.17,.15],[.33,.15],[.33,.18]],ua.iron,{rot:[0,0,90],seg:16,paints:{0:V.pale}});let n=(e,t,n,r,i)=>Array.from({length:19},(a,o)=>{let s=(r+(i-r)*o/18)*I;return[t+Math.sin(s)*e,n+Math.cos(s)*e]});t.extrude([...n(1.22,0,0,-196,26),...n(1.05,.25,.06,8,-178)],.12,[-.98,0,0],V.silver,{rot:[0,-90,0],bevel:.035,edgePaint:H}),t.lathe([-1,0,0],[[0,-.02],[.4,-.02],[.4,.06],[.3,.12],[.18,.14],[.12,.28],[0,.3]],V.indigo,{rot:[0,0,90],seg:18,paints:{0:V.deep,2:H,4:H,5:H}});for(let e of[-150,-122,-94,-66])da(t,[-1,Math.cos(e*I)*.36,-Math.sin(e*I)*-.36],[-1,Math.cos(e*I)*.98,Math.sin(e*I)*.98],.022);let r=new j,i=new L(r,[0,0,0],vi);Ti(i,[0,0,0],[[0,-1.12],[.08,-1.1],[.12,-.98],[.08,-.88],[.26,-.8],[.42,-.5],[.47,-.06],[.44,.4],[.35,.9],[.31,1.3],[.36,1.36],[.36,1.48],[.28,1.52],[.26,1.2]],V.indigo,{seg:20,folds:[3,9,10,11,12],paints:{0:H,1:H,2:H,9:H,11:H,12:P.dark}}),Di(i,-.7,.2,.36,.1,14,H,H,[],18);for(let e of[90,270])bi(i,e,[[.4,-.86],[.55,-.42],[.56,.1],[.5,.8],[.48,1.5],[.56,2.2],[.74,2.8],[1.02,3.36]],[34,50,54,52,44,33,22,9],V.silver,.07,{thick:.07,back:V.deep,bevel:.03,bend:11,lo:[[0,.09],[.5,0,1],[1,.09]],hi:[[0,.8],[.25,.9],[.5,1,1],[.75,.9],[1,.8]],hem:{width:.06,height:.035,paint:H}});i.lathe([0,2.46,-.2],[[.04,-.66],[.06,-.62],[.045,0],[.06,.62],[.04,.66]],H,{rot:[0,0,-90],seg:8});for(let e=0;e<7;e++){let t=(e-3)/3;da(i,[t*.2,.92-.12*Math.abs(t),-.36+.06*Math.abs(t)],[t*.46,2.46,-.25]),e%2==0&&pa(i,[t*.46,2.5,-.27])}i.lathe([0,0,.5],[[.05,-.3],[.085,-.26],[.085,1.7],[.11,1.72],[.11,1.86],[.05,1.88]],V.deep,{seg:10,paints:{3:H}});for(let e of[.3,1.36])i.box([.14,.1,.26],[0,e,.42],H,{bevel:.02});let a=new j,o=new L(a,[0,0,0],vi),[s,c]=[1.7600000000000002,Ui.reach];o.lathe([0,0,0],[[.1,s],[.19,s+.06],[.19,2.5],[.25,2.54],[.25,2.7],[.15,2.78]],V.pale,{seg:14,paints:{3:H}}),o.lathe([0,0,.5],[[.045,s],[.045,3.1],[0,3.1]],V.pale,{seg:7}),o.box([.12,.12,.5],[0,3.02,.3],H,{bevel:.025});for(let e of[-1,1])fa(o,[[.1*e,2.56,0],[.3*e,2.9,0],[.4*e,3.6,0],[.34*e,4.6,0],[.28*e,5.6,0],[.42*e,c,0]],[[.09,.14],[.11,.19],[.11,.22],[.09,.19],[.07,.14],[.012,.02]],V.silver,[0,0,1]),o.box([.18,.24,.3],[.315*e,5,0],H,{bevel:.03});o.lathe([0,0,0],[[.09,2.7],[.13,3.2],[.12,4.4],[.07,5.8],[0,6.36]],P.crystal,{seg:6}),o.lathe([0,0,0],[[.14,2.66],[.18,2.9],[.1,3.2]],P.heart,{seg:8});for(let[e,t]of[[3.5,.4],[4.4,.35]])Ei(o,e,.13,.2,.1,H,H,12),o.box([t*2,.07,.07],[0,e,0],V.pale,{bevel:0});return{pedestal:e,breech:r,barrel:a}}let xa=-3.3;function Sa(){let e=new j,t=new L(e,[Li[0],xa,Li[2]]),n=t.sub([0,0,0],yi),r=-Li[0];n.lathe([0,0,0],[[.3,-.62],[.8,-.66],[.9,-.6],[.98,-.42],[.98,-.3],[.84,-.26]],P.ivory,{seg:30,paints:{0:P.iron,1:P.trim,4:P.trim}}),n.lathe([0,0,0],[[.84,-.04],[.98,0],[1.03,.08],[1.03,.26],[.97,.34],[.86,.32],[.8,.1]],P.ivory,{seg:30,paints:{0:P.trim,1:P.trim,3:P.trim,4:P.trim,5:P.dark}});for(let e=0;e<9;e++)n.sub([0,0,0],[0,e*40,0]).box([.15,.4,.1],[0,-.16,.93],P.bronze,{rot:[0,0,-28],bevel:0});t.shell({closed:!0,plain:!0,paint:P.iron,bevel:.05,bend:24,stations:[{y:.6,ring:N(.6,.66,4,12)},{y:2.5,ring:N(.56,.62,4,12)}]});let i=t.sub([.62,1.56,0],[0,0,-90]);i.lathe([0,0,0],[[0,-.1],[.84,-.1],[.86,.02],[.8,.1],[.74,.04],[0,.02]],P.bronze,{seg:30,paints:{3:P.dark,4:P.dark}}),Oi(i.sub([0,.13,0]),.2,.69,4,.045,P.rod,60),Di(i,.27,.7,.85,.2,22,P.ivory,P.trim,[],28);for(let e=0;e<3;e++)i.sub([0,.27,0],[0,e*120+20,0]).box([.16,.1,.54],[0,0,.45],P.ivory,{bevel:0,top:[.7,1]});i.lathe([0,0,0],[[.24,.16],[.24,.36],[.17,.42],[.09,.42],[.09,.5],[0,.52]],P.trim,{seg:16});let a=t.sub([.06,3.06,0]);a.lathe([0,0,0],[[.3,-.8],[.56,-.5],[.64,0],[.56,.5],[.3,.78]],P.amber,{seg:14});for(let e of[0,180]){a.sub([0,0,0],[0,e+90,0]).shell({thick:.12,plain:!0,paint:P.ivory,back:P.dark,bevel:.045,bend:12,hem:{width:[.09,.09,0,0],height:.045,paint:P.trim},stations:[[.44,-.84],[.7,-.52],[.82,0],[.71,.5],[.42,.82]].map(([e,t])=>({y:t,ring:$r(8,172,e,e,.03,{pow:2})}))});for(let t of[-.34,.34])a.sub([0,0,0],[0,e,0]).box([.12,.13,.4],[.8,t,0],P.bronze,{bevel:0,omit:[-1,0,0]})}a.lathe([0,0,0],[[.52,.7],[.52,.84],[.38,.9],[.38,1],[.26,1],[.24,.94],[0,.94]],P.bronze,{seg:22,paints:{1:P.trim,3:P.trim,4:P.dark,5:P.dark}}),pi(t,[[-.1,3.7,-.5],[-.3,3.5,-.86],[-.42,2.9,-.9],[-.36,2.4,-.6]],.12,void 0,{paint:P.bronze,steps:10});let o=ri(t,[[0,.5,1.03],[0,1.1,.94],[0,1.9,.9],[0,2.6,.98],[0,3.2,1.02],[0,3.86,.8]],(e,t)=>Qr([.94,.8,.72,.8,.74,.4][t],[.6,.56,.54,.58,.56,.42][t],.08,{span:76,near:22,n:3,pow:2.2,dz:-[.6,.56,.54,.58,.56,.42][t]}),P.ivory,[0,0,1],{thick:.14,back:P.dark,bevel:.05,bend:12,lo:[[0,.08],[.5,0,1],[1,.08]],hi:[[0,.68],[.25,.86],[.5,1,1],[.75,.86],[1,.68]],hem:{width:[.1,.1,.13,.1],height:.055,paint:P.trim}});for(let e of[.18,.82])R(t.onto(o.stand(e,.1)),[0,0,0],.065);for(let[e,n]of Ai([[.1,2.72,-.72],[.16,2.3,-.92],[.16,1.7,-.98],[.12,1.1,-.92],[.06,.62,-.66]],13)){let r=t.sub(e,[Math.atan2(e[2]-n[2],e[1]-n[1])/I,0,0]);r.lathe([-.02,0,0],[[0,-.32],[.075,-.3],[.075,.1],[.045,.28],[0,.31]],P.trim,{rot:[0,0,-90],seg:6}),r.box([.2,.17,.13],[0,0,0],P.iron,{bevel:0})}return Fi(t,r),{still:e,moving:Ca()}}function Ca(){let e=new j,t=new L(e,[0,0,0],yi),n=-(Li[1]-xa),r=e=>lr(e)*2.5,i=(e,t)=>{let[i,a]=[e*60*I+r(t),.64-.27*t];return[Math.sin(i)*a,-.3+(n+.3)*t,Math.cos(i)*a]},a=Array.from({length:11},(e,t)=>t/10);for(let e=0;e<6;e++)wi(t,a.map(t=>i(e,t)),a.map(e=>e>.95?.22:.28-.095*e),e%2?P.ivory:P.bronze,{seg:10,steps:11,mouth:{wall:.075,deep:.3,lip:P.trim,slant:[.16,0]}});let o=(e,t)=>Array.from({length:30},(n,i)=>{let a=i*12*I+r(.78),o=.67+.05*Math.cos(i*72*I)+t;return[Math.sin(a)*o,e,Math.cos(a)*o]});return Si(t,[o(n-1.02,-.3),o(n-1.02,-.09),o(n-.94,0),o(n-.86,0),o(n-.82,-.05),o(n-.66,-.05),o(n-.62,0),o(n-.54,0),o(n-.46,-.09),o(n-.46,-.3)],P.trim,{folds:[1,2,3,4,5,6,7,8],paints:{4:P.ivory}}),t.lathe([0,0,0],[[.3,-.7],[.3,0],[.16,.3],[.13,n-.5],[.19,n-.44],[.19,n-.3],[.08,n-.12],[0,n-.1]],P.iron,{seg:10,paints:{4:P.trim,5:P.trim,6:P.trim}}),Di(t,-.2,.3,.7,.34,16,P.bronze,P.trim),Ei(t,.16,.3,.8,.16,P.iron,P.trim,22),e}let wa=[0,.02,-.61],Ta=(e,t)=>(e-3)*.2-(t?.22:0),Ea=-1.16;function Da(){let e=new j;ji(e,ii);let t=new L(e,zi);t.lathe([.64,0,.4],[[.6,-1.56],[.5,-1.42],[.5,-1.28]],P.iron,{seg:18}),t.box([.34,1.36,.44],[-.14,-1.4,.2],P.iron,{bevel:0,rot:[0,12,81],top:[.42,.6]}),ri(t,[[-.92,-1.26,.02],[-.4,-1.29,.02],[.2,-1.3299999999999998,.03],[.8,-1.3399999999999999,.06],[1.3,-1.3599999999999999,.1]],(e,t)=>N([.36,.43,.46,.48,.4][t],[.08,.12,.17,.18,.12][t],2.8,12),P.bronze,[0,1,0],{closed:!0,plain:!0,bend:16,hem:{width:[0,0,.1,0],height:.035,paint:P.trim}});for(let e=0;e<8;e++){let[n,,r]=Hi(8,e).map((e,t)=>e-zi[t]);Oa(t.sub([n,Ea,r]),Ta(e%4,r>0)-Ea,r>0)}let n=(e,t)=>$r(8,210,e,t,.1,{n:4,near:16}),r=t.shell({at:[.6,0,.2],thick:.13,paint:P.ivory,back:P.dark,bevel:.05,bend:12,stations:[{y:-1.94,ring:n(1.22,1.12)},{y:-1.56,ring:n(1.06,1)},{y:-1,ring:n(.96,.9)},{y:-.44,ring:n(.82,.8)}],hi:[[0,.16],[.18,.26],[.4,.52],[.6,.8],[.78,1],[.9,1],[1,.9]],hem:{width:[.09,.09,.13,.1],height:.055,paint:P.trim},marks:[.42,.46,.5].map(e=>({s:[e-.01,e+.01],t:[.34,.6],depth:`open`,corner:.04,paint:P.bronze}))});for(let e of[.62,.74,.86])R(t.onto(r.stand(e,.14)),[0,0,0],.055);t.box([1,.26,.26],[.68,-.96,-.72],P.bronze,{bevel:.04});for(let e of[.36,1])wi(t,[[e,-1,-.76],[e,-.42,-.72],[e,.02,-.61]],[.12,.09,.085],P.iron,{seg:8,steps:4,pow:3}),t.lathe([e,.02,-.61],[[.08,-.07],[.15,-.06],[.15,.06],[.08,.07]],P.bronze,{rot:[0,0,-90],seg:14});return ui(t,[.68,-.9,-.82],[.68,-.2,-.86],.09),{still:e,moving:ka()}}function Oa(e,t,n){e.lathe([0,0,0],[[.2,-.06],[.175,.06],[.182,.17],[.182,t-.1],[.205,t-.05],[.205,t],[.15,t],[.14,t-.22],[0,t-.22]],n?P.ivory:P.bronze,{seg:12,paints:{0:P.trim,4:P.trim,5:P.trim,6:P.pit,7:P.pit}}),n&&(e.box([.17,.11,.06],[0,.25,.152],P.dark,{bevel:0,top:[.7,1]}),e.box([.2,.035,.07],[0,.175,.155],P.trim,{bevel:0}))}function ka(){let e=new j,t=new L(e,[0,0,0]),n=e=>(e-.63)*.476-wa[1]+.09*Math.max(0,1-((e+.05)/1.1)**2),r=[.46,.54,.54,.52,.48,.34],i=ri(t,[1.08,.66,.22,-.22,-.64,-1.04].map(e=>[e,n(e)+.17,.58]),(e,t)=>[[-.46,-.17],[-.36,-.1],[-.18,0],[.06,.09,.04],[.24,.07],[.38,.03],[.5,-.07]].map(([e,n,i])=>i?[e*r[t]/.54,n,i]:[e*r[t]/.54,n]),P.ivory,[0,1,0],{thick:.09,back:P.ivory,bend:12,lo:[[0,.12],[.4,0,1],[1,.06]],hi:[[0,.95],[.44,1,1],[1,.78]],hem:{width:[.09,.09,.09,.09],height:.045,paint:P.trim}});for(let e of[.3,.7])R(t.onto(i.stand(e,.1)),[0,0,0],.05);for(let e=0;e<8;e++){let[n,,r]=Hi(8,e).map((e,t)=>e-zi[t]);t.lathe([n,Ta(e%4,r>0)-wa[1],r-wa[2]],[[0,-.04],[.12,0],[.17,.01],[.17,.14],[0,.14]],P.bronze,{seg:8,paints:{0:P.trim,1:P.trim}})}t.lathe([0,0,0],[[0,.24],[.075,.24],[.075,1.12],[0,1.12]],P.iron,{rot:[0,0,-90],seg:12});for(let e of[.52,.84])wi(t,[[e,0,-.02],[e,n(e)+.14,.1],[e,n(e)+.23,.3],[e,n(e)+.24,.52]],[.09,.07,.05,.03],P.bronze,{seg:8,steps:5,pow:4,squash:[1.3,.8]});return t.box([.1,.36,.12],[.68,-.1,-.13],P.iron,{rot:[54,0,0],bevel:.02}),e}function Aa(){return{pedestal:ja(),breech:Ma(),barrel:Na()}}function ja(){let e=new j;Mi(e,ii);let t=new L(e,Ui.axis);Ii(t,ii);let n=(e,t,n)=>Qr(e,t,n,{span:82,near:22,n:3,pow:2.3}),r=t.sub([-.98,0,0],[0,-90,0]).shell({thick:.13,paint:P.ivory,back:P.dark,bevel:.05,bend:12,stations:[{at:[.2,-.88,.12],ring:n(.4,.34,.06)},{at:[.08,-.42,.04],ring:n(.56,.4,.09)},{at:[0,.06,0],ring:n(.62,.42,.1)},{at:[-.06,.62,0],ring:n(.44,.3,.06)},{at:[-.12,1,-.06],ring:n(.22,.2,.04)}],lo:[[0,.06],[.5,0,1],[1,.06]],hi:[[0,.72],[.25,.88],[.5,1,1],[.75,.88],[1,.72]],hem:{width:.09,height:.05,paint:P.trim}});for(let e of[.24,.76])R(t.onto(r.stand(e,.2)),[0,0,0],.065);let[i,a,o]=[.98,.12,188],s=(e,t)=>[-Math.sin(e*I)*t,-Math.cos(e*I)*t],c=[];for(let e=0;e<14;e++)for(let[t,n]of[[-.28,0],[-.16,a],[.16,a],[.28,0]])c.push(s(-24+(e+t)*o/13,i+n));for(let e=0;e<=12;e++)c.push(s(o-24-e*o/12,i-.26+.08*Math.abs(e/6-1)));return t.extrude(c,.2,[-.84,0,0],P.ivory,{rot:[0,-90,0],bevel:.03,edgePaint:P.trim}),e}function Ma(){let e=new j,t=new L(e,[0,0,0],vi);Ti(t,[0,0,0],[[.4,-.76],[.56,-.62],[.67,-.34],[.7,0],[.66,.34],[.58,.6]],P.ivory,{seg:26}),t.lathe([0,0,0],[[0,-1.02],[.14,-1.02],[.18,-.94],[.3,-.92],[.34,-.86],[.34,-.8],[.44,-.8],[.48,-.75],[.48,-.66],[.4,-.62]],P.bronze,{seg:22,paints:{0:P.trim,1:P.trim,2:P.iron,6:P.trim,7:P.trim}}),Di(t,-.86,.2,.36,.12,12,P.bronze,P.trim,[],18),Ei(t,.5,.56,.72,.2,P.bronze,P.trim,26),si(t,[0,.36,0],.655,6,.06,P.trim,30),t.lathe([0,0,0],[[.56,.5],[.58,3.4],[.66,3.5],[.66,3.72],[.82,3.82],[.86,3.92],[.86,4.12],[.8,4.2],[.66,4.2],[.6,4.08],[.53,3.1],[.5,2.3],[0,2.2]],P.iron,{seg:22,paints:{1:P.bronze,2:P.bronze,3:P.trim,4:P.ivory,5:P.ivory,6:P.trim,7:P.trim,8:P.dark,9:P.dark,10:P.dark,11:P.dark}}),si(t,[0,3.61,0],.66,6,.05,P.trim,30);let n=[[.68,.5],[.82,1],[.91,1.6],[.94,2.1],[.92,2.6],[.86,3.1],[.79,3.5]];for(let e of[180,64,296]){let r=bi(t,e,n,[52,50,49,49,49,48,46],P.ivory,.07,{thick:.13,back:P.dark,bend:10,lo:[[0,.05],[.5,0,1],[1,.05]],hi:[[0,.88],[.25,.95],[.5,1,1],[.75,.95],[1,.88]],hem:{width:[.1,.1,.13,.1],height:.05,paint:P.trim}});for(let e of[.32,.68])R(t.onto(r.stand(e,.1)),[0,0,0],.06);for(let e of[-1,1])t.ribbon(r,{path:[[.05,.2],[.17,.34],[.2,.52],[.14,.7],[.04,.86]].map(([t,n])=>[.5+e*t,n]),width:.05,height:.03,paint:P.trim})}for(let e of[-.15,.15])t.lathe([e,0,.78],[[.06,.4],[.12,.46],[.12,1],[.145,1.04],[.145,1.18],[.12,1.22],[.12,3.1],[.15,3.14],[.15,3.32],[.08,3.34],[0,3.3]],P.iron,{seg:12,paints:{3:P.trim,7:P.trim,8:P.trim,9:P.dark}});for(let e of[.74,2.96])t.box([.5,.14,.3],[0,e,.7],P.bronze,{bevel:.035});return t.box([.52,.24,.34],[0,4.02,.82],P.bronze,{bevel:.04}),Di(t.sub([-.8,0,0],[0,0,90]),0,.1,.3,.2,9,P.iron,P.trim,[],14),e}function Na(){let e=new j,t=new L(e,[0,0,0],vi),n=Ui.reach;t.lathe([0,0,0],[[.36,1.7600000000000002],[.38,3.5],[.42,3.56],[.42,3.7]],P.iron,{seg:18,paints:{1:P.trim,2:P.trim}}),t.lathe([0,0,0],[[.22,3.6],[.22,4.8]],P.vein,{seg:10});for(let e=0;e<8;e++)t.sub([0,0,0],[0,e*45+22.5,0]).box([.14,1.2,.12],[0,4.2,.34],P.ivory,{bevel:0});t.lathe([0,0,0],[[.32,4.12],[.43,4.15],[.43,4.3],[.32,4.33]],P.trim,{seg:18}),t.lathe([0,0,0],[[.36,4.62],[.47,4.68],[.5,4.8],[.5,4.98],[.44,5.06],[.3,5.06]],P.bronze,{seg:22,paints:{0:P.trim,3:P.trim,4:P.dark}});for(let e of[-.15,.15])t.lathe([e,0,.78],[[.08,2.3],[.08,4.8]],P.rod,{seg:10});t.box([.5,.22,.62],[0,4.8,.62],P.bronze,{bevel:.05,top:[.8,1]});for(let e=0;e<8;e++){let r=e%2==1,i=r?.93:1,a=r?n-.16:n;bi(t,e*45,[[.44,4.9],[.49,5.3],[.57,5.7],[.7,6.06],[.87,6.36],[1.06,a]].map(([e,t])=>[e*i,t]),[21,23,24,25,24,22],r?P.bronze:P.ivory,.05,{thick:.09,back:P.gold,plain:!0,bend:16,bevel:.03,hi:[[0,.76],[.25,.88],[.5,1,1],[.75,.88],[1,.76]],hem:{width:[.05,.05,0,.05],height:.03,paint:P.trim}})}return t.lathe([0,0,0],[[.38,4.6],[.34,5],[.12,5.06],[.07,5.2],[.07,5.5],[.11,5.56],[.14,5.7],[.09,5.86],[0,5.92]],P.trim,{seg:14,paints:{0:P.iron,1:P.iron,5:P.heart,6:P.heart,7:P.heart}}),e}function U(e){let t=new j;return e(new L(t,[0,0,0])),t}function Pa(e,t,n){let r=U(n);e.append(t===`L`?r:r.mirrored())}function Fa(e,t){let n=Math.min(Math.max(t,0),1)*(e.length-1),r=Math.min(Math.floor(n),e.length-2),i=n-r,a=t=>e[Math.min(Math.max(t,0),e.length-1)];return[0,1,2].map(e=>{let[t,n,o,s]=[a(r-1)[e],a(r)[e],a(r+1)[e],a(r+2)[e]];return .5*(2*n+(o-t)*i+(2*t-5*n+4*o-s)*i*i+(3*n-t-3*o+s)*i*i*i)})}function W(e,t,n,r,i=[0,0,1],{pow:a=2.6,n:o=10,...s}={}){return ri(e,t,(e,t)=>N(n[t][0]/2,n[t][1]/2,a,o),r,i,{closed:!0,plain:!0,bevel:Math.min(...n.flat())*.18,bend:20,...s})}function Ia(e,t,n,r,i=[0,0,1],{side:a=.1,...o}={}){let s=Math.min(...n.flat());return ri(e,t,(e,t)=>{let[r,i]=[n[t][0]/2,n[t][1]/2];return[[-r*.8,-i,s*.14],[-r,i*a,s*.14],[0,i,s*.14],[r,i*a,s*.14],[r*.8,-i,s*.14]]},r,i,{closed:!0,plain:!0,bevel:s*.16,bend:16,...o})}function La(e,t,[n,r],i,a,o,s,{n:c=6,rise:l=()=>0,...u}={}){let d=e=>(n+(r-n)*e/(c-1))*I,f=Array.from({length:c},(e,n)=>[t[0]+Math.sin(d(n))*i,t[1]+l(n/(c-1)),t[2]+Math.cos(d(n))*a]),p=r>n?-1:1;return ri(e,f,e=>{let t=o(e).map(e=>e[2]?[e[0]*p,e[1],e[2]]:[e[0]*p,e[1]]);return p<0?[...t].reverse():t},s,e=>[Math.sin(d(e))*a,0,Math.cos(d(e))*i],u)}function Ra(e,t,n,r=[],[i,a]=[0,1],o=.55){let s=t=>e?1-t:t,c=(a-i)/(t+(t-1)*o),l=c*.07,u=i>.001?[[0,s(n),1],[i-l,s(n),1]]:[];for(let e=0;e<t;e++){let a=i+e*c*(1+o),d=a+c;r.includes(e)?u.push([a,s(n*1.05),1],[a+c*.4,s(n*.62),1],[a+c*.62,s(n*.95),1]):u.push([a+l,s(0),1],[d-l,s(0),1]),e+1<t&&u.push([d+l,s(n),1],[d+c*o-l,s(n),1])}return a<.999&&u.push([a+l,s(n),1],[1,s(n),1]),u}let G=(e,...t)=>t.map(([t,n])=>[t,e?1-n:n,1]);function za(e,t,n,{R:r,r:i,thick:a,count:o,from:s,to:c,tall:l=r*.16,lost:u=[],paint:d=z.hull,edge:f=z.rim,inner:p=()=>i}){let m=360/o,h=r-l,g=(e,t)=>[Math.sin(e*I)*t,Math.cos(e*I)*t],_=[g(s,h)],v=Math.floor((c-s)/m),y=(c-s-v*m)/2;for(let e=0;e<v;e++){let t=s+y+(e+.5)*m;u.includes(e)?_.push(g(t-m*.26,h),g(t-m*.12,h+l*.34),g(t+m*.02,h+l*.1),g(t+m*.2,h+l*.22),g(t+m*.3,h*.985)):_.push(g(t-m*.31,h),g(t-m*.19,r),g(t+m*.19,r),g(t+m*.31,h))}let b=Math.max(3,Math.round((c-s)/14));_.push(g(c,h));let x=p(c),S=p(s);h-x>.12&&_.push(g(c-m*.18,(h+x)*.52),g(c+m*.04,(h+x)*.47));for(let e=0;e<=b;e++){let t=c+(s-c)*e/b;_.push(g(t,p(t)))}h-S>.12&&(h+S)*.46>S&&_.push(g(s-m*.06,(h+S)*.46),g(s+m*.14,(h+S)*.53));let C=typeof a==`number`?a:a(0,-r);e.s.extrude({outline:_,thick:a,at:e.at(t),rot:e.rot(n),paint:d,edgePaint:f,bevel:Math.min(.07,C*.2)})}function Ba(e,{R:t,r:n,from:r,to:i,count:a,dish:o,tall:s=t*.17,thick:c=.22,lost:l=[],rip:u,paint:d=z.hull,edge:f=z.rim,back:p=z.pit,bend:m=9}){let h=t-s,g=(h+n)/2,_=h-g,v=Math.max(5,Math.round((i-r)/24)+1),y=e=>(r+(i-r)*e/(v-1))*I,b=Array.from({length:v},(e,t)=>[Math.sin(y(t))*g,Math.cos(y(t))*g,0]),x=Math.min(.42,_*.5),S=ri(e,b,()=>[[-_-.02,-.34],[-_-.02,.1,.05],[-_+x,.16,.05],[-_+x+.1,.02],[.1*_,o*.42],[_*.7,o*.86],[_,o]],d,()=>[0,0,1],{thick:c,back:p,bend:m,bevel:.05,plain:!0,...u?{lo:G(0,...u[0]),hi:G(1,...u[1])}:{}});return za(e,[0,0,-.1],[0,0,0],{R:t,r:h-.24,thick:.44,count:a,from:r+2,to:i-2,tall:s,lost:l,paint:d,edge:f}),S}let Va=(e,t=9)=>Jr(M(-180,180-360/t,e,e,{n:t}).map(([e,t])=>[e,t]),.045),Ha=(e,t,n,{n:r=9,...i}={})=>e.shell({closed:!0,thick:.17,back:z.pit,bend:14,bevel:.05,plain:!0,paint:n,stations:t.map(([e,t])=>({y:e,ring:Va(t,r)})),...i});function Ua(e,t,n,r,i,a=z.iron,o=Gi){e.lathe([0,t,0],[[n-.12,-r],[n+.06,-r],[n+.12,-r*.72],[n+.12,-.03],[n+.03,0],[n+.12,.03],[n+.12,r*.72],[n+.06,r],[n-.12,r]],a,{seg:24,paints:{3:z.pit,4:z.pit}});for(let r=0;r<i;r++)Ka(e.sub([Math.sin(r*360/i*I)*(n+.1),t,Math.cos(r*360/i*I)*(n+.1)],[90,r*360/i,0]),.075,o)}let Wa=(e,t,n,r=0)=>[[-e-r,t-.86+n],[-e*.86-r,t-.26+n+r*.5,.07],[-e*.42,t+.04+n+r,.08],[e*.42,t+.04+n+r,.08],[e*.86+r,t-.26+n+r*.5,.07],[e+r,t-.86+n]];function Ga(e,{top:t,low:n,hull:r=z.hull,under:i=z.under,stud:a=Gi,lost:o=[3]}){let s=e=>t+(n-t)*e,c=e.shell({thick:.3,paint:r,back:z.pit,bevel:.07,bend:9,plain:!0,stations:[{y:s(.93),ring:Wa(1.28,1.3,.08)},{y:s(.63),ring:Wa(1.12,1.22,0)},{y:s(.31),ring:Wa(.98,1.12,-.02)},{y:t,ring:Wa(.94,1.08,.02)}],marks:[{s:[.45,.55],t:[.6,.84],depth:.14,slope:.03,corner:.04,paint:z.pit,plain:!0}],hi:Ra(1,5,.12,o)}),l=e.shell({thick:.2,paint:i,back:z.pit,bevel:.06,plain:!0,stations:[{y:n,ring:Wa(1.36,1.34,.12,.1)},{y:s(.91),ring:Wa(1.31,1.32,.1,.12)},{y:s(.67),ring:Wa(1.15,1.22,.02,.1)}],hi:G(1,[0,0],[.13,.02],[.15,.3],[.24,.34],[.26,.04],[.42,0],[.47,.42],[.53,.5],[.58,.36],[.72,.3],[.75,.02],[.88,.06],[1,.3])});for(let t of[.3,.42,.58,.7])Ka(e.onto(l.stand(t,.24)),.1,a);for(let t of[-1,1])Ia(e,[[t*.52,s(.1),1.03],[t*.56,s(.41),1.11],[t*.64,s(.7),1.25],[t*.72,s(.95),1.49]],[[.2,.12],[.26,.2],[.34,.26],[.42,.34]],i,[t*.4,.1,1],{side:.4});Ja(e,c,[[.14,.5],[.14,.62],[.86,.5],[.86,.62]],.085,a.head)}function Ka(e,t,{head:n,seat:r}=Gi){e.lathe([0,0,0],[[t*1.24,-t*.4],[t*1.24,t*.1],[t,t*.16],[t*.9,t*.44],[t*.56,t*.72],[0,t*.82]],n,{seg:t<.1?9:14,paints:{0:r,1:r}})}function qa(e,t,{hull:n,under:r,rim:i},a){let o=(e,n,r)=>[Math.sin(e*I)*n*t,Math.cos(e*I)*n*t,r];e.lathe([0,0,0],[[t,0],[t,.2],[t*.94,.27],[t*.6,.29],[t*.57,.25],[t*.55,.08],[t*.43,.08],[t*.41,.28],[t*.37,.34],[t*.16,.36],[t*.13,.28],[0,.28]],n,{rot:[90,0,0],seg:28,paints:{0:r,1:i,3:i,4:z.pit,5:z.fire,6:z.pit,7:i,9:z.pit,10:r}});for(let n=0;n<6;n++)e.box([t*.15,t*.36,.2],o(n*60+14,.5,.24),r,{rot:[0,0,-(n*60+14)],bevel:.035});for(let n=0;n<9;n++){let[s,c]=[n*40+6,a.includes(n)],l=t*.27;e.box([l,l,c?.2:.42],o(s,.785,c?.29:.4),c?r:i,{rot:[0,0,-s],bevel:c?.05:l*.33}),c&&e.box([t*.34,.05,.03],o(s+19,.74,.282),z.pit,{rot:[0,0,24-s],bevel:.01})}}function Ja(e,t,n,r=.06,i=z.rim){for(let[a,[o,s]]of n.entries())R(e.onto(t.stand(o,s,.005)),[0,0,0],r,i,a*37)}function Ya(e,t,n,r,i=z.iron){let a=0;for(let e=0;e<24;e++){let[n,r]=[Fa(t,e/24),Fa(t,(e+1)/24)];a+=Math.hypot(r[0]-n[0],r[1]-n[1],r[2]-n[2])}let o=n-r*2.4,s=Math.max(1,Math.round(a/o)),[c,l]=[n/2-r,n*.3];for(let n=0;n<s;n++){let a=e.toward(Fa(t,n/s),Fa(t,(n+1)/s),n%2?90:0),u=o/2;a.tube([[0,u-c,0],[l,u-c*.5,0],[l,u+c*.5,0],[0,u+c,0],[-l,u+c*.5,0],[-l,u-c*.5,0],[0,u-c,0]],r,i,{steps:12,seg:6})}}function Xa(e,t,n,r,i=z.bone,a=0){if(e.lathe([0,0,0],[[0,-n*.5],[t*.6,-n*.5],[t,-n*.44],[t*1.04,-n*.26],[t*.74,-n*.12],[t*.7,n*.1],[t*.98,n*.26],[t*.96,n*.42],[t*.6,n*.5],[0,n*.5]],i,{seg:Math.round(10+t*12),paints:{4:z.frame}}),r>0){let o=t+r,s=e.sub([0,0,0],[a,0,0]);s.s.extrude({outline:[[-t*.5,n*.34],[-t*.6,-n*.4],[-o*.7,-n*.62],[-o,-n*.5],[-o*1.02,-n*.12],[-o*.62,n*.16]],thick:e=>t*(.62+.36*e/o),at:s.at([0,0,0]),rot:s.rot([0,-90,0]),paint:i,bevel:Math.min(.06,t*.14)})}}function Za(e,t,n,r,i,a=z.under){for(let o of[-1,1]){let s=o*i;W(e,[[n[0]+s,n[1],n[2]],[t[0]+s,t[1],t[2]]],[[r*2.3,r*.5],[r*1.7,r*.42]],a,[1,0,0],{pow:4,n:8,bevel:0}),e.lathe([t[0]+s,t[1],t[2]],[[r*.95,-r*.3],[r*.95,r*.3],[r*.5,r*.4],[0,r*.4]],z.iron,{rot:[0,0,-o*90],seg:12})}}let Qa=(e,t,n=.1,r=.06)=>[[-e,-t],[-e*.6,-t*.36],[e*n,0,r],[e*.62,-t*.3],[e,-t]];function $a(e,t,n,r,i=z.rim){e.lathe([0,t,0],[[n*.94,-r*.6],[n+.05,-r*.5],[n+.08,-r*.3],[n+.08,r*.3],[n+.05,r*.5],[n*.94,r*.6]],i,{seg:oi(n)})}function eo(e,t,n,r=[0,0,0]){let i=e.sub(t,r);i.lathe([0,0,0],[[n*.7,-.24],[n*.93,-.24],[n*.93,-.12],[n-.03,-.12],[n,-.09],[n,.09],[n-.03,.12],[n*.7,.12]],P.ivory,{seg:Math.round(20+n*8),paints:{0:P.dark,1:P.dark,2:P.trim,6:P.trim}});for(let e=0;e<6;e++){let t=e*60+30;R(i.sub([Math.sin(t*I)*n,0,Math.cos(t*I)*n],[90,t,0]),[0,0,0],.07,P.trim,t)}}let to={...B,fire:z.fire},no={...z,rim:z.iron},ro={...z,hull:z.ash,under:z.iron},io=e=>({iron:e.iron,rod:e.rim,trim:e.rim,cast:e.under,dark:e.frame});function ao(e,t,n,r=[]){let i=t=>e?1-t:t,a=1/(t*1.6-.6),o=a*.07;return Array.from({length:t},(e,s)=>{let c=s*a*1.6,l=c+a,u=r.includes(s)?n*.8:0,d=s===t-1;return[[s?c+o:0,i(u),1],[d?1:l-o,i(u*.4),1],...d?[]:[[l+o,i(n),1],[c+a*1.6-o,i(n),1]]]}).flat()}let oo=[[[0,.9],[.24,1,1],[.7,1,1],[.78,.89,1],[1,.87]],[[0,.81],[.2,.83,1],[.27,.92,1],[1,.88]],[[0,.97],[.55,.95,1],[.63,.85,1],[1,.82]],[[0,.75],[.5,.79,1],[.57,.71,1],[1,.74]]];function so(e,t,n,r,{gap:i=7,turn:a=0,thick:o=.18,ends:s=e=>oo[e%oo.length],...c}={}){let l=180/n-i/2;for(let i=0;i<n;i++)bi(e,a+i*360/n,t,t.map(()=>l),i%3==1?r.under:r.hull,0,{thick:o,back:r.frame,bevel:.05,bend:14,hi:s(i),hem:{width:[.07,.07,.1,0],height:.045,paint:r.rim},...c})}function co(e,t,n,r,i,a){let o=(e,t)=>[Math.sin(e*I)*t,Math.cos(e*I)*t],s=[],c=(r-n)/i,l=e*c*I*.42;for(let t=0;t<i;t++)for(let[r,i]of[[.02,0],[.24,1],[.7,1],[.92,0]])s.push(o(n+(t+r)*c,e+i*l*(a.includes(t)?.12:1)));for(let e=0;e<=8;e++)s.push(o(r-e/8*(r-n),t));return s}function lo(e,t,n,r,[i,a],o){let s=r-n,c=e=>n+s*e;Ti(e,[0,0,0],[[0,n],[t*.5,n],[t*.56,c(.06)],[t*.84,c(.12)],[t*.95,c(.26)],[t*.95,c(.3)],[t*.84,c(.32)],[t*.84,c(.68)],[t*.95,c(.7)],[t*.93,c(.82)],[t*.7,c(1)],[0,c(1)]],o.under,{seg:20,folds:[1,2,3,5,6,7,8,10],paints:{1:o.rim,2:o.frame,5:o.frame,6:o.fire,7:o.frame}});let l=Math.round((a-i)/19);for(let n=0;n<=l;n++)e.sub([0,0,0],[0,i+(a-i)*n/l,0]).box([.13,s*.44,.16],[0,c(.5),t*.92],o.iron,{bevel:0})}let uo=-3.3,fo=-3.2;function po(){let e=new j,t=to,n=new L(e,[Li[0],uo,Li[2]]),r=n.sub([0,0,0],yi);lo(r,.98,-2.8,-.28,[-124,48],t);let i=e=>$r(-52,128,e,e,.12,{n:4,near:16}),a=n.shell({thick:.2,paint:t.hull,back:t.frame,bevel:.06,bend:14,stations:[{y:.3,ring:i(1.1)},{y:1.5,ring:i(1.16)},{y:2.66,ring:i(.92)}],lo:ao(0,4,.13,[2]),hi:[[0,.8],[.5,1,1],[1,.72]],hem:{width:[.12,.12,0,.12],height:.06,paint:t.rim}});for(let[e,r]of[[.14,.3],[.14,.66],[.86,.3],[.86,.6]])R(n.onto(a.stand(e,r)),[0,0,0],.09,t.rim);Di(r,-.1,.66,.98,.34,14,t.under,t.rim,[4,5,11],24),ui(n,[.1,2.2,-1.12],[.1,.3,-1.02],.15,io(t)),Fi(n,-Li[0],t.iron);let o=new j,s=new L(o,[0,0,0],yi);return s.lathe([0,0,0],[[.52,-1],[.52,.5]],t.iron,{seg:18}),s.lathe([0,0,0],[[.3,.3],[.34,1.5],[.46,2.1],[.4,2.2],[.2,1.9],[0,1.88]],t.fire,{seg:12,paints:{1:t.frame,2:t.iron,3:t.frame}}),so(s,[[.6,0],[.62,.8],[.68,1.5],[.8,2.1],[.98,2.7],[1.1,3.14]],4,t,{turn:20,gap:13,thick:.2}),Di(s,1.12,.6,.84,.3,11,t.under,t.rim,[3,4,8],22),Ei(s,2.06,.66,.92,.24,t.iron,t.rim,22),{still:e,moving:o}}function mo(){let e=new j,t=z,n=no,[r,i,a]=Ri,o=new L(e,[r,fo,a]),s=o.sub([0,0,0],yi);lo(s,1.04,-3.5,-1.3,[-122,-50],n);let c=e=>$r(-60,244,e,e,.13,{n:5,near:16}),l=o.shell({thick:.24,paint:t.hull,back:t.frame,bevel:.07,bend:14,plain:!0,stations:[{y:.5,ring:c(1.12)},{y:1.9,ring:c(1.24)},{y:3.4,ring:c(.94)}],lo:ao(0,4,.13,[1]),hi:[[0,.76],[.2,.96,1],[.3,.84,1],[.42,1,1],[.7,.9,1],[1,.8]],hem:{width:[.14,0,0,.16],height:.07,paint:t.rim},marks:[{s:[.13,.31],t:[.49,.69],depth:`open`,corner:.07,paint:t.iron},{s:[.62,.8],t:[.52,.76],depth:`open`,corner:.07,paint:t.iron}]});for(let e of[.28,.6])R(o.onto(l.stand(.09,e)),[0,0,0],.13,t.rim);for(let e of[-7,9,25])o.sub([0,0,0],[0,e,0]).box([.13,.8,.14],[0,2.24,1.03],t.iron,{bevel:.02});let u=(e,t,n)=>M(e,t,n,n,{n:6,pow:2.3}),d=o.shell({thick:.16,paint:t.iron,back:t.frame,bevel:.05,bend:14,plain:!0,stations:[{y:.78,ring:$r(-60,128,1.23,1.23,.13,{n:5,near:16})},{y:1.3,ring:$r(-60,128,1.26,1.26,.13,{n:5,near:16})}]});for(let e of[.24,.5])Ka(o.onto(d.stand(e,.5)),.11);let f=o.shell({thick:.2,paint:t.ash,back:t.frame,bevel:.06,bend:14,plain:!0,stations:[{y:.16,ring:u(112,172,1.2)},{y:1,ring:u(110,176,1.34)},{y:1.86,ring:u(114,170,1.34)}],lo:[[0,.16],[.24,0,1],[.74,0,1],[1,.12]],hi:[[0,1],[.3,.94,1],[.44,.82,1],[.62,.9,1],[1,.72]],hem:{width:[0,0,.14,.14],height:.06,paint:t.rim}});for(let[e,n]of[[.2,.24],[.8,.24],[.18,.62],[.82,.56]])R(o.onto(f.stand(e,n)),[0,0,0],.13,t.iron,e*40);for(let e of[126,141,156])o.sub([0,0,0],[0,e,0]).box([.12,.96,.14],[0,2.4,1.08],t.iron,{rot:[-9,0,0],bevel:.02});o.lathe([-r,3.2,-a],[[.4,.78],[.66,.78],[.7,.84],[.7,1],[.62,1.06],[.46,1.08],[.46,1.34],[.4,1.34],[.4,.78]],t.iron,{rot:[0,0,-90],seg:20,paints:{0:t.under,1:t.under,2:t.under,3:t.under}}),W(o,[[-r+1,3.1,.42],[-r+1.04,2.54,.86],[-r+.96,1.84,1.04]],[[.34,.4],[.3,.32],[.38,.3]],t.iron,[0,0,1],{pow:4,n:8}),pi(o,[[-r+.86,2.3,.86],[-r+1.02,2.98,1.06],[-r+1.5,3.3,1],[-r+1.86,2.96,.86]],.14,{...qi,trim:t.rim},{steps:16}),Di(s,-.96,.3,.92,.42,11,t.under,t.under,[3,8],24),s.lathe([0,0,0],[[.88,-.8],[.8,-.7],[0,-.7]],t.iron,{seg:24});for(let[e,n,i]of[[.7,1.26,1.2],[1.86,1.14,1.12]])o.lathe([-r+.04,e,0],[[0,-.17],[i-.18,-.17],[i-.12,-.11],[i-.12,.11],[i-.18,.17],[0,.17]],t.frame,{seg:24}),ki(o,[-r+.04,e,0],[n,i],.46,t.hull,{...qi,trim:t.hull},{lugs:[24,156],thick:.16}),o.box([.62,.5,1],[-.74,e,0],t.iron,{bevel:.05});let p=new j,m=new L(p,[0,0,0],yi),h=fo-i;return[[62,.4,1],[188,.33,.86],[306,.29,.74]].forEach(([e,n,r],i)=>{let a=h*r,o=.86-n,s=[[n,-.9],[n,a-1],[n*1.22,a-.92],[n*1.22,a-.62],[n*1.04,a-.56],[n*1.04,a-.34],[n*1.3,a-.26],[n*1.36,a-.04],[n*1.24,a],[n*.84,a],[n*.74,a-.5],[n*.5,a-.56],[0,a-1]];m.lathe([Math.sin(e*I)*o,0,Math.cos(e*I)*o],s,t.iron,{seg:14,paints:{4:t.frame,7:t.rim,8:t.rim,9:t.frame,10:t.iron,11:t.fire}}),m.box([n*1.44,.1,n*.2],[Math.sin(e*I)*o,a-.5,Math.cos(e*I)*o],t.frame,{rot:[0,34+i*52,0],bevel:0})}),m.lathe([0,0,0],[[.3,-.7],[.3,1.2],[.16,1.3],[0,1.3]],t.iron,{seg:10}),Di(m,.72,.3,.86,.38,9,t.iron,t.iron,[2,6],22),{still:e,moving:p}}let ho=[0,.02,-.675],go=[[.58,.57,0,-1.52],[-.56,.46,-.35,-1.46]],_o=-.17;function vo(){let e=new j,t=to;ji(e,ii);let n=new L(e,zi);go.forEach(([e,r,i,a],o)=>{let s=n.sub([e,0,0]),c=e=>a+(i-a)*e;s.lathe([0,0,0],[[r*.8,a],[r*.8,c(.12)],[r*.88,c(.4)],[r*.7,c(.8)]],t.fire,{seg:14,paints:{0:t.frame}}),so(s,[[r*.72,a],[r*.96,c(.22)],[r*1.04,c(.45)],[r*.94,c(.68)],[r*.82,c(.84)]],3,t,{turn:o?40:95,gap:15,thick:.13,bend:18,plain:!0,ends:()=>[[0,1],[1,1]],hem:{width:[.06,.06,0,0],height:.04,paint:t.rim}}),s.lathe([0,0,0],[[r*.68,c(.78)],[r*1.02,c(.87)],[r*1.08,c(.91)],[r*1.08,i-.05],[r*1,i],[r*.78,i],[r*.7,c(.8)],[0,c(.8)]],t.under,{seg:20,paints:{1:t.rim,3:t.rim,4:t.rim,5:t.frame,6:t.fire}})}),Di(n.sub([go[1][0],0,0]),-1,.4,.52,.2,10,t.under,t.rim,[2,6],18),n.sub([.34,-1.5,.1],[0,0,-9]).shell({closed:!0,plain:!0,paint:t.under,bevel:.06,bend:24,stations:[-.16,.16].map(e=>({y:e,ring:$r(-90,260,1.1,.7,.04,{pow:3.2,n:6})}))});let r=e=>$r(12,206,e,e*.94,.12,{n:4,near:15}),i=n.shell({thick:.18,paint:t.hull,back:t.frame,bevel:.055,bend:14,stations:[{at:[.62,-1.86,.1],rot:[0,0,-13],ring:r(1)},{at:[.58,-1.3,.08],rot:[0,0,-7],ring:r(1)},{at:[.52,-.66,0],ring:r(.9)}],hi:[[0,.26],[.16,.3,1],[.19,.46,1],[.35,.52,1],[.38,.38,1],[.46,.4,1],[.49,.74,1],[.65,.8,1],[.68,.66,1],[.76,.68,1],[.79,1,1],[1,.96]],hem:{width:[.1,.1,.14,0],height:.06,paint:t.rim}});for(let e of[.26,.56,.86])R(n.onto(i.stand(e,.2)),[0,0,0],.08,t.rim);n.box([1.34,.3,.3],[.51,-1.04,-.84],t.under,{bevel:.05});for(let e of[0,1.02])wi(n,[[e,-1.06,-.84],[e,-.4,-.8],[e,.04,-.675]],[.13,.1,.11],t.iron,{seg:8,steps:4,pow:3,caps:[!1,!0]});return ui(n,[.5,-.96,-.94],[.5,-.16,-.92],.1,io(t)),{still:e,moving:yo()}}function yo(){let e=new j,t=to,n=new L(e,[0,0,0]);n.lathe([0,0,0],[[0,-.2],[.09,-.2],[.09,1.14],[0,1.14]],t.iron,{rot:[0,0,-90],seg:10}),n.box([.13,.4,.14],[.5,-.12,-.14],t.iron,{rot:[54,0,0],bevel:0});let r=(e,t)=>{let n=e*Math.PI*2,r=.6-.07*Math.sin(n+Math.PI)+t;return[.01+Math.sin(n)*(.58+r),Math.sign(Math.cos(n))*Math.abs(Math.cos(n))**.62*r]},[i,a]=[15,[3,4,9]],o=Array.from({length:i},(e,t)=>[[.05,0],[.22,1],[.62,1],[.79,0]].map(([e,n])=>r((t+e)/i,n*(a.includes(t)?.03:.13)))).flat(),s=n.sub([0,_o,-ho[2]],[0,0,17]);s.extrude(o,.2,[0,.13,0],t.under,{rot:[-90,0,0],bevel:.05,edgePaint:t.rim}),s.box([1.9,.09,.14],[0,0,0],t.iron,{bevel:0});for(let e of[-.66,-.22,.22,.66])s.box([.12,.07,.94],[e,.01,0],t.iron,{bevel:0});s.extrude(Array.from({length:16},(e,t)=>r(t/16,-.2)),.12,[0,.28,0],t.hull,{rot:[-90,0,0],bevel:.05,edgePaint:t.rim});for(let e of[.2,.84]){let r=_o+e*Math.tan(17*I);wi(n,[[e,0,0],[e,r+.42,.16],[e,r+.42,.62],[e,r+.37,1.02]],[.12,.1,.085,.06],t.iron,{seg:8,steps:6,pow:4,squash:[1.3,.8],caps:[!1,!0]})}return e}function bo(){let e=to,t=new j;Mi(t,ii);let n=new L(t,Ui.axis);Ii(n,io(e)),n.extrude(co(1.06,.36,-196,20,12,[2,3,7]),.2,[-1.04,-.04,0],e.hull,{rot:[0,-90,0],bevel:.045,edgePaint:e.rim}),n.lathe([-1.1,0,0],[[0,-.02],[.46,-.02],[.46,.1],[.36,.18],[.2,.18],[.16,.26],[0,.26]],e.under,{rot:[0,0,90],seg:18,paints:{0:e.frame,2:e.rim,4:e.rim,5:e.rim}});let r=new j,i=new L(r,[0,0,0],vi);Ti(i,[0,0,0],[[0,-.98],[.24,-.98],[.28,-.82],[.56,-.76],[.68,-.6],[.74,-.2],[.74,.2],[.68,.5]],e.under,{seg:20,folds:[1,2,3,4],paints:{0:e.rim,1:e.rim,3:e.rim}}),si(i,[0,-.02,0],.72,8,.075,e.rim),i.lathe([0,0,0],[[.62,.4],[.62,2],[.56,2.04]],e.frame,{seg:18});for(let t of[180,64,296])bi(i,t,[[.76,.34],[.84,.8],[.84,1.5],[.8,2.3]],[54,52,50,48],e.hull,0,{thick:.18,back:e.frame,bevel:.05,bend:14,hi:ao(1,3,.14,t===64?[1]:[]),hem:{width:[.09,.09,.12,0],height:.05,paint:e.rim}});Di(i,1.76,.8,.94,.3,15,e.under,e.rim,[1,2,8],26),i.lathe([0,1.2,.86],[[.12,-.9],[.2,-.86],[.2,.6],[.24,.64],[.24,.84],[.14,.9]],e.iron,{seg:12,paints:{3:e.rim}});for(let t of[.5,1.76])i.box([.46,.2,.4],[0,t,.8],e.under,{bevel:.04});let a=new j,o=new L(a,[0,0,0],vi);return o.lathe([0,0,0],[[.46,1.7600000000000002],[.46,3.1]],e.iron,{seg:16}),o.lathe([0,0,.86],[[.1,2],[.1,3.3],[0,3.3]],e.rim,{seg:8}),o.box([.34,.24,.5],[0,3.22,.66],e.under,{bevel:.04}),o.lathe([0,0,0],[[.4,3],[.4,5.7],[.32,5.74],[.2,5.4],[0,5.38]],e.fire,{seg:14,paints:{1:e.iron,2:e.frame,3:e.frame}}),so(o,[[.56,3],[.57,4],[.59,5],[.68,5.6],[.8,6.1],[.84,Ui.reach]],6,e,{gap:8,turn:30,thick:.16,plain:!0,hem:{width:[.05,.05,0,0],height:.035,paint:e.rim}}),Ei(o,4.2,.5,.66,.22,e.iron,e.rim,20),Di(o,5.36,.58,.8,.34,12,e.under,e.rim,[0,5,6],22),{pedestal:t,breech:r,barrel:a}}function xo(){let e=ro,t=new j,n=new L(t,Wi.axis);wi(n,[[1.2,-3,-.5],[.6,-2.3,-.9],[0,-1.5,-.8],[0,-1.25,-.2]],[.56,.5,.5,.56],e.under,{seg:12,steps:7,pow:3.2,caps:[!1,!0]}),n.toward([1.2,-3,-.5],[.6,-2.3,-.9]).lathe([0,0,0],[[0,0],[.5,0],[.74,.06],[.74,.34],[.5,.44]],e.iron,{seg:18,paints:{0:e.frame}}),n.box([2.76,.42,.9],[-.06,-1.36,-.1],e.under,{bevel:.08});for(let t of[-1,1])n.box([.3,1.5,.8],[t*1.3,-.7,-.05],e.iron,{bevel:.07,top:[1,.86]}),n.lathe([t*1.12,0,0],[[0,0],[.44,0],[.44,.34],[.34,.42],[0,.42]],e.iron,{rot:[0,0,-t*90],seg:16});n.extrude(co(1.54,.46,-170,64,10,[1,6]),.3,[-1.66,-.1,0],e.hull,{rot:[0,-90,0],bevel:.06,edgePaint:z.hull}),n.lathe([-1.76,-.1,0],[[0,-.02],[.6,-.02],[.6,.1],[.46,.2],[0,.2]],e.under,{rot:[0,0,90],seg:18,paints:{0:e.frame}});let r=new j,i=new L(r,[0,0,0],vi);Ti(i,[0,0,0],[[0,-1.2],[.4,-1.2],[.46,-1.04],[.76,-.98],[.92,-.7],[.96,-.3]],e.under,{seg:22,folds:[1,2,3],paints:{0:e.iron,1:e.iron}}),i.lathe([0,0,0],[[.9,-.4],[.94,.4],[.94,1.1],[.9,1.5]],z.hot,{seg:20}),so(i,[[.98,-.62],[1.08,-.1],[1.12,.5],[1.12,1.1],[1.04,1.62]],4,e,{gap:11,turn:0,thick:.22,hem:{width:0,height:.045,paint:e.rim},ends:e=>ao(1,2,.12,e===3?[0]:[])}),i.lathe([0,0,0],[[.98,1.36],[.98,1.9],[.92,2],[.78,2],[.78,1.3]],e.iron,{seg:24,paints:{3:e.frame}}),Di(i,.92,1.06,1.24,.4,12,e.under,e.under,[3,8],28);let a=new j,o=new L(a,[0,0,0],vi),s=Wi.reach;o.lathe([0,0,0],[[.74,1.7600000000000002],[.74,2.7],[.8,2.74],[.8,3],[.72,3.04],[.72,3.9],[.84,4.3],[.98,4.5],[.98,s-.36],[.78,s-.36],[.62,3.9],[.3,3.8],[0,3.8]],e.under,{seg:22,paints:{6:e.hull,8:e.rim,9:e.frame,10:e.iron,11:e.fire}});for(let t=0;t<6;t++){let n=t===4?.62:t===2?.86:1.1;o.sub([0,0,0],[0,t*60+30,0]).box([.84,n,.38],[0,s-1.1+n/2,.98],e.hull,{bevel:.07,top:[.8,.9]})}return Ei(o,4.5,.9,1.22,.34,e.iron,e.iron,26),Ei(o,3.44,.68,.86,.3,e.iron,e.iron,22),{pedestal:t,breech:r,barrel:a}}new E().setFromUnitVectors(new D(0,0,1),new D(-.29,.95,.06).normalize()),new D(0,0,1);let So=/* @__PURE__ */ new Map;function Co(e,t,...n){let r=So.get(e);return r||(r=t().map(e=>or(n.reduce((e,t)=>fr(e,t),e.toGeometry()))),So.set(e,r)),r}let wo=e=>[e.still,e.moving],To=e=>[e.pedestal,e.breech,e.barrel],Eo=e=>[Li[0],e,Li[2]],Do=([e,t,n])=>[zi[0]+e,zi[1]+t,zi[2]+n],Oo={dawn:{gun:{carve:()=>wo(Sa()),axis:Eo(xa)},pod:{carve:()=>wo(Da()),axis:Do(wa)},cannon:{carve:()=>To(Aa()),axis:Ui.axis,furl:.52}},mute:{gun:{carve:()=>wo(po()),axis:Eo(uo)},pod:{carve:()=>wo(vo()),axis:Do(ho)},cannon:{carve:()=>To(bo()),axis:Ui.axis}},after:{gun:{carve:()=>wo(ma()),axis:Eo(-3)},pod:{carve:()=>wo(va()),axis:Do(ga)},cannon:{carve:()=>To(ba()),axis:Ui.axis}}},ko=(e,t,n=`plain`)=>Co(`${e}-${t}${n===`plain`?``:`-${n}`}`,Oo[t][e].carve,...n===`plain`?[]:[la[n]]),Ao=(e,t,n,...r)=>Co(n?`${e}-proto`:e,t,...r,...n?[ca]:[]),jo={mute:{gun:e=>({shape:Ao(`foe-burster`,()=>wo(mo()),e),axis:[Ri[0],fo,Ri[2]]}),cannon:e=>({shape:Ao(`foe-mortar`,()=>To(xo()),e),axis:Wi.axis})},after:{gun:e=>({shape:Ao(`foe-beam`,Oo.after.gun.carve,e,ea),axis:Oo.after.gun.axis}),pod:e=>({shape:Ao(`foe-pod`,Oo.after.pod.carve,e,ea),axis:Oo.after.pod.axis})}},Mo=[`gun`,`pod`,`cannon`];function No(){for(let e of Mo){for(let t of br)ko(e,t);for(let t of[jo.mute,jo.after])t[e]?.(!1)}let e=Object.fromEntries(So);return So.clear(),e}let K=V.copper,Po={iron:P.iron,rod:V.pale,trim:K,cast:V.deep,dark:P.dark};function Fo(e,t){let n=e.map(({at:e})=>new D(...e)),r=n.length-1;return e.map(({at:e,ring:i,turn:a=0},o)=>{let s=new D().subVectors(n[Math.min(o+1,r)],n[Math.max(o-1,0)]).normalize(),c=new D(...t);c.addScaledVector(s,-c.dot(s)).normalize();let l=new Be().makeBasis(new D().crossVectors(s,c),s,c).multiply(new Be().makeRotationY(a*I)),u=new Xe().setFromRotationMatrix(l,`YXZ`);return{at:e,rot:[u.x/I,u.y/I,u.z/I],ring:i}})}function Io(e,t,n,r,i){let[a,o]=[r*I,i*r*I],s=Math.sin(Math.min(a,Math.PI/2)),c=(r,i)=>[e*Math.sin(r)/s,t*(Math.cos(r)-Math.cos(a))/(1-Math.cos(a))+n*1.5*(1-i)**3-t*.6*i*(1-i)**1.6],l=e=>[1,.76,.5,.24].map(t=>c(o+(e-o)*t,t));return[...l(-a),[...c(o,0),.035],...l(a).reverse()]}function Lo(e,t,{paint:n,trim:r,back:i=P.dark,thick:a=.1,wrap:o=72,lean:s=0,hem:c=.07,face:l=[0,0,1],bend:u=8,bevel:d=.03,...f}){return e.shell({stations:Fo(t.map(({at:e,w:t,d:n,k:r=0,turn:i})=>({at:e,turn:i,ring:Io(Math.max(t,d*1.6),Math.max(n,d),r,o,s)})),l),paint:n,back:i,thick:a,out:l,bend:u,bevel:d,plain:!0,...r?{hem:{width:typeof c==`number`?[c,c,0,0]:c,height:.032,paint:r}}:{},...f})}let Ro=(e,t)=>{let n=Math.min(e,t)*.4;return[[-e+n,-t],[0,-t*1.2],[e-n,-t],[e,-t+n],[e,t-n],[e-n,t],[0,t*1.2],[-e+n,t],[-e,t-n],[-e,-t+n]].map(([r,i])=>Math.min(e,t)>.1?[r,i,Math.min(.03,n*.3)]:[r,i])},zo=[[0,.5],[.14,1],[.26,.2],[.4,.7],[.52,0],[.66,.55],[.8,.12],[.9,.8],[1,.5]];function Bo(e,t,n,{face:r=[0,0,1],lining:i,caps:a=[!0,!0],bend:o=9,torn:s=[0,0]}={}){let c=e=>t.reduce((t,n)=>t+n[e],0)/t.length,l=Ro(c(`w`),c(`d`)),u=l.map((e,t)=>Math.hypot(l[(t+1)%l.length][0]-e[0],l[(t+1)%l.length][1]-e[1])),d=u.reduce((e,t)=>e+t,0),f=u.slice(0,8).reduce((e,t)=>e+t,0)/d,p=u[8]/d,m=t.slice(1).reduce((e,{at:n},r)=>e+Math.hypot(...n.map((e,n)=>e-t[r].at[n])),0),h=Math.max(.018,Math.min(t[0].w,t[0].d,t.at(-1).w,t.at(-1).d));return e.shell({closed:!0,plain:!0,paint:n,bevel:Math.min(.03,h*.4),bend:o,caps:a,stations:Fo(t.map(({at:e,w:t,d:n})=>({at:e,ring:Ro(Math.max(t,.018),Math.max(n,.018))})),r),...s[0]?{lo:zo.map(([e,t])=>[e,t*s[0]/m,1])}:{},...s[1]?{hi:zo.map(([e,t])=>[e,1-t*s[1]/m,1])}:{},...i?{marks:[{s:[f+p*.12,f+p*.88],t:[.02,.98],depth:.03,slope:.02,paint:i,plain:!0}]}:{}})}function Vo(e,t,n){e.shell({closed:!0,plain:!0,paint:P.iron,bend:15,bevel:.01,stations:[n,n/2,0,28,54,76].map(e=>({y:t*Math.sin(e*I),ring:N(t*Math.cos(e*I),t*Math.cos(e*I))}))})}let Ho=(e,t,n,r=.028,i=V.pale)=>void e.tube([t,n],r,i,{steps:1,seg:5}),Uo=(e,t,n=.026,r=V.pale)=>void e.tube(t,n,r,{steps:t.length*4,seg:5});function Wo(e,t,n,r=1){let i=e.sub(t,n);i.lathe([0,0,0],[[.12*r,-.04*r],[.12*r,.05*r],[.06*r,.09*r],[.05*r,.24*r]],K,{seg:8}),i.shell({closed:!0,plain:!0,bevel:.012,paint:V.pale,bend:24,stations:[{y:.2*r,ring:N(.05*r,.05*r,2,8)},{y:.32*r,ring:N(.05*r,.15*r,2,8)},{y:.44*r,ring:N(.03*r,.09*r,2,8)}]})}function Go(e,t,n,r,i,a=K){let o=e.sub(t,n),s=r*.4;o.lathe([0,0,0],[[0,r*.1],[s*.4,r*.28],[s*.76,r*.44],[s*.6,r*.62],[s*.98,r*.66],[s*1.04,r*.24],[r*.6,-r*.1],[r*.82,-r*.27],[r*1,-r*.35],[r*1.05,-r*.31],[r*1,-r*.24]],a,{seg:Math.round(14+r*16),paints:{0:V.silver,1:K,2:P.dark,3:P.dark,4:P.dark,5:P.dark,6:a,7:a,8:V.silver,9:V.silver}}),o.shell({closed:!0,plain:!0,paint:a,bend:15,bevel:.01,caps:[!1,!1],stations:[[1.01,-.26],[.78,-.03],[.61,.24],[.5,.64],[.456,.9+i/r]].map(([e,t])=>({y:r*t,ring:N(r*e,r*e)}))})}function Ko(e,t,n,r,i,a=K){let o=e.sub(t,n);o.shell({closed:!0,plain:!0,thick:r*.12,paint:a,back:P.dark,bend:15,bevel:.015,hem:{width:[0,0,r*.14,0],height:.02,paint:V.silver},lo:[[0,.16],[.5,0],[1,.16]],stations:[{y:-r*.5,ring:N(r*.5,r*.96,2.4,8)},{y:r*.1,ring:N(r*.46,r*.78,2.4,8)},{y:r*.9+i,ring:N(r*.42,r*.46,2,8)}]}),o.shell({closed:!0,plain:!0,paint:P.dark,bend:30,bevel:.01,caps:[Qi,!1],stations:[{y:r*.5,ring:N(r*.36,r*.5,2,8)},{y:r*.8,ring:N(r*.36,r*.44,2,8)}]}),o.box([r*.08,r*.9,r*1.1],[0,r*.12,0],V.pale,{bevel:0,top:[1,.7]})}function qo(e,t,n,r,i,a,o=0){for(let s=0;s<r;s++){let c=(o+s*360/r)*I;e.lathe([Math.sin(c)*n,t,Math.cos(c)*n],[[i,-.03],[i,i*.7],[i*.6,i*.9],[0,i*.9]],a,{seg:6})}}function Jo(e,t,n,r,{barrel:i=.5,studs:a=0}={}){let o=e.sub(t,[0,0,90]),[s,c]=[r/2,n*i],l=[[0,s+.05],[n*.3,s+.05],[n*.36,s-.02],[n*.62,s-.02],[n*.68,s+.02],[n*.96,s],[n,s-.05],[n*.94,s-.14],[c,s-.15],[c,.1],[c*1.16,.07]],u=[K,K,P.dark,K,V.deep,K,V.deep,P.dark,P.iron,K];if(o.lathe([0,0,0],[...l.map(([e,t])=>[e,-t]),...[...l].reverse()],P.iron,{seg:Math.round(14+n*16),paints:Object.fromEntries([...u,K,...[...u].reverse()].map((e,t)=>[t,e]))}),a)for(let e of[1,-1])qo(o.sub([0,0,0],[e>0?0:180,0,0]),s+.01,n*.82,a,.05,V.silver)}function Yo(e,t,n,r,i=.55){let a=Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2]);e.toward(t,n).lathe([0,0,0],[[0,-r*.7],[r*.8,-r*.4],[r,0],[r,a*i-r],[r*1.2,a*i-r*.8],[r*1.2,a*i],[r*.5,a*i+r*.1],[r*.5,a-r*.7],[r*.85,a-r*.4],[r*.85,a+r*.4],[0,a+r*.7]],V.deep,{seg:10,paints:{0:P.iron,1:P.iron,3:K,4:K,5:K,6:V.pale,7:P.iron,8:P.iron,9:P.iron}})}function Xo(e,t,n,r,{bore:i=r*.6,turn:a=0,paint:o=P.ivory}={}){let s=e.sub(t,n);s.lathe([0,0,0],[[i,-.125],[r*.95,-.125],[r,-.08],[r,.02],[r*.95,.06],[r*.85,.06],[r*.84,-.02],[r*.76,-.02],[r*.75,.125],[i,.125],[i,-.125]],o,{seg:Math.round(14+r*14),paints:{5:P.dark,6:P.dark,7:P.dark,9:P.dark}}),qo(s,.125,(i+r*.75)/2,6,.055,P.trim,a)}function Zo(){let e=new j,t=new L(e,[0,0,0]);Vo(t,.5,-66),t.lathe([0,0,0],[[0,-.18],[.34,-.18],[.4,-.1],[.4,.1],[.34,.18],[.24,.62]],K,{rot:[0,0,90],seg:16}),t.lathe([0,0,0],[[.24,-2.4],[.19,-2.1],[.19,-1.72],[.33,-1.6],[.4,-1.36],[.33,-1.12],[.19,-.98],[.19,-.4]],P.iron,{seg:14,paints:{2:K,3:K,4:K,5:K}});for(let e of[-.42,.42])li(t,[e,-2.75,0],.4,.72,.18,Po,{rot:[180,0,0],foot:.62,holes:!1,paint:V.deep});t.shell({closed:!0,plain:!0,paint:P.iron,bend:20,bevel:.03,stations:[{y:-2.36,ring:N(.48,.26,3.4)},{y:-2.1,ring:N(.5,.28,3.4)},{y:-1.86,ring:N(.22,.22,2.4)}]}),Lo(t,[{at:[.34,-2.72,.14],w:.03,d:.03},{at:[.34,-2.3,.16],w:.26,d:.2,k:.07},{at:[.28,-1.6,.14],w:.34,d:.26,k:.09},{at:[.22,-.9,.1],w:.24,d:.2,k:.05},{at:[.2,-.5,.08],w:.08,d:.06}],{paint:V.silver,trim:K,face:[.8,0,.6],wrap:80,thick:.08,hem:.055});for(let e of[-.14,0,.14])Ho(t,[e,-.6,-.36],[e*1.4,-2.5,-.3],.026);return Yo(t,[-.2,-.7,.3],[-.16,-2.3,.34],.1,.5),e}function Qo(){let e=new j,t=new L(e,[0,0,0]);Jo(t,[0,0,0],.2,.4,{barrel:.66}),t.shell({closed:!0,plain:!0,paint:P.iron,bend:20,bevel:.03,stations:[{at:[.24,-.7,0],rot:[0,0,12],ring:N(.12,.44,3.4)},{at:[.16,-.36,0],rot:[0,0,18],ring:N(.15,.36,3)},{at:[.02,0,0],ring:N(.17,.19,2.6)}]}),Lo(t,[{at:[.37,-.9,0],w:.4,d:.12,k:.06},{at:[.37,-.6,0],w:.45,d:.18,k:.09},{at:[.25,-.2,0],w:.32,d:.16,k:.08},{at:[.17,.14,0],w:.14,d:.08,k:.03},{at:[.16,.36,0],w:.02,d:.02}],{paint:V.silver,trim:K,face:[1,.3,0],wrap:74,thick:.07,hem:.045});let n=(e,n,r)=>void t.lathe(e,[[0,-r-.012],[n*.6,-r-.012],[n*.9,-r+.012],[n*.9,r-.012],[n*.6,r+.012],[0,r+.012]],K,{rot:[90,0,0],seg:14,paints:{0:P.iron,4:P.iron}}),r=(e,n,r,i,a=V.silver)=>{let o=(t,r)=>[e[0]+(n[0]-e[0])*t+i[0]*r,e[1]+(n[1]-e[1])*t+i[1]*r,e[2]+(n[2]-e[2])*t];Bo(t,[{at:o(.06,0),w:r*.8,d:r*.8},{at:o(.36,r*.5),w:r,d:r*1.15},{at:o(.94,0),w:r*.72,d:r*.7}],a,{face:i,bend:44})};for(let e=0;e<4;e++){let i=.36-e*.24,a=[.94,1.06,1.02,.86][e],[o,s,c]=[[.33,-.82,i],[.26,-.86-.44*a,i*.96],[-.22,-.92-.46*a,i*.9]];n(o,.09,.09),n(s,.085,.085),n(c,.07,.07),r(o,s,.095,[1,0,0]),r(s,c,.085,[-.12,-1,0]),Bo(t,[{at:c,w:.07,d:.065},{at:[c[0]-.17,c[1]+.16,c[2]],w:.066,d:.06},{at:[c[0]-.12,c[1]+.48*a,c[2]*.96],w:.01,d:.01}],V.pale,{bend:44})}let[i,a]=[[.02,-.42,.4],[-.34,-.62,.46]];return n(i,.095,.09),n(a,.08,.08),r(i,a,.095,[-.4,1,0]),Bo(t,[{at:a,w:.075,d:.07},{at:[-.5,-.82,.42],w:.07,d:.06},{at:[-.4,-1.14,.36],w:.01,d:.01}],V.pale,{bend:44}),e}function $o(){let e=new j,t=new L(e,[.34,.1,0],[0,0,-17]);t.shell({closed:!0,plain:!0,paint:P.dark,bevel:.05,bend:16,stations:[{y:-.8,ring:N(.9,1,2.8)},{y:.1,ring:N(1.16,1.3,2.8)},{y:1.38,ring:N(.6,.74,2.8)}]});let n=(e,t,n,r=.08)=>[[-e*.5,t*.96],[-e*.1,t],[e*.36,t*.99],[e*.8+n,t*.86+n,r],[e*.99,t*.4],[e*1.03,0],[e*.99,-t*.4],[e*.8+n,-t*.86-n,r],[e*.36,-t*.99],[-e*.1,-t],[-e*.5,-t*.96]],r=t.shell({thick:.17,paint:P.ivory,back:P.dark,bevel:.07,stations:[{y:0,ring:n(1.98,2.02,.2)},{y:.22,ring:n(1.7,1.76,.1)},{y:.62,ring:n(1.4,1.48,.03)},{y:1.06,ring:n(1.1,1.18,0)},{y:1.42,ring:n(.78,.86,0)}],lo:[[0,.05],[.14,0],[.34,.1,1],[.5,0],[.66,.1,1],[.86,0],[1,.05]],marks:[.41,.435,.46,.54,.565,.59].map(e=>({s:[e-.0075,e+.0075],t:[.4,.66],depth:`open`,slope:.03,corner:.05,paint:P.bronze})),hem:{width:[.15,.15,.2,0],height:.075,paint:P.trim}});for(let e of[.24,.27,.3,.7,.73,.76])R(t.onto(r.stand(e,.24)),[0,0,0],.055);t.lathe([0,1.34,0],[[.56,0],[.8,0],[.82,.1],[.72,.18],[.6,.18],[.56,.3],[.34,.36],[0,.36]],P.bronze,{seg:30,paints:{2:P.trim,4:P.ivory,5:P.ivory}}),t.shell({thick:.1,plain:!0,paint:P.bronze,back:P.dark,bevel:.035,stations:[{y:-.2,ring:n(1.74,1.78,.04)},{y:.12,ring:n(1.7,1.74,.02)}]}),t.shell({closed:!0,plain:!0,paint:P.iron,bevel:.02,caps:[P.dark,P.dark],stations:[{y:-.48,ring:N(1.4,1.46,2.5)},{y:-.02,ring:N(1.4,1.46,2.5)}]}),t.shell({closed:!0,plain:!0,paint:P.amber,bevel:.01,caps:[!1,!1],stations:[{y:-.34,ring:N(1.415,1.475,2.5)},{y:-.28,ring:N(1.415,1.475,2.5)}]});for(let e=0;e<=20;e++){let n=(-28+236*e/20)*Math.PI/180,r=e=>Math.sign(e)*Math.abs(e)**(2/2.5);t.box([.07,.4,.2],[r(Math.sin(n))*1.47,-.28,r(Math.cos(n))*1.53],P.trim,{rot:[0,n*180/Math.PI,0],bevel:.015})}for(let[e,n,r,i,a,o]of[[2,-1.36,1,1.16,1.12,15],[1,-.92,.7,1.3,1.28,11],[0,-.44,.72,1.42,1.44,7]]){let s=t.sub([0,n,0],[0,0,o]),c=e===2,l=(e,t)=>$r(-20,200,i*e,a*e,t,{n:3}),u=s.shell({thick:.11,paint:e===1?P.bronze:P.ivory,back:P.dark,bevel:.045,plain:!c,stations:[{y:-r,ring:l(1.05,.16)},{y:-r*.45,ring:l(1,.15)},{y:.06,ring:l(.93,.12)}],lo:c?[[0,.5],[.24,.24],[.5,0,1],[.76,.24],[1,.5]]:[[0,.2],[.5,0,1],[1,.2]],hem:{width:[.09,.09,.12,0],height:.05,paint:P.trim}});for(let e of[.1,.9])R(s.onto(u.stand(e,c?.8:.6)),[0,0,0],.06)}return e}function es(){let e=new j,t=new L(e,[0,0,0]);t.lathe([0,0,0],[[0,-.6],[.5,-.6],[.7,-.5],[.78,-.3],[.8,0],[.78,.3],[.7,.5],[.5,.6],[0,.6]],P.iron,{rot:[0,0,90],seg:28,paints:{1:P.bronze,6:P.bronze}}),mi(t,[0,-.78,0],.72,.3,void 0,{rollers:12,studs:10,deep:.2}),t.lathe([0,0,0],[[.42,-2.2],[.42,-1.7],[.5,-1.66],[.5,-1.46],[.42,-1.42],[.42,-.9]],P.iron,{seg:20,paints:{2:P.trim}}),t.shell({closed:!0,plain:!0,paint:P.bronze,bevel:.045,bend:14,stations:[{y:-2.36,ring:N(.72,.52,4)},{y:-2.06,ring:N(.66,.54,3.6)},{y:-1.8,ring:N(.48,.48,3)}]});for(let e of[-.6,.6])li(t,[e,-2.75,0],.6,.62,.22,void 0,{foot:.84,holes:!1});let n=t.shell({thick:.12,paint:P.ivory,back:P.dark,bevel:.05,stations:[{y:-2.2,ring:$r(-14,194,.84,.8,.12)},{y:-1.5,ring:$r(-14,194,.92,.9,.14)},{y:-.9,ring:$r(-14,194,.88,.86,.12)}],lo:[[0,.2],[.5,0,1],[1,.2]],hem:{width:.1,height:.05,paint:P.trim}});for(let e of[.28,.4,.6,.72])R(t.onto(n.stand(e,.2)),[0,0,0],.055);for(let e of[-.36,.36])ui(t,[-.46,-.96,e],[-.42,-2.2,e*.9],.12);return pi(t,[[-.62,-.8,0],[-.78,-1.3,0],[-.76,-1.9,0],[-.52,-2.3,0]],.12,void 0,{rib:.08}),e}function ts(){let e=new j,t=new L(e,[0,0,0]);ci(t,[0,0,0],.56,1.72,void 0,{barrel:.5,crown:1.14}),t.shell({closed:!0,plain:!0,paint:P.iron,bevel:.05,bend:14,stations:[{y:-2.9,ring:N(.46,.46,2.6)},{y:-1.4,ring:N(.44,.5,2.8)},{y:-.3,ring:N(.36,.5,2.8)}]}),fi(t,[0,-2.62,0],[0,-3.02,0],.62,.5,3);let n=t.shell({thick:.13,paint:P.ivory,back:P.dark,bevel:.05,stations:[{y:-2.78,ring:$r(-68,248,1,1,.1,{n:5})},{y:-2.36,ring:$r(-68,248,.86,.88,.1,{n:5})},{y:-1.5,ring:$r(-68,248,.8,.84,.1,{n:5})},{y:-.7,ring:$r(-68,248,.82,.88,.1,{n:5})}],hi:[[0,.72],[.3,.92],[.5,1],[.7,.92],[1,.72]],hem:{width:[.11,.11,.16,.12],height:.06,paint:P.trim},marks:[{s:[.12,.26],t:[.3,.72],depth:`open`,corner:.09,paint:P.bronze},{s:[.74,.88],t:[.3,.72],depth:`open`,corner:.09,paint:P.bronze}]});for(let e of[.1,.16,.84,.9])R(t.onto(n.stand(e,.16)),[0,0,0],.05);for(let e of[-.56,.56])di(t,[.12,-2,e],[.12,-.9,e],.14,.035,8,P.trim);let r=t.sub([.62,-1.7,0],[0,90,0]),i=(e,t,n)=>[...M(-72,-20,e,t,{n:3,pow:2.4}),[0,t+n,.06],...M(20,72,e,t,{n:3,pow:2.4})],a=r.shell({rot:[2,0,0],thick:.13,paint:P.ivory,back:P.dark,bevel:.055,stations:[{y:-1.3,ring:i(.76,.52,.12)},{y:-.5,ring:i(.8,.54,.16)},{y:.6,ring:i(.7,.5,.18)},{y:1.7,ring:i(.42,.42,.18)},{y:2.3,ring:i(.2,.34,.12)}],lo:[[0,.1],[.5,0,1],[1,.1]],hi:[[0,.62],[.5,1,1],[1,.62]],hem:{width:[.1,.1,.13,.1],height:.055,paint:P.trim}});for(let e of[.2,.32,.68,.8])R(r.onto(a.stand(e,.14)),[0,0,0],.055);t.shell({rot:[0,90,0],at:[0,0,0],thick:.1,plain:!0,paint:P.bronze,bevel:.04,stations:[{y:-.72,ring:M(42,138,.94,.84,{n:5})},{y:0,ring:M(48,132,.98,.78,{n:5})},{y:.42,ring:M(56,124,.84,.66,{n:5})}],hem:{width:.08,height:.045,paint:P.trim}});let o=(e,t)=>[[-e,-t*.3],[0,-t],[e,-t*.3],[e*.7,t],[-e*.7,t]].map(([e,t])=>[e,t,.02]);t.shell({closed:!0,plain:!0,paint:P.ivory,bevel:.03,stations:[{at:[0,-1.72,-.86],rot:[-6,0,0],ring:o(.09,.12)},{at:[0,-.86,-1.02],rot:[-10,0,0],ring:o(.17,.34)},{at:[0,-.1,-1.24],rot:[-22,0,0],ring:o(.18,.4),crease:.03},{at:[0,.46,-1.54],rot:[-34,0,0],ring:o(.13,.26)},{at:[0,.86,-1.84],rot:[-40,0,0],ring:o(.03,.05)}]});for(let e of[-1,1])t.shell({closed:!0,plain:!0,paint:P.bronze,bevel:.03,stations:[{at:[e*.17,-1.3,-.84],rot:[-8,0,0],ring:o(.08,.16)},{at:[e*.21,-.5,-1],rot:[-12,0,0],ring:o(.1,.32)},{at:[e*.17,.08,-1.18],rot:[-24,0,0],ring:o(.05,.16)}]});ci(t,[0,-.42,-1.02],.13,.66,void 0,{studs:0});for(let e of[-.34,0,.34])pi(t,[[-.42,-.5,e],[-.7,-1,e],[-.74,-1.8,e],[-.56,-2.5,e*.9]],e?.11:.14,void 0,{rib:e?0:.08});return e}function ns(){let e=new j,t=new L(e,[0,0,0]);t.lathe([0,0,0],[[0,-.34],[.34,-.34],[.44,-.24],[.47,-.08],[.44,.08],[.34,.2],[0,.22]],P.iron,{seg:22}),t.lathe([0,.02,0],[[.42,-.08],[.52,-.07],[.54,0],[.52,.07],[.42,.08]],P.trim,{seg:22}),t.shell({closed:!0,plain:!0,paint:P.bronze,bevel:.05,stations:[{y:-.94,ring:N(.23,.58,4)},{y:-.56,ring:N(.27,.56,4)},{y:-.22,ring:N(.25,.42,3.4)}],at:[.14,0,0]}),t.shell({at:[.14,0,0],thick:.08,plain:!0,paint:P.ivory,bevel:.035,stations:[{y:-.96,ring:$r(36,144,.36,.68,.07,{pow:3,n:3,near:24})},{y:-.56,ring:$r(36,144,.38,.66,.08,{pow:3,n:3,near:24})},{y:-.14,ring:$r(36,144,.34,.5,.07,{pow:3,n:3,near:24})}],lo:[[0,.12],[.5,0,1],[1,.12]],hem:{width:.06,height:.035,paint:P.trim}});let n=(e,n,r)=>{for(let i=0;i+1<e.length;i++){let a=1-i*.07;_i(t,e[i],e[i+1],n*a,r*a,n*a*.92,r*a*.88,i%2?P.bronze:P.ivory)}for(let n of e.slice(0,-1))t.lathe(n,[[0,-r*.56],[r*.46,-r*.56],[r*.54,-r*.46],[r*.54,r*.46],[r*.46,r*.56],[0,r*.56]],P.trim,{rot:[90,0,0],seg:12})};for(let e=0;e<4;e++){let t=.42-e*.28;n([[.24,-.9,t],[.2,-1.24,t],[-.16,-1.38,t*.96],[-.38,-1.14,t*.92],[-.34,-.9,t*.92]],.27,.245)}return n([[-.04,-.42,.42],[-.32,-.62,.56],[-.46,-.9,.44],[-.36,-1.1,.28]],.27,.27),e}let rs={tip:14.6,base:3.2,edge:.98,back:-.85,offGrip:-1.35};rs.edge,rs.edge,rs.tip,rs.back,rs.tip,rs.tip;let is={at:[0,3.9,-2.75],lean:[-4,0,0],radius:3.7,bone:[.95,2.5,-1.9],turn:[-34,0,-38],vents:[66,104]},as=is.vents.map(e=>{let t=new L(new j,is.bone,is.turn),n=new L(new j,is.at,is.lean);return{at:t.back(n.at([Math.sin(e*I)*is.radius,Math.cos(e*I)*is.radius,-.6])),rot:t.undo([78,0,0])}}),os=[3,150],ss=[[24,5],[58,4],[92,6],[128,3]],cs=[[7,2.5,3],[19,1.35,8],[37,1.9,12],[52,1.05,16],[77,1.45,24]];function ls(){let e=new j,t=new L(new j,is.bone,is.turn),n=new L(e,t.back(is.at),t.undo(is.lean)),r=(e,t,n=0)=>[Math.sin(e*I)*t,Math.cos(e*I)*t,n],i=is.radius,a=e=>.55+.45*Math.min(Math.max((e-10)/110,0),1),o=(e,t,n,i,o)=>{let s=Math.max(2,Math.ceil((t-e)/n));return Array.from({length:s+1},(n,c)=>{let l=e+(t-e)*c/s;return{at:r(l,i),rot:[0,0,-(90+l)],ring:o(a(l))}})};n.shell({closed:!0,paint:P.ivory,bevel:.05,bend:9,caps:[P.bronze,P.dark],stations:o(os[0],os[1],14,i,e=>[[.16*e,.3*e,.04],[-.3*e,.32*e,.05],[-.46*e,0,.05],[-.3*e,-.32*e,.05],[.16*e,-.3*e,.04]])}),n.shell({closed:!0,plain:!0,paint:P.dark,bevel:.02,bend:11,stations:o(os[0]+1,os[1]-5,16,i-.3,e=>Jr([[.22*e,.17*e],[-.2,.17*e],[-.2,-.17*e],[.22*e,-.17*e]],.02))});for(let[e,t]of[[8,34],[40,60],[73,97],[111,138]])n.shell({closed:!0,plain:!0,paint:P.vein,bevel:.008,bend:11,stations:o(e,t,16,i-.33,e=>Jr([[.03,.17*e+.025],[-.03,.17*e+.025],[-.03,-.17*e-.025],[.03,-.17*e-.025]],.008))});let s=i-.66;n.shell({closed:!0,plain:!0,paint:P.gold,bevel:.018,bend:10,stations:o(os[0],os[1]-12,16,s,()=>Jr([[.07,.11],[-.05,.13],[-.05,-.13],[.07,-.11]],.018))});for(let e=6;e<os[1]-13;e+=4){let t=Math.round((e-6)/4)%5==0;n.box([.045,t?.26:.13,.2],r(e,s-(t?.16:.1)),P.gold,{rot:[0,0,-e],bevel:0})}for(let e of[12,38,66,104,132])n.box([.16,.42,.3],r(e,i-.48),P.bronze,{rot:[0,0,-e],top:[1.5,1.1],bevel:.03});for(let e of[31,85,121,144]){let t=a(e);n.shell({closed:!0,plain:!0,paint:P.bronze,bevel:.03,bend:30,stations:o(e-2.4,e+2.4,3,i,()=>Jr([[.2*t,.35*t],[-.34*t,.37*t],[-.52*t,0],[-.34*t,-.37*t],[.2*t,-.35*t]],.03))});for(let a of[1,-1])n.sub(r(e,i+.02,a*.37*t),[a*90,0,0]).lathe([0,0,0],[[.075,-.03],[.075,.05],[.05,.08],[0,.08]],P.trim,{seg:8})}for(let[e,t]of ss)for(let o=0;o<t;o++){let t=e+o*5.4,s=a(t),c=.2*s+.03;n.sub(r(t,i+.34*s),[0,0,-t]).extrude([[-c*1.25,0],[c*1.25,0],[c*1.1,.12*s],[c*.62,.52*s],[-c*.62,.52*s],[-c*1.1,.12*s]],.34*s,[0,0,0],P.bronze,{bevel:.03,edgePaint:P.trim})}for(let[e,t,a]of cs){let o=n.sub(r(e,i+.12),[0,0,-e-a]),s=.13+t*.045,c=(e,t)=>[[0,t,.012],[s*e,0,.012],[0,-t,.012],[-s*e,0,.012]];o.shell({closed:!0,plain:!0,paint:P.ivory,bevel:.02,bend:40,stations:[{y:0,ring:c(.8,.1)},{at:[-t*.02,t*.3,0],ring:c(1,.09)},{at:[t*.03,t*.72,0],ring:c(.6,.055)},{at:[t*.13,t,0],ring:c(.06,.01)}]}),n.sub(r(e,i+.2),[0,0,-e-a]).shell({closed:!0,plain:!0,paint:P.gold,bevel:.025,stations:[{y:0,ring:Jr([[.24,.17],[-.24,.17],[-.24,-.17],[.24,-.17]],.03)},{y:.26,ring:Jr([[.17,.12],[-.17,.12],[-.17,-.12],[.17,-.12]],.03)}]})}for(let e of is.vents){let t=n.sub(r(e,i,0),[-90,0,0]);t.lathe([0,0,0],[[.3,-.42],[.42,-.4],[.46,-.3],[.46,.34],[.52,.38],[.52,.5],[.4,.56],[0,.5]],P.bronze,{seg:24,paints:{3:P.trim,4:P.trim,6:P.dark}}),t.lathe([0,-.4,0],[[0,-.06],[.2,-.06],[.3,0]],P.iron,{seg:20}),si(t,[0,.5,0],.46,6,.035)}for(let t of as)ti(new L(e,[0,0,0]),t.at,t.rot,.36,.56);let c=new L(e,[0,0,0]);for(let[e,a,o]of[[50,.62,.34],[118,.5,.42]]){let s=[.3,e<90?.34:-.3,-.1],l=n.at(r(e,i-.62,-.12)),u=n.at(r(e+(e<90?14:-12),i*a,-.62));_i(c,s,u,o,o*1.15,o*.72,o*.8,P.bronze),_i(c,u,l,o*.72,o*.8,o*.5,o*.6,P.iron),ci(c.sub(u,t.undo([0,90,0])),[0,0,0],o*.52,o*1.7,void 0,{studs:0}),c.toward(l,u).lathe([0,0,0],[[.12,-.16],[.26,-.12],[.28,.08],[.18,.2]],P.trim,{seg:14});let d=(e,t,n,r)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n+r];ui(c,d(s,u,.18,-.3),d(u,l,.55,-.2),.09)}let l=c.sub([.16,.05,0],[0,0,-90]);return mi(l,[0,0,0],.62,.34,void 0,{rollers:0,studs:8}),l.lathe([0,0,0],[[0,-.42],[.42,-.42],[.46,-.36],[.46,.36],[.36,.44],[.2,.44],[.16,.38],[0,.38]],P.iron,{seg:26,paints:{4:P.trim,5:P.trim}}),e}function us(e,t,n,r,i,a,o){let s=e.sub(t,n),c=i/a;s.shell({closed:!0,plain:!0,paint:P.dark,bevel:.02,bend:30,stations:[{y:-i,ring:N(r*.24,.07,3,8)},{y:0,ring:N(r*.42,.1,3,8)}]});for(let e=a-1;e>=0;e--){let t=1-e/a*.42,n=c*1.5;s.sub([0,-e*c,.05],[-9,0,0]).shell({thick:.05,plain:!0,paint:o,back:P.dark,bevel:.022,bend:26,stations:[{y:-n,ring:Qr(r*.5*t,.1,.05,{span:82,near:20,n:2,crease:.02})},{y:0,ring:Qr(r*.42*t,.09,.03,{span:82,near:20,n:2,crease:.02})}],lo:[[0,.46],[.5,0,1],[1,.46]],hem:{width:[0,0,.045,0],height:.02,paint:P.trim}})}s.lathe([0,-i*1.03,.04],[[r*.22,.06],[r*.32,.03],[r*.32,-.05],[r*.24,-.09],[r*.2,-.2],[0,-.3]].reverse(),P.gold,{seg:12})}function ds(){let e=new j,t=new L(e,[0,0,0]);fi(t,[0,-.5,-.06],[0,.42,-.04],.6,.5,6),t.lathe([0,.34,-.04],[[.5,0],[.66,.02],[.68,.1],[.6,.18],[.46,.18]],P.bronze,{seg:26,paints:{1:P.trim}}),t.shell({closed:!0,plain:!0,paint:P.dark,bevel:.06,bend:18,stations:[{y:.36,ring:N(.52,.56,2.8)},{y:.8,ring:N(.68,.72,2.8)},{y:1.4,ring:N(.74,.78,2.8)},{y:2,ring:N(.6,.66,2.6)}],at:[0,0,-.1]});let n=(e,t,n,r)=>Qr(e,t,n,{span:128,pow:2.3,near:17,n:4,crease:.05,dz:r}),r=t.shell({thick:.13,paint:P.ivory,back:P.dark,bevel:.05,bend:12,stations:[{y:1.34,ring:n(.98,1.06,.2,-.02)},{y:1.62,ring:n(.96,1.02,.16,-.06)},{y:2,ring:n(.84,.88,.13,-.12)},{y:2.34,ring:n(.62,.64,.1,-.2)},{y:2.58,ring:n(.3,.32,.06,-.28)}],lo:[[0,.02],[.2,.05],[.36,.16],[.5,0,1],[.64,.16],[.8,.05],[1,.02]],hem:{width:[0,0,.12,0],height:.06,paint:P.gold},marks:[{s:[.484,.516],t:[.3,.62],depth:.05,slope:.03,paint:P.vein,plain:!0}]});for(let[e,r,i,a,o]of[[1.78,.97,1.02,-.08,P.bronze],[1.92,.93,.97,-.11,P.gold]])t.shell({thick:.07,plain:!0,paint:o,back:P.dark,bevel:.025,bend:16,stations:[{y:e,ring:n(r,i,.14,a)},{y:e+.13,ring:n(r-.04,i-.04,.13,a-.02)}]});t.lathe([0,2.5,-.24],[[.36,-.06],[.36,.02],[.24,.1],[0,.13]],P.bronze,{seg:16,paints:{1:P.trim}}),t.extrude([[.86,1.86],[.84,2.3],[.62,2.86],[.18,3.42],[-.42,3.86],[-.2,3.3],[-.3,2.86],[-.62,2.5],[-.5,2.3],[.1,2.3]],.13,[0,0,-.02],P.ivory,{rot:[0,-90,0],bevel:.045,edgePaint:P.gold}),t.extrude([[.8,1.9],[.76,2.24],[.54,2.66],[.2,2.96],[.06,2.5],[.3,2.2]],.24,[0,0,-.02],P.bronze,{rot:[0,-90,0],bevel:.05}),Zr(e,e=>{e.sub([.57,1.99,-.1],[0,-14,-20]).extrude([[.6,-.08],[.5,.2],[.2,.46],[-.26,.6],[-.94,.62],[-.6,.36],[-.5,.02],[0,-.14]],.1,[0,0,0],P.ivory,{rot:[0,-90,0],bevel:.035,edgePaint:P.gold}),e.sub([.36,1.3,.75],[4,14,0]).extrude([[-.23,-.07],[.02,-.06],[.25,.06],[.27,.12],[0,.06],[-.2,0]],.08,[0,0,0],P.heart,{bevel:.012}),e.sub([.4,1.16,.82],[0,20,9]).box([.56,.08,.2],[0,0,0],P.bronze,{bevel:.03,cut:[[1,0,1,.8]]});let t=(e,t,n,r)=>$r(n,132,e,t,.06,{near:22,n:3}).map(([e,t,n])=>n?[e,t+r,n]:[e,t+r]),n=e.shell({thick:.1,paint:P.ivory,back:P.dark,bevel:.04,bend:13,out:[1,0,.4],stations:[{y:.12,ring:t(.62,.86,30,.02)},{y:.56,ring:t(.8,.9,28,0)},{y:1,ring:t(.9,.94,33,-.03)},{y:1.52,ring:t(.9,.9,40,-.06)}],lo:[[0,0],[.4,.1],[.7,.34],[1,.5]],hi:[[0,.78],[.22,.92],[1,1]],hem:{width:[.09,.08,.09,0],height:.045,paint:P.trim}});for(let t of[.56,.66,.76])R(e.onto(n.stand(.86,t)),[0,0,0],.04);e.lathe([.86,1.34,-.2],[[.38,0],[.4,.05],[.4,.14],[.34,.18],[.3,.14],[.28,.02],[0,.02]],P.bronze,{rot:[0,0,-90],seg:26,paints:{2:P.trim,3:P.trim,5:P.dark}}),gi(e,[.93,1.34,-.2],.25,.09,10,void 0,{rot:[0,90,0],spokes:0,hub:.4,tooth:P.trim});let r=(e,t)=>[[0,t,.02],[e,0,.02],[0,-t*.6],[-e,0,.02]];for(let[t,n,i]of[[.09,.82,P.bronze],[0,1,P.gold]])e.shell({closed:!0,plain:!0,paint:i,bevel:.015,bend:20,at:[t,-t*.4,-t*.5],stations:[{at:[.03,.86,.98],rot:[0,0,-70],ring:r(.1,.1)},{at:[.24,.76+(1-n)*.1,.99],rot:[0,12,-122],ring:r(.15,.1)},{at:[.45,.86-.42*n,.92],rot:[0,22,-152],ring:r(.14,.08)},{at:[.56,.86-.94*n,.94],rot:[-8,24,-172],ring:r(.015,.012)}]});ui(e,[.62,-.42,-.66],[.52,.42,-.62],.1),pi(e,[[.44,.42,.34],[.6,.12,.5],[.66,-.26,.42],[.52,-.5,.2]],.085)}),t.shell({closed:!0,plain:!0,paint:P.gold,bevel:.03,bend:16,at:[0,0,.78],stations:[{y:.82,ring:[[0,.34,.03],[.15,.16,.03],[.12,-.08],[-.12,-.08],[-.15,.16,.03]]},{y:.94,ring:[[0,.4,.03],[.14,.16,.03],[.12,-.08],[-.12,-.08],[-.14,.16,.03]]},{y:1.5,ring:[[0,.33,.03],[.09,.18,.03],[.1,-.08],[-.1,-.08],[-.09,.18,.03]]}]}),t.box([.46,.08,.16],[0,.63,.82],P.dark,{bevel:.01}),t.box([.34,.12,.2],[0,.53,.86],P.bronze,{bevel:.04,cut:[[1,0,1,.74],[-1,0,1,.74]]});for(let e of[1,-1])us(t,[e*.31,.52,.82],[-27,e*15,e*4],.46,1.04,4,P.bronze);us(t,[0,.54,.9],[-30,0,0],.56,1.32,4,P.ivory),t.shell({thick:.1,paint:P.bronze,back:P.dark,bevel:.045,plain:!0,stations:[{y:.86,ring:M(124,236,.88,.94,{n:6})},{y:1.5,ring:M(124,236,.9,.98,{n:6})},{y:2.1,ring:M(124,236,.78,.92,{n:6})},{y:2.42,ring:M(124,236,.58,.8,{n:6})},{y:2.62,ring:M(124,236,.3,.56,{n:6})}],hem:{width:[0,0,.09,0],height:.045,paint:P.trim}});for(let e=2;e>=0;e--)ei(t,[0,.98-e*.27,-.78-e*.09],[-13-e*5,180,0],.7+e*.08,.36,.42,{span:78,flare:1.08,point:.16,plain:!0,thick:.07,paint:e%2?P.bronze:P.ivory,hem:[0,0,.06,0]});ci(t,[0,.36,-.52],.12,1.2,void 0,{studs:0});for(let e of[.1,.16,.84,.9])R(t.onto(r.stand(e,.22)),[0,0,0],.045);return e}function fs(){let e=new j,t=new L(e,[0,0,0]);t.lathe([0,0,0],[[.7,-2.8],[.7,-2.56],[.5,-2.4],[.5,-1.8],[.58,-1.76],[.58,-1.54],[.5,-1.5],[.5,-1.06],[.62,-1],[.62,-.7],[.5,-.3],[0,-.3]],P.iron,{seg:22,paints:{4:P.trim}}),t.shell({closed:!0,plain:!0,paint:P.bronze,bevel:.05,bend:14,stations:[{y:-3.05,ring:N(.86,.6,4)},{y:-2.6,ring:N(.8,.66,4)},{y:-2.3,ring:N(.6,.56,3)}]});for(let e of[-.72,.72])li(t,[e,-3.7,0],.74,1,.28,void 0,{foot:.86,holes:!1});let n=(e,t,n)=>[...M(-62,-16,e,t,{n:3,pow:2.3}),[.06,t+n,.07],...M(24,78,e,t,{n:3,pow:2.3}),[e*1.07,-t*.05,.07],...M(112,152,e,t,{n:3,pow:2.3})],r=t.shell({at:[.04,0,0],thick:.13,paint:P.ivory,back:P.dark,bevel:.05,stations:[{y:-3.12,ring:n(.98,.98,.1)},{y:-2.6,ring:n(1.04,1.06,.14)},{y:-1.6,ring:n(1.2,1.24,.16)},{y:-.7,ring:n(1.18,1.2,.14)},{y:-.2,ring:n(1.06,1.06,.1)}],lo:[[0,.12],[.16,.02],[.34,0],[.6,.02],[1,.16]],hi:[[0,.84],[.34,1],[.68,.96],[1,.8]],hem:{width:[.13,.13,.17,.12],height:.055,paint:P.trim}});for(let e of[.46,.5,.54,.58])R(t.onto(r.stand(e,.1)),[0,0,0],.055);let i=(e,t)=>[...M(-54,-16,.92,e,{n:3,pow:2.3}),[.06,e+t,.07],...M(24,50,.92,e,{n:2,pow:2.3})];t.shell({at:[.02,0,0],thick:.1,paint:P.bronze,bevel:.035,plain:!0,stations:[{y:-3.42,ring:i(.96,.12)},{y:-2.86,ring:i(.96,.1)}],lo:[[0,.24],[.54,0],[1,.24]],hem:{width:[0,0,.09,0],height:.04,paint:P.trim}});for(let[e,n]of[[-.3,.13],[.02,.1],[.32,.13]])pi(t,[[e*1.2,-.5,-.7],[e,-1.1,-.86],[e,-1.8,-.84],[e*.9,-2.5,-.62]],n);t.box([1.1,.2,.42],[0,-1.44,-.72],P.bronze,{bevel:.05,cut:[[1,0,-1,.8],[-1,0,-1,.8]]});for(let e of[-.42,.42])R(t.sub([e,-1.44,-.93],[-90,0,0]),[0,0,0],.05);return e}function ps(){let e=new j,t=new L(e,[0,0,0]);ci(t,[0,0,0],.66,2.06,void 0,{barrel:.52,crown:1.16}),t.shell({closed:!0,plain:!0,paint:P.iron,bevel:.05,bend:14,stations:[{y:-4.3,ring:N(.4,.42,3)},{y:-3,ring:N(.42,.5,3)},{y:-1.2,ring:N(.46,.6,3)},{y:-.3,ring:N(.44,.52,3)}]}),t.shell({closed:!0,paint:P.bronze,bevel:.07,plain:!0,stations:[{y:-3.5,ring:N(.6,.5,2.8)},{y:-2.9,ring:Yr(N(.76,.72,2.8),1,1,0,-.32)},{y:-1.9,ring:Yr(N(.8,.82,2.8),1,1,0,-.44)},{y:-1.1,ring:Yr(N(.82,.66,2.8),1,1,0,-.34)},{y:-.72,ring:Yr(N(.54,.4,2.8),1,1,0,-.2)}]});for(let e=0;e<5;e++){let n=-1.36-e*.26,r=1-Math.abs(e-1.9)*.055;t.shell({at:[0,n,-.42],thick:.07,plain:!0,bevel:.025,paint:e%2?P.ivory:P.bronze,stations:[{y:-.2,ring:M(118,242,1.1*r,.98*r,{n:7,pow:2.6})},{y:.09,ring:M(118,242,1*r,.86*r,{n:7,pow:2.6})}]})}for(let e of[.46,-.46])ti(t,[e,-3.06,-1.24],[36,0,0],.36,.54),pi(t,[[e,-2.96,-1.16],[e*1.1,-2.6,-1.12],[e*1.5,-2.2,-.96]],.12,void 0,{ends:1});for(let e of[1,-1]){let n=(t,n)=>$r(38,140,t,n,.05,{near:20,n:3}).map(([t,n,r])=>r?[t*e,n,r]:[t*e,n]),r=t.shell({thick:.13,paint:P.ivory,back:P.dark,bevel:.05,out:[e,0,0],stations:[{y:-4,ring:n(1.1,1.12)},{y:-3.2,ring:n(.98,1)},{y:-2.1,ring:n(1.08,1.12)},{y:-1.2,ring:n(1.12,1.16)},{y:-.66,ring:n(1.02,1.08)}],lo:[[0,0],[.5,.05],[1,.3]],hi:[[0,1],[.6,.98],[1,.8]],hem:{width:[0,.14,.15,.12],height:.055,paint:P.trim},marks:[.42,.5,.58,.66].map(e=>({s:[.62,.86],t:[e,e+.05],depth:`open`,corner:.05,paint:P.bronze}))});for(let e of[.36,.48,.6])R(t.onto(r.stand(e,.14)),[0,0,0],.055);t.shell({plain:!0,paint:P.vein,out:[e,0,1],stations:[{y:-3.3,ring:M(43*e,52*e,1.08,1.09,{n:3})},{y:-2.1,ring:M(43*e,52*e,1.17,1.21,{n:3})},{y:-1.3,ring:M(43*e,52*e,1.21,1.25,{n:3})}]})}let n=(e,t,n,r=0)=>Qr(e,t,n,{span:47,near:14,n:3,dz:r}),r=t.shell({thick:.17,paint:P.ivory,back:P.dark,bevel:.07,stations:[{y:-4.42,ring:n(1.42,1.46,.36,.1)},{y:-3.9,ring:n(1.26,1.28,.3,.06)},{y:-3.1,ring:n(1.16,1.18,.3,.02)},{y:-2.1,ring:n(1.26,1.3,.34)},{y:-1.2,ring:n(1.3,1.34,.38)},{y:-.36,ring:n(1.18,1.26,.38)}],lo:[[0,.16],[.5,0,1],[1,.16]],hi:[[0,.86],[.5,1,1],[1,.86]],hem:{width:[.13,.13,.17,.15],height:.06,paint:P.trim}});for(let e of[.3,.42,.58,.7])R(t.onto(r.stand(e,.84)),[0,0,0],.06);let i=t.sub([0,.08,.36],[-6,0,0]);i.shell({thick:.14,paint:P.ivory,back:P.dark,bevel:.055,stations:[{y:-.92,ring:Qr(.7,.78,.16,{span:74})},{y:-.3,ring:Qr(.98,.98,.26,{span:74})},{y:.4,ring:Qr(.96,.98,.3,{span:74})},{y:1.1,ring:Qr(.62,.8,.26,{span:74})}],lo:[[0,.24],[.5,0,1],[1,.24]],hi:[[0,.62],[.3,.78],[.5,1,1],[.7,.78],[1,.62]],hem:{width:.12,height:.06,paint:P.trim}}),i.shell({at:[0,.04,.12],thick:.16,paint:P.bronze,bevel:.05,plain:!0,stations:[{y:-.5,ring:Qr(.62,.92,.2,{span:36,near:26,n:3})},{y:.1,ring:Qr(.8,1.02,.26,{span:36,near:26,n:3})},{y:.66,ring:Qr(.6,.94,.26,{span:36,near:26,n:3})}],lo:[[0,.3],[.5,0,1],[1,.3]],hi:[[0,.7],[.5,1,1],[1,.7]],hem:{width:.07,height:.04,paint:P.trim}});for(let e of[-1,1])t.box([.1,.34,1],[e*.98,.04,.5],P.bronze,{bevel:.03,cut:[[0,1,-1,.8],[0,-1,-1,.8]]}),R(t.sub([e*1.03,.04,.84],[0,0,-e*90]),[0,0,0],.07);return e}function ms(){let e=new j,t=new L(e,[0,0,0]);ci(t,[0,0,0],.46,1.84,void 0,{barrel:.5,crown:1.24,studs:5}),fi(t,[0,.16,0],[0,.74,0],.6,.5,4),t.lathe([0,.7,0],[[.48,0],[0,0]],P.dark,{seg:24});for(let e of[-.62,.62])li(t,[e,0,0],.56,.84,.26,void 0,{foot:1.5,holes:!1});let n=t.sub([0,-1.08,0],[90,0,0]),r=(e,t,n=.62)=>[[-e,0],[-e,-t*.5],[-e*n,-t],[e*n,-t],[e,-t*.5],[e,0]].map(([e,t])=>[e,t,.05]),i=(e,t,n,i)=>Yr(r(e,t-n,i),1,1,0,-n),a=(e,t)=>i(e,t,.09);n.shell({closed:!0,plain:!0,paint:P.iron,bevel:.05,stations:[{y:-1.16,ring:a(.5,.4)},{y:-.7,ring:a(.8,.52),crease:.05},{y:.6,ring:a(.92,.56),crease:.05},{y:1.6,ring:a(1,.4)}]});for(let[e,t,r]of[[-.86,.98,.34],[-.42,1.34,.26],[.72,1.56,.26],[1.12,1.66,.26],[1.48,1.7,.22]])n.box([t,r,.13],[0,e,-.065],P.bronze,{bevel:.03,cut:[[1,1,0,.88],[-1,1,0,.88],[1,-1,0,.88],[-1,-1,0,.88]]});n.lathe([0,.16,0],[[.56,-.14],[.56,-.03],[.46,0],[.4,-.03],[.34,-.08],[.14,-.08],[.1,-.02],[0,-.02]],P.bronze,{rot:[90,0,0],seg:26,paints:{1:P.trim,3:P.dark,4:P.dark,5:P.trim,6:P.trim}});for(let e of[-1,1]){t.extrude([[-.86,-1],[1.5,-1],[1.44,-.72],[.5,-.5],[.2,-.3],[-.42,-.3],[-.8,-.56]].map(([t,n])=>[-t*e,n]),.16,[e*.9,0,0],P.ivory,{rot:[0,e*90,0],bevel:.05,edgePaint:P.trim});for(let n of[-.5,.36])R(t.sub([e*.98,-.78,n],[0,0,-e*90]),[0,0,0],.07)}let o=(e,t)=>[...M(96,158,e,t,{n:4,pow:2.5}),[0,-t-.1,.05],...M(202,264,e,t,{n:4,pow:2.5})];for(let[e,t,r,i,a,s]of[[1,1.72,.96,.58,1.1,.5],[.58,1.22,.86,.82,1.03,.68],[.14,.8,.74,1.06,.94,.9]])n.shell({thick:.1,paint:P.ivory,back:P.dark,bevel:.04,plain:!0,stations:[{y:e,ring:o(r,i)},{y:(e+t)/2,ring:o((r+a)*.51,(i+s)*.505)},{y:t,ring:o(a,s)}],hem:{width:[.07,.07,0,.1],height:.045,paint:P.trim}});n.shell({closed:!0,plain:!0,paint:P.dark,bevel:.02,caps:[!1,!1],stations:[{y:.1,ring:i(.6,.86,.2)},{y:1.66,ring:i(.94,.4,.2)}]});for(let[e,n,a,o,s]of[[0,1.74,0,.36,1],[.7,1.52,13,.32,.88],[-.7,1.52,-13,.32,.88]]){let c=t.sub([e,-1.08,n],[0,a,0]).sub([0,0,0],[90,0,0]);c.shell({closed:!0,plain:!0,paint:P.ivory,bevel:.04,stations:[{y:-.28,ring:i(o*.86,.44,.03,.7)},{y:.02,ring:i(o,.54,.03,.66),crease:.04},{y:.5*s,ring:i(o*1.02,.46,.03,.6)}]}),c.shell({closed:!0,plain:!0,paint:P.trim,bevel:.035,stations:[{y:.44*s,ring:r(o*1.12,.52,.56)},{y:.66*s,ring:r(o*1.06,.44,.5),crease:.04},{y:1.24*s,ring:r(o*.34,.1,.5)}]}),c.shell({closed:!0,plain:!0,paint:P.bronze,bevel:.03,stations:[{y:.02,ring:i(o*.44,.62,.1,.6)},{y:.42*s,ring:i(o*.36,.54,.1,.6)}]}),ci(c.sub([0,-.12,-.26],[0,0,0]),[0,0,0],.17,o*2.5,void 0,{studs:0})}ci(t,[0,-.7,-1],.24,1,void 0,{studs:0});let s=(e,t)=>[[-e,-t],[-e,t*.4],[-e*.5,t],[e*.5,t],[e,t*.4],[e,-t]].map(([e,t])=>[e,t,.04]);t.shell({closed:!0,plain:!0,paint:P.ivory,bevel:.045,stations:[{at:[0,-.66,-.96],rot:[-96,0,0],ring:s(.34,.3)},{at:[0,-.68,-1.42],rot:[-104,0,0],ring:s(.36,.28)},{at:[0,-.84,-1.72],rot:[-138,0,0],ring:s(.28,.2)},{at:[0,-1.08,-1.86],rot:[-166,0,0],ring:s(.15,.08)}]});for(let e of[-.24,.24])ui(t,[e*1.3,.1,-.56],[e,-.42,-1.3],.1);return e}let hs={at:[0,1.38,1.5],lean:[-3,0,0]};function gs(){let e=new j,t=new L(e,hs.at,hs.lean).sub([0,0,0],[90,0,0]);t.lathe([0,-.2,0],[[1.32,0],[1.4,.06],[1.4,.24],[1.32,.34],[1.2,.34],[1.16,.46],[1.06,.5],[.98,.44],[.96,.1]],P.bronze,{rot:[0,22.5,0],seg:8,paints:{0:P.gold,2:P.gold,3:P.ivory,5:P.gold,6:P.gold,7:P.dark}}),si(t,[0,.14,0],1.26,4,.055,P.gold,45);for(let e=0;e<9;e++)t.sub([0,.1,0],[0,e/9*360,0]).extrude([[-.36,.98],[.3,1],[.44,.74],[.3,.5],[.02,.46],[-.2,.62]],.05,[0,0,0],e%3?P.bronze:P.ivory,{rot:[-83,0,5],bevel:.015,edgePaint:P.gold});t.lathe([0,0,0],[[.8,.26],[.78,.12],[.68,.1],[.64,-.04],[.54,-.06],[.5,-.2],[.34,-.28],[0,-.3]],P.dark,{seg:28,paints:{1:P.trim,3:P.bronze,5:P.vein}}),t.lathe([0,.24,0],[[.84,0],[.82,.07],[.75,.09],[.7,.05],[.7,0]],P.gold,{seg:32});for(let e=0;e<20;e++)t.box([.1,.08,.1],[Math.sin(e/20*Math.PI*2)*.66,.16,Math.cos(e/20*Math.PI*2)*.66],P.trim,{rot:[0,e/20*360,0],bevel:0});[9,4.6,7,3.4,8,4,6,5].forEach((e,n)=>{let r=(e,t)=>[Math.sin((n+e)/8*Math.PI*2)*t,Math.cos((n+e)/8*Math.PI*2)*t],i=(n+.5)/8*Math.PI*2;t.shell({plain:!0,paint:{...P.heart,glow:e},bevel:0,bend:90,out:[Math.sin(i),.3,Math.cos(i)],stations:[[-.26,.34],[.08,.5],[.34,.27]].map(([e,t])=>({y:e,crease:.012,ring:[r(0,t),r(1,t)]}))})}),t.lathe([0,.34,0],[[.27,0],[.12,.09],[0,.09]],P.heart,{seg:8});for(let e=0;e<4;e++)t.sub([0,.3,0],[0,e*90+45,0]).shell({closed:!0,plain:!0,bevel:.025,paint:P.gold,stations:[{at:[0,.04,.86],rot:[-20,0,0],ring:N(.12,.1,3)},{at:[0,.24,.72],rot:[-60,0,0],ring:N(.1,.09,3)},{at:[0,.3,.5],rot:[-96,0,0],ring:N(.075,.06,3)},{at:[0,.24,.34],rot:[-120,0,0],ring:N(.04,.03,3)}]});return e}function _s(){let e=new j,t=new L(e,[0,0,0]);t.shell({closed:!0,plain:!0,paint:P.dark,bevel:.05,bend:16,stations:[{y:0,ring:N(1,.86,3)},{y:.9,ring:N(1.42,1.1,3)},{y:2.2,ring:N(1.72,1.16,3)},{y:2.95,ring:N(1.3,.94,3)}]}),t.sub(hs.at,hs.lean).lathe([0,0,-.24],[[0,-.1],[1.24,-.1],[1.24,.16],[1.1,.2],[.94,.06],[0,.04]],P.iron,{rot:[90,0,0],seg:24,paints:{3:P.dark,4:P.dark}});let n=(e,t,n,r=.1)=>Qr(e,t,r,{span:n,pow:2.5,near:18,crease:.07}),r=t.shell({thick:.16,paint:P.ivory,back:P.dark,bevel:.06,stations:[{y:.12,ring:n(1.42,1.3,84)},{y:.8,ring:n(1.74,1.62,80,.12)},{y:1.7,ring:n(2.04,1.76,72,.12)},{y:2.5,ring:n(2.04,1.58,64,.12)},{y:3.02,ring:n(1.7,1.12,60)}],lo:[[0,.14],[.26,.03],[.5,0,1],[.74,.03],[1,.14]],hi:[[0,.92],[.24,1],[.38,.965],[.5,.93,1],[.62,.965],[.76,1],[1,.92]],hem:{width:[.17,.17,.2,.17],height:.075,paint:P.trim},marks:[{s:[.235,.765],t:[.09,.86],depth:-.09,slope:.09,corner:.66,paint:P.bronze},{s:[.275,.725],t:[.14,.81],depth:`open`,slope:.09,corner:.6,paint:P.gold}]});for(let e of[.255,.745])for(let n of[.3,.42,.54,.66])R(t.onto(r.stand(e,n)),[0,0,0],.055);Zr(e,e=>{e.shell({at:[0,0,.06],thick:.13,paint:P.ivory,back:P.dark,bevel:.05,stations:[{y:1.86,ring:[...M(34,52,2.24,1.96,{n:3,pow:2.5}),[1.98,1.28,.06],...M(66,82,2.24,1.92,{n:3,pow:2.5})]},{y:2.46,ring:[...M(27,48,2.3,1.94,{n:3,pow:2.5}),[2,1.3,.06],...M(64,80,2.26,1.86,{n:3,pow:2.5})]},{y:3.02,ring:[...M(24,46,2.1,1.6,{n:3,pow:2.5}),[1.86,1.1,.06],...M(62,78,2.08,1.56,{n:3,pow:2.5})]},{y:3.3,ring:[...M(24,46,1.72,1.16,{n:3,pow:2.5}),[1.54,.8,.06],...M(62,78,1.72,1.12,{n:3,pow:2.5})]}],lo:[[0,.46],[.3,.16],[.56,0,1],[1,.2]],hem:{width:.13,height:.06,paint:P.trim}});for(let t=0;t<4;t++){let n=.22+t*.36,r=1.44+t*.13;e.shell({at:[0,n,-.04],rot:[0,0,7],thick:.09,plain:!0,paint:t%2?P.bronze:P.ivory,bevel:.035,stations:[{y:0,ring:M(62,150,r+.1,1.42+t*.05,{n:6,pow:2.7})},{y:.24,ring:M(62,150,r,1.32+t*.05,{n:6,pow:2.7})}],hem:{width:[0,0,.06,0],height:.035,paint:P.trim}})}pi(e,[[.84,.16,.56],[1.22,-.1,1.1],[1.38,.1,1.52],[1.24,.34,1.78],[.98,.56,1.72]],.13,void 0,{paint:P.bronze}),pi(e,[[1.5,.16,.7],[1.72,.4,1.2],[1.62,.78,1.72],[1.26,.98,1.76]],.11,void 0,{paint:P.dark});let t=e.sub([1.96,2.3,0],[0,0,-90]);mi(t,[0,0,0],1,.36,void 0,{rollers:16,studs:12}),t.lathe([0,0,0],[[0,-.3],[.86,-.3],[.86,.02],[.72,.12],[.72,.26],[.6,.32],[.6,.7]],P.iron,{seg:28,paints:{2:P.trim,4:P.trim}}),ui(e,[1.2,1.1,-.92],[2.1,1.92,-.72],.15)}),t.shell({at:[0,2.84,-.08],thick:.13,paint:P.bronze,back:P.dark,bevel:.05,stations:[{y:0,ring:M(28,332,1.32,1.12,{n:13,pow:2.3})},{y:.5,ring:M(28,332,1.3,1.14,{n:13,pow:2.3})},{y:1.2,ring:M(28,332,1.5,1.42,{n:13,pow:2.3})}],hi:[[0,.3],[.14,.5],[.28,.66],[.5,1],[.72,.66],[.86,.5],[1,.3]],hem:{width:[.13,.13,0,.15],height:.065,paint:P.trim},marks:[.38,.5,.62].map(e=>({s:[e-.042,e+.042],t:[.3,.74],depth:.05,corner:.1,paint:P.ivory}))});let i=t.shell({thick:.15,paint:P.ivory,back:P.dark,bevel:.06,stations:[{y:.2,ring:M(108,252,1.46,1.2,{n:8,pow:2.7})},{y:1.2,ring:M(110,250,1.94,1.44,{n:8,pow:2.7})},{y:2.3,ring:M(114,246,2.1,1.5,{n:8,pow:2.7})},{y:3,ring:M(116,244,1.76,1.16,{n:8,pow:2.7})}],hem:{width:.15,height:.065,paint:P.trim},marks:[.3,.38,.46].flatMap(e=>[[.08,.2],[.8,.92]].map(t=>({s:t,t:[e,e+.045],depth:`open`,corner:.06,paint:P.bronze})))});for(let e of[.1,.18,.82,.9])R(t.onto(i.stand(e,.84)),[0,0,0],.06);return e}function vs(){let e=new j,t=new L(e,[0,0,0]);mi(t,[0,-.06,0],1.18,.4,void 0,{rollers:20,studs:16}),mi(t,[0,1.42,0],1.02,.32,void 0,{rollers:16,studs:12}),t.lathe([0,1.44,0],[[0,-.02],[.84,0],[0,.02]],P.dark,{seg:20});for(let e=0;e<6;e++)t.lathe([0,.12+e*.22,-.16],[[.42,0],[.62,.03],[.66,.08],[.62,.14],[.44,.17],[.44,.22]],e%2?P.iron:P.bronze,{seg:20});fi(t,[0,.1,.1],[0,1.3,.1],.78,.74,6);for(let e=0;e<3;e++)t.shell({at:[0,.14+e*.4,0],rot:[-3,0,0],thick:.09,plain:!0,paint:e===1?P.bronze:P.ivory,back:P.dark,bevel:.035,stations:[{y:-.06,ring:Qr(1.14+e*.05,1.12+e*.05,.12,{span:58,near:16,n:3})},{y:.44,ring:Qr(1.04+e*.05,.98+e*.05,.1,{span:58,near:16,n:3})}],lo:[[0,.3],[.5,0,1],[1,.3]],hem:{width:[.06,.06,.09,0],height:.04,paint:P.trim}});return Zr(e,e=>{ui(e,[1,.1,.42],[.96,1.34,-.34],.14),ui(e,[.82,.1,-.56],[.86,1.34,.3],.12),pi(e,[[.6,.06,-.94],[.86,.5,-1.1],[.84,1,-1.08],[.6,1.44,-.92]],.12,void 0,{rib:.08})}),e}function ys(){let e=new j,t=new L(e,[0,0,0]);t.shell({closed:!0,plain:!0,paint:P.iron,bevel:.05,bend:14,stations:[{y:-.92,ring:N(.36,.56,3)},{y:-.6,ring:N(.62,.76,3)},{y:-.1,ring:N(1,.94,3)},{y:.4,ring:N(1.24,1.06,3)}]}),Zr(e,e=>{ci(e,[1.04,-.35,0],.62,.92,void 0,{barrel:.3,studs:8}),pi(e,[[.5,.2,-.96],[.72,-.3,-1.06],[.86,-.8,-.8],[.9,-1.1,-.5]],.12)});let n=t.shell({closed:!0,paint:P.ivory,bevel:.05,plain:!0,caps:[P.bronze,P.pit],stations:[{y:.06,ring:N(1.72,1.34,2.9,16)},{y:.38,ring:N(1.68,1.3,2.9,16)},{y:.72,ring:N(1.5,1.16,2.9,16)}],hem:{width:[0,0,.13,.12],height:.07,paint:P.trim}});for(let e=0;e<18;e++){let r=e/18+1/36;if(Math.abs(r-.5)<.1)continue;let i=.017,[a,o]=e%2?[.28,.7]:[.7,.28];t.ribbon(n,{path:[[r-i*1.4,a],[r-i*1.4,o],[r+i,o],[r+i,(a+o)/2],[r-i*.2,(a+o)/2]],width:.05,height:.045,paint:P.trim})}let r=t.sub([0,.32,1.49],[-4,0,0]),i=(e,t,n)=>[[-e+n,-t],[e-n,-t],[e,-t+n],[e,t-n],[e-n,t],[-e+n,t],[-e,t-n],[-e,-t+n]].map(([e,t])=>[e,t,.04]);r.shell({closed:!0,plain:!0,bevel:.05,paint:P.bronze,rot:[90,0,0],stations:[{y:-.2,ring:i(.8,.6,.26)},{y:.1,ring:i(.76,.56,.25),crease:.04},{y:.2,ring:i(.6,.42,.19)}]}),r.shell({closed:!0,plain:!0,bevel:.035,paint:P.trim,rot:[90,0,0],stations:[{y:.16,ring:i(.44,.34,.15)},{y:.3,ring:i(.38,.28,.13)}]}),r.lathe([0,0,.3],[[.2,0],[.2,.06],[.14,.09],[0,.05]],P.trim,{rot:[90,0,0],seg:20,paints:{2:P.dark}}),r.gem([0,0,.36],.14,.28,P.heart,[90,0,0],8);for(let e of[-.6,.6])R(r.sub([e,0,.17],[90,0,0]),[0,0,0],.07);ei(t,[0,-.98,1.44],[1,0,0],.7,.6,2.36,{point:.34,flare:.62,keel:.08,span:80,paint:P.bronze,plain:!0});let a=ei(t,[0,-.96,1.6],[0,0,0],.72,.62,2.14,{point:.36,flare:.66,keel:.13,span:78});ei(t,[0,-.2,1.5],[-5,0,0],.76,.62,.92,{point:.22,flare:1.02,keel:.12,span:78,plain:!0}),ci(t,[0,-.98,1.32],.15,1.5,void 0,{studs:0});for(let e of[.3,.4,.6,.7])R(t.onto(a.stand(e,.84)),[0,0,0],.05);return e}function bs(){let e=new j,t=new L(e,[0,0,0]),n=ei(t,[.24,-.34,.56],[-9,24,2],.9,.8,1.84,{flare:1.1,span:72,point:.2,keel:.13});ei(t,[.24,.12,.62],[-9,24,2],.9,.78,.7,{flare:1.08,span:72,point:.24,paint:P.bronze,plain:!0});for(let e of[.14,.22,.78,.86])R(t.onto(n.stand(e,.7)),[0,0,0],.05);return e}function xs(){let e=new j,t=new L(e,[0,0,0]),n=t.sub([.46,0,-.06],[0,90,0]);for(let e=3;e>=0;e--){let t=.34-e*.66,r=1+e*.07;ei(n,[0,t,.42+e*.1],[-7-e*1.5,0,0],1.26*r,.72*r,e===3?.98:.86,{flare:1.08,span:78,point:e===3?.3:.12,keel:.1,paint:e%2?P.bronze:P.ivory,plain:!0,hem:[.08,.08,.12,0]})}for(let[e,n]of[[-.42,-1.4],[-1.16,-1.5]])ti(t,[.42,e,n],[76,0,4],.28,.44);t.box([.3,.26,.9],[.66,-.42,-.06],P.dark,{bevel:.03});for(let e=0;e<5;e++)t.box([.36,.28,.05],[.68,-.42,-.44+e*.19],P.trim,{bevel:0});return e}function Ss(){let e=new j,t=new L(e,[0,0,0]);return Zr(e,e=>{let t=ei(e,[.84,.12,-.4],[-10,154,0],.74,.66,2.36,{span:74,flare:1.14,paint:P.bronze,point:.2,keel:.1});for(let n of[.8,.88])R(e.onto(t.stand(.5,n,.02)),[0,0,0],.05)}),ei(t,[0,-1.3,-.94],[-15,180,0],.68,.6,1.8,{span:74,flare:.78,point:.34,keel:.13}),ei(t,[0,0,-.68],[-9,180,0],.76,.62,1.5,{span:74,flare:1.02,point:.2,keel:.13}),ci(t,[0,-1.34,-.9],.14,1.5,void 0,{studs:0}),e}function Cs(){let e=new j,t=new L(e,[0,0,0]);t.shell({closed:!0,plain:!0,paint:P.iron,bevel:.05,stations:[{y:-.95,ring:Yr(N(1.3,.42,4),1,1,0,-.26)},{y:1.15,ring:Yr(N(1.36,.42,4),1,1,0,-.26)}]});let n=-.96;t.lathe([0,0,n],[[0,-1.62],[.34,-1.6],[.62,-1.46],[.8,-1.24],[.84,-1],[.84,1],[.78,1.22],[.66,1.36],[.4,1.46],[.4,1.62],[.54,1.66],[.54,1.8],[.3,1.9],[0,1.92]],P.dark,{seg:28,paints:{0:P.bronze,1:P.bronze,2:P.bronze,6:P.bronze,7:P.bronze,9:P.trim,10:P.trim,11:P.trim,12:P.bronze}}),t.shell({plain:!0,paint:P.amber,bevel:.01,at:[0,0,n],stations:[{y:-.94,ring:M(160,200,.87,.87,{n:4})},{y:.94,ring:M(160,200,.87,.87,{n:4})}]});for(let e=0;e<8;e++)t.box([.62,.07,.12],[0,-.84+e*.24,-1.8399999999999999],P.iron,{rot:[18,0,0],bevel:.015});Zr(e,e=>{let t=e=>M(74,170.5,e,e,{n:7}),r=e.shell({at:[0,0,n],thick:.17,paint:P.ivory,back:P.iron,bevel:.055,stations:[{y:-1.26,ring:t(.86)},{y:-.82,ring:t(1.08)},{y:0,ring:t(1.17)},{y:.82,ring:t(1.08)},{y:1.24,ring:t(.86)}],lo:[[0,.06],[.7,0],[1,.07]],hi:[[0,.94],[.7,1],[1,.93]],hem:{width:[0,.17,.12,.12],height:.07,paint:P.trim}});for(let t of[.42,.5,.58])R(e.onto(r.stand(.955,t)),[0,0,0],.05);for(let[t,r,i]of[[-.62,.17,1.13],[.66,.11,1.12]])e.shell({at:[0,t,n],thick:.09,plain:!0,paint:P.bronze,bevel:.03,stations:[{y:-r,ring:M(86,150,i+.08,i+.08,{n:5})},{y:r,ring:M(86,150,i+.08,i+.08,{n:5})}],lo:[[0,0],[.62,0,1],[1,.24]],hi:[[0,1],[.62,1,1],[1,.76]]})});let r=t.sub([0,.06,-2.06]);r.lathe([0,0,0],[[.045,-.5],[.045,.5]],P.rod,{seg:10});for(let e of[-.5,.44])r.lathe([0,e,0],[[0,-.06],[.11,-.04],[.11,.05],[0,.08]],P.trim,{seg:14});for(let e of[1,-1])r.tube([[0,.4,0],[e*.1,.16,0],[e*.03,-.24,0]],.026,P.trim,{seg:6,steps:8}),r.lathe([e*.1,.12,0],[[0,-.1],[.07,-.07],[.1,0],[.07,.07],[0,.1]],P.gold,{seg:14});Zr(e,e=>{e.lathe([1.46,.06,-.72],[[0,-1.14],[.22,-1.1],[.38,-.96],[.47,-.72],[.47,.72],[.38,.94],[.22,1.06],[.14,1.08],[.14,1.22],[0,1.22]],P.bronze,{seg:26,paints:{7:P.trim,8:P.trim}});for(let t of[-.5,.56])e.lathe([1.46,t,-.72],[[.45,-.1],[.54,-.08],[.54,.08],[.45,.1]],P.trim,{seg:26}),e.box([.5,.18,.3],[1.06,t,-.5],P.iron,{bevel:.04});pi(e,[[1.46,1.2,-.72],[1.46,1.62,-.76],[1.1,1.86,-.9],[.5,1.76,-.96]],.12,void 0,{paint:P.bronze}),pi(e,[[1.5,-1,-.7],[1.42,-1.42,-.8],[1.06,-1.46,-.94],[.86,-1.1,-1]],.13),hi(e,[1.02,1.28,-.2],N(.5,.34,3.4),5,.13,.06,P.ivory,P.dark,.9),ti(e,[.72,-1.24,-.98],[26,0,0],.6,.86)});let i=t.sub([.62,1.14,-1.66],[-52,34,0]);i.lathe([0,0,0],[[.1,-.3],[.1,.28],[.14,.3],[.14,.38],[0,.4]],P.iron,{seg:12,paints:{2:P.trim,3:P.trim}}),gi(i,[0,.32,0],.27,.08,8,void 0,{rot:[90,0,0],spokes:4,rim:.12});let a=t.sub([1.56,.04,-1.2],[-80,-14,0]);a.lathe([0,0,0],[[.16,-.24],[.2,-.06],[.25,-.02],[.27,.06],[.23,.1],[.2,.05],[0,.05]],P.bronze,{seg:22,paints:{2:P.trim,3:P.trim,5:P.rod}});for(let e=0;e<7;e++)a.box([.018,.02,.05],[Math.sin((e*42-126)*I)*.16,.055,Math.cos((e*42-126)*I)*.16],P.dark,{rot:[0,e*42-126,0],bevel:0});return a.box([.02,.025,.17],[.04,.062,.05],P.dark,{rot:[0,38,0],bevel:0}),e}function ws(){let e=new j,t=new L(e,[0,0,0]);ci(t,[.3,-.16,0],.26,.9,void 0,{studs:0});for(let e=0;e<6;e++){let n=.52-e*.056,r=-.42-e*.5;t.sub([.4,r,-.1-e*.03],[-4,180,0]).shell({thick:.09,plain:!0,paint:e%2?P.bronze:P.ivory,back:P.dark,bevel:.035,stations:[{y:-.58,ring:Qr(n*1.12,.4,.12,{span:88,near:18,n:3,dz:-.2})},{y:.02,ring:Qr(n*.9,.32,.08,{span:88,near:18,n:3,dz:-.2})}],lo:[[0,.3],[.5,0,1],[1,.3]],hem:{width:[.05,.05,.08,0],height:.035,paint:P.trim}}),t.lathe([.4,r-.3,0],[[.12,-.24],[.2,-.18],[.2,.18],[.12,.24]],P.iron,{seg:12})}for(let e of[1,-1])t.sub([.4,-3.02,-.16],[0,0,e*38]).extrude([[-.02,.1],[.2,-.1],[.26,-.62],[.14,-.92],[.04,-.5],[-.12,-.2]].map(([t,n])=>[t*e,n]),.06,[0,0,0],P.ivory,{rot:[0,90,0],bevel:.022,edgePaint:P.trim});return t.shell({closed:!0,plain:!0,paint:P.trim,bevel:.04,at:[.4,-3.36,-.16],stations:[{y:-.78,ring:N(.07,.05,2)},{y:-.3,ring:N(.3,.2,2.6),crease:.04},{y:.06,ring:N(.2,.16,2.6)}]}),e}let Ts={hipHeight:9.63,waist:.7,chest:1.5,neck:[0,3.05,.12],shoulder:[2.62,2.3,0],pauldron:[2.6,2.6,0],upperArm:2.75,foreArm:2.95,hipHalf:1.08,hipDrop:.35,thigh:3.7,shin:4.5,pack:[0,1.75,-1.35],wing:[.95,.75,-.55],tail:[.85,-.5,-.6]};rs.offGrip;function Es(){let e=[[`arm`,es()],[`fore`,ts()],[`hand`,ns()],[`pauldron`,$o()],[`thigh`,fs()],[`shin`,ps()],[`foot`,ms()],[`skirtF`,bs()],[`skirtS`,xs()],[`wing`,ls()],[`tail`,ws()]],t={head:ds().toGeometry(),chest:_s().toGeometry(),core:gs().toGeometry(),waist:vs().toGeometry(),hips:ys().toGeometry(),pack:Cs().toGeometry(),skirtB:Ss().toGeometry()};for(let[n,r]of e)t[`${n}L`]=r.toGeometry(),t[`${n}R`]=r.mirrored().toGeometry();return t}let Ds={...Zi.heart,color:9067775,glow:1.5},Os={...Zi.heart,color:4861836,glow:.5},ks=[[0,0,.3,.16],[1,0,.42,.2],[0,-1,.45,.21],[1,-1,.34,.3],[-1,0,.24,.2],[-1,1,.16,.14],[0,1,.22,.2],[2,0,.26,.24],[2,-1,.22,.22],[2,-2,.17,.17],[1,-2,.17,.13],[0,-2,.4,.28],[-1,-1,.17,.15],[-2,0,.17,.13],[-2,1,.12,.1],[-2,2,.2,.18],[-1,2,.1,.1],[0,2,.16,.12],[1,1,.14,.12]];function As(e,t,n,r=!1){ks.forEach(([i,a,o,s],c)=>{if(r&&(c<7||c%5==3))return;let l=e.sub([t[0]+n*1.5*i,t[1]+n*Math.sqrt(3)*(a+i/2),t[2]],[90,0,0]).sub([0,0,0],[0,30,0]),u=c<3,d=o-s,f=u?Zi.heart:c<7?Os:P.dark;l.lathe([0,0,0],[[n*1.02,-.12],[n*1.02,o-.03],[n*.97,o],[n*.8,o],[n*.75,o-.04],[n*.7,d],...u?[[n*.5,d+.02],[0,d+.12]]:[[0,d]]],K,{seg:6,paints:{1:V.pale,2:V.pale,3:V.pale,4:u?Ds:P.dark,5:u?Ds:f,6:f}})})}function js(){let e=new j,t=new L(e,hs.at,hs.lean);Xo(t,[0,0,.02],[90,0,0],1.38,{bore:1,turn:30}),t.lathe([0,0,0],[[1.14,-.16],[1.14,.1],[1.02,.14],[0,.14]],V.deep,{rot:[90,0,0],seg:26,paints:{2:P.dark}}),As(t,[0,0,.2],.225);let n=[[.06,-1.5,.62,.11],[.5,-1.34,.6,.15],[1,-.78,.52,.18],[1.2,0,.46,.17],[1.1,.52,.52,.14],[1.02,.9,.58,.11],[1.16,1.26,.56,.04]];Zr(e,e=>void Bo(e.sub(hs.at,hs.lean),n.map(([e,t,n,r])=>({at:[e,t,n],w:r,d:r*1.1})),K,{face:[.2,0,1],bend:13})),Bo(t,[{at:[-1.06,.56,.6],w:.07,d:.09},{at:[0,.6,.98],w:.08,d:.1},{at:[1.06,.56,.6],w:.07,d:.09}],V.silver,{face:[0,1,0],bend:14});for(let e=-2;e<=2;e++)Ho(t,[e*.28,.58,.97-.05*e*e],[e*.13,-1.38,.76-.03*e*e],.03);return{core:e}}function Ms(e){let t=new j,n=new L(t,[0,0,0]);n.shell({closed:!0,plain:!0,paint:P.iron,bend:20,bevel:.05,stations:[{y:-1.1,ring:N(.4,.26,2.6)},{y:-.6,ring:N(.86,.4,2.8)},{y:.4,ring:N(.98,.46,2.8)},{y:1.1,ring:N(.6,.36,2.6)}]}),Lo(n,[{at:[0,-1.16,-.86],w:.03,d:.03},{at:[0,-.66,-1.02],w:.24,d:.22,k:.1},{at:[0,.16,-1.02],w:.44,d:.38,k:.16},{at:[0,1,-.78],w:.42,d:.36,k:.14},{at:[0,1.66,-.44],w:.18,d:.16,k:.05},{at:[0,2.02,-.26],w:.02,d:.03}],{paint:V.silver,trim:K,face:[0,.1,-1],wrap:84,thick:.11,hem:.07});for(let[e,t]of[[.06,-1.3],[.86,-1.06]])n.toward([0,e*.9,-.36],[0,e,t]).lathe([0,0,0],[[.2,0],[.2,.12],[.12,.2],[.12,-.36-t]],P.iron,{seg:12,paints:{1:K}});return Zr(t,t=>{Go(t,[.72,-1.24,-.98],[26,0,0],.62,.1),t.tube([[.5,.42,-.42],[.66,.1,-.82],[.7,-.4,-.7],[.72,-.7,-.72]],.2,P.iron,{steps:9,seg:10,rib:.03}),t.sub([.72,-1.24,-.98],[26,0,0]).lathe([0,.56,0],[[.29,0],[.35,.03],[.35,.13],[.29,.17],[0,.17]],P.iron,{seg:18,paints:{1:K}}),t.sub([.95,.75,-.55],[-30,0,-26]).lathe([0,-.3,0],[[.3,0],[.48,.03],[.5,.1],[.44,.16],[.4,.16],[.4,.24],[.44,.28],[.3,.3]],P.iron,{seg:18,paints:{1:K,4:P.dark,5:K}}),t.shell({closed:!0,plain:!0,paint:P.iron,bend:18,bevel:.03,stations:[{at:[.6,.34,-.2],rot:[-30,0,-26],ring:N(.34,.3)},{at:[.88,.62,-.46],rot:[-30,0,-26],ring:N(.36,.34)}]}),Lo(t,[{at:[1.72,-1.16,-.62],w:.03,d:.03},{at:[1.52,-.66,-.76],w:.23,d:.17,k:.07},{at:[1.26,-.14,-.84],w:.32,d:.22,k:.09},{at:[1.02,.28,-.86],w:.22,d:.15,k:.06},{at:[.88,.56,-.92],w:.03,d:.03}],{paint:V.indigo,trim:K,face:[.5,.1,-.86],wrap:74,thick:.09,hem:.055});let[n,r,i]=e;for(let e of[-.24,.24])li(t,[n+e,r,i],.15,.4,.1,Po,{rot:[-120,0,0],foot:1.3,holes:!1})}),t}let Ns=[[-8,4.3],[4,5.4],[16,4.8],[28,3.9],[41,2.9]];function Ps(e=[0,0,0]){let t=new j,n=new L(t,e),r=(e,t,n=0)=>{let r=(e+(e-4)*.075*t)*I;return[Math.sin(r)*t,-Math.cos(r)*t,-.034*t*t-.05+n]};return n.lathe([0,0,-.06],[[0,-.16],[.24,-.16],[.36,-.1],[.36,.1],[.24,.16],[0,.16]],K,{rot:[90,0,0],seg:18,paints:{1:V.silver,3:V.silver}}),R(n.sub([0,0,-.22],[-90,0,0]),[0,0,0],.13,P.iron),Ns.forEach(([e,t],i)=>{Bo(n,[[.1,.085],[.4,.06],[.74,.045],[.86,.095],[1,.012]].map(([n,i])=>({at:r(e,t*n),w:i,d:n<.8?.09*(1.1-n):.03})),V.silver,{bend:14});let a=Ns[i+1];if(!a)return;let[o,s]=a,c=Math.min(t,s)*.84,l=(t,a,s,c,l)=>void n.shell({plain:!0,thick:.035,paint:s,back:s,bevel:.006,bend:11,out:[0,0,-1],hem:{width:[0,0,.05,0],height:.014,paint:V.pale},lo:i===2?[[0,0],[.2,l*.7],[.36,l*.6,1],[.46,l*2.6,1],[.6,l*.8,1],[.8,l*.7],[1,0]]:[[0,0],[.22,l*.72],[.5,l],[.78,l*.72],[1,0]],stations:[a,(t+a)/2,t].map(t=>{let n=t*(o-e)*(1+.075*t)*I;return{at:r((e+o)/2,t,c),rot:[0,0,(e+o)/2+((e+o)/2-4)*.075*t],ring:[-.5,-.26,0,.26,.5].map(e=>[e*n*1.02,(.25-e*e)*n*.7])}})});l(c*.5,c,V.shade,.02,.2),l(.4,c*.62,V.indigo,-.03,.14)}),t}function Fs(){let e=Ms([1.14,-.56,-.66]);return Xo(new L(e,[0,0,0]),[0,.1,-.12],[90,0,0],1.12,{bore:.66,turn:30}),{pack:e,tailL:Ps([.24,-.18,-.03])}}let Is=(e,t,n,r)=>{let i=(i,a)=>[n+(e-n)*Math.sin(i*I),r+t*a*Math.cos(i*I)],[a,o]=i(42,1.16);return[i(0,1),i(20,1.03),[a,o,.03],i(58,1),i(76,.94),i(92,1),i(106,1)]},Ls=(e,t,n,r)=>Array.from({length:11},(i,a)=>{let o=(e+(360-2*e)*a/10)*I;return[Math.sin(o)*t,r+Math.cos(o)*n]});function Rs(){let e=new j,t=new L(e,[0,0,0]);t.shell({closed:!0,plain:!0,paint:P.iron,bend:26,stations:[{at:[0,-.62,-.12],ring:N(.34,.34)},{at:[0,.3,-.02],ring:N(.24,.26)},{at:[0,.9,.06],ring:N(.4,.42)}]}),fi(t,[0,-.46,-.1],[0,.34,0],.42,.33,4,P.dark,12),t.shell({closed:!0,plain:!0,paint:P.dark,bend:24,stations:[{at:[0,.5,.3],ring:N(.2,.3)},{at:[0,.95,.22],ring:N(.42,.44)},{at:[0,1.7,.06],ring:N(.56,.52)},{at:[0,2.4,-.06],ring:N(.5,.46)},{at:[0,2.86,-.22],ring:N(.24,.26)}]}),Zr(e,e=>{Yo(e,[.36,-.5,.26],[.3,.66,.3],.1);let t=e.shell({plain:!0,thick:.09,paint:V.mask,back:P.dark,out:[0,0,1],bend:7,bevel:.025,hem:{width:[.05,.05,0,0],height:.022,paint:K},marks:[.2,.255,.31].map((e,t)=>({s:[.34,.6+t*.05],t:[e,e+.02],depth:`open`,slope:0})),stations:[[.2,1.12,.05,.04,.006],[.42,.98,.17,.13,.007],[.82,.72,.36,.32,.01],[1.3,.46,.54,.5,.018],[1.82,.28,.64,.6,.036],[2.28,.16,.61,.56,.066],[2.62,.06,.42,.42,.085],[2.86,-.02,.15,.2,.06]].map(([e,t,n,r,i])=>({y:e,ring:Is(n,r,i,t)}))}),n=(e,n,r)=>t.stand(n,e,r).at,r=[[.16,.592],[.28,.566],[.42,.556],[.56,.57],[.68,.604]];Lo(e,r.map(([e,n],r)=>({at:t.stand(e,n+[.012,.034,.042,.034,.01][r],-.01).at,w:[.02,.09,.115,.09,.02][r],d:[.02,.07,.09,.07,.02][r]})),{paint:V.mask,face:[.4,0,1],wrap:86,thick:.05,bend:9,bevel:.012}),e.tube(r.map(([e,n])=>t.stand(e,n-.006,.012).at),.034,P.heart,{steps:12,seg:6}),Lo(e,[{at:n(.66,.1,0),w:.02,d:.02},{at:n(.72,.3,.02),w:.07,d:.05,k:.03},{at:n(.79,.56,.03),w:.085,d:.05,k:.03},{at:n(.85,.84,0),w:.02,d:.02}],{paint:K,face:[.35,.3,1],wrap:80,thick:.05,bend:9,bevel:.012})}),t.tube([[0,1.72,.74],[0,2.1,.62],[0,2.44,.47],[0,2.66,.34]],.05,P.heart,{steps:8,seg:6});let n=t.shell({plain:!0,thick:.09,paint:V.indigo,back:P.dark,bend:8,bevel:.035,hem:{width:[.09,.09,.08,0],height:.035,paint:V.silver},stations:[{y:.1,ring:Ls(112,.68,.6,-.04)},{y:.52,ring:Ls(90,.84,.78,0)},{y:1.1,ring:Ls(72,1,.92,.02)},{y:1.9,ring:Ls(54,1.02,.98,-.06)},{y:2.6,ring:Ls(38,.84,.92,-.2)},{y:3.08,ring:Ls(22,.52,.7,-.4)},{y:3.42,ring:Ls(10,.16,.3,-.74)},{y:3.56,ring:Ls(8,.03,.06,-.98)}]});for(let[e,r]of[[.27,.5],[.25,.58],[.23,.66]]){let{at:i,rot:a}=n.stand(e,r,-.03);Wo(t,i,a,.86)}let r=[[.14,2.5,-.98],[.46,2.86,-1.1],[.66,3.3,-1.32],[.6,3.76,-1.6],[.46,4.16,-1.88],[.5,4.5,-2.16],[.74,4.84,-2.46]];Zr(e,e=>void Bo(e,r.map((e,t)=>({at:e,w:[.15,.15,.13,.11,.09,.07,.02][t],d:[.17,.17,.15,.13,.11,.08,.025][t]})),V.steel,{face:[0,.6,1],bend:7})),t.lathe([0,4,-1.77],[[.07,-.62],[.1,-.58],[.1,-.44],[.05,-.4],[.05,.4],[.1,.44],[.1,.58],[.07,.62]],K,{rot:[0,0,90],seg:8});for(let e of[-.2,0,.2])Ho(t,[e,3.98,-1.76],[e*.5,2.8,-1],.016);return e}function zs(){let e=new j,t=new L(e,[0,0,0]);Vo(t,.58,-60),t.lathe([0,0,0],[[.26,-2.6],[.26,-1.86],[.36,-1.8],[.36,-1.62],[.27,-1.56],[.25,-.98],[.34,-.74],[.3,-.5]],P.iron,{seg:12,paints:{1:K,2:K,3:K}}),t.shell({closed:!0,plain:!0,paint:P.iron,bevel:.04,bend:16,stations:[{at:[0,-3.1,-.1],ring:N(.7,.26,3.2)},{at:[0,-2.76,-.08],ring:N(.66,.28,3.2)},{y:-2.46,ring:N(.32,.3,2.4)}]});for(let e of[-.6,.6])li(t,[e,-3.7,0],.5,.9,.17,Po,{rot:[180,0,0],foot:.6,holes:!1,paint:V.deep});let n=t.sub([.04,0,0],[0,26,0]),r=e=>{let t=(-.14-e)/3.16,n=Math.sin((36+126*t)*I);return[.4+.42*n,.26+.58*n,.26-.2*t]},i=(e,t)=>{Lo(n,[0,.28,.54,.78,1].map(n=>{let i=t+(e-t)*n,[a,o,s]=r(i),c=.13-.2*n;return{at:[.02,i,s],w:a+c,d:o+c,k:.07}}),{paint:V.silver,trim:K,wrap:88,lean:.12,hem:[.05,.05,.075,0],thick:.09,bend:10,lo:[[0,.52,1],[.16,.36,.3],[.36,.13,.3],[.55,0,1],[.74,.13,.3],[.9,.36,.3],[1,.52,1]]})};i(-1.94,-3.3),i(-1.02,-2.46),i(-.14,-1.56),t.shell({closed:!0,plain:!0,paint:K,bevel:.03,bend:20,stations:[{y:-.78,ring:N(.6,.16,3)},{y:-.6,ring:N(.6,.16,3)}],at:[0,0,-.42]});for(let e=0;e<5;e++){let n=(e-2)/2;Ho(t,[n*.5,-.76,-.46-.1*(1-n*n)],[n*.36,-2.82,-.36],.034)}return t.lathe([0,-2.1,-.62],[[.09,-.44],[.13,-.42],[.13,-.2],[.09,-.18],[.09,.18],[.13,.2],[.13,.42],[.09,.44]],K,{rot:[0,0,90],seg:9}),t.box([.26,.2,.5],[0,-2.1,-.36],P.iron,{bevel:.03}),e}let Bs=(e,t)=>[[-e*.34,-t*.3,.012],[-e*.44,-t,.015],[-e*.86,-t,.02],[-e,-t*.3],[-e*.74,t*.6],[0,t*1.2,.03],[e*.74,t*.6],[e,-t*.3],[e*.86,-t,.02],[e*.44,-t,.015],[e*.34,-t*.3,.012]];function Vs(){let e=new j,t=new L(e,[0,0,0]);Jo(t,[0,0,0],.44,1.3,{studs:4});for(let e of[-.42,.42])li(t,[e,0,0],.4,.62,.2,Po,{foot:1.25,holes:!1});let n=e=>-.92+.4*Math.exp(-(((e-.04)/.76)**2))+(e>1.4?.2*(e-1.4)**2:0),r=(e,r)=>{t.shell({closed:!0,plain:!0,paint:V.silver,bevel:.02,bend:9,stations:Fo([[-1.4,.23,.11,.13],[-1.1,.2,.2,.17],[-.6,.33,.21,.17],[0,.42,.2,.18],[.5,.48,.24,.18],[1,.53,.29,.18],[1.4,.53,.27,.17],[1.4+(r-1.4)*.55,.47,.17,.12],[r,.36,.045,.045]].map(([t,r,i,a])=>({at:[e*r,n(t),t],ring:Bs(i,a)})),[0,1,0])}),Lo(t,[{at:[e*.44,n(.1)+.12,.1],w:.04,d:.05},{at:[e*.52,n(.6)+.12,.6],w:.25,d:.18,k:.09},{at:[e*.55,n(1.1)+.1,1.1],w:.33,d:.22,k:.12},{at:[e*.52,n(1.6)+.07,1.6],w:.24,d:.15,k:.1},{at:[e*.45,n(r-.36)+.05,r-.36],w:.1,d:.08,k:.05},{at:[e*.38,n(r-.1)+.045,r-.1],w:.012,d:.02}],{paint:K,trim:V.silver,face:[0,1,0],wrap:84,thick:.06,hem:.04})};r(-1,2.66),r(1,2.3),t.shell({closed:!0,plain:!0,paint:V.deep,bevel:.03,bend:18,stations:Fo([[-1.26,.25,.17],[-.86,.3,.15],[-.6,.2,.09]].map(([e,t,r])=>({at:[0,n(e)+.02,e],ring:N(t,r,3,10)})),[0,1,0])});for(let e of[-.5,-.12,.26,.64,1.02])t.tube([[-.46,n(e)-.02,e],[0,n(e)-.07,e],[.46,n(e)-.02,e]],.06,K,{steps:4,seg:7});return t.tube([-.7,-.3,.2,.6,1.1].map(e=>[0,n(e)+.03,e]),.045,P.vein,{steps:12,seg:6}),Lo(t,[{at:[.02,-.5,1.5],w:.04,d:.08},{at:[.02,-.46,1.16],w:.26,d:.26,k:.1},{at:[.02,-.3,.7],w:.46,d:.4,k:.14},{at:[.01,-.02,.46],w:.42,d:.34,k:.13},{at:[0,.3,.38],w:.25,d:.2,k:.1},{at:[0,.62,.38],w:.04,d:.05,k:.03}],{paint:V.silver,trim:K,face:[0,.75,.66],wrap:80,thick:.08,hem:.055}),Zr(e,e=>{li(e,[.46,-.3,1.25],.15,.34,.2,Po,{foot:1.5,holes:!1}),Ho(e,[.16,-.76,-1.3],[.3,.02,-.4],.034),R(e.sub([.66,-.36,-.1],[0,0,-90]),[0,0,0],.05,V.silver)}),Go(t,[0,-.86,-1.42],[62,0,0],.2,.1),Lo(t,[{at:[0,-.82,-1.31],w:.2,d:.17,k:.05},{at:[0,-.34,-1.12],w:.24,d:.2,k:.06},{at:[0,.2,-1.2],w:.03,d:.04}],{paint:V.silver,trim:K,face:[0,.2,-1],wrap:80,thick:.07,hem:.045,bend:16}),Yo(t,[0,-.58,-.92],[0,0,-.36],.1),e}function Hs(){let e=new j,t=new L(e,[0,0,0]);t.shell({closed:!0,plain:!0,paint:P.iron,bend:20,bevel:.04,stations:[{y:-.42,ring:N(.4,.36,2.4)},{y:.2,ring:N(.56,.44,2.6)},{y:1.1,ring:N(.96,.58,2.8)},{y:2.1,ring:N(1.3,.64,2.8)},{y:2.74,ring:N(1.1,.6,2.8)},{y:3.02,ring:N(.5,.42,2.4)}]});for(let e=0;e<8;e++){let n=-.2+e*.38,r=-.46-.3*Math.sin(e/7*Math.PI*.8);t.lathe([0,n,r],[[.08,-.15],[.19,-.11],[.24,0],[.19,.1],[.08,.15]],P.iron,{rot:[6-e*3,0,0],seg:14,paints:{1:K}}),e%2&&t.tube([[-.46,n+.1,r+.06],[0,n,r-.2],[.46,n+.1,r+.06]],.05,V.pale,{steps:6,seg:6})}for(let e of[-.3,.3])t.tube([[e,-.3,-.42],[e,.9,-.76],[e,2.2,-.8],[e*.8,2.86,-.52]],.035,V.pale,{steps:10,seg:5});Zr(e,e=>{Bo(e,[[.1,-.72,.6,.13,.13],[.52,-.52,.98,.18,.17],[1.06,.12,1.34,.22,.2],[1.38,1,1.5,.23,.21],[1.38,1.86,1.36,.2,.2],[1.2,2.5,1.04,.17,.18],[1.24,3,.66,.15,.15]].map(([e,t,n,r,i])=>({at:[e,t,n],w:r,d:i})),K,{face:[.25,0,1],bend:9}),e.lathe([1.24,2.3,0],[[.3,0],[.54,.04],[.56,.12],[.5,.2],[.42,.2],[.4,.34],[.3,.42],[.28,.6]],P.iron,{rot:[0,0,-90],seg:18,paints:{1:K,3:P.dark,5:K}}),Lo(e,[{at:[.22,2.46,1.22],w:.03,d:.05},{at:[.62,2.84,1.02],w:.28,d:.14,k:.12},{at:[1.16,3.16,.7],w:.44,d:.2,k:.2},{at:[1.66,3.34,.22],w:.4,d:.18,k:.2},{at:[1.98,3.38,-.3],w:.24,d:.12,k:.12},{at:[2.14,3.3,-.86],w:.02,d:.03}],{paint:V.silver,trim:K,face:[.1,.78,.62],wrap:74,thick:.1,hem:.06});for(let[t,n]of[[.28,1.14],[.84,1.44],[1.42,1.62]])e.tube([[n*.86,t,1.16],[n*1.02,t+.06,.5],[n,t+.14,-.2],[n*.66,t+.2,-.78],[.2,t+.22,-.98]],.07,V.deep,{steps:6,seg:5});Lo(e,[{at:[.6,-.62,-.12],w:.04,d:.04},{at:[.98,-.06,-.14],w:.3,d:.2,k:.07},{at:[1.46,.84,-.14],w:.52,d:.3,k:.11},{at:[1.62,1.6,-.1],w:.48,d:.26,k:.09},{at:[1.5,2.3,-.02],w:.18,d:.1,k:.03}],{paint:V.indigo,trim:K,face:[1,-.1,.1],wrap:72,thick:.09,hem:.06}),Lo(e,[{at:[.2,-.5,-.62],w:.04,d:.04},{at:[.56,.24,-.96],w:.3,d:.22,k:.08},{at:[1,1.24,-1.2],w:.56,d:.36,k:.14},{at:[1.34,2.2,-1.16],w:.62,d:.38,k:.14},{at:[1.54,2.98,-.86],w:.36,d:.24,k:.08},{at:[1.6,3.44,-.6],w:.04,d:.04}],{paint:V.silver,trim:K,face:[.34,.06,-1],wrap:76,lean:.12,thick:.1,hem:.07}),li(e,[.8,-.35,-.8],.17,.3,.34,Po,{rot:[-147,0,-22],foot:1,holes:!1})}),Bo(t,[[-1.3,2.36,1.12],[-.7,2.5,1.5],[0,2.54,1.64],[.7,2.5,1.5],[1.3,2.36,1.12]].map(e=>({at:e,w:.1,d:.12})),V.silver,{face:[0,1,0],bend:16}),Bo(t,[[-.62,-.46,1.02],[0,-.5,1.52],[.62,-.46,1.02]].map(e=>({at:e,w:.09,d:.1})),V.silver,{face:[0,1,0],bend:16});for(let e=-3;e<=3;e++)Ho(t,[e*.3,2.5,1.62-.03*e*e],[e*.15,-.46,1.5-.035*e*e],.032);return e}function Us(){let e=new j,t=new L(e,[0,1.02,.86],[-4,0,0]);return t.lathe([0,0,0],[[.8,-.26],[1.16,-.14],[1.2,0],[1.12,.06],[0,.06]],V.deep,{rot:[90,0,0],seg:24,paints:{1:K,2:K,3:P.dark}}),As(t,[0,0,.1],.235),e}function Ws(){let e=new j,t=new L(e,[0,0,0]),n=(e,n,r,i)=>{let a=t.sub([0,e,0],[0,0,i]);a.shell({closed:!0,plain:!0,paint:V.silver,bend:11,bevel:.03,caps:[K,K],stations:[{y:-.1,ring:N(n*.94,r*.94)},{y:0,ring:N(n,r)},{y:.09,ring:N(n*.98,r*.98)}]}),a.shell({closed:!0,plain:!0,paint:K,bend:14,bevel:.02,caps:[!1,!0],stations:[{y:.06,ring:N(n*.8,r*.8)},{y:.17,ring:N(n*.74,r*.74)}]})};n(-.3,.98,.78,0),n(1.12,.86,.72,180);let r=(e,t,n,r)=>[Math.sin(e*I)*t,r,Math.cos(e*I)*n];for(let e=0;e<12;e++)for(let n of[-96,96])Ho(t,r(e*30+(n>0?15:0),.86,.68,-.22),r(e*30+(n>0?15:0)+n,.76,.62,1.04),.024,n>0?V.pale:K);t.lathe([0,0,-.08],[[.1,-.3],[.1,1.14]],P.rod,{seg:8});for(let e=0;e<5;e++)t.lathe([0,-.02+e*.22,-.08],[[.1,-.09],[.19,-.06],[.22,.01],[.15,.06],[.1,.08]],P.iron,{seg:12,paints:{1:K}});return e}function Gs(){let e=new j,t=new L(e,[0,0,0]);return t.shell({closed:!0,plain:!0,paint:P.iron,bend:15,bevel:.04,stations:[{y:-.94,ring:N(.22,.24,2.4)},{y:-.5,ring:N(.46,.42,2.8)},{y:-.05,ring:N(.72,.56,3)},{y:.3,ring:N(.86,.66,2.6)}]}),Zr(e,e=>{e.lathe([.5,-.32,0],[[.3,0],[.62,.06],[.7,.2],[.72,.4],[.64,.42],[.6,.26],[.3,.12]],V.deep,{rot:[0,0,-78],seg:26,paints:{3:K,4:P.dark,5:P.dark}}),li(e,[.62,.3,-.72],.17,.32,.34,Po,{foot:1.2,holes:!1}),Lo(e,[{at:[.06,-.02,1.12],w:.08,d:.05,k:.02},{at:[.6,.12,1.04],w:.22,d:.14,k:.06},{at:[1.18,.34,.6],w:.3,d:.18,k:.08},{at:[1.42,.46,0],w:.32,d:.18,k:.08},{at:[1.16,.44,-.64],w:.26,d:.16,k:.07},{at:[.5,.34,-1],w:.14,d:.1,k:.03},{at:[.08,.3,-1.06],w:.06,d:.04}].map(e=>({...e,at:e.at})),{paint:V.silver,trim:K,face:[.2,.42,0],wrap:70,thick:.1,hem:.055}),R(e.sub([.36,.06,1.24],[80,14,0]),[0,0,0],.05,K)}),Lo(t,[{at:[0,-2.7,.7],w:.03,d:.03},{at:[0,-2.05,.98],w:.24,d:.18,k:.08},{at:[0,-1.1,1.18],w:.34,d:.26,k:.11},{at:[0,-.2,1.16],w:.3,d:.24,k:.1},{at:[0,.4,.98],w:.05,d:.06}],{paint:V.indigo,trim:K,wrap:80,thick:.1,hem:.06}),e}function Ks(e,t,n){let r=e.sub(t),i=(e,t,n=0)=>[Math.sin(e*I)*(1.84+n),t,Math.cos(e*I)*(1.36+n)];for(let[e,t,a]of n){let n=i(e,-.02),o=i(e,-t,t*.13),s=Math.hypot(o[0]-n[0],o[1]-n[1],o[2]-n[2]),c=r.toward(o,n,e),l=a*1.9/s,u=c.shell({closed:!0,plain:!0,thick:.04,paint:V.indigo,back:P.dark,bend:20,bevel:.015,lo:[[0,l],[.5,0],[1,l]],hem:{width:[0,0,.055,0],height:.022,paint:V.silver},marks:[{s:[.4,.6],t:[.38,.405],depth:`open`,slope:0}],stations:[{y:0,ring:N(a*.94,a*.94)},{y:s*.5,ring:N(a,a)},{y:s,ring:N(a*.86,a*.86)}]});Lo(c.onto(u.hang(.5,.41)),[{at:[0,0,-a*.2],w:a*.7,d:a*.36,k:.01},{at:[0,a*1.1,-a*.14],w:a*.52,d:a*.28,k:.02},{at:[0,a*2.5,0],w:.01,d:.02}],{paint:K,thick:.03,bend:24,bevel:.01}),c.lathe([0,s,0],[[a*.8,-.05],[a*.6,.04],[0,.07]],K,{seg:12})}let[a,o]=[n[0][0],n.at(-1)[0]],s=Math.min(...n.map(([,e])=>e)),c=(e,t,n,s,c=K)=>void Bo(r,Array.from({length:5},(r,c)=>({at:i(a-7+(o-a+14)*c/4,e,t),w:n,d:s})),c,{face:[0,1,0],bend:14});c(-.16,.05,.11,.09),c(-s*.86,.17+s*.095,.045,.04)}function qs(){let e=new j;return Ks(new L(e,[0,0,0]),[-.72,-.2,-.8],[[23,1.86,.17],[41,2.36,.185]]),e}function Js(){let e=new j,t=new L(e,[0,0,0]);Ks(t,[-1.25,-.25,0],[[83,3.06,.2],[101,3.36,.205],[119,3.1,.2]]),Go(t,[1,-.5,0],[0,0,84],.32,.16);for(let e of[-.42,-1.16])(e>-1?Go:Ko)(t,[.6,e,-1],[76,0,4],.28,.1),t.tube([[.6,e+.08,-.7],[.5,e+.12,-.42],[.2,e+.2,-.2]],.1,P.iron,{steps:4,seg:8});return e}function Ys(){let e=new j,t=new L(e,[0,0,0]);Lo(t,[{at:[0,-3.5,-.52],w:.03,d:.03},{at:[0,-2.8,-.6],w:.3,d:.22,k:.09},{at:[0,-1.7,-.52],w:.5,d:.36,k:.14},{at:[0,-.6,-.34],w:.44,d:.32,k:.13},{at:[0,.3,-.28],w:.05,d:.06}],{paint:V.silver,trim:K,face:[0,0,-1],wrap:80,thick:.1,hem:.065});for(let e of[-1,1])Ks(t,[0,-.1,.85],e>0?[[142,2.56,.185]]:[[218,2.56,.185]]);return Bo(t,[[-1.13,-.25],[-.62,-.08],[0,-.02],[.62,-.08],[1.13,-.25]].map(([e,t])=>({at:[e,t,-.25],w:.1,d:.08})),K,{face:[0,1,0],bend:14}),e}let Xs=[[1.78,-1.86,.12],[1.53,-1.6,.1],[1.3,-1.14,.08],[1.19,-.6,.07],[1.18,0,.06],[1.12,.4,.05],[.88,.8,.02],[.44,1.03,0],[.1,1.1,0]],Zs=(e,t)=>N(e,e*1.02).map((n,r)=>r===9?[e+t,0,.035]:n),Qs=[[0,.075],[.25,.12],[.5,.075],[.65,.05],[.75,0,1],[.85,.05],[1,.075]];function $s(e=!1){let t=new j,n=new L(t,[.55,-.05,0],[0,0,14]),r=[.53,.75,.944].flatMap(e=>[-.02,.02].map(t=>({s:[e+t-.009,e+t+.009],t:[.49,.62],depth:`open`,slope:0}))),i=n.shell({closed:!0,plain:!0,thick:.13,paint:V.silver,back:P.dark,bend:8,bevel:.035,marks:r,lo:Qs,hem:{width:[0,0,.1,0],height:.05,paint:K},stations:Xs.map(([e,t,n])=>({y:t,ring:Zs(e,n)}))});n.shell({closed:!0,plain:!0,paint:Qi,bevel:.01,bend:24,caps:[!1,!1],stations:[{y:-.4,ring:N(1.02,1.04,2,8)},{y:.3,ring:N(.98,1,2,8)}]}),n.shell({closed:!0,plain:!0,thick:.08,paint:K,back:P.dark,bend:13,bevel:.03,lo:Qs,stations:[{y:-2.16,ring:Zs(1.44,.08)},{y:-1.86,ring:Zs(1.26,.06)},{y:-1.3,ring:Zs(1.1,.04)},{y:-.4,ring:Zs(1.03,.02)}]}),n.ribbon(i,{path:Array.from({length:48},(e,t)=>[t/48,.155]),width:.05,height:.03,slope:.012,paint:V.deep,loop:!0});let a=(e,t,r,i)=>void Lo(n.sub([0,0,0],[0,e,0]),[{at:[0,.2-t,1.24+i*.8],w:.015,d:.03},{at:[0,.3-t*.56,1.14+i],w:.2*r,d:.17,k:.06},{at:[0,.5,1+i*.62],w:.34*r,d:.24,k:.09},{at:[0,.88,.72+i*.14],w:.36*r,d:.22,k:.08},{at:[0,1.08,.36],w:.26,d:.14,k:.05},{at:[0,1.13,.02],w:.14,d:.06,k:.02}],{paint:K,trim:V.silver,face:[0,.7,.7],wrap:70,thick:.08,hem:.035,bend:9});a(90,1.18,1.15,.3),a(11,.74,1,.22),a(160,.74,1,.22),a(-90,.24,.8,.1);for(let e of[0,90])n.sub([0,1.08,0],[0,e,0]).tube([[-.17,0,0],[-.16,.2,0],[0,.31,0],[.16,.2,0],[.17,0,0]],.055,P.iron,{steps:9,seg:7});if(Xo(new L(t,[0,0,0]),[-.8,-.3,0],[0,0,90],.64,{bore:.3}),e)for(let e of[[[.6,.02],[.606,.12],[.602,.2],[.617,.3],[.614,.37],[.624,.45]],[[.61,.255],[.598,.31],[.6,.36]]])n.ribbon(i,{path:e,width:.024,height:.022,paint:P.vein});return t}let ec=[{at:[.04,-2.96,.1],w:.1,d:.08,k:.02},{at:[.08,-2.5,.14],w:.26,d:.22,k:.07},{at:[.12,-1.7,.16],w:.42,d:.34,k:.11},{at:[.12,-.9,.18],w:.5,d:.4,k:.13},{at:[.1,-.1,.28],w:.4,d:.32,k:.1},{at:[.08,.62,.42],w:.03,d:.04}],tc={paint:V.silver,trim:K,face:[.34,0,1],wrap:88,lean:.12,thick:.09,hem:.06},nc=[[.06,-2.86,-.24,.1,.12],[.1,-2.44,-.72,.12,.15],[.16,-1.76,-1.16,.14,.19],[.22,-.9,-1.44,.16,.24],[.28,-.06,-1.44,.17,.27],[.34,.66,-1.12,.13,.2],[.38,1.24,-.64,.03,.04]];function rc(e){Jo(e,[0,0,0],.44,1.1),e.shell({closed:!0,plain:!0,paint:P.iron,bend:16,bevel:.03,stations:[{y:-3,ring:N(.24,.22,2.6)},{y:-2.5,ring:N(.2,.2,2.4)},{y:-1.2,ring:N(.26,.24,2.4)},{y:-.3,ring:N(.38,.34,2.8)}]}),Bo(e,[{at:[.04,-2.66,-.22],w:.06,d:.05},{at:[.04,-1.4,-.27],w:.07,d:.06},{at:[.04,-.3,-.36],w:.08,d:.06}],V.silver,{face:[0,0,-1],bend:40}),e.tube([[-.24,-.34,.12],[-.36,-1.1,.04],[-.26,-2,.02],[-.16,-2.7,.04]],.07,P.dark,{steps:8,seg:7}),Bo(e,[{at:[0,0,-.16],w:.11,d:.22},{at:[.12,-.02,-.76],w:.08,d:.13},{at:[.27,-.04,-1.34],w:.1,d:.2}],V.deep,{face:[0,1,0]})}function ic(){let e=new j,t=new L(e,[0,0,0]);rc(t),Lo(t,ec,tc),Bo(t,nc.map(([e,t,n,r,i])=>({at:[e,t,n],w:r,d:i})),K,{face:[0,0,-1],bend:11});let n=e=>{let t=Math.max(nc.findIndex(t=>t[1]>e)-1,0),[n,r]=[nc[t],nc[t+1]],i=(e-n[1])/(r[1]-n[1]);return[n[0]+(r[0]-n[0])*i,e,n[2]+(r[2]-n[2])*i]};for(let e=0;e<8;e++){let r=-2.28+e*.3,[i,,a]=n(r);Ho(t,[i,r,a+.1],[.04,r-.34+e*.02,-.2],.022),e%2&&Wo(t,[i+.1,r,a],[0,0,-90],.62)}return Yo(t,[.06,-.5,-.28],[.2,-.5,-1.36],.09),Xo(t,[.62,0,0],[0,0,-90],.5,{bore:.2}),e}let ac=(e=0,t=0)=>[[-4.58,1.7,.05,.04,.02,0],[-4.05,1.24,.34,.24,.1,0],[-3.4,.8,.46,.38,.14,.01],[-2.4,.5,.72,.56,.17,.02],[-1.35,.42,.88,.68,.2,.04],[-.4,.54,.76,.6,.2,.08],[.4,.78,.44,.38,.16,.14],[1.12,1.04,.04,.05,.03,.22]].map(([n,r,i,a,o,s])=>({at:[s,n,r-t],w:i+e*Math.min(i*3,1),d:a,k:o})),oc={paint:V.silver,trim:K,wrap:82,lean:.12,thick:.12,hem:.08,bend:9},sc=e=>[{at:[e*.3,-4.02,-.3],w:.04,d:.05},{at:[e*.42,-3.4,-.46],w:.2,d:.16,k:.06},{at:[e*.58,-2.5,-.68],w:.36,d:.26,k:.1},{at:[e*.66,-1.6,-.72],w:.42,d:.3,k:.12},{at:[e*.64,-.8,-.54],w:.3,d:.22,k:.08},{at:[e*.62,-.1,-.5],w:.03,d:.04}],cc=e=>({paint:V.indigo,trim:K,face:[e*.72,0,-.7],wrap:78,thick:.09,hem:.06});function lc(e){Jo(e,[0,0,0],.54,1.78,{barrel:.56}),e.shell({closed:!0,plain:!0,paint:P.iron,bevel:.04,bend:16,stations:[{y:-4.3,ring:N(.28,.3,2.6)},{y:-3.7,ring:N(.24,.27,2.4)},{y:-2.2,ring:N(.27,.34,2.4)},{y:-.9,ring:N(.36,.44,2.8)},{y:-.3,ring:N(.42,.42,3)}]});let t=(t,n,r)=>void e.lathe(t,[[r*.7,-n-.06],[r,-n-.04],[r,.2-n],[r*.7,.22-n],[r*.7,n-.22],[r,n-.2],[r,n+.04],[r*.7,n+.06]],K,{rot:[0,0,90],seg:10});t([0,-.95,-.92],.42,.13),t([0,-3.55,.72],.54,.11),e.shell({closed:!0,plain:!0,paint:P.iron,bend:24,bevel:.02,at:[0,-.95,-.3],rot:[-90,0,0],stations:[{y:0,ring:N(.2,.24,3,8)},{y:.6,ring:N(.12,.13,3,8)}]}),e.shell({closed:!0,plain:!0,paint:P.iron,bend:24,bevel:.02,at:[0,-3.55,.1],rot:[90,0,0],stations:[{y:0,ring:N(.16,.2,3,8)},{y:.6,ring:N(.1,.12,3,8)}]});for(let t of[1,-1])Ho(e,[t*.16,-1.1,-.66],[t*.12,-4.2,-.3],.034)}function uc(){let e=new j,t=new L(e,[0,0,0]);lc(t);let n=Lo(t,ac(),{...oc,marks:[{s:[.592,.622],t:[.33,.64],depth:`open`,slope:0}]});t.tube([.34,.42,.5,.58,.63].map(e=>n.stand(.607,e,-.085).at),.045,P.vein,{steps:12,seg:6});let r=Lo(t,ac(.15,.2).slice(0,7),{paint:V.indigo,wrap:90,lean:.12,thick:.08,bend:13});for(let e of[.05,.95])t.tube([.16,.26,.36,.46,.56,.66,.76].map(t=>r.stand(e,t,.045).at),.034,K,{steps:16,seg:6});for(let e of[.4,.44])R(t.onto(n.stand(e,.2)),[0,0,0],.05,K);for(let e of[1,-1]){Lo(t,sc(e),cc(e));let n=e>0?.42:.34;t.tube([[e*.26,-.6,-.36],[e*.34,-1.3,-.78],[e*.4,-2.1,-.94],[e*.46,-2.86,-.92]],n*.36,P.iron,{steps:9,seg:9,rib:.09}),(e>0?Go:Ko)(t,[e*.46,-3.22,-1.18],[36,0,0],n,.08)}for(let e of[1,-1])Xo(t,[e*.94,0,0],[0,0,e*-90],.62,{bore:.26});return e}let dc={inner:[[-.42,2.3,-.06,.2,.3],[-.5,3.6,-.18,.18,.27],[-.66,5.4,-.12,.15,.23],[-.98,7.2,.24,.12,.18],[-1.4,8.7,.8,.08,.12],[-1.7,9.4,1.14,.03,.04]],outer:[[.76,2.3,-.06,.2,.3],[.84,3.6,-.18,.18,.27],[.76,5.5,-.12,.15,.23],[.48,7.4,.24,.12,.18],[.04,9.1,.86,.08,.12],[-.28,9.9,1.26,.03,.04]]};function fc(e,t){let n=e.findIndex(e=>e[1]>t);if(n<0)return e;let[r,i]=[e[n-1],e[n]],a=(t-r[1])/(i[1]-r[1]);return[...e.slice(0,n),r.map((e,t)=>e+(i[t]-e)*a)]}function pc(e,[t,n,r,i,a]){for(let[o,s,c,l,u]of[[.36,.42,.52,7,.5],[-.4,.1,.34,-11,.44],[.2,-.36,.7,4,.42],[-.24,-.62,.24,14,.4]])e.lathe([t+o*i,n-.22,r+s*a],[[i*u,0],[i*u*.86,.1+c*.5],[0,.18+c]],V.pale,{rot:[l,20+o*90,-l],seg:5})}function mc(e=[99,99]){let t=new j,n=new L(t,[0,0,0]),[r,i]=[fc(dc.inner,e[0]),fc(dc.outer,e[1])],a=e[0]>9;n.shell({closed:!0,plain:!0,paint:P.iron,bend:16,bevel:.03,stations:[{at:[0,-.1,0],ring:N(.34,.34,2.4)},{at:[.06,.5,0],ring:N(.22,.24,2.4)},{at:[.16,1.2,0],ring:N(.26,.3,2.6)}]}),Bo(n,[...[...r].reverse(),[-.22,1.5,0,.23,.33],[.17,1.16,.02,.27,.35],[.56,1.5,0,.23,.33],...i].map(([e,t,n,r,i])=>({at:[e,t,n],w:r,d:i})),V.steel,{lining:K,bend:6,...a?{}:{caps:[P.iron,P.iron],torn:[.42,.42]}});for(let e of[1,-1])Lo(n,[{at:[.02,-.2,e*.3],w:.08,d:.06},{at:[.08,.36,e*.34],w:.32,d:.2,k:.08},{at:[.16,1.1,e*.42],w:.46,d:.26,k:.1},{at:[.18,1.8,e*.42],w:.24,d:.14,k:.05},{at:[.18,2.36,e*.38],w:.02,d:.02}],{paint:V.indigo,trim:K,face:[0,0,e],wrap:76,thick:.09,hem:.055,bend:16});Go(n,[.62,2.2,-1],[80,0,0],.46,.08),n.tube([[.64,2.3,-.62],[.72,2.36,-.44],[.8,2.4,-.22]],.18,K,{steps:3,seg:10}),Ko(n,[.7,4.1,-.82],[80,0,0],.32,.06),n.tube([[.7,4.16,-.5],[.76,4.2,-.4],[.82,4.2,-.2]],.13,K,{steps:3,seg:8});for(let[e,t]of[[2.2,-.12],[4.12,-.2]])n.shell({closed:!0,plain:!0,paint:P.iron,bend:20,bevel:.02,stations:[{at:[.81,e,t+.01],ring:N(.25,.38,3)},{at:[.82,e+.3,t-.02],ring:N(.25,.37,3)}]});if(a){n.lathe([.05,5.62,-.1],[[.08,-.66],[.12,-.62],[.12,-.5],[.06,-.46],[.06,.46],[.12,.5],[.12,.62],[.08,.66]],K,{rot:[0,0,90],seg:8});for(let e=0;e<5;e++)Ho(n,[-.25+e*.19,1.6,0],[-.33+e*.19,5.62,-.1],.02+e*.003)}else{for(let e of[r,i])pc(n,e.at(-1));Uo(n,[[-.1,1.6,0],[-.06,2.5,.1],[.1,3.1,.34],[.02,3.3,.66],[-.2,3.1,.7]],.02),Uo(n,[[.32,1.6,0],[.3,2.2,.06],[.16,2.6,.3],[.3,2.74,.5]],.022)}return t}function hc(){let e=mc();return Xo(new L(e,[0,0,0]),[0,-.02,0],[0,0,0],.5,{bore:.24}),e}function gc(){let e=new j,t=new L(e,[0,0,0]);t.lathe([0,0,0],[[.15,-2.3],[.17,-1.4],[.15,0],[.18,1.6],[.24,2.2]],P.iron,{seg:14});for(let e of[-1.9,-.72,.72])t.lathe([0,e,0],[[.16,-.2],[.23,-.16],[.21,0],[.23,.16],[.16,.2]],K,{seg:14});t.lathe([0,-2.26,0],[[0,-.5],[.2,-.5],[.34,-.66],[.36,-.58],[.26,-.36],[.22,-.14],[.12,0],[0,.02]],V.silver,{seg:16,paints:{0:P.dark,1:P.dark,2:K}}),Bo(t,[[-.5,4.7,.17],[-.47,3.6,.21],[-.34,2.66,.25],[0,2.3,.27],[.34,2.66,.25],[.48,3.6,.21],[.52,4.7,.17]].map(([e,t,n])=>({at:[0,t,e],w:n,d:n*.92})),K,{face:[1,0,0],bend:11});let n=(e,n)=>void t.shell({closed:!0,plain:!0,paint:V.steel,bend:2.5,bevel:.02,stations:n.map(([t,n,r])=>({y:t,ring:[[-r,0],[-r*1.1,n*.36],[-.012,n],[.012,n],[r*1.1,n*.36],[r,0]].map(([t,n])=>[t*e,(.3+n)*e,.012])}))});n(1,[[3.5,.24,.14],[4.4,.5,.17],[6.4,.62,.15],[9.6,.66,.13],[12.2,.54,.1],[13.8,.28,.06],[14.6,.03,.012]]),n(-1,[[3.5,.22,.14],[4.3,.4,.17],[6.2,.5,.15],[9.2,.52,.13],[11.6,.42,.1],[12.9,.22,.06],[13.7,.03,.012]]),Ho(t,[0,2.7,0],[0,12.4,0],.045,P.vein);for(let e of[5,5.34])t.shell({closed:!0,plain:!0,paint:K,bend:24,bevel:.015,at:[0,e,0],rot:[90,0,0],stations:[{y:-.26,ring:N(.09,.07,3,8)},{y:.26,ring:N(.09,.07,3,8)}]});for(let e of[1,-1])R(t.sub([e*.24,2.44,0],[0,0,-e*90]),[0,0,0],.09,V.pale);return e}let _c={...Ts,neck:[0,3,.3],tail:[1.14,-.56,-.66]};rs.offGrip;let vc=e=>fr(e.toGeometry(),ea);function yc(){let e={head:vc(Rs()),chest:vc(Hs()),core:vc(Us()),waist:vc(Ws()),hips:vc(Gs()),pack:vc(Ms(_c.tail)),skirtB:vc(Ys())},t={arm:Zo(),fore:ic(),hand:Qo(),thigh:zs(),shin:uc(),foot:Vs(),skirtF:qs(),skirtS:Js(),tail:Ps()};for(let[n,r]of Object.entries(t))e[`${n}L`]=vc(r),e[`${n}R`]=vc(r.mirrored());return e.pauldronL=vc($s()),e.pauldronR=vc($s(!0).mirrored()),e.wingL=vc(mc([3.5,5.5])),e.wingR=vc(hc().mirrored()),e}let bc=e=>U(t=>{t.lathe([0,0,0],[[0,-.62],[.5,-.58],[.78,-.3],[.84,0],[.78,.3],[.62,.5],[.62,.62],[0,.66]],z.iron,{rot:[0,0,90],seg:26,paints:{5:z.rim,6:z.frame}}),W(t,[[0,-.4,0],[0,-.96,.02],[0,-1.6,.02],[0,-2.24,0]],[[1,.94],[.72,.72],[.66,.66],[.74,.76]],z.frame,[0,0,1],{pow:3,n:12}),t.lathe([0,-.84,.01],[[.3,-.12],[.44,-.1],[.44,.1],[.3,.12]],z.under,{seg:20});for(let e of[-.46,.46])li(t,[e,-2.9,0],.5,1,.2,qi,{rot:[180,0,0],holes:!1});ui(t,[-.3,-.62,.5],[-.26,-2.5,.52],.17,Ki,.6),Za(t,[.1,-1.42,-.86],[.1,-1.42,-.14],.2,.19);let n=La(t,[0,-1.5,0],[148,e?40:14],.76,.76,e=>[[-.82+.1*e,-.08],[-.44,.07,.05],[.16,.13,.06],[.74-.1*e,.06]],z.hull,{n:6,thick:.18,back:z.pit,bevel:.05,plain:!0,lo:G(0,[0,.03],[.4,0],[.7,.05],[1,0]),hi:G(1,...e?[[0,.3],[.2,.1],[.36,.2],[.6,0],[.8,.12],[1,.02]]:[[0,.1],[.3,0],[.5,.14],[.8,.04],[1,.16]])});Ka(t.onto(n.stand(.78,.3)),.12)});function xc(e,t=!1){ci(e,[0,0,0],.56,1.7,t?{...qi,cast:z.under}:Ki,{studs:0,barrel:.36}),W(e,[[0,-.3,0],[0,-.86,0],[0,-1.7,0],[0,-2.62,0]],[[.8,1],[.84,.94],[.62,.72],[.7,.74]],z.frame,[0,0,1],{pow:3.2,n:12}),ui(e,[-.42,-.62,.12],[-.6,-2.72,.08],.27,Ki,.6);for(let[n,r]of[[-.22,.6],[.3,.64],[.1,-.62]].slice(0,t?1:3))e.tube([[n,-.8,r],[n*1.3,-2.66,r*1.22]],.09,z.rod,{steps:1,seg:9});e.lathe([0,-.86,0],[[.38,-.16],[.56,-.16],[.74,-.12],[.76,.1],[.56,.16],[.38,.16]],z.under,{seg:26,paints:{1:z.rim}}),mi(e,[0,-2.76,0],.92,.34,t?qi:Ki,t?{rollers:0,studs:0}:{rollers:12,studs:10}),e.lathe([0,-3.35,0],[[0,-.42],[.3,-.32],[.44,0],[.36,.28],[.44,.38],[.74,.46],[.8,.56],[.8,.74],[.4,.84]],z.iron,{seg:22,paints:{4:z.under,5:z.under,6:z.frame,7:z.frame}})}let Sc=e=>U(t=>{xc(t,!0),e||za(t,[0,0,0],[0,-90,0],{R:1.2,r:.6,thick:.46,count:9,from:-142,to:-24,lost:[2],tall:.3,paint:z.under,edge:z.under});let n=e?[262,216,172,128,86,46]:[266,224,180,136,92,48,4,-36],r=e?[[-3,1.2],[-2.58,1.03],[-1.9,1.04],[-1.22,.96]]:[[-3,1.32],[-2.56,1.1],[-1.8,1.08],[-.84,.94]],i=t.shell({thick:.22,paint:e?z.soot:z.worn,back:z.pit,bend:10,bevel:.06,plain:!0,stations:r.map(([e,t])=>({y:e,ring:n.map((e,r)=>[Math.sin(e*I)*t,Math.cos(e*I)*t,...r%(n.length-1)?[.07]:[]])})),lo:Ra(0,e?5:6,.1,[1]),hi:G(1,[0,.24],[.14,.06],[.21,.12],[.37,0],[.53,.03],[.6,.16],[.76,.2],[1,.4]),hem:{width:[0,0,.2,0],height:.06,paint:e?z.iron:z.rim}});if(e)return;for(let e of[.42,.6])Ka(t.onto(i.stand(.2,e)),.12);let a=(e,t)=>[Math.sin(e*I)*t,Math.cos(e*I)*t],o=t.shell({thick:.16,paint:z.iron,back:z.pit,bend:10,bevel:.05,plain:!0,stations:[[-2.42,1.17],[-1.8,1.16],[-1.36,1.1]].map(([e,t])=>({y:e,ring:[158,136,92,66].map((e,n)=>n%3?[...a(e,t),.06]:a(e,e>100?t*.95:t*.94))})),lo:[[0,.06],[.4,0,1],[.46,.14,1],[1,.1]],hi:[[0,.8],[.3,1,1],[.74,.94,1],[1,.72]]});for(let[e,n]of[[.12,.2],[.12,.74],[.6,.2],[.6,.8]])Ka(t.onto(o.stand(e,n)),.1)}),Cc=()=>U(e=>{e.lathe([0,-.12,0],[[.3,-.24],[.52,-.18],[.56,.06],[.42,.2]],z.iron,{seg:20,paints:{1:z.under}}),ri(e,[[.1,-.1,0],[.52,-.3,0],[.74,-.74,0]],e=>[[-.6-.12*e,-.12],[-.34,.06],[0,.12,.06],[.34,.06],[.6+.12*e,-.12]],z.hull,[1,1,0],{thick:.18,back:z.pit,plain:!0,hi:Ra(1,3,.16,[],[0,1],.24)}),W(e,[[.02,-.2,0],[.36,-.5,0],[.46,-.84,0]],[[1,.44],[1.16,.36],[1.1,.3]],z.frame,[1,1,0],{pow:4});for(let[t,n]of[.44,0,-.44].entries()){let r=t===1?1.06:1,i=[[.62,-.86,n],[.44*r,-1.36*r,n],[-.12,-1.52*r,n],[-.52*r,-1.24,n],[-.5,-.74,n*.94]];Ia(e,[i[0],i[1]],[[.42,.42],[.38,.4]],z.hull,[1,-.4,0],{side:.2}),Ia(e,[i[1],i[2]],[[.38,.4],[.35,.35]],z.under,[.2,-1,0],{side:.2}),Ia(e,[i[2],i[3],i[4]],[[.34,.36],[.3,.32],[.04,.05]],z.hull,[-1,-.6,0],{side:.1});for(let[t,n]of[[0,.14],[1,.15],[2,.13]])e.lathe(i[t],[[0,-.21],[n*.7,-.21],[n,-.17],[n,.17],[n*.7,.21],[0,.21]],z.iron,{rot:[90,0,0],seg:12})}Ia(e,[[.1,-.34,.66],[-.36,-.52,.8]],[[.4,.4],[.36,.34]],z.hull,[0,1,.4],{side:.3}),Ia(e,[[-.36,-.52,.8],[-.62,-.94,.78],[-.36,-1.34,.74]],[[.34,.34],[.3,.28],[.05,.05]],z.under,[-1,0,.2],{side:.2}),e.lathe([-.36,-.52,.8],[[0,-.2],[.13,-.2],[.19,-.16],[.19,.16],[.13,.2],[0,.2]],z.iron,{rot:[90,0,0],seg:12})});function wc(e,t,n=[168,12]){for(let[r,i]of[-.7,-1.16].entries())La(e,[.5,i*t,0],[n[0]-r*8,n[1]+r*8],(1.46-r*.16)*t,(1.5-r*.2)*t,()=>Qa(.42*t,.16,.2),z.under,{n:6,thick:.13,back:z.pit,plain:!0,bend:12})}let Tc=()=>U(e=>{let t=[[-.7,.66,0],[0,1.04,0],[.86,.86,0],[1.42,.16,0],[1.6,-.62,0]],n=[[-.5,1,0],[0,1,0],[.6,1,0],[1,.5,0],[1,.1,0]];ri(e,t,e=>{let t=.7+.76*Math.sin(Math.min(e*1.15,1)*90*I);return[[-t,-.66],[-t*.7,-.12],[0,.1],[t*.7,-.12],[t,-.66]]},z.under,e=>n[e],{thick:.2,back:z.pit,bend:11,bevel:.05,plain:!0}),wc(e,1);let r=e.sub([1.2,-.2,.4],[-6,60,0]),i=Ba(r,{R:2.36,r:.62,from:-56,to:146,count:13,dish:.58,thick:.26,tall:.46,lost:[1,5],back:z.under,edge:z.hull,rip:[[[0,.02],[.24,0],[.34,.07],[.52,.03],[.62,.12],[.84,.06],[1,.14]],[[0,0],[.2,.05],[.3,.01],[.48,.12],[.6,.07],[.78,.17],[1,.1]]]});r.lathe([0,0,.5],[[0,-.3],[.82,-.3],[.86,-.02],[.8,.12],[.62,.2],[.56,.12],[.34,.12],[.3,.3],[0,.34]],z.under,{rot:[90,0,0],seg:26,paints:{5:z.pit,6:z.iron,7:z.iron}});for(let[t,n]of[[.62,.48],[.62,.61],[.62,.74]])Ka(e.onto(i.stand(t,n)),.18);for(let[t,n,r,a]of[[.62,.18,.4,34],[.62,.25,.32,30],[.62,.32,.24,40]])e.onto(i.hang(t,n,-.018)).box([r,.06,.04],[0,0,0],z.pit,{rot:[0,0,a],bevel:.012});for(let e of[.5,-.5])W(r,[[-.1,e,-1],[0,e*.9,-.3],[0,e*.8,.3]],[[.44,.4],[.38,.34],[.4,.34]],z.frame,[0,1,0],{pow:4,n:8})});function Ec(e){e.lathe([.1,-.1,0],[[0,-.7],[.66,-.7],[.74,-.58],[.74,.42],[.62,.5],[.62,.74],[.44,.84],[0,.84]],z.iron,{rot:[0,0,-90],seg:26,paints:{2:z.frame,4:z.under,5:z.under,6:z.frame}}),W(e,[[.98,.34,-.1],[1,-.1,0],[.98,-.56,.1]],[[.3,.2],[.36,.24],[.3,.2]],z.under,[1,0,0],{pow:4,n:8})}let Dc=()=>U(e=>{Ec(e),wc(e,.94,[150,30]);for(let[t,n]of[[.78,.94],[.02,1.08]]){let r=[[-.46,.66*n,t*.86],[.1,1.1*n,t],[.86,1.04*n,t*1.1],[1.5,.34*n,t*1.14],[1.72,-.6*n,t*1.1]],i=[[-.6,1,0],[-.1,1,0],[.5,1,0],[1,.4,0],[1,.05,0]];Ia(e,r,[[.42,.3],[.46,.34],[.46,.34],[.42,.3],[.24,.16]],z.bone,e=>i[e],{side:.3}),Ka(e.sub([.06,1.12*n+.17,t],[0,0,4]),.12)}let t=[[-.5,1,0],[0,1,0],[.6,1,0],[1,.4,0],[1,.05,0]];ri(e,[[-.62,.62,-.5],[.06,1.14,-.5],[.94,1.06,-.52],[1.6,.34,-.54],[1.8,-.86,-.52]],e=>{let t=.62+.24*Math.sin(e*150*I);return[[-t,-1],[-t*.86,-.3,.07],[-t*.36,.08,.07],[.52,.1],[.64,-.08]]},z.hull,e=>t[e],{thick:.22,back:z.pit,bend:11,bevel:.06,plain:!0,hi:G(1,[0,.24],[.2,.05],[.34,.1],[.5,0],[.66,.13],[.82,.08],[1,.2])}),Ia(e,[[1.46,.42,1],[1.62,.5,.1],[1.4,.46,-.9]],[[.3,.16],[.34,.18],[.28,.16]],z.iron,[1,.4,0],{side:.4});let n=Ba(e.sub([.98,-.14,.62],[-8,54,0]),{R:1.98,r:.8,from:-50,to:106,count:15,dish:.36,thick:.2,tall:.34,lost:[1],rip:[[[0,0],[.3,.05],[.42,0],[.62,.14],[.8,.08],[1,.22]],[[0,.02],[.2,.14],[.34,.06],[.55,.24],[.7,.14],[1,.34]]]});for(let[t,r]of[[.42,.3],[.42,.44]])Ka(e.onto(n.stand(t,r)),.16)});function Oc(e){W(e,[[.3,.98,-.2],[.9,.96,-.4],[1.34,.7,-.66]],[[.5,.42],[.42,.36],[.52,.4]],z.frame,[0,1,0],{pow:4}),W(e,[[.3,-.36,.36],[.8,-.3,-.1],[1.3,-.16,-.6]],[[.36,.32],[.32,.28],[.4,.32]],z.frame,[0,1,0],{pow:4})}let kc=[-120,-72,-24,24,72,120],Ac=(e,t)=>[Math.sin(e*I)*t,Math.cos(e*I)*t],jc=(e,t)=>e.shell({closed:!0,thick:.2,back:z.pit,bend:14,bevel:.06,plain:!0,paint:z.ash,stations:t.map(([e,t])=>({y:e,ring:[-168,...kc,168].map(e=>[...Ac(e,t),.05])}))}),Mc=(e,t,n,r,i)=>void e.lathe([0,t,0],[[n*.8,-r*.5],[n+.02,-r*.5],[n+.09,-r*.3],[n+.09,r*.3],[n+.02,r*.5],[n*.8,r*.5]],i,{seg:Math.round(12+n*12)});function Nc(e,t,n,r,i=0){for(let a=0;a<r;a++){let o=i+a*360/r,[s,c]=Ac(o,n+.08);Ka(e.sub([s,t,c],[90,o,0]),.095)}}function Pc(e,t){let n=e.sub([1.86,0,-.96],[0,t?28:30,0]),r=t?1.18:.86;if(t){jc(n,[[-.78,r*.7],[-.46,r],[-.3,r]]),La(n,[0,0,0],[-170,168],r,r,e=>{let t=Math.max(0,Math.abs(e-.5)*2-.8);return[[-.38,t*.3],[.3,t],[.98,t*.5,.06],[1.3,-.2]]},z.ash,{n:13,thick:.24,back:z.hot,bend:14,plain:!0,lo:G(0,[0,0],[.12,.01],[.26,.055],[.42,.02],[.56,.065],[.76,.015],[1,0]),hi:G(1,[0,0],[.14,.02],[.3,.01],[.44,.06],[.62,.02],[.74,.055],[1,0])});for(let[e,t,i,a]of[[-164,.72,.5,.2],[-166,.2,.36,-.12],[163,.44,.52,.06],[165,-.12,.34,-.16],[161,.92,.3,.2]]){let o=Math.sign(e),[s,c]=Ac(e,r-.06),[l,u]=Ac(e-o*6,r+i*.62),[d,f]=Ac(e-o*20,r+i*.8);Ia(n,[[s,t,c],[l,t+a*.5,u],[d,t+a,f]],[[.4,.14],[.3,.11],[.06,.04]],z.ash,[-o,0,-.4],{side:.3})}n.lathe([0,0,0],[[0,-.6],[r*.66,-.6],[r*.97,-.36],[r*.62,-.28],[r*.62,.02],[r*.56,.5],[r*.6,.86],[r*.5,1.14],[0,1.18]],z.hot,{seg:18,paints:{0:z.pit,1:z.pit,2:z.pit,4:z.fire,7:z.pit}});for(let[e,t]of[[.06,8],[.62,-6]])n.box([.96,.17,.2],[0,e,-r*.86],z.frame,{rot:[0,0,t],bevel:.03})}else{jc(n,[[-.78,r*.74],[-.4,r],[.45999999999999996,r],[.86,r*.62]]),n.lathe([0,0,0],[[r*.7,.74],[0,.74]],z.pit,{seg:14});let e=n.sub([0,.04,-r*.9],[0,180,0]);e.box([.86,.62,.2],[0,0,.02],z.iron,{bevel:.05}),e.box([1.2,.2,.2],[0,0,.14],z.under,{rot:[0,0,7],bevel:.05})}Mc(n,-.38,r,.3,z.iron),Mc(n,t?1.02:.45999999999999996,t?r*.98:r,.28,z.under);let i=e.sub([1.86,-.7,-.96],[14,0,0]);Ha(i,[[-.66,.66],[-.3,.56],[-.12,.74],[.06,.74]],z.iron,{n:6,thick:.13,bevel:.04,lo:t?G(0,[0,0],[.3,0],[.32,.12],[.44,.16],[.46,0],[1,0]):G(0,[0,0],[.62,0],[.64,.14],[.72,.04],[.78,0],[1,0])}),i.lathe([0,0,0],[[0,-.16],[.52,-.16]],z.hot,{seg:16}),t&&i.lathe([0,0,0],[[0,-.18],[.2,-.2],[.24,-.17]],z.fire,{seg:12});for(let e of[-.24,.24])i.box([.15,.12,.76],t?[e,-.44,0]:[0,-.44,e],z.iron,{rot:[0,t?0:90,0],bevel:.02});Oc(e),pi(e,[t?[1,.34,-1.3]:[1.3,.44,-1.6],[.66,.1,-1.8],[.6,-.76,-1.36],[.9,-1.24,-.2]],.16,Ki,{steps:12})}function Fc(){let e=new j;return Pa(e,`L`,e=>Pc(e,!0)),Pa(e,`R`,e=>Pc(e,!1)),e}function Ic(e,t){let n=e.toward([.96,1.75,-.35],[.9,3.6,.2]);n.lathe([0,0,0],[[0,-.16],[.22,-.16],[.36,0],[.36,.34],[.29,.42],[.29,1.2],[.37,1.28],[.44,1.6],[.44,1.93],[.33,1.93],[.28,1.5],[0,1.5]],z.iron,{seg:18,paints:{6:z.soot,7:z.soot,8:z.rim,9:z.pit,10:z.fire}}),Mc(n,.8,.28,.34,z.frame);for(let r of[.18,1.12])W(e,[[.24+t*.6,1.72+r,-.62],n.at([-.1,r,0])],[[.34,.24],[.4,.28]],z.frame,[0,0,1],{pow:4,n:8})}function Lc(e){e.lathe([0,0,0],[[0,-.3],[.7,-.3],[.98,-.14],[1.02,.14],[.9,.32],[.6,.38]],z.iron,{seg:26,paints:{0:z.frame,1:z.frame,3:z.under}})}let Rc=()=>U(e=>{let t=e.sub([.24,0,-.66]);Lc(t),Ha(t,[[.26,.94],[1.6,.84]],z.hull,{n:6,marks:[{s:[.38,.62],t:[.24,.82],depth:`open`,corner:.06,paint:z.rim}]}),t.lathe([0,0,0],[[.64,.36],[.68,.48],[.64,1.42],[.58,1.52]],z.fire,{seg:16});for(let e of[-20,20])t.box([.13,.9,.14],[Math.sin(e*I)*.8,.94,Math.cos(e*I)*.8],z.iron,{rot:[-4,e,0],bevel:.02});let n=t.sub([0,1.62,0],[-2,12,2]);Ha(n,[[0,.78],[1.62,.72]],z.ash,{n:6});let r=t.sub([.03,3.28,-.06],[-5,-10,3]);Ha(r,[[0,.72],[1.2,.7],[1.98,.82]],z.soot,{n:6,hi:G(1,[0,.48],[.075,.46],[.085,.32],[.24,.36],[.25,.56],[.41,.52],[.42,.08],[.49,0],[.575,.04],[.585,.16],[.74,.1],[.75,.34],[.91,.28],[.92,.5],[1,.48])}),r.lathe([0,0,0],[[.56,.5],[0,.54]],z.hot,{seg:14}),Mc(t,1.6,.86,.4,z.iron),Mc(t,3.3,.74,.4,z.soot),Nc(t,1.6,.86,9,20),Nc(t,3.3,.74,7,12),pi(t,[[-.5,.2,-.86],[-.64,.8,-1.16],[-.6,1.8,-1.2],[-.36,2.5,-.68]],.14,Ki,{steps:12}),za(r,[0,.78,0],[-90,0,0],{R:1.06,r:.6,thick:.36,count:11,from:-96,to:196,tall:.24,lost:[2,6],paint:z.under,edge:z.under}),Ic(e,.76)}),zc=()=>U(e=>{let t=e.sub([.24,0,-.66]);t.lathe([0,0,0],[[0,-.3],[.56,-.3],[.8,-.14],[.84,.12],[.72,.28],[.44,.32]],z.iron,{seg:22,paints:{0:z.frame,1:z.frame}}),Ha(t,[[.2,.66],[1.9,.52]],z.hull,{n:6,thick:.14,marks:[{s:[.38,.62],t:[.56,.9],depth:`open`,corner:.05,paint:z.rim}]}),t.lathe([0,0,0],[[.38,1.04],[.41,1.12],[.38,1.76],[.33,1.82]],z.fire,{seg:12}),t.box([.12,.68,.1],[0,1.45,.51],z.iron,{rot:[-5,0,0],bevel:.015});let n=t.sub([0,1.9,0],[3,20,-2]);Ha(n,[[0,.48],[1.7,.46],[2.5,.52]],z.ash,{n:6,thick:.13,hi:G(1,[0,.02],[.12,0],[.13,.11],[.28,.08],[.29,.24],[.45,.32],[.62,.28],[.63,.12],[.79,.14],[.8,.02],[1,.02])}),n.lathe([0,0,0],[[.38,1.3],[0,1.33]],z.hot,{seg:12}),Mc(t,1.9,.53,.36,z.iron),Nc(t,1.9,.53,6,30),Mc(n,1.2,.46,.3,z.iron),Ic(e,.5)});function Bc(e){let t=e.sub([0,.7,-.14],[-20,0,0]),n=e=>N(e,e,2,14),r=t.shell({closed:!0,thick:.24,paint:z.hull,back:z.pit,bevel:.07,bend:10,plain:!0,stations:[{y:0,ring:n(1.44)},{y:.2,ring:n(1.4)},{y:.56,ring:n(1.2)},{y:1.1,ring:n(1.07)},{y:1.6,ring:n(1)},{y:1.94,ring:n(.8)},{y:2.1,ring:n(.44)}],lo:G(0,[0,0],[.33,0],[.345,.05],[.365,.035],[.385,.13],[.41,.17],[.425,.1],[.445,.115],[.455,0],[.7,0],[.71,.05],[.73,.04],[.74,0],[1,0]),hem:{width:[0,0,.2,0],height:.06,paint:z.rim}});for(let[e,n]of[[.74,1.145],[1.62,.985]])t.lathe([0,e,0],[[n-.04,-.1],[n+.05,-.07],[n+.05,.07],[n-.04,.1]],z.under,{seg:30});t.lathe([0,2.04,0],[[.52,-.04],[.5,.1],[.36,.15],[0,.16]],z.under,{seg:16});for(let[e,n]of[[.2,.62],[-.2,.3]])Ia(t,[[0,2.06,e],[0,2.1+n*.5,e],[0,2.1+n,e]],[[.66,.18],[.54,.17],[n>.5?.36:.2,.13]],z.under,[0,0,Math.sign(e)],{side:.4});t.lathe([0,2.44,.2],[[0,-.2],[.1,-.2],[.13,-.16],[.13,.18],[.1,.22],[0,.22]],z.iron,{rot:[90,0,0],seg:12,paints:{1:z.rim}});for(let[t,n,i]of[[[.412,.18],[.44,.3],.06],[[.44,.29],[.425,.42],.05],[[.425,.41],[.45,.52],.035]]){let[a,o]=[r.spot(t[0],t[1]).p,r.spot(n[0],n[1]).p],s=e.onto(r.hang((t[0]+n[0])/2,(t[1]+n[1])/2)),[c,l]=[s.back(a.toArray()),s.back(o.toArray())];s.box([i,a.distanceTo(o)+.04,.03],[0,0,0],z.pit,{rot:[0,0,-Math.atan2(l[0]-c[0],l[1]-c[1])/I],bevel:.008})}let i=e.onto(r.hang(.64,.5,.03)).sub([0,0,0],[0,0,-14]);i.shell({thick:.09,paint:z.under,back:z.pit,bevel:.03,plain:!0,out:[0,0,1],stations:[-.44,0,.4].map(e=>({y:e,ring:[[-.4,-.12-e*e*.12],[-.14,.015-e*e*.12],[.16,.015-e*e*.12],[.42,-.13-e*e*.12]]})),lo:G(0,[0,0],[.4,.1],[.62,0],[1,.16])});for(let[e,t]of[[-.28,-.3],[.26,-.3],[-.28,.28],[.28,.26]])Ka(i.sub([e,t,-.03],[90,0,0]),.055)}function Vc(e,t,n,r,i,a=0){let o=Array.from({length:6},(e,n)=>Fa(t,n/5));Ia(e,o,o.map((e,t)=>{let i=t/5,o=a?1-i*.22:Math.max((1+i*.25)*(1-i**1.9),.1);return[n*o,r*o]}),z.skull,i,{side:-.42,bevel:a?.03:.008,bend:20,...a?{hi:G(1,[0,.04],[.2,a],[.42,a*.3],[.66,a*1.2],[1,.04])}:{}})}function Hc(e){let t=(e,t,n,r)=>Qr(e,t,n,{span:100,near:20,n:5,pow:2.5,crease:.05,dz:r});e.shell({thick:.18,paint:z.skull,back:z.pit,bevel:.04,bend:10,plain:!0,stations:[{y:0,ring:t(.56,.64,.12,.8)},{y:.2,ring:t(.68,.68,.12,.78)},{y:.44,ring:t(1.12,.94,.1,.42),crease:.05},{y:.56,ring:t(1.04,.86,.14,.4)},{y:.78,ring:t(.94,.72,.22,.4)},{y:1,ring:t(1,.86,.16,.42),crease:.05},{y:1.22,ring:t(.96,.8,.02,.36)}],marks:[{s:[.565,.8],t:[.46,.75],depth:`open`,corner:.13,paint:z.bone},{s:[.2,.435],t:[.46,.75],depth:`open`,corner:.13,paint:z.bone},{s:[.45,.55],t:[.19,.42],depth:`open`,corner:.08,paint:z.bone}],lo:G(0,[0,.42],[.2,.26],[.3,.05],[.5,0],[.7,.05],[.8,.26],[1,.42])}),e.box([1.8,1.3,.3],[0,.5,.4],z.pit,{bevel:.03});for(let t of[-1,1])e.sub([t*.44,.735,.97],[94,t*12,0]).lathe([0,0,0],[[.23,-.3],[.23,0],[.19,.03],[.17,0],[.15,.07],[.055,.145],[0,.155]],z.iron,{seg:26,paints:{1:z.under,2:z.eye,3:z.eye,4:z.eye,5:z.ember}}),Ia(e,[[t*.04,.8,1.3],[t*.38,.94,1.24],[t*.78,1.04,1],[t*1,1.04,.56]],[[.2,.24],[.26,.24],[.2,.2],[.1,.1]],z.skull,[t*.35,-.25,1],{side:-.1});for(let[t,n,r,i]of[[-.42,.62,.25,0],[-.14,.24,.23,.2],[.13,.36,.22,0],[.43,.56,.25,0]]){let a=1.5-t*t*.9;Vc(e,[[t,.14,a-.02],[t*1.04,.06-n*.45,a+.06],[t*.92,.06-n,a-.03]],r,.27,[t*1.4,0,1],i)}}function Uc(e){let t=[[1.06,.16,-.1],[1.02,-.3,.34],[.9,-.52,.94],[.52,-.6,1.42]],n=[...t.map(([e,t,n])=>[-e,t,n]),[0,-.62,1.56],...[...t].reverse().map(([e,t,n])=>[e,t,n])];Ia(e,n,[.5,.52,.46,.42,.42,.42,.46,.52,.5].map(e=>[e,.32]),z.skull,e=>[n[e][0],-.1,n[e][2]-.4],{side:.2,bend:12}),e.box([1.5,.16,1.3],[0,-.66,.66],z.frame,{bevel:.05}),Ia(e,[[0,-.4,1.64],[0,-.66,1.73],[0,-.88,1.5]],[[.46,.2],[.54,.26],[.28,.16]],z.under,[0,0,1]);for(let t of[-.15,.15])Ka(e.sub([t,-.52,1.77],[78,0,0]),.05);for(let t of[-1,1]){let n=e.sub([0,0,.42]).shell({thick:.13,paint:z.under,back:z.pit,bevel:.04,bend:10,plain:!0,stations:[[-.66,1.1,1.14],[-.2,1.18,1.14],[.36,1.24,1.06]].map(([e,n,r])=>({y:e,ring:M(30,88,n,r,{n:5,pow:2.5}).map(([e,n])=>[e*t,n])})),lo:G(0,...t>0?[[0,.3],[.2,.12],[.34,.24],[.5,.04],[.8,.1],[1,.36]]:[[0,.1],[.3,0],[.7,.06],[1,.34]]),hi:G(1,[0,.16],[.3,0],[.8,.04],[1,.2])});for(let[t,r]of[[.26,.82],[.5,.86],[.42,.34]])Ka(e.onto(n.stand(t,r)),.06);gi(e,[t*1.24,.16,-.14],.42,.2,11,Ki,{rot:[0,90,0],spokes:0,paint:z.under,tooth:z.rim}),ui(e,[t*.86,.34,-.5],[t*.88,-.3,.3],.1,Ki)}for(let[t,n,r,i]of[[-.66,.68,.27,0],[-.27,.24,.21,0],[.27,.2,.21,.22],[.66,.5,.27,0]]){let a=1.6-t*t*.52;Vc(e,[[t,-.5,a],[t*1.07,-.4+n*.45,a+.11],[t*.97,-.4+n,a+.03]],r,.25,[t*1.2,0,1],i)}e.box([.62,.2,.06],[0,-.16,.6],z.fire,{bevel:.02})}function Wc(e){let t=e.sub([0,2.9,-1.78],[-24,0,0]),[n,r,i]=[1.96,1.5,.66],a=e=>{let t=Math.cos(e*I),a=Math.sin(e*I);return Math.min(i*t+Math.sqrt(r*r-i*i*a*a),n-.46)};za(t,[0,0,0],[0,0,0],{R:n,r,inner:a,count:20,from:42,to:254,tall:.3,lost:[0,4,5,9],thick:(e,t)=>.32-t*.05}),za(t,[0,0,-.24],[0,0,0],{R:1.56,r,inner:e=>a(e)+.14,count:40,from:104,to:246,tall:.02,thick:.18,paint:z.frame,edge:z.iron});for(let t of[-1,1])W(e,[[t*.5,1.24,-1.2],[t*.56,1.42,-1.44],[t*.6,1.66,-1.5]],[[.4,.34],[.34,.3],[.4,.26]],z.frame,[0,0,-1],{pow:4,n:8});for(let e of[150,180,210])Ka(t.sub([Math.sin(e*I)*1.34,Math.cos(e*I)*1.34,.23],[90,0,0]),.11)}let Gc=()=>U(e=>{Bc(e),Hc(e),Uc(e),Wc(e),e.lathe([0,.06,-.24],[[0,-.6],[.36,-.52],[.54,-.24],[.56,.06],[.94,.2],[.98,.5],[.4,.56]],z.iron,{seg:22,paints:{3:z.under,4:z.under}}),fi(e,[0,0,-.3],[0,-.42,-.66],.5,.42,4,z.frame),e.toward([0,-.42,-.66],[0,0,-.3]).lathe([0,.03,0],[[0,0],[.41,0]],z.pit,{seg:20});for(let t of[-1,1])pi(e,[[t*.52,.34,-.76],[t*.7,-.12,-.98],[t*.4,-.5,-.86]],.09,Ki,{steps:10});Ya(e,[[-1.24,.14,-.5],[-1.26,-.3,-.46],[-1.2,-.72,-.4]],.28,.045,z.iron)}),Kc=(e,t,n,r=12)=>e.shell({closed:!0,plain:!0,paint:n,bend:12,bevel:0,stations:t.map(([e,t,n,i,a])=>({y:e,ring:N(t,n,2.1,r).map(([e,t])=>[e+i,t+a])}))}),qc=(e,t)=>e.slice(1).flatMap(([n,r],i)=>Array.from({length:t},(a,o)=>{let s=(o+ +!!i)/(t-+!i),[c,l]=e[i];return[c+(n-c)*s,l+(r-l)*s]}));function Jc(e,t,n,r,i,a){let o=qc(n,2).map(([e,n])=>t.spot(e,n,.02)),s=e=>e===0||e===o.length-1?.4:1;Ia(e,o.map(({p:e})=>[e.x,e.y,e.z]),o.map((e,t)=>[r*s(t),i*s(t)]),a,e=>{let{n:t}=o[e];return[t.x,t.y,t.z]},{side:.5,bend:18})}function Yc(e,t,n,r){let i=[0,.011,-.004,.008,-.012,.003,-.009];Xr(e.s,t,{path:qc(n,5).map(([e,t],n)=>[e+i[n%7],t]),width:r,height:.022,paint:z.core,slope:.004})}function Xc(e,t,n,r=1){let[i,a]=[Math.sin(t*I),Math.cos(t*I)],o=n?3:4,s=[[i*.34,1.12,a*.34],[i*.92*r,.84,a*.84*r],[i*1.2*r,.2,a*1.1*r],[i*1.04*r,-.52,a*.98*r]],c=[[.34,.2],[.32,.22],[n?.2:.28,.18],[.08,.08]];Ia(e,s.slice(0,o),c.slice(0,o),z.iron,e=>[i,e?.1:1,a],{side:.3})}function Zc(e){e.lathe([0,1.08,0],[[.2,-.16],[.5,-.1],[.54,.06],[.42,.14],[.2,.16]],z.under,{seg:18,paints:{2:z.rim}})}function Qc(e){let t=e.sub([0,.18,.46],[8,0,13]),n=Kc(t,[[-1.28,.1,.1,.1,.16],[-1.06,.42,.42,.08,.1],[-.6,.8,.74,.06,.02],[0,1,.9,.02,0],[.46,.9,.82,-.02,-.02],[.8,.5,.48,-.04,-.04],[.9,.14,.14,-.04,-.04]],z.flesh,14);Kc(t.sub([-.5,.06,.3],[-4,0,-17]),[[-1,.1,.1,.22,0],[-.78,.38,.4,.14,0],[-.24,.64,.68,0,0],[.3,.6,.66,-.02,0],[.62,.3,.34,0,0],[.7,.08,.1,0,0]],z.clot);for(let[e,n]of[[[.58,.62,.22],.44],[[-.34,.82,-.34],.4]])Kc(t.sub(e,[0,0,e[0]*-30]),[[-.46,n*.4,n*.4,0,0],[-.22,n,n*.94,0,0],[.12,n,n*.94,0,0],[.38,n*.4,n*.4,0,0]],z.clot,10);Jc(e,n,[[.52,.82],[.6,.62],[.66,.42],[.68,.22]],.46,.34,z.flesh),Jc(e,n,[[.64,.84],[.73,.62],[.79,.4],[.8,.2]],.44,.32,z.flesh),Jc(e,n,[[.8,.8],[.88,.58],[.93,.36]],.42,.3,z.clot),Jc(e,n,[[.1,.78],[.17,.56],[.2,.3]],.46,.3,z.flesh),Jc(e,n,[[.24,.74],[.3,.5],[.36,.26]],.4,.3,z.flesh);for(let[t,r]of[[[[.575,.86],[.63,.7],[.685,.5],[.73,.3],[.745,.14]],.085],[[[.685,.5],[.7,.4],[.625,.24]],.05],[[[.72,.82],[.8,.62],[.86,.42],[.88,.2]],.065],[[[.49,.8],[.525,.6],[.575,.4],[.59,.16]],.1],[[[.525,.6],[.56,.54],[.6,.52]],.045],[[[.575,.4],[.54,.3],[.535,.2]],.045],[[[.02,.8],[.06,.6],[.03,.42],[.08,.2]],.07],[[[.06,.6],[.11,.5],[.13,.36]],.05],[[[.03,.42],[-.02,.36],[-.05,.22]],.05],[[[.2,.74],[.24,.5],[.28,.26]],.06]])Yc(e,n,t,r);for(let[e,n,r,i]of[[-.02,.42,1.04,14],[.04,-.02,1.08,4],[.1,-.48,.94,-10]]){let a=t.sub([e,n,r],[n*-16,0,i]);W(a,[[-.32,0,-.14],[-.24,0,0],[.24,0,0],[.32,0,-.16]],[[.14,.1],[.15,.12],[.15,.12],[.14,.1]],z.iron,[0,0,1],{pow:4,n:8});for(let e of[-.2,.2])Ka(a.sub([e,0,.05],[90,0,0]),.055)}for(let[e,n]of[[64,!1],[150,!1],[-122,!1],[-62,!0]])Xc(t,e,n);Zc(t);for(let[e,n,r]of[[.34,.3,-20],[-.4,.12,20]])t.lathe([e,.78,n],[[.4,-.3],[.3,0],[.27,.14],[.36,.18],[.36,.36],[.27,.4],[.2,.44]],z.clot,{rot:[10,0,r],seg:14,paints:{2:z.iron,3:z.rim,4:z.iron,5:z.iron}})}let $c=()=>U(e=>{Qc(e);for(let[t,n,r]of[[.44,.62,.5],[-.62,.42,-.5]])pi(e,[[t,1.36,n],[t*1.3,1.72,n+.14],[r*1.2,2.16,.72],[r,2.5,.52]],.2,Ki,{paint:z.iron,steps:14});Ya(e,[[-.2,1.36,.5],[-.06,1.9,.62],[0,2.44,.6]],.36,.06,z.rim),Ya(e,[[-1.06,.56,.4],[-1.5,1.2,.6],[-1.8,2,.6]],.32,.05,z.iron),Ya(e,[[.96,.9,.5],[1.5,1.4,.4],[2,2.1,.1]],.32,.05,z.iron)});function el(e){e.lathe([0,0,0],[[0,-.8],[.3,-.74],[.54,-.58],[.71,-.34],[.78,0],[.72,.32],[.55,.56],[.3,.7],[0,.74]],z.iron,{rot:[0,0,90],seg:24}),W(e,[[.06,-.3,0],[.12,-.8,0],[.04,-1.6,0],[0,-2.36,0]],[[1.1,1.1],[.8,.86],[.64,.7],[.96,.8]],z.frame,[0,0,1],{pow:3.2,n:12});for(let t of[-.5,.5])li(e,[t,-3.3,0],.6,1.24,.26,qi,{rot:[180,0,0],holes:!1}),Za(e,[t*.84,-1.4,-.78],[t*.84,-1.3,-.16],.17,.17)}function tl(e,t){let n=(e,t)=>[[-e,.12],[-e*.88,-t*.62,.07],[-e*.42,-t,.07],[e*.42,-t,.07],[e*.88,-t*.62,.07],[e,.12]],r={thick:.2,paint:z.ash,back:z.pit,bend:10,bevel:.06,plain:!0,out:[0,0,-1]};e.shell({...r,stations:[{y:-2.86,ring:n(.78,.6)},{y:-2.3,ring:n(.88,.66)},{y:-1.72,ring:n(.8,.58)}],lo:Ra(0,3,.14,[t?2:0]),hi:G(1,[0,.2],[.16,.02],[.4,0],[.62,.06],[.86,0],[1,.18])}),t&&e.shell({...r,paint:z.under,stations:[{y:-1.12,ring:n(.84,.66)},{y:-.74,ring:n(.94,.8)},{y:-.34,ring:n(.9,.86)}],lo:G(0,[0,.3],[.2,0],[.5,.06],[.8,0],[1,.3]),hi:G(1,[0,.3],[.22,.04],[.5,0],[.8,.06],[1,.34])})}let nl=()=>U(e=>{el(e),tl(e,!0),ui(e,[-.42,-.72,.4],[-.4,-2.5,.44],.17,Ki,.6);let t=(e,t)=>[[-.72*e,.72*e+t],[-.34*e,1.12*e+t,.06],[.36*e,1.16*e+t,.07],[.94*e,.72*e+t,.07],[1.16*e,-.02+t,.06],[.9*e,-.72*e+t]];e.shell({thick:.15,paint:z.under,back:z.pit,bevel:.04,plain:!0,stations:[{y:-2.9,ring:t(.86,.02)},{y:-2.4,ring:t(.9,0)},{y:-1.9,ring:t(.86,0)}],lo:G(0,[0,.2],[.22,.04],[.5,0],[.8,.06],[1,.3])});let n=e.shell({thick:.22,paint:z.ash,back:z.pit,bend:9,bevel:.06,plain:!0,stations:[{y:-2.3,ring:t(.98,0)},{y:-1.7,ring:t(1.07,0)},{y:-1,ring:t(1.05,0)},{y:-.44,ring:t(.9,0)}],lo:Ra(0,5,.12,[3]),hi:G(1,[0,.34],[.2,.1],[.42,0],[.7,.02],[.86,.1],[1,.36])});for(let[t,r]of[[.24,.72],[.5,.78],[.76,.72]])Ka(e.onto(n.stand(t,r)),.12);for(let[t,r,i,a]of[[.47,.42,.44,52],[.47,.54,.3,46]])e.onto(n.hang(t,r,-.018)).box([i,.05,.04],[0,0,0],z.pit,{rot:[0,0,a],bevel:.01})}),rl=()=>U(e=>{el(e),tl(e,!1),ui(e,[.5,-.66,.34],[.44,-2.62,.42],.25,Ki,.6),ui(e,[-.46,-.66,.36],[-.42,-2.62,.42],.2,Ki,.6),e.tube([[.74,-.7,-.24],[.66,-2.6,-.2]],.14,z.iron,{steps:1,seg:10}),pi(e,[[.1,-.5,.74],[.24,-1.2,.94],[.1,-2,.9],[-.1,-2.6,.6]],.12,Ki,{steps:16}),za(e,[.02,-.82,0],[-98,0,8],{R:1.26,r:.86,thick:.32,count:11,from:40,to:236,tall:.24,lost:[2,5],paint:z.under,edge:z.under}),W(e,[[-.62,-2.16,.36],[0,-2.1,.62],[.66,-2.16,.34]],[[.34,.26],[.4,.3],[.34,.26]],z.bone,[0,0,1],{pow:4,n:8}),La(e,[0,-1.24,0],[128,62],1.02,1,()=>[[-.4,.06],[0,.12,.05],[.42,.02]],z.hull,{n:4,thick:.18,back:z.pit,plain:!0,lo:G(0,[0,.3],[.4,.04],[.7,.2],[1,0]),hi:G(1,[0,.36],[.3,.1],[.6,.24],[1,0])})});function il(e,t=!1){ci(e,[0,0,0],.62,2.1,t?{...qi,cast:z.under}:Ki,{barrel:.24,studs:t?0:6}),W(e,[[0,-.4,-.02],[0,-1,-.1],[0,-2.2,-.14],[0,-3.16,-.06]],[[.74,.8],[.72,.76],[.6,.64],[.86,.8]],z.frame,[0,0,1],{pow:3.2,n:12});for(let n of[-.52,.52])li(e,[n,-3.9,0],.5,1,.22,t?qi:Ki,{rot:[180,0,0],holes:!1}),ui(e,[n*1.1,-.9,.24],[n*1.1,-3.1,.4],.18,Ki,.58);for(let n of[-.42,.42])Za(e,[n,-1.35,-1.08],[n,-1.35,-.4],.17,.17),Za(e,[n*.95,-2.9,-1.5],[n*.95,-2.96,-.9],.19,.19),t||(e.tube([[n*1.7,-1.4,-.5],[n*2.1,-2.9,-.66]],.1,z.rod,{steps:1,seg:9}),e.lathe([n*1.7,-1.4,-.5],[[0,-.17],[.16,-.17],[.16,.17],[0,.17]],z.under,{rot:[0,0,90],seg:10,paints:{0:z.rim,2:z.rim}}))}function al(e){let t=[[-3.44,1.28,1.02],[-2.9,1.2,1],[-2.2,1.24,1.12],[-1.5,1.12,.94],[-.96,.98,.74]],n=e.shell({thick:.16,paint:z.iron,back:z.pit,bend:10,bevel:.05,plain:!0,out:[0,0,-1],stations:t.slice(1,4).map(([e,,t],n)=>({y:e+[.12,0,-.16][n],ring:[[-.34,-.16-t],[-.24,-.3-t,.05],[.24,-.3-t,.05],[.34,-.16-t]]})),lo:[[0,.1],[.3,0,1],[.7,0,1],[1,.1]]});for(let t of[.16,.5,.84])Ka(e.onto(n.stand(.5,t)),.11);e.shell({thick:.24,paint:z.hull,back:z.pit,bend:10,bevel:.07,plain:!0,out:[0,0,-1],stations:t.map(([e,t,n])=>({y:e,ring:[[-t,.06],[-t*.94,-.2-n*.42,.08],[-t*.5,-.2-n,.08],[t*.5,-.2-n,.08],[t*.94,-.2-n*.42,.08],[t,.06]]})),lo:Ra(0,3,.09,[]),hi:G(1,[0,.12],[.14,0],[.24,.06],[.3,.3],[.45,.33],[.56,.29],[.7,.32],[.75,.02],[.9,0],[1,.16])})}let ol=()=>U(e=>{il(e,!0),za(e,[0,-.02,.02],[0,-90,0],{R:1.42,r:.78,thick:.62,count:13,from:6,to:128,tall:.32,lost:[2],paint:z.hull}),Ga(e,{top:-.66,low:-3.72}),al(e);for(let t of[-1,1])W(e,[[t*.2,-1.5,-.1],[t*.52,-1.48,.12],[t*.74,-1.46,.4]],[[.34,.3],[.3,.26],[.38,.3]],z.frame,[0,1,0],{pow:4,n:8})}),sl=()=>U(e=>{ci(e,[0,0,0],.48,1.62,qi,{barrel:.4,studs:0}),fi(e,[0,-.06,0],[0,-.44,.02],.7,.9,2,z.frame),e.shell({closed:!0,plain:!0,paint:z.frame,bend:14,stations:[{y:-.94,ring:N(1.1,1.2,3.4,14)},{y:-.6,ring:N(1.02,1.1,3,14)},{y:-.3,ring:N(.7,.8,2.6,14)}]});for(let t of[-1,1])Ia(e,[[t*.46,-.62,.5],[t*.72,-.62,1.3],[t*.96,-.82,2.1],[t*1.02,-1.05,2.62]],[[1,.76],[.96,.7],[.66,.42],[.2,.08]],z.iron,[0,1,0],{side:-.3}),Ja(e,ri(e,[[t*.42,-.2,.42],[t*.62,-.18,1],[t*.84,-.42,1.76],[t*.96,-.72,2.3]],e=>{let t=.6-.2*e;return[[-t,-.46+.2*e],[-t*.74,-.06],[0,.12,.06],[t*.74,-.06],[t,-.46+.2*e]]},z.under,[0,1,0],{thick:.16,back:z.pit,plain:!0,bend:10,hi:G(1,[0,.12],[.3,.02],[.5,.06],[.72,0],[1,.1])}),[[.34,.2],[.66,.2]],.075),ui(e,[t*.3,-.24,.3],[t*.36,-.22,1.24],.12,Ki),Za(e,[t*.36,-.5,-1.55],[t*.36,-.72,-1.1],.18,.18);Ia(e,[[0,-.56,-.4],[0,-.62,-1],[0,-.84,-1.6],[0,-1.04,-1.98]],[[1.5,.7],[1.36,.72],[1.1,.42],[.7,.08]],z.under,[0,1,0],{side:-.2}),La(e,[0,-.2,.16],[66,-66],1.06,1.02,()=>[[-.36,.14],[-.04,.04,.05],[.4,-.16]],z.under,{n:5,thick:.16,back:z.pit,plain:!0,bend:10});for(let t of[-1.06,-.54,-.02,.5,1.02])e.box([1.84-Math.abs(t)*.3,.2,.26],[0,-.98,t],z.under,{bevel:.03});e.box([.8,.06,1.2],[0,-1,-.02],z.fire,{bevel:.01})}),cl={tip:11.6,base:6.6,radius:1.9,offGrip:-2.4},ll=[[.02,-.3,40,.44,.3],[.62,-.84,32,.46,.5],[1.28,-1.22,18,.48,.7],[2,-1.4,0,.56,1.1],[2.76,-1.3,-20,.66,1.5],[3.38,-.86,-50,.68,1.4],[3.58,-.12,-80,.52,.7],[3.4,.6,-108,.44,.4],[2.94,1.2,-136,.4,0]],ul=[[2.3,2.3,1.72,34,.62],[1.62,2.52,1.86,24,.78],[.92,2.5,1.8,26,.8],[.24,2.2,1.5,44,.66],[-.3,1.7,1.12,92,.3]];function dl(e){let t=Math.max(1,ll.findIndex(([t])=>t>=e)),[[n,r],[i,a]]=[ll[t-1],ll[t]];return r+(a-r)*Math.max(0,(e-n)/(i-n))}function fl(e,t,n=7){let[r,i,a,,o]=ul[e],s=dl(r)+a-.12,c=e=>(172+(t-172)*e/(n-1))*I;return{path:Array.from({length:n},(e,t)=>[Math.sin(c(t))**.86*i,r+.14*Math.sin(c(t))-o*(.5+Math.cos(c(t))*.5),s+Math.cos(c(t))*a]),out:e=>[Math.sin(c(e))*a,0,Math.cos(c(e))*i]}}function pl(e,t,n){let r=ul.findIndex(([t])=>t<=e),i=r<0?ul.length-1:Math.max(1,r),[a,o]=[ul[i-1],ul[i]],s=Math.min(Math.max((a[0]-e)/(a[0]-o[0]),0),1),[c,l]=[a[1]+(o[1]-a[1])*s,a[2]+(o[2]-a[2])*s];return[Math.sin(t*I)**.86*(c+n),dl(e)+l-.12+Math.cos(t*I)*(l+n)]}function ml(e){let t=e.shell({thick:.24,paint:z.hull,back:z.pit,bend:9,bevel:.07,plain:!0,out:[.5,0,-1],hem:{width:[0,0,.17,.17],height:.05,paint:z.iron},stations:[[-.66,.74],[-.1,.6],[.6,.46],[1.3,.42],[1.95,.4],[2.5,.42]].map(([e,t])=>({y:e,ring:[100,124,150,171].map((n,r)=>r%3?[...pl(e,n,t),.08]:pl(e,n,t)).reverse()})),lo:G(0,[0,.04],[.1,0],[.19,.03],[.23,.27],[.31,.37],[.45,.37],[.53,.27],[.56,.02],[.72,0],[.74,.1],[.82,.1],[.84,0],[1,.02]),hi:G(1,[0,0],[.3,.05],[.42,.16],[.6,.12],[.75,.24],[1,.3])});for(let[n,r]of[[.1,.34],[.1,.56],[.1,.78]])Ka(e.onto(t.stand(n,r)),.13);for(let[t,n]of[[.28,132],[1.24,138]]){let r=(e,n)=>{let[r,i]=pl(t,e,n);return[r,t,i]};Ia(e,[r(n,.56),r(154,.62),r(170,.54),r(180,.24)],[[.24,.12],[.36,.2],[.36,.22],[.3,.2]],z.iron,[.3,0,-1],{side:.4}),Ka(e.sub(r(n+10,.64),[-90,0,0]),.11)}for(let[n,r,i,a]of[[.53,.6,.56,34],[.55,.5,.42,30],[.5,.71,.3,38]])e.onto(t.hang(n,r,-.018)).box([i,.06,.04],[0,0,0],z.pit,{rot:[0,0,a],bevel:.012})}function hl(e){for(let[t,[,,,n]]of ul.entries()){let r=t===2,{path:i,out:a}=fl(t,r?64:n),o=1-t*.06;if(Ia(e,i,i.map((e,t)=>{let n=t/6;return[(r&&t===6?.36:n>.99?.12:.54-.24*n)*o,(.46-.24*n)*o]}),z.bone,a,{side:.3}),t>0&&t<4&&Ia(e,i.slice(2,6).map((e,t)=>{let n=a(t+2),r=Math.hypot(...n);return[e[0]-n[0]/r*.19,e[1],e[2]-n[2]/r*.19]}),[[.18,.08],[.2,.08],[.18,.08],[.12,.06]],z.hot,e=>a(e+2),{bevel:0}),t===1)for(let t of[.6,.76])e.toward(Fa(i,t-.02),Fa(i,t+.02)).shell({closed:!0,plain:!0,paint:z.iron,bevel:.03,stations:[-.13,.13].map(e=>({y:e,ring:N(.3,.3,3,10)}))})}let t=[[2.42,2.1,.7],[2.62,1.36,.8],[2.5,.56,.66],[2.1,-.12,.42]];Ia(e,t,[[.36,.2],[.44,.24],[.44,.24],[.3,.2]],z.iron,[1,0,.35]);for(let n of[.12,.3,.48]){let r=Fa(t,n);Ka(e.sub([r[0]+.12,r[1],r[2]+.04],[0,20,-90]),.09)}}function gl(e){Ja(e,La(e,[0,1.42,.06],[112,15],2.62,1.92,e=>{let t=.86+.34*e;return[[-t,-.62],[-t*.52,-.1],[t*.16,.18,.07],[t*.62,.06],[t,-.34]]},z.hull,{n:7,thick:.2,back:z.pit,bend:8,bevel:.05,plain:!0,hi:Ra(1,4,.085,[1]),rise:e=>-.1*e,hem:{width:[.14,.14,0,.13],height:.05,paint:z.rim}}),[[.14,.12],[.14,.2],[.14,.28],[.26,.12]],.075),La(e,[0,.12,0],[90,34],2.2,1.6,e=>Qa(.5+.06*e,.2),z.under,{n:6,thick:.15,back:z.pit,bend:10,plain:!0,hi:G(1,[0,.12],[.24,0],[.4,.05],[.58,.16],[.8,.1],[1,.22])}),ml(e);for(let t of[1,3]){let{path:n,out:r}=fl(t,114,5);Ia(e,n,n.map((e,t)=>[.52-t*.05,.44-t*.05]),z.bone,r,{side:.3,bevel:0})}}function _l(e,t){W(e,[[.3,3,-.5],[1.3,3.02,-.4],[2.2,2.74,-.14],[2.9,2.52,.12]],[[.72,.7],[.66,.74],[.8,.82],[1.1,1.1]],z.frame,[0,1,0],{pow:4});let n=(t,n,r,i)=>ri(e,t,e=>{let t=n(e);return[[-1.3*t,-.5],[-1.22*t,.26*t,.06],[-.66*t,.94*t,.07],[.52*t,1.06*t,.08],[1.12*t,.4*t,.07],[1.26*t,-.5]]},r,[0,1,0],{thick:.2,back:z.pit,bend:9,plain:!0,...i});if(!t){let t=n([[1.3,2.62,-.28],[2,2.5,-.18],[2.86,2.24,-.06]],e=>.98+.05*e,z.hull,{hi:Ra(1,5,.12,[3])});for(let n of[.44,.66])Ka(e.onto(t.stand(.3,n)),.13)}let r=n([[.46,2.72,-.36],[1.02,2.74,-.34],[1.58,2.66,-.28]],()=>1.03,t?z.hull:z.under,{hi:t?G(1,[0,.1],[.14,0],[.26,.24],[.36,.1],[.5,.3],[.64,.02],[.78,.16],[.9,.04],[1,.26]):G(1,[0,.12],[.22,0],[.5,.06],[.76,0],[1,.14])});if(t)for(let t of[.3,.64])Ka(e.onto(r.stand(t,.3)),.12);if(t){for(let t of[1.86,2.32])W(e,[[t,3.32,-.62],[t,3.4-(t-1.86)*.4,-.1],[t,3,.5],[t,2.4,.62]],[[.24,.2],[.3,.24],[.3,.24],[.22,.18]],z.bone,e=>[0,[1,1,.5,0][e],[-.4,.3,1,1][e]],{pow:4,n:8});pi(e,[[.9,2.3,.95],[1.7,2.62,1],[2.5,2.7,.86],[3,2.3,.9]],.13,Ki,{steps:12})}e.lathe([0,2.5,.15],[[0,2.3],[.6,2.3],[1,2.42],[1.06,2.62],[1.06,3.02],[.96,3.12],[.74,3.12],[.68,2.94],[0,2.94]],z.iron,{rot:[0,0,-90],seg:24,paints:{2:z.under,3:z.under,6:z.pit,7:z.frame}}),Za(e,[2.3,3.2,-1.62],[2.2,2.86,-.7],.2,.2),Za(e,[1.55,.05,-.62],[1.62,.5,-.92],.16,.18),ui(e,[.86,2.66,.66],[.42,2.5,1.62],.12,Ki)}function vl(){let e=U(e=>{for(let[t,n,r,i,a]of ll)Xa(e.sub([0,t,n],[-r,0,0]),i,.76,a,z.bone,r*2);for(let t of[-.3,.3])pi(e,[[t*1.6,2.4,.1],[t*1.9,2.7,.7],[t*1.4,2.3,1.3],[t,2.2,1.6]],.12,Ki,{steps:9});W(e,[[-.9,2.5,.46],[0,2.62,.56],[.9,2.5,.46]],[[.3,.34],[.36,.4],[.3,.34]],z.iron,[0,1,0],{pow:4}),e.lathe([0,-.02,-.2],[[.5,-.12],[.86,-.12],[.94,-.04],[.94,.14],[.84,.22],[.5,.26]],z.iron,{seg:24});for(let t of[-1,1])W(e,[[t*.7,.06,-.3],[t*1.2,.1,-.6],[t*1.66,.4,-.84]],[[.36,.3],[.34,.28],[.36,.3]],z.frame,[0,1,0],{pow:4})});return Pa(e,`L`,e=>{_l(e,!0),hl(e)}),Pa(e,`R`,e=>{_l(e,!1),gl(e)}),e}let yl=()=>U(e=>{e.lathe([0,-.06,-.06],[[.4,-.16],[.96,-.16],[1.04,-.08],[1.04,.1],[.94,.18],[.4,.2]],z.iron,{seg:28}),fi(e,[0,.1,-.04],[0,1.24,0],.56,.6,5,z.frame);for(let[t,n]of[[.28,-.42],[.78,-.4]])Xa(e.sub([0,t,n],[6,0,0]),.34,.5,.5);for(let t of[-1,1])ui(e,[t*.76,.06,.42],[t*.6,1.24,.52],.17,Ki,.6),Za(e,[t*.76,.06,.42],[t*.7,-.12,.36],.14,.17)});function bl(){let e=U(e=>{e.shell({closed:!0,plain:!0,paint:z.frame,bend:14,stations:[{y:-1.12,ring:N(.34,.5,3,14)},{y:-.7,ring:N(.74,.86,3,14)},{y:0,ring:N(1.02,1.02,3,14)},{y:.34,ring:N(1,.98,2.4,14)}]}),mi(e,[0,.42,-.04],1.16,.3,qi,{rollers:0,studs:0}),W(e,[[0,.46,-.98],[0,0,-1.06],[0,-.42,-.84]],[[.9,.4],[.8,.46],[.5,.4]],z.bone,[0,0,-1],{pow:3.4});let t=e.sub([0,-.02,1.12],[-7,0,0]),n=(e,n,r,i)=>t.shell({thick:n,paint:r,back:z.pit,bevel:.05,plain:!0,bend:10,stations:e.map(([e,t,n])=>{let r=Math.min(t/.46,1)**2;return{y:e,ring:[[-t,-.18*r+n],[-t*.62,0+n,.05],[0,.12*r+n,.06],[t*.62,0+n,.05],[t,-.18*r+n]]}}),lo:i});n([[-3.1,.2,.06],[-2.2,.36,0],[-1,.46,-.04],[.1,.5,-.06]],.18,z.under,G(0,[0,.26],[.2,.12],[.3,.17],[.52,0],[.66,.08],[.8,.05],[1,.2]));let r=n([[-1.1,.6,.14],[-.5,.64,.14],[.2,.56,.06]],.17,z.hull,Ra(0,3,.2,[2]));for(let t of[.24,.76])Ka(e.onto(r.stand(t,.7)),.11);t.lathe([0,.18,.02],[[0,-.62],[.13,-.62],[.18,-.6],[.18,.6],[.13,.62],[0,.62]],z.iron,{rot:[0,0,90],seg:12}),W(e,[[-1.1,-.42,0],[0,-.98,0],[1.1,-.42,0]],[[.6,.5],[.56,.42],[.6,.5]],z.under,[0,-1,0],{pow:3.6})});for(let t of[`L`,`R`])Pa(e,t,e=>{e.lathe([0,-.35,0],[[.5,.62],[.86,.7],[.92,.86],[.92,1],[.8,1.04],[.7,.92],[0,.86]],z.iron,{rot:[0,0,-90],seg:26,paints:{4:z.pit,5:z.pit}}),La(e,[0,.42,-.28],[158,44],1.72,1.27,e=>[[-.42+.08*e,-.22],[-.1,.02],[.24,.14,.05],[.6-.12*e,.3]],z.iron,{n:6,thick:.17,back:z.pit,plain:!0,bend:10,lo:G(0,[0,0],[.4,.06],[.7,0],[1,.05]),hi:t===`L`?Ra(1,3,.1):G(1,[0,.2],[.4,.06],[.66,.16],[1,0])}),Za(e,[1.15,.7,-.95],[1.1,.24,-.76],.17,.18),e.lathe([1.36,.25,0],[[0,-.3],[.2,-.3],[.26,-.26],[.26,.26],[.2,.3],[0,.3]],z.iron,{rot:[0,0,90],seg:14})});return e}function xl(e,t){e.lathe([0,0,0],[[0,-t*.56],[.1,-t*.56],[.19,-t*.5],[.19,-t*.2],[.14,-t*.18],[.14,t*.18],[.19,t*.2],[.19,t*.5],[.1,t*.56],[0,t*.56]],z.iron,{rot:[0,0,90],seg:14})}let Sl=()=>U(e=>{let t=e.sub([.62,-.02,.3],[-8,16,0]);xl(t,1.2),Ja(e,t.shell({thick:.18,paint:z.hull,back:z.pit,bevel:.05,bend:9,plain:!0,stations:[[-2.24,1,-.1],[-1.4,1.02,.12],[-.64,.94,.12],[-.06,.74,0]].map(([e,t,n])=>({y:e,ring:[[-t,-.4+n],[-t*.56,-.06+n],[.12,.12+n,.06],[t*.6,-.08+n],[t,-.44+n]]})),lo:G(0,[0,.34],[.16,.24],[.24,.31],[.42,.14],[.52,.2],[.7,.02],[.82,.08],[1,0])}),[[.24,.84],[.36,.86],[.24,.74]],.08)}),Cl=()=>U(e=>{let t=e.sub([.62,-.02,.3],[-8,16,0]);xl(t,1.2),t.shell({thick:.13,paint:z.under,back:z.pit,bevel:.03,plain:!0,stations:[[-.84,.56],[-.06,.62]].map(([e,t])=>({y:e,ring:[[-t,-.12],[0,.04,.05],[t,-.12]]})),lo:G(0,[0,.5],[.2,.2],[.34,.44],[.56,0],[.72,.3],[.86,.12],[1,.4])})}),wl=()=>U(e=>{let t=e.sub([.2,.02,-.2],[0,134,0]),n=t.sub([0,0,1.02],[-6,0,0]);xl(n,1.3),W(t,[[0,-.02,.3],[0,0,1]],[[.3,.24],[.3,.24]],z.iron,[0,1,0]),Ja(e,n.shell({thick:.18,paint:z.ash,back:z.pit,bevel:.05,bend:9,plain:!0,stations:[[-3.3,1,.1],[-1.9,1.06,.18],[-.8,.96,.12],[-.04,.78,0]].map(([e,t,n])=>({y:e,ring:[[-t,-.62+n],[-t*.72,-.12+n,.06],[-.1,.12+n,.06],[t*.6,-.06+n],[t,-.4+n]]})),lo:G(0,[0,.06],[.14,0],[.3,.1],[.44,.04],[.6,.22],[.7,.16],[.86,.36],[1,.3])}),[[.66,.88],[.78,.86],[.78,.77]],.08)}),Tl=()=>U(e=>{let t=e.sub([.1,.1,0],[0,90,0]);W(t,[[0,-.05,.2],[0,-.02,.9]],[[.34,.28],[.34,.28]],z.iron,[0,1,0]);let n=t.sub([0,0,.94],[-4,0,0]);xl(n,1.1),Ja(e,n.shell({thick:.15,paint:z.under,back:z.pit,bevel:.04,plain:!0,stations:[[-1.05,.7],[-.5,.72],[0,.6]].map(([e,t])=>({y:e,ring:[[-t,-.2],[-t*.5,0],[0,.06,.05],[t*.5,0],[t,-.2]]})),lo:Ra(0,3,.2,[2])}),[[.3,.76],[.7,.76]],.07)}),El=()=>U(e=>{for(let[t,n,r,i]of[[0,-.2,12,.42],[-.68,-.44,22,.38],[-1.3,-.76,30,.33],[-1.86,-1.14,38,.27]])Xa(e.sub([0,t,n],[r,0,0]),i,.72,i*1.7);Ia(e,[[0,-1.96,-1.22],[0,-2.46,-1.62],[0,-2.88,-2.2]],[[.42,.38],[.34,.32],[.05,.05]],z.bone,[0,.6,-.8])}),Dl={hipHeight:8.63,waist:.55,chest:1.25,neck:[0,2.55,1.85],shoulder:[3.75,2.5,.15],pauldron:[3.55,2.9,.05],upperArm:2.9,foreArm:3.35,hipHalf:1.55,hipDrop:.35,thigh:3.3,shin:3.9,pack:[0,2,-1.9],wing:[1.5,1.3,-.7],tail:[1.6,-1.2,-.4]};cl.offGrip;function Ol(){let e={head:Gc(),chest:vl(),core:$c(),waist:yl(),hips:bl(),pack:Fc(),skirtB:El()},[t,n,r]=[Cc(),ol(),sl()],i={arm:[bc(!0),bc(!1)],fore:[Sc(!0),Sc(!1)],hand:[t,t],pauldron:[Dc(),Tc()],thigh:[nl(),rl()],shin:[n,n],foot:[r,r],skirtF:[Sl(),Cl()],skirtS:[Tl(),wl()],wing:[Rc(),zc()]},a={};for(let[t,n]of Object.entries(e))a[t]=n.toGeometry();for(let[e,[t,n]]of Object.entries(i))a[`${e}L`]=t.toGeometry(),a[`${e}R`]=n.mirrored().toGeometry();return a}let q={shell:Xi.shell,cast:Xi.under,iron:{color:3485997,metal:.88,rough:.46},trim:Xi.rim,rod:P.rod,dark:{color:1840915,metal:.6,rough:.62}},{eye:kl,ember:Al,hot:jl}=Xi,Ml=(e,t)=>Math.hypot(t[0]-e[0],t[1]-e[1],t[2]-e[2]);function Nl(e,t,n,r,{rot:i=[0,0,0],bend:a=15,crease:o={}}={}){return e.shell({at:t,rot:i,closed:!0,plain:!0,paint:r,caps:[!1,!1],bevel:0,bend:a,stations:n.map(([e,t],n)=>({y:t,ring:N(e,e,2,8),crease:o[n]}))})}function Pl(e,t,n,r,i,a){e.shell({at:t,rot:n,plain:!0,paint:a,out:[0,0,1],stations:[-i/2,i/2].map(e=>({y:e,ring:[[-r/2,0],[r/2,0]]}))})}function Fl(e,[t,n,r],i,a,{rot:o=[0,0,0],top:s=1,edge:c=a,bevel:l=Math.min(t,n,r)*.16}={}){e.extrude([[-t/2,-n/2],[t/2,-n/2],[t/2*s,n/2],[-t/2*s,n/2]],r,i,a,{rot:o,edgePaint:c,bevel:l})}function Il(e,t,n,r,i,a,o=[0,0,0]){e.s.extrude({outline:t,thick:n,at:e.at([0,0,0]),rot:e.rot(o),paint:r,edgePaint:i,bevel:a})}function Ll(e,t,n,r=.065,i=q.trim){for(let[a,o]of n)e.onto(t.stand(a,o)).lathe([0,0,0],[[r,-.02],[r,r*.5],[0,r*.75]],i,{seg:6})}function Rl(e,t,n,r,{seg:i=16,body:a=q.iron,cap:o=q.cast}={}){let s=r/2,c=[[n*.84,s*.42],[n,s*.46],[n,s*.78],[n*.86,s*.86],[n*.5,s*.86],[n*.44,s],[0,s]];e.lathe(t,[...c.map(([e,t])=>[e,-t]).reverse(),...c],a,{rot:[0,0,90],seg:i,paints:{0:q.trim,1:q.trim,2:o,3:o,4:o,5:o,7:o,8:o,9:o,10:o,11:q.trim,12:q.trim}})}function zl(e,t,n,r,{sleeve:i=.6,seg:a=10,paint:o=q.iron}={}){let[s,c]=[Ml(t,n),e.toward(t,n)],l=s*i;c.lathe([0,0,0],[[r*.5,0],[r,r*.3],[r,l-r*.9],[r*1.24,l-r*.8],[r*1.24,l-r*.1],[r*.56,l]],o,{seg:a,paints:{3:q.trim,4:q.trim}}),c.lathe([0,0,0],[[r*.52,l],[r*.52,s]],q.rod,{seg:8});for(let e of[0,s])c.lathe([0,e,0],[[0,-r*.8],[r*.9,-r*.8],[r*.9,r*.8],[0,r*.8]],q.cast,{rot:[0,0,90],seg:8})}function Bl(e,t,n,r=q.dark,i=(t.length-1)*3,a=7){e.tube(t,n,r,{steps:i,seg:a})}function Vl(e,t,n,r,i,{rot:a=[0,0,0],spokes:o=5,hole:s=.72,paint:c=q.cast,tooth:l=q.trim,from:u=0,to:d=i}={}){let f=e.sub(t,a),[p,m]=[r/2,Math.PI*2/i],h=Math.min(n*.18,n*m*.55),g=n-h,_=Math.max(i,18),v=g*s;f.lathe([0,0,0],o?[[v,-p],[g,-p],[g,p],[v,p],[v,-p]]:[[0,-p],[g,-p],[g,p],[0,p]],c,{rot:[90,0,0],seg:_});for(let e=u;e<d;e++){let t=e*m,[i,a]=[g*m*.3,n*m*.17];f.extrude([[-i,-h*.2],[i,-h*.2],[a,h],[-a,h]],r*.86,[Math.sin(t)*g,Math.cos(t)*g,0],l,{rot:[0,0,-t/I],bevel:0})}for(let e=0;e<o;e++){let t=(e+.5)/o*Math.PI*2,i=v*.62;f.extrude([[-n*.1,-v*.46],[n*.1,-v*.46],[n*.07,v*.46],[-n*.07,v*.46]],r*.6,[Math.sin(t)*i,Math.cos(t)*i,0],c,{rot:[0,0,-t/I],bevel:0})}let y=n*.26;f.lathe([0,0,0],[[0,-p*1.7],[y*.7,-p*1.7],[y,-p*1.3],[y,p*1.3],[y*.7,p*1.7],[0,p*1.7]],q.trim,{rot:[90,0,0],seg:10})}function Hl(e,t,n,r,{rot:i=[0,0,0],seg:a=12,paint:o=q.cast,lip:s=q.trim,neck:c=.78,deep:l=Math.min(r*.8,n*1.7)}={}){let u=Math.min(r*.34,n*.8);e.lathe(t,[[n*c,-r],[n*c,-u*1.4],[n,-u],[n,0],[n*.64,0],[n*.58,-l*.55],[n*.5,-l],[0,-l]],o,{rot:[i[0]+90,i[1],i[2]],seg:a,paints:{2:s,3:s,4:q.dark,5:jl,6:q.dark}})}function Ul(e,t){let n=e.length-1,r=r=>e.map(([i,a],o)=>{let[s,c]=[e[Math.max(o-1,0)],e[Math.min(o+1,n)]],l=Math.hypot(c[0]-s[0],c[1]-s[1]),u=t(o/n)/2*r;return[i-(c[1]-s[1])/l*u,a+(c[0]-s[0])/l*u]});return[...r(1),...r(-1).reverse()]}function Wl(e,t){let n=t=>e[Math.min(Math.max(t,0),e.length-1)],r=[];for(let i=0;i<e.length-1;i++)for(let e=0;e<t;e++){let a=e/t,o=[(-a+2*a*a-a**3)/2,(2-5*a*a+3*a**3)/2,(a+4*a*a-3*a**3)/2,(a**3-a*a)/2];r.push([0,1].map(e=>o.reduce((t,r,a)=>t+r*n(i-1+a)[e],0)))}return[...r,n(e.length)]}let Gl=(e,t,n,r,i=0,a=0)=>Array.from({length:r+1},(o,s)=>{let c=(e+(t-e)*s/r)*I;return[i+Math.sin(c)*n,a+Math.cos(c)*n]}),Kl=.86,ql=(e,t)=>Gl(90,-90,e,t).map(([e,t])=>[e,t*Kl]);function Jl(e,t){let n=new L(e,t);for(let e=-4;e<=4;e++){let[t,r]=[e*20*I,+!e],[i,a]=[Math.sin(t)*3.1,Math.cos(t)*3.1*Kl],o=Math.atan2(Math.sin(t)*Kl,Math.cos(t))/I;Fl(n,[Math.hypot(Math.cos(t),Math.sin(t)*Kl)*.95+r*.04,.8+r*.2,1+r*.34],[i,a+r*.08,r*.12],e%2?F.stone:F.stoneDark,{rot:[0,0,-o],top:1.26,bevel:.07})}n.extrude(ql(2.8,12),.2,[0,0,-.3],q.dark,{bevel:0});let r=1.12;for(let e of[-104,-70,-36,0,36,70,104]){let[t,i,a]=[Math.sin(e*I),Math.cos(e*I)/Kl,r/Kl],o=t*t+i*i,s=(Math.sqrt((i*a)**2-o*(a*a-2.8**2))-i*a)/o;Fl(n,[.2,s-.7,.3],[Math.sin(e*I)*(s+.7)/2,r+Math.cos(e*I)*(s+.7)/2,0],q.cast,{rot:[0,0,-e],top:1.5,bevel:.05})}let i=n.sub([0,r,0]);i.lathe([0,0,0],[[.86,-.3],[.88,.34],[.98,.42],[.98,.62],[.86,.72],[.68,.66],[.6,.12],[.46,.08]],q.cast,{rot:[90,0,0],seg:24,paints:{1:q.trim,2:q.trim,3:q.trim,4:q.trim,5:q.dark,6:q.dark}}),i.lathe([0,0,0],[[.5,.08],[.33,.22],[0,.28]],kl,{rot:[90,0,0],seg:16}),Fl(n,[5.5,.4,.62],[0,-.04,.18],q.cast,{bevel:.08}),Fl(n,[5.7,.44,.9],[0,-3.66,.16],q.cast,{edge:q.trim,bevel:.08}),Zr(e,e=>{let n=e.sub(t);for(let e of[-.62,-1.78,-2.94])Fl(n,[.84,1.1,.96],[3.12,e,0],e===-1.78?F.stone:F.stoneDark,{bevel:.07});let r=e=>[[.03,.56+e],[.9,.52+e],[1.8,.38+e*.8],[2.66,.1]],i=n.shell({thick:.18,plain:!0,paint:q.shell,back:q.dark,out:[0,0,1],bevel:.06,bend:12,stations:[{y:-3.5,ring:r(0)},{y:-1.9,ring:r(.22)},{y:-.24,ring:r(.04)}],hem:{width:[.13,.13,.13,.13],height:.06,paint:q.trim}});for(let e of[.2,.8]){n.shell({thick:.07,plain:!0,paint:q.cast,back:q.dark,out:[0,0,1],bevel:.025,bend:14,stations:[-.17,.17].map(t=>({y:-3.5+3.26*e+t,ring:[[.5,.74],[1.4,.68],[2.66,.28]]})),lo:[[0,.5],[.16,0]],hi:[[0,.5],[.16,1]]});for(let t of[.36,.58,.8])n.onto(i.stand(t,e,.05)).lathe([0,0,0],[[.085,0],[.085,.05],[0,.09]],q.trim,{seg:6})}Fl(n,[.34,.86,.5],[1.3,-1.92,.78],q.iron,{bevel:.07})}),Fl(n,[4.1,.42,.3],[0,-1.92,.94],q.cast,{edge:q.trim,bevel:.07});for(let[e,t]of[[0,-5.5],[-.76,-5.3],[.76,-5.3],[-1.52,-5],[1.52,-5],[-2.28,-4.6],[2.28,-4.6]])n.extrude([[-.04,t],[.04,t],[.16,t+.42],[.16,-3.7],[-.16,-3.7],[-.16,t+.42]],.24,[e,0,.16],q.iron,{bevel:.04,edgePaint:q.cast});Fl(n,[4.9,.2,.36],[0,-4.2,.16],q.trim,{bevel:.05}),Fl(n,[3.3,.18,.36],[0,-4.74,.16],q.trim,{bevel:.05})}function Yl(){let e=new j,t=new L(e,[0,0,0]),n=(e,t)=>N(e,t,3.6,8),r=t.shell({closed:!0,plain:!0,paint:q.shell,caps:[q.cast,q.cast],bevel:.08,bend:12,stations:[{at:[0,3.4,-.6],ring:n(2.86,3.6)},{at:[0,3.9,-.6],ring:n(3.2,4)},{at:[0,5.2,-.6],ring:n(3.08,3.88)},{at:[0,6.9,-.6],ring:n(2.86,3.64)},{at:[0,8.36,-.6],ring:n(2.8,3.56)}],hem:{width:[0,0,.26,0],height:.1,paint:q.cast}}),i=t.shell({closed:!0,thick:.3,plain:!0,paint:q.shell,back:q.cast,bevel:.07,bend:14,stations:[{at:[0,7.7,-.6],ring:n(2.92,3.68)},{at:[0,8.12,-.6],ring:n(3.12,3.92)},{at:[0,8.86,-.6],ring:n(3.12,3.92)}],hem:{width:[0,0,.14,.12],height:.06,paint:q.trim}});for(let e of[0,.055,.11,.165,.22,.335,.39])for(let n of e?[e,1-e]:[e])Fl(t.onto(i.stand(n,.96,-.15)),[.74,.32,.92],[0,0,.36],q.shell,{bevel:.07});t.extrude([[-2.7,-3],[2.7,-3],[2.96,-2.5],...ql(2.96,14),[-2.96,-2.5]],1.9,[0,6.5,2.95],q.cast,{edgePaint:q.shell,bevel:.05}),Jl(e,[0,6.5,4]),t.lathe([0,3.46,-.6],[[0,-.04],[.7,-.04],[1.16,-.05],[1.24,-.22],[1.44,-.24],[1.56,-.1],[1.7,.1]],q.cast,{seg:24,paints:{0:Al,1:jl,2:q.dark,3:q.trim,4:q.trim}});for(let e of[-.8,-.4,0,.4,.8])Fl(t,[.16,.2,2.5-Math.abs(e)*.9],[e,3.32,-.6],q.iron,{bevel:0});Zr(e,e=>{for(let t of[3.12,-3.36]){let n=e.sub([3.86,0,t]);n.lathe([0,0,0],[[0,3.24],[.6,3.3],[1.24,3.5],[1.36,3.62],[1.36,3.84],[1.24,3.94],[1.1,5.3],[1.3,5.56],[1.3,5.84],[1.18,5.94],[.8,5.96],[.68,6.2],[0,6.24]],q.cast,{seg:18,paints:{2:q.trim,3:q.trim,4:q.trim,5:q.shell,6:q.shell,7:q.trim,8:q.trim,10:q.trim}}),Fl(e,[1.5,1.9,1.5],[2.96,4.7,t*.84],q.cast,{bevel:.08});for(let e of t>0?[30,100]:[80,150]){let t=n.sub([0,4.72,0],[0,e,0]);Fl(t,[.36,.9,.2],[0,0,1.12],q.cast,{rot:[-5,0,0],bevel:.05}),Pl(t,[0,0,1.23],[-5,0,0],.11,.62,q.dark)}}Vl(e,[3.5,5.5,-.1],1.62,.32,22,{rot:[0,90,0],spokes:6,hole:.8}),e.lathe([3.04,5.5,-.1],[[1.74,0],[1.74,.22],[1.3,.26]],q.dark,{rot:[0,0,-90],seg:20}),e.lathe([3.68,6.12,.7],[[.2,-.1],[.2,.22],[0,.24]],q.trim,{rot:[0,0,-90],seg:8}),zl(e,[3.5,8,-1.9],[3.74,6.12,.7],.26,{sleeve:.52});for(let[t,n,r,i]of[[2.6,-2.4,.44,8.2],[3.6,-3.6,.5,9.4]])e.lathe([t,0,n],[[r*.84,i],[r*.84,10.9],[r,11],[r,11.3],[r*.84,11.4],[r*.9,11.9],[r*1.2,12.2],[r*.86,12.2],[r*.66,11.7],[r*.6,11.1],[0,11.1]],q.cast,{seg:14,paints:{1:q.trim,2:q.trim,3:q.trim,5:q.trim,6:q.trim,7:q.dark,8:jl,9:q.dark}});Bl(e,[[1.7,7.5,-4.62],[2.7,7.62,-4.6],[3.45,8.3,-4],[3.6,9.2,-3.62],[3.6,9.7,-3.6]],.42,q.cast,8,12),Fl(e,[1.7,.3,.26],[3.1,10.2,-3],q.trim,{rot:[0,50,0],bevel:.05});for(let t=0;t<6;t++)e.extrude([[-.1,-.2],[.1,-.2],[.17,0],[.1,.2],[-.1,.2],[-.17,0]],.09,[1.95,3.4-t*.31,1.2],q.rod,{rot:[0,t%2?90:0,0],bevel:0})});let a=t.sub([0,5.5,-4.6],[0,180,0]);a.lathe([0,0,0],[[1.36,-.5],[1.32,.16],[1.2,.32],[1,.34],[.88,.22],[.82,.02],[.5,.02],[0,.02]],q.cast,{rot:[90,0,0],seg:24,paints:{1:q.trim,2:q.trim,3:q.trim,4:q.dark,5:jl,6:Al}});for(let e of[-.42,0,.42])Fl(a,[.18,1.76-Math.abs(e)*.7,.18],[e,0,.18],q.iron,{bevel:.04});return t.lathe([0,7.5,-4.62],[[.44,-1.86],[.58,-1.8],[.58,-1.6],[.52,-1.56],[.66,-1.2],[.7,0],[.66,1.2],[.52,1.56],[.58,1.6],[.58,1.8],[.44,1.86]],q.shell,{rot:[0,0,90],seg:18,paints:{0:q.trim,1:q.trim,2:q.trim,7:q.trim,8:q.trim,9:q.trim}}),Fl(t,[1.3,.7,.8],[0,6.86,-4.5],q.cast,{bevel:.08}),Ll(t,r,[.8,.82,.84,.16,.18,.2].map(e=>[e,.14]),.09),e}function Xl(){let e=new j,t=new L(e,[0,2.7,0]);Nl(t,[0,0,-1.2],[[.2,-.96],[.7,-.74],[.98,0],[.78,.64],[.48,1]],q.shell,{rot:[90,0,0],bend:15}),t.lathe([0,0,-1.2],[[.96,-.11],[1.06,-.09],[1.06,.09],[.96,.11]],q.trim,{rot:[90,0,0],seg:24}),t.lathe([0,0,-1.2],[[0,-1.14],[.22,-1.12],[.28,-.86]],q.trim,{rot:[90,0,0],seg:10}),Nl(t,[0,0,0],[[.5,-.4],[.42,1.6],[.44,4.2],[.58,6.6],[.86,8.2],[1.52,9.3]],q.shell,{rot:[90,0,0],bend:10}),t.lathe([0,0,0],[[1.5,9.22],[1.6,9.3],[1.6,9.4],[1.48,9.44],[1.1,8.9],[.72,8.2],[.5,7.2],[0,7.2]],q.trim,{rot:[90,0,0],seg:28,paints:{4:q.cast,5:jl,6:Al}});for(let[e,n]of[[1.4,.43],[4.6,.46]])t.lathe([0,0,e],[[n,-.16],[n+.12,-.12],[n+.12,.12],[n,.16]],q.trim,{rot:[90,0,0],seg:18});let n=Wl([[3.5,-.5],[3.5,.3],[3.2,1.2],[2.4,1.95],[1.3,2.3],[0,2.36]],2),r=[...n,...n.slice(0,-1).reverse().map(([e,t])=>[-e,t])];return new L(e,[0,0,0]).extrude(Ul(r,()=>.62),.6,[0,0,0],q.shell,{bevel:.09}),Zr(e,e=>{e.lathe([3.5,0,0],[[0,-.42],[.6,-.4],[.6,.16],[.52,.26],[.3,.26],[.24,.36],[0,.36]],q.cast,{rot:[0,0,-90],seg:16,paints:{2:q.trim,4:q.trim,5:q.trim}}),e.shell({closed:!0,plain:!0,paint:q.shell,bevel:.05,bend:24,stations:[{at:[3.5,-.1,.1],rot:[0,0,0],ring:N(.3,.42,3,6)},{at:[3.95,-.8,.4],rot:[0,0,35],ring:N(.3,.44,3,6)},{at:[4.4,-1.2,.6],rot:[0,0,60],ring:N(.3,.5,3,6)}]});let t=e.sub([4.4,-1.24,0]);t.lathe([0,0,0],[[0,-.2],[.3,-.18],[.46,.04],[.46,1.2],[.38,1.34],[.16,1.4]],q.cast,{rot:[90,0,0],seg:16,paints:{0:q.trim,2:q.shell,3:q.trim}});for(let e=0;e<6;e++)t.lathe([Math.sin(e*60*I)*.21,Math.cos(e*60*I)*.21,0],[[.09,1.3],[.09,4.58],[.05,4.6],[.05,4.3],[0,4.3]],q.rod,{rot:[90,0,0],seg:7,paints:{1:q.trim,2:q.dark,3:jl}});for(let e of[2.5,4])t.lathe([0,0,e],[[0,-.09],[.31,-.09],[.33,0],[.31,.09],[0,.09]],q.trim,{rot:[90,0,0],seg:14,paints:{0:q.cast,3:q.cast}})}),zl(t,[0,.62,.1],[0,.6,4.5],.19,{sleeve:.5}),e}function Zl(){let e=new j,t=new L(e,[0,0,0]);Rl(t,[0,0,0],.46,1.8,{seg:12,body:q.shell}),t.shell({closed:!0,plain:!0,paint:q.iron,bevel:.05,bend:20,stations:[{y:-4.4,ring:N(.56,.6,2.4,6)},{y:-2.6,ring:N(.7,.74,2.4,6)},{y:-1.2,ring:N(.82,.54,2.6,6)},{y:-.1,ring:N(.62,.32,2.6,6)}]});let n=(e,t)=>M(-68,68,e,t,{n:6,pow:2.4});for(let e of[0,180])t.sub([0,0,0],[0,e,0]).shell({thick:.15,plain:!0,paint:q.shell,back:q.dark,bevel:.06,bend:12,stations:[{y:-4.5,ring:n(.86,.8)},{y:-3,ring:n(1.18,1.14)},{y:-1.2,ring:n(1,.76)}],lo:[[0,.1],[.5,0],[1,.1]],hi:[[0,.92],[.5,1],[1,.92]],hem:{width:[0,0,.16,.16],height:.07,paint:q.trim}});return Zr(e,e=>{zl(e,[.9,-1.75,0],[.86,-4.3,0],.22,{sleeve:.62}),e.extrude([[-.44,-3.5],[.44,-3.5],...Gl(70,290,.7,7,0,-5.2)],.24,[.98,0,0],q.cast,{rot:[0,-90,0],bevel:.06})}),e}function Ql(){let e=new j,t=new L(e,[0,0,0]);Vl(t,[0,0,0],1.1,.5,18,{rot:[0,90,0],spokes:0,from:-7,to:8}),Rl(t,[0,0,0],.5,2.5,{seg:14}),t.lathe([0,0,0],[[0,-7],[.44,-7],[.54,-6.8],[.54,-6.3],[.44,-6.1],[.5,-2],[.66,-1.2],[.6,-.6],[0,-.6]],q.iron,{seg:14,paints:{1:q.trim,2:q.cast,3:q.trim}});let n=(e,t,n,r=112)=>[...M(-r,-16,e,t,{n:4,pow:2.3}),[0,t+n,.06],...M(16,r,e,t,{n:4,pow:2.3})];return Ll(t,t.shell({thick:.17,plain:!0,paint:q.shell,back:q.dark,bevel:.06,bend:12,stations:[{y:-5.1,ring:n(.86,.9,.16)},{y:-3.6,ring:n(1,1.06,.22)},{y:-2,ring:n(1.2,1.3,.26)},{y:-.75,ring:n(1.24,1.32,.12)}],lo:[[0,.2],[.5,0,1],[1,.2]],hi:[[0,.86],[.5,1],[1,.86]],hem:{width:[0,0,.17,.18],height:.08,paint:q.trim}}),[.62,.66,.7].map(e=>[e,.84]),.075),t.shell({thick:.12,plain:!0,paint:q.cast,back:q.dark,bevel:.05,bend:18,stations:[{y:-6.36,ring:n(.74,.76,.06,126)},{y:-5.4,ring:n(.68,.7,.1,126)},{y:-4.3,ring:n(.74,.76,.12,126)}],hem:{width:[0,0,.16,0],height:.07,paint:q.trim}}),t.shell({thick:.13,plain:!0,paint:q.cast,back:q.dark,bevel:.05,bend:18,stations:[{y:-3.3,ring:M(134,226,.92,1,{n:4})},{y:-1.3,ring:M(134,226,1.06,1.14,{n:4})}],hem:{width:[0,0,.14,0],height:.06,paint:q.trim}}),zl(t,[0,-3,-.76],[0,-6.5,-.62],.26,{sleeve:.5}),t.shell({thick:.15,plain:!0,paint:q.shell,back:q.dark,bevel:.05,bend:18,rot:[0,0,90],stations:[-.8,0,.8].map(e=>({y:e,ring:M(-20,96,1.42-Math.abs(e)*.16,1.42-Math.abs(e)*.16,{n:5}).map(([e,t])=>[e,t])})),hem:{width:[.12,.12,0,0],height:.06,paint:q.trim}}),Zr(e,e=>void e.extrude([[.1,-.34],[1.12,.56],[.72,1.06],[-.3,.2]],.13,[.6,0,0],q.cast,{rot:[0,-90,0],bevel:.03})),Rl(t,[0,-7.3,0],.46,1.5,{seg:10}),e}function $l(){let e=new j,t=new L(e,[0,0,0]);t.lathe([0,0,0],[[0,-1.02],[.84,-1.02],[.94,-1.18],[1.24,-1.18],[1.34,-1.04],[1.7,-1.06],[1.86,-1.2],[2,-1.1],[1.94,-.86],[1.6,-.66],[1.06,-.5],[.8,-.26],[.72,.16],[.56,.24]],q.cast,{seg:24,paints:{0:q.dark,1:q.iron,2:q.iron,3:q.iron,4:q.dark,5:q.iron,6:q.iron,7:q.trim,8:q.shell,9:q.shell,11:q.trim,12:q.trim}});let n=(e,t)=>Jr([[-e,-t],[-e,t*.2],[0,t],[e,t*.2],[e,-t]]);for(let e of[45,135,225,315]){let r=t.sub([0,0,0],[0,e,0]);r.shell({closed:!0,plain:!0,paint:q.shell,bevel:.05,bend:24,stations:[{at:[0,-.5,1],rot:[90,0,0],ring:n(.4,.3)},{at:[0,-.36,1.86],rot:[102,0,0],ring:n(.46,.34)},{at:[0,-.7,2.6],rot:[132,0,0],ring:n(.34,.28)},{at:[0,-1.18,2.98],rot:[150,0,0],ring:n(.12,.1)}]}),r.lathe([0,-.26,1.34],[[0,-.6],[.2,-.6],[.2,.6],[0,.6]],q.trim,{rot:[0,0,90],seg:10})}return e}function eu(e,t,n,r,i,a){let o=r/2;e.lathe([0,0,0],[[n,o],[n,-o],[t,-o],[t,o],[n,o]],i,{seg:36,paints:{2:a}})}function tu(){let e=new j,t=new L(e,[0,0,0]),n=(e,t)=>[Math.sin(t*I)*e,Math.cos(t*I)*e];t.lathe([0,0,0],[n(1.45,88),n(1.24,84),n(1.24,74),n(1.2,46),[0,.8]],q.dark,{rot:[90,0,0],seg:24}),Nl(t,[0,0,0],[158,130,104,84].map(e=>n(1.48,e)),q.shell,{rot:[90,0,0]}),t.lathe([0,0,0],[n(1.47,86),n(1.56,84),n(1.56,76),n(1.3,77)],q.trim,{rot:[90,0,0],seg:24});let r=(e,n,r,i)=>void t.shell({rot:[90,0,0],thick:.13,plain:!0,paint:q.shell,back:q.dark,bevel:.045,bend:17,stations:[80,62,i].map(t=>({y:Math.cos(t*I)*r,ring:M(e,n,Math.sin(t*I)*r,Math.sin(t*I)*r,{n:7})}))});r(82,278,1.38,33),r(-70,70,1.34,38),t.lathe([0,0,0],[[.62,.98],[.64,1.34],[.74,1.4],[.76,1.52],[.66,1.6],[.56,1.22],[0,1.18]],q.cast,{rot:[90,0,0],seg:22,paints:{1:q.trim,2:q.trim,3:q.trim,4:q.dark,5:q.dark}}),t.lathe([0,0,0],[[.36,1.2],[.24,1.32],[0,1.37]],kl,{rot:[90,0,0],seg:12});for(let e=0;e<6;e++)t.extrude([[-.34,.57],[.26,.59],[.2,.3],[-.12,.27]],.04,[0,0,1.31],e%2?q.iron:q.cast,{rot:[0,0,e*60],bevel:0});t.extrude([...Gl(112,248,1.12,10),...Gl(248,112,.78,10)],.4,[0,0,1.12],q.shell,{edgePaint:q.shell,bevel:.05}),Zr(e,e=>{Hl(e,[.7,-.75,1.5],.17,.5,{seg:10,deep:.22,neck:.86}),e.lathe([0,0,0],[[.3,1.3],[.3,1.6],[.11,1.64],[.11,1.98],[.2,2.02],[.2,2.32],[0,2.36]],q.cast,{rot:[0,0,-90],seg:7,paints:{2:q.rod}})}),t.lathe([0,0,0],[[.66,1.26],[.46,1.5],[.5,1.72],[.7,2.08],[.64,2.16],[.44,1.7],[0,1.64]],q.cast,{rot:[-90,0,0],seg:14,paints:{1:q.trim,2:q.shell,3:q.trim,4:q.dark,5:jl}}),Bl(t,[[0,-.95,-1.05],[0,-1.36,-1.6],[0,-1.42,-2.2]],.09,q.iron,5,6),t.lathe([0,-1.42,-2.1],[[.1,0],[.28,.1],[.32,.4],[.2,.56],[0,1]],q.cast,{rot:[-92,0,0],seg:10,paints:{3:q.trim}});let i=new L(e,[0,0,0],[-9,8,0]);eu(i.sub([0,0,0],[90,0,0]),2.3,2.02,.16,q.cast,q.trim);for(let e of[1,-1])for(let t=0;t<40;t++){if(e<0&&t%5)continue;let[n,r]=[t*9*I,t%5?.09:.2],a=2.06+r/2;Pl(i,[Math.sin(n)*a,Math.cos(n)*a,e*.085],[0,e>0?0:180,-e*n/I],t%5?.035:.07,r,q.trim)}let a=i.sub([0,0,0],[0,0,22]);for(let e of[1,-1])a.lathe([0,0,0],[[.14,2.24],[.14,2.44],[.08,2.48],[.08,2.86]],q.trim,{rot:[0,0,-90*e],seg:8,paints:{2:q.rod}});let o=a.sub([0,0,0],[-26,0,0]);eu(o,3,2.82,.17,q.shell,q.trim);let s=(e,t)=>Array.from({length:12},(r,i)=>n(e+t*Math.sin(i/11*Math.PI),104+i*13.9));o.extrude([...s(2.98,.2),...s(2.84,-.16).reverse()],.36,[0,0,0],q.shell,{rot:[90,0,0],edgePaint:q.trim,bevel:.04});for(let[e,t]of[[-50,4],[153,6]])for(let n=0;n<t;n++){let t=e+n*11;o.sub([0,0,0],[0,t,0]).extrude([[-.18,0],[.18,0],[.1,.24],[-.1,.24]],.2,[0,0,e<0?2.96:3.12],q.shell,{rot:[90,0,0],bevel:0})}for(let e of[1,-1])o.sub([0,0,0],[0,38,0]).sub([2.9*e,0,0],[90*e,0,0]).lathe([0,0,0],[[0,-.3],[.2,-.2],[.2,.16],[.28,.4],[.18,.4],[0,.2]],q.cast,{seg:8,paints:{3:q.trim,4:jl}});return e}function nu(){let e=new j,t=new L(e,[0,0,0]),n=Math.tan(15*I);for(let e=0;e<12;e++)t.sub([0,0,0],[0,e*30,0]).extrude([[-2.84*n+.02,-2.84],[2.84*n-.02,-2.84],[2*n,-2],[-2*n,-2]],.62,[0,.29-(e%3==1?.03:0),0],e%3==1?F.stoneDark:F.stone,{rot:[-90,0,0],bevel:.07});t.lathe([0,0,0],[[0,.04],[2.3,.04],[2.3,.5],[2.26,.86],[2.14,.98],[1.96,1.08],[0,1.08]],F.stoneDark,{seg:24,paints:{3:F.stone}}),t.lathe([0,0,0],[[1.5,1.06],[1.98,1.06],[2.04,1.12],[2.04,1.38],[1.98,1.44],[1.72,1.44],[1.66,1.66]],q.cast,{seg:28,paints:{1:q.trim,3:q.trim,5:q.dark}});for(let e=0;e<26;e++)t.sub([0,1.25,0],[0,e*360/26,0]).extrude([[-.15,0],[.15,0],[.09,.2],[-.09,.2]],.26,[0,0,2.02],q.trim,{rot:[90,0,0],bevel:0});let r=(e,t)=>Jr([[-e,-t],[-e,t*.2],[0,t],[e,t*.2],[e,-t]],.035);for(let e of[45,135,225,315]){let n=t.sub([0,0,0],[0,e,0]);n.shell({closed:!0,plain:!0,paint:q.shell,bevel:.03,caps:[!0,!1],bend:28,stations:[{at:[0,.88,1.9],rot:[86,0,0],ring:r(.32,.26)},{at:[0,.98,2.5],rot:[98,0,0],ring:r(.44,.34)},{at:[0,.6,3.06],rot:[140,0,0],ring:r(.34,.32)},{at:[0,-.1,3.36],rot:[172,0,0],ring:r(.14,.14)}]}),n.lathe([0,1.1,2.42],[[0,-.5],[.13,-.5],[.13,.5],[0,.5]],q.trim,{rot:[0,0,90],seg:8})}return e}function ru(){let e=new j,t=new L(e,[0,0,0]);t.lathe([0,0,0],[[1.6,1.58],[1.88,1.6],[1.94,1.66],[1.94,1.86],[1.8,1.98],[1.3,2.02]],q.cast,{seg:28,paints:{1:q.trim,2:q.shell,3:q.trim}});let n=(e,t)=>N(e,t,3.2,8),r=t.shell({closed:!0,plain:!0,paint:q.shell,caps:[!1,q.dark],bevel:.05,bend:15,stations:[{at:[0,1.96,-.1],ring:n(1.5,1.5)},{at:[0,2.3,-.1],ring:n(1.24,1.26)},{at:[0,2.9,-.12],ring:n(1,1.04)},{at:[0,3.62,-.14],rot:[22,0,0],ring:n(.92,1.02)}],hem:{width:[0,0,.1,.14],height:.06,paint:q.trim}}),i=t.onto(r.hang(.5,.5,.01)),a=[[-.38,-.5],...Gl(-90,90,.38,8,0,.2),[.38,-.5]];i.extrude(a,.05,[0,0,0],jl,{bevel:0}),i.extrude(Ul(a,()=>.12),.16,[0,0,.04],q.trim,{bevel:.03});for(let[e,t]of[[-.4,.7],[-.2,.7],[0,.7],[.2,.7],[.4,.5]])i.extrude([[-t/2,-.055],[t/2,-.055],[t/2,.055],[-t/2,.055]],.05,[0,e,.06],q.iron,{rot:[-38,0,0],bevel:0});Zr(e,e=>{e.extrude([[.86,2.7],[.7,3.9],...Gl(100,-90,.55,7,0,5),[-.86,4.2],[-1.06,3.4],[-1.08,2.7]].map(([e,t])=>[e,t]),.24,[1.06,0,0],q.shell,{rot:[0,-90,0],bevel:.05,edgePaint:q.trim}),e.lathe([.9,5,0],[[.46,0],[.46,.34],[.38,.42],[.24,.42],[.2,.52],[0,.52]],q.cast,{rot:[0,0,-90],seg:16,paints:{1:q.trim,3:q.trim,4:q.trim}});for(let[t,n]of[[.5,3],[.2,3],[-.1,3]])e.lathe([1.17,n,t],[[.065,0],[.065,.04],[0,.06]],q.trim,{rot:[0,0,-90],seg:6});let t=(t,n,r)=>void e.extrude(Ul(Wl(t,2),e=>n+(r-n)*e),.22,[1.06,0,0],q.shell,{rot:[0,-90,0],bevel:.05});t([[-.62,4.3],[-.9,5.2],[-.94,6.2],[-.8,7.2]],.46,.26),t([[-.84,3.7],[-1.7,4.6],[-2.3,5.8],[-2.36,7.2]],.5,.26),zl(e,[1.34,2.5,-1.2],[1.34,4.86,-.3],.16,{sleeve:.62,seg:8})});let o=t.sub([0,7.2,-1.58]),s=(e,t)=>Jr([[-e,-t],[-e,t],[e,t],[e,-t]],.05);Fl(o,[2.5,.2,2],[0,0,0],q.cast,{bevel:.04}),o.shell({closed:!0,plain:!0,paint:q.shell,caps:[q.dark,!0],bevel:.05,bend:14,stations:[{y:.08,ring:s(1.56,1.3)},{y:.24,ring:s(1.36,1.12)},{y:.62,ring:s(.8,.66)},{y:1.1,ring:s(.34,.28)},{y:1.42,ring:s(.16,.13)}],hem:{width:[0,0,.12,0],height:.05,paint:q.trim}}),o.lathe([0,1.38,0],[[.2,0],[.24,.06],[.1,.14],[.17,.28],[.1,.4],[.03,.72],[0,.72]],q.trim,{seg:10}),Nl(t,[0,6,-1.58],[[.72,0],[.62,.15],[.5,.46],[.44,.78],[.33,.98],[.08,1.08]],q.trim,{bend:17}),t.lathe([0,6,-1.58],[[0,.62],[.5,.4],[.64,.06],[.66,-.05],[.75,-.05],[.77,.02],[.7,.08]],q.shell,{seg:20,paints:{0:q.dark,1:q.dark,2:q.dark}}),t.lathe([0,5.84,-1.58],[[0,0],[.13,.05],[.16,.18],[.05,.3],[.04,.8]],q.iron,{seg:8});let c=t.sub([0,3.34,-2.3]);return c.lathe([0,0,0],[[0,-.86],[.5,-.86],[.56,-.78],[.78,-.7],[.86,-.62],[.86,.4],[.7,.46],[0,.46]],q.cast,{rot:[0,0,-90],seg:22,paints:{1:q.trim,3:q.trim,4:q.shell,5:q.trim,6:q.dark}}),Vl(c,[.66,0,0],1.02,.18,20,{rot:[0,90,0],spokes:5,hole:.84}),c.tube(Array.from({length:11},(e,t)=>{let n=t*1.05,r=.26+t*.044;return[.55,Math.sin(n)*r,Math.cos(n)*r]}),.05,q.rod,{steps:22,seg:4}),Fl(t,[.9,.5,.7],[0,3.1,-1.36],q.iron,{bevel:.06}),e}function iu(){let e=new j,t=new L(e,[0,.4,0]),n=(e,t)=>[[-e,-t*.4],[-e*.5,-t],[e*.5,-t],[e,-t*.4],[e,t],[-e,t]].map(([e,t])=>[e,-t,.05]);t.shell({closed:!0,plain:!0,paint:q.shell,bevel:.04,rot:[90,0,0],stations:[{y:-1.3,ring:n(.36,.2)},{y:0,ring:n(.5,.34)},{y:3.4,ring:n(.42,.3)}].map(e=>({...e,at:[0,e.y,.52]}))}),Zr(e,e=>{Fl(e,[.16,4.7,.24],[.33,.3,1.05],q.trim,{rot:[90,0,0],bevel:.03}),e.lathe([.5,0,0],[[0,0],[.42,0],[.42,.38],[0,.38]],q.iron,{rot:[0,0,-90],seg:14})});let r=t.sub([0,0,3.1],[90,0,0]);Nl(r,[0,0,0],[[.4,0],[.8,.1],[.97,.42],[1,1],[1.07,1.56],[1.22,1.98],[1.4,2.22]],q.shell,{bend:14}),r.lathe([0,0,0],[[0,.05],[.5,.05]],q.dark,{seg:14}),r.lathe([0,0,0],[[1.34,2.12],[1.47,2.18],[1.5,2.34],[1.4,2.42],[1.24,2.36],[1.04,1.96],[.92,1.4],[.86,.92],[.56,.84],[.1,.9]],q.trim,{seg:28,paints:{4:q.cast,5:q.dark,6:q.dark,7:jl,8:Al}});for(let[e,t]of[[.62,.98],[1.48,1.05]])r.lathe([0,0,0],[[t,e-.09],[t+.08,e-.06],[t+.08,e+.06],[t,e+.09]],q.trim,{seg:24});for(let e of[45,135,225,315])t.sub([0,0,0],[0,0,e]).extrude([[.26,4],[.9,4],[1,4.9],[.26,5.2]],.09,[0,0,0],q.iron,{rot:[90,0,0],bevel:0});t.tube([[0,0,-1],[0,0,5.5]],.15,q.iron,{steps:1,seg:7}),t.lathe([0,0,0],[[.15,5.4],[.26,5.54],[.24,5.86],[.19,6.1],[0,6.6]],q.iron,{rot:[90,0,0],seg:8,paints:{1:kl}});for(let e of[0,90,180,270]){let n=t.sub([0,0,0],[0,0,e]);n.extrude([[.08,5.36],[.42,5.5],[.48,5.8],[.2,6.42],[.01,7],[.01,6.4],[.14,5.9]],.12,[0,0,0],q.trim,{rot:[90,0,0],bevel:.03}),n.extrude([[.12,-1],[.44,-1.24],[.44,-.5],[.12,.1]],.05,[0,0,0],q.shell,{rot:[90,0,0],bevel:0})}let i=t.sub([0,1.72,4.7]);i.extrude([[-.62,-.72],[.34,-.64],[.3,-.2],[-.34,-.2]],.24,[0,0,0],q.cast,{rot:[0,-90,0],bevel:.05}),i.lathe([0,0,0],[[0,-.72],[.2,-.7],[.24,-.5],[.3,-.42],[.32,.36],[.4,.44],[.4,.62],[.33,.66],[.27,.6],[.24,.4]],q.shell,{rot:[90,0,0],seg:16,paints:{0:q.trim,1:q.cast,2:q.trim,4:q.trim,5:q.trim,6:q.trim,7:q.dark,8:q.dark}}),i.lathe([0,0,0],[[.26,.4],[.17,.5],[0,.54]],kl,{rot:[90,0,0],seg:12});let a=[[0,0],[.8,.02],[1.6,-.14],[2.4,-.45],[3.15,-.9],[3.7,-1.3],[4.12,-1.52],[4.48,-1.46],[4.72,-1.16]];Zr(e,e=>{let n=e.sub([.96,.4,3.9]),r=(e,t,r,i,o)=>{let s=a.slice(0,e).map(([e,n])=>[e,n+t]);Il(n,Ul(s,e=>r*(1-e*.3)),e=>.66-e*.082+i,q.trim,o%2?q.cast:q.shell,.035,[90,0,0])};r(9,0,.2,0,0),r(6,.2,.18,.06,1),r(5,.38,.18,.12,2),r(3,.56,.18,.18,3);for(let[e,t,r,i]of[[1.3,.22,-7,.86],[2.7,-.42,-28,.56]])Fl(n,[.2,.86-e*.08,i],[e,0,t],q.trim,{rot:[0,-r,0],bevel:.04});Fl(n,[.94,.62,.8],[.32,0,.24],q.cast,{rot:[0,0,-90],top:.8,bevel:.12}),n.lathe([4.6,0,-1.36],[[0,-.28],[.13,-.22],[.13,.22],[0,.28]],q.trim,{seg:8});let i=t.back(n.at([4.6,0,-1.42]));e.sub([0,.4,0]).tube([i,[.16,.26,-1.05]],.05,q.rod,{steps:1,seg:5})}),Fl(t,[.74,.36,.4],[0,.24,-1.1],q.cast,{edge:q.trim});for(let e=0;e<9;e++)t.extrude([[-.12,0],[.12,0],[.05,.14],[-.05,.14]],.3,[0,-.81,.3+e*.3],q.trim,{rot:[180,90,0],bevel:0});return e}function au(){let e=new j,t=new L(e,[0,0,0]),n=Nl(t,[0,0,0],[[.96,-1.5],[1.24,-1.08],[1.6,-.4],[1.77,.22],[1.64,.74],[1.16,1.08],[.5,1.2]],q.shell,{bend:14});for(let e of[.345,.655,.13,.87])t.ribbon(n,{path:[.04,.2,.36,.5,.62,.72,.8].map(t=>[e,t]),width:.2,height:.045,paint:q.cast}),Ll(t,n,[.1,.17,.66].map(t=>[e,t]),.07);t.lathe([0,0,0],[[.8,-1.86],[.98,-1.72],[1.06,-1.6],[1.06,-1.44],[.96,-1.4]],q.trim,{seg:20,paints:{0:q.cast}}),t.shell({closed:!0,plain:!0,paint:q.cast,bevel:.05,bend:20,stations:[{y:-2.62,ring:N(.34,.3,3,6)},{at:[0,-2.25,-.05],ring:N(.86,.46,3,6)},{y:-1.7,ring:N(.84,.8,2.3,6)}]}),Rl(t,[0,-2.25,-.1],.36,2.3,{seg:12});let r=(e,t,n)=>[...M(-34,-8,e,t,{n:3}),[0,t+n,.05],...M(8,34,e,t,{n:3})];t.shell({thick:.11,plain:!0,paint:q.shell,back:q.dark,bevel:.045,bend:18,stations:[{y:-3.05,ring:r(1.36,1.34,.12)},{y:-2.3,ring:r(1.2,1.2,.1)},{y:-1.56,ring:r(1.1,1.1,.03)}],lo:[[0,.22],[.5,0,1],[1,.22]],hem:{width:[0,0,.12,0],height:.05,paint:q.trim}}),Zr(e,e=>void e.shell({at:[0,-2.25,-.1],rot:[0,0,90],thick:.09,plain:!0,paint:q.shell,back:q.dark,bevel:.035,bend:20,stations:[{y:-2.06,ring:M(28,152,.62,.66,{n:5})},{y:-1.5,ring:M(16,164,.66,.7,{n:5})},{y:-.9,ring:M(16,164,.66,.7,{n:5})}],hem:{width:[.08,.08,.1,0],height:.04,paint:q.trim}}));let i=t.sub([0,-.62,1.7],[10,0,0]),a=(e,t)=>[[-e,t],...Gl(-90,90,e,10,0,.12),[e,t]];i.extrude(a(.76,-.86),.9,[0,0,-.42],q.cast,{bevel:.03}),i.extrude(a(.58,-.76),.02,[0,0,.04],jl,{bevel:0}),i.extrude(a(.42,-.6),.02,[0,0,.06],Al,{bevel:0}),i.extrude(Ul(a(.68,-.84),()=>.2),.32,[0,0,.16],q.trim,{bevel:.05});for(let e of[-.42,-.14,.14,.42])Fl(i,[.12,1.5-Math.abs(e)*.8,.14],[e,-.12-Math.abs(e)*.24,.16],q.iron,{bevel:.03});Fl(i,[1.76,.2,.62],[0,-.92,.12],q.cast,{edge:q.trim,bevel:.05});for(let e of[-.5,.1])i.lathe([-.82,e,.06],[[0,-.16],[.1,-.14],[.1,.14],[0,.16]],q.iron,{seg:8});Fl(i,[.2,.16,.24],[.84,-.2,.18],q.iron,{bevel:.04});let o=t.sub([0,0,.42]);o.lathe([0,0,0],[[1.14,.78],[1.1,1.06],[.86,1.14],[.74,1.14],[.7,1.575]],q.cast,{seg:18,paints:{0:q.trim,1:q.trim,3:jl}});for(let e of[52,100,148,212,260,308])Fl(o,[.13,.5,.12],[Math.sin(e*I)*.76,1.3+Math.cos(e*I)*.1,Math.cos(e*I)*.76],q.iron,{rot:[0,e,0],bevel:0});let s=e=>M(-180,135,e,e*1.1,{n:8});o.shell({closed:!0,plain:!0,paint:q.shell,caps:[q.dark,!0],bevel:.04,bend:16,at:[0,1.5,.12],rot:[-7,0,0],stations:[{y:0,ring:s(1.12)},{y:.09,ring:s(1.02)},{y:.24,ring:s(.7)},{y:.34,ring:s(.3)}],hem:{width:[0,0,.1,0],height:.04,paint:q.trim}});let c=t.sub([0,1.24,1.56]);c.lathe([0,0,0],[[.33,-.6],[.35,-.04],[.4,0],[.4,.1],[.33,.14],[.28,.1],[.25,-.04]],q.cast,{rot:[90,0,0],seg:18,paints:{1:q.trim,2:q.trim,3:q.trim,4:q.trim,5:q.dark}}),c.lathe([0,0,0],[[.26,-.04],[.17,.05],[0,.09]],kl,{rot:[90,0,0],seg:12}),Zr(e,e=>{Nl(e,[0,0,0],[[1.04,1.24],[1,1.5],[.8,1.8],[.5,1.96]],q.shell,{rot:[0,0,-90],bend:17}),e.lathe([0,0,0],[[1.02,1.3],[1.12,1.32],[1.12,1.46],[1,1.5]],q.trim,{rot:[0,0,-90],seg:22}),e.lathe([0,0,0],[[.5,1.9],[.36,1.98],[.36,2.1]],q.iron,{rot:[0,0,-90],seg:12})}),t.sub([-1.22,-.5,-1.3],[-9,0,5]).lathe([0,0,0],[[0,-.3],[.2,-.3],[.38,0],[.38,.5],[.3,.66],[.28,2.3],[.36,2.42],[.44,2.86],[.36,2.9],[.24,2.5],[0,2.4]],q.cast,{seg:14,paints:{3:q.trim,6:q.shell,7:q.trim,8:q.dark,9:jl}}),Bl(t,[[-.86,-.7,-1.3],[-.84,-.3,-1.78],[-.86,.7,-1.82],[-.86,1.5,-1.94]],.13,q.iron,7,7),t.lathe([-.86,1.4,-1.92],[[.13,0],[.21,.06],[.21,.24],[.14,.26],[0,.1]],q.trim,{rot:[-6,0,0],seg:10,paints:{3:q.dark}});let l=t.sub([0,0,0],[0,149,0]);l.shell({closed:!0,plain:!0,paint:q.shell,caps:[!0,q.dark],bevel:.05,bend:24,stations:[{at:[0,-1.24,1.34],ring:N(.4,.26,3,6)},{at:[0,-.8,1.66],ring:N(.52,.34,3,6)},{at:[0,-.2,1.84],ring:N(.56,.36,3,6)}],hem:{width:[0,0,0,.1],height:.05,paint:q.trim}});for(let[e,t,n]of[[-.24,1.86,.2],[.1,1.74,.24],[.3,1.96,.16]])l.lathe([e,-.2,t],[[n,-.02],[n*.86,n*.5],[n*.3,n*.86],[0,n*.8]],q.dark,{rot:[12,e*200,10],seg:5});let u=t.onto(n.hang(.995,.19,.1));return u.lathe([0,0,0],[[.46,-.3],[.46,.08],[.38,.13],[.32,.08],[0,.12]],q.cast,{rot:[90,0,0],seg:16,paints:{1:q.trim}}),Fl(u,[.7,.11,.1],[.06,0,.17],q.rod),e}function ou(){let e=new j,t=new L(e,[0,0,0]),n=t.sub([0,2.6,0]);n.lathe([0,0,0],[[0,-1.78],[.2,-1.74],[.24,-1.6],[.46,-1.5],[.5,-1.3],[.5,-.6],[.36,-.42],[.32,1.5],[.28,2.7]],q.cast,{rot:[90,0,0],seg:16,paints:{0:q.trim,1:q.trim,3:q.trim,4:q.shell,5:q.trim}}),Hl(t,[0,2.6,3.4],.42,1,{seg:16,paint:q.shell,neck:.74});for(let e of[.9,1.9])n.lathe([0,0,e],[[.3,-.09],[.38,-.07],[.38,.07],[.3,.09]],q.trim,{rot:[90,0,0],seg:16});t.extrude(Ul(Wl([[2.32,-.5],[2.36,.2],[2.24,1],[1.78,1.86],[1.1,2.42],[.3,2.62]],2),e=>.62-e*.12),.34,[0,0,0],q.shell,{edgePaint:q.shell,bevel:.07}),n.lathe([0,0,0],[[.34,-.3],[.47,-.26],[.47,.26],[.34,.3]],q.shell,{rot:[90,0,0],seg:16,paints:{0:q.trim,2:q.trim}}),zl(t,[2.2,.9,-.34],[.42,2.5,-1],.12,{sleeve:.5,seg:8});for(let e of[-2.26,2.36])t.lathe([e,0,0],[[0,-.36],[.5,-.36],[.56,-.28],[.56,.28],[.5,.36],[.24,.36],[.2,.46],[0,.46]],q.cast,{rot:[0,0,e>0?-90:90],seg:16,paints:{1:q.trim,3:q.trim,5:q.trim,6:q.trim}});let r=t.sub([-2.5,-.1,0]);r.shell({closed:!0,plain:!0,paint:q.shell,bevel:.05,bend:20,rot:[90,0,0],stations:[{y:-.66,ring:N(.34,.42,2.4,6)},{y:0,ring:N(.48,.58,2.4,6)},{y:1.3,ring:N(.3,.34,2.4,6)}]});let i=(e,t)=>Jr([[-e,-t*.6],[-e,t*.6],[-e*.6,t],[e*.6,t],[e,t*.6],[e,-t*.6],[e*.6,-t],[-e*.6,-t]],.04);r.shell({closed:!0,plain:!0,paint:q.shell,bevel:.06,bend:20,rot:[90,0,0],stations:[{y:1,ring:i(.4,.5)},{y:1.24,ring:i(.56,.72)},{y:2.26,ring:i(.62,.84)}],hem:{width:[0,0,0,.2],height:.07,paint:q.trim}}),Fl(r,[.94,1.3,.16],[0,0,2.28],q.iron,{bevel:.05}),Hl(r,[0,0,2.6],.34,.7,{seg:14,neck:.9});for(let e of[-.6,.6])zl(r,[0,e*.8,-.3],[0,e,1.3],.13,{sleeve:.5,seg:8});let a=t.sub([2.5,-.1,0],[0,0,-52]);Fl(a,[.3,.34,2.5],[0,0,1.05],q.shell,{bevel:.06}),Hl(a,[0,0,2.6],.26,.5,{seg:12});let o=[[0,0],[.5,-.02],[1,-.2],[1.45,-.5],[1.72,-.66],[1.94,-.6]];for(let e of[1,-1]){let t=a.sub([0,0,2],[0,0,90*e]);Il(t,Ul(o,e=>.24-e*.12),e=>.5-e*.13,q.trim,q.shell,.03,[90,0,0]),Il(t,Ul(o.slice(0,4).map(([e,t])=>[e,t-.2]),e=>.18-e*.08),e=>.58-e*.13,q.trim,q.cast,.03,[90,0,0]),Fl(t,[.16,.62,.62],[.72,0,-.18],q.trim,{rot:[0,14,0],bevel:.03});let n=a.back(t.at([1.84,0,-.68]));a.tube([n,[0,.12*e,.32]],.035,q.rod,{steps:1,seg:5})}return Vl(a,[.3,0,.9],.42,.14,12,{rot:[0,90,0],spokes:0}),e}function su(){let e=new j,t=new L(e,[0,0,0]);return Rl(t,[0,0,0],.48,.94,{seg:16,body:q.shell}),t.shell({closed:!0,plain:!0,paint:q.shell,bevel:.05,bend:20,stations:[{at:[0,-.2,-.04],ring:N(.3,.4,2.4,6)},{at:[0,-.72,-.1],ring:N(.38,.46,2.4,6)},{at:[0,-1.36,-.08],ring:N(.32,.36,2.4,6)},{at:[0,-1.78,0],ring:N(.24,.24,2.4,6)}]}),zl(t,[0,-.42,.46],[0,-2,.42],.13,{seg:8}),Zr(e,e=>e.extrude([[-.16,.22],[.2,.22],...Gl(80,280,.38,6,0,-.98)],.1,[.28,-1.72,0],q.cast,{rot:[0,-90,0],bevel:.03})),Vl(t,[0,-1.92,0],.27,.34,8,{rot:[0,90,0],spokes:0}),e}function cu(){let e=new j,t=new L(e,[0,0,0]);Vl(t,[0,0,0],.62,.26,16,{rot:[0,90,0],spokes:0,from:-5,to:7}),Rl(t,[0,0,0],.3,1,{seg:12}),t.shell({closed:!0,plain:!0,paint:q.iron,bevel:.03,bend:26,stations:[{y:-.4,ring:N(.17,.26,3,4)},{y:-1.4,ring:N(.17,.2,3,4)},{y:-2.86,ring:N(.15,.17,3,4)}]});let n=(e,t,n)=>[...M(-104,-22,e,t,{n:3}),[0,t+n,.04],...M(22,104,e,t,{n:3})];return t.shell({thick:.09,plain:!0,paint:q.shell,back:q.dark,bevel:.04,bend:22,stations:[{at:[0,-2.62,.02],ring:n(.24,.26,.04)},{at:[0,-1.5,.06],ring:n(.33,.38,.08)},{at:[0,-.62,.12],ring:n(.38,.4,.06)}],hi:[[0,.9],[.5,1],[1,.9]],hem:{width:[0,0,.1,.1],height:.045,paint:q.trim}}),zl(t,[0,-.52,-.42],[0,-2.72,-.2],.14,{seg:8}),Rl(t,[0,-3.1,0],.25,.74,{seg:10}),e}function lu(){let e=new j,t=new L(e,[0,0,0]);t.lathe([0,0,0],[[0,-.75],[.5,-.75],[.56,-.68],[.5,-.5],[.3,-.36],[.24,-.1]],q.cast,{seg:14,paints:{0:q.iron,1:q.iron}}),Zr(e,e=>e.extrude([[.3,-.42],...Gl(80,-80,.27,6),[-.3,-.42]],.12,[.3,0,0],q.shell,{rot:[0,-90,0],bevel:.03}));let n=(e,t)=>Jr([[-e,-t],[-e,t*.2],[0,t],[e,t*.2],[e,-t]],.03);for(let[e,r]of[[32,1],[-32,1],[180,.84]]){let i=t.sub([0,0,0],[0,e,0]);i.shell({closed:!0,plain:!0,paint:q.shell,bevel:.035,bend:30,stations:[{at:[0,-.36,.28],rot:[90,0,0],ring:n(.18,.17)},{at:[0,-.34,.74*r],rot:[100,0,0],ring:n(.2,.2)},{at:[0,-.5,1.14*r],rot:[116,0,0],ring:n(.22,.18)},{at:[0,-.68,1.42*r],rot:[112,0,0],ring:n(.12,.08)}]}),i.lathe([0,-.3,.4],[[0,-.32],[.13,-.32],[.13,.32],[0,.32]],q.trim,{rot:[0,0,90],seg:8})}return e}let uu=[`drone`,`walkerBody`,`walkerGuns`,`walkerThigh`,`walkerShin`,`walkerFoot`,`turretBase`,`turretHead`,`turretGun`,`bastionHull`,`bastionGuns`,`bastionThigh`,`bastionShin`,`bastionFoot`],du={drone:tu,walkerBody:au,walkerGuns:ou,walkerThigh:su,walkerShin:cu,walkerFoot:lu,turretBase:nu,turretHead:ru,turretGun:iu,bastionHull:Yl,bastionGuns:Xl,bastionThigh:Zl,bastionShin:Ql,bastionFoot:$l},fu=()=>Object.fromEntries(uu.map(e=>[e,or(du[e]().toGeometry())])),pu={px:-.8,py:-.42,pz:-.2,hx:5,hy:-4,hz:-6,wx:3,wy:-10,wz:6,cx:6,cy:-15,cz:6,nx:-9,ny:25,nz:-4,gx:-3.6,gy:-4,gz:.3,az:-146,el:-20,ro:90,two:0,re:28,le:20,af:6,ao:20,at:10,ae:30,lx:1.9,ly:0,lz:1.9,lw:24,lp:0,rx:-1.75,ry:0,rz:-.8,rw:-30,rp:0,wo:0,bo:0,air:0,lf:0,rf:0},mu={...pu,px:0,pz:0,hy:-16,hz:0,wy:-4,wz:0,cy:-8,cz:0,ny:22,nz:0,af:14,ao:17,ae:38},hu=Object.keys(pu),gu=/* @__PURE__ */ new Set([`px`,`py`,`pz`,`hx`,`hy`,`hz`,`wx`,`wy`,`wz`,`cx`,`cy`,`cz`]);var _u=class{name;lead;duration;frames=[];constructor(e,t,n=.05,r=mu){this.name=e,this.lead=n;let i=r;for(let e of t){let t={...i,...e.pose};this.frames.push({t:e.t,ease:e.ease??`inout`,pose:t}),i=t}this.duration=t[t.length-1].t}sample(e,t,n){return this.at(e,t,n,!1),this.at(Math.min(e+this.lead,this.duration),t,n,!0),n}at(e,t,n,r){let i=0;for(;i<this.frames.length-1&&e>this.frames[i].t;)i++;let a=this.frames[i],o=i>0?this.frames[i-1]:{t:0,pose:t},s=a.t-o.t,c=ur[a.ease](s>0?cr((e-o.t)/s,0,1):1);for(let e of hu)gu.has(e)===r&&(n[e]=A(o.pose[e],a.pose[e],c))}};new D(1,0,0);function vu(e,t,n,r){let i=Math.cos(e*sr/2),a=Math.cos(t*sr/2),o=Math.cos(n*sr/2),s=Math.sin(e*sr/2),c=Math.sin(t*sr/2),l=Math.sin(n*sr/2);return r.set(s*a*o+i*c*l,i*c*o-s*a*l,i*a*l-s*c*o,i*a*o+s*c*l)}let yu=new Map([[1,`px`,`py`,`pz`,`hx`,`hy`,`hz`],[.85,`nx`,`ny`,`nz`],[.72,`wx`,`wy`,`wz`],[.44,`cx`,`cy`,`cz`],[.16,`gx`,`gy`,`gz`]].flatMap(([e,...t])=>t.map(t=>[t,e]))),bu=[`hx`,`hy`,`hz`,`wx`,`wy`,`wz`,`cx`,`cy`,`cz`,`gx`,`gy`,`gz`],xu=[`lx`,`ly`,`lz`,`lw`,`lp`,`lf`,`rx`,`ry`,`rz`,`rw`,`rp`,`rf`],Su=new Set(xu),Cu=/* @__PURE__ */ new Set([`az`,`el`,`ro`]),wu=new D(1,0,0),Tu=new D(0,1,0),Eu=new D(0,0,1),Du=new E().setFromRotationMatrix(new Be().makeBasis(Tu,Eu,wu)),Ou=[[new D(0,Ts.neck[1]/2,0),1.1],[new D(...Ts.neck),.9]],ku={clear:1.2,skin:.3,sunk:1,dirt:.1,haste:30},Au=[[0,0,1],[0,.7,.7],[0,1,.2],[0,-.6,.8],[.7,.2,.7],[-.7,.2,.7],[.8,.6,0],[-.8,.6,0]].map(([e,t,n])=>new D(e,t,n).normalize()),ju=[.25,.5,.75,1],Mu=[.35,.6],Nu=Array.from({length:24},(e,t)=>(t+.75)/25),Pu={turn:new E,crest:.5};function Fu({turn:e,crest:t},n,r){return r.identity().slerp(e,Math.sin(Math.PI/2*(n<t?n/t:(1-n)/(1-t))))}function Iu(e,t){let n=new E;return vu(e.hx,e.hy,e.hz,t).multiply(vu(e.wx,e.wy,e.wz,n)).multiply(vu(e.cx,e.cy,e.cz,n))}function Lu(e,t){let n=vu(e.hx,e.hy,e.hz,new E),r=vu(e.wx,e.wy,e.wz,new E);return t.set(0,Ts.chest,0).applyQuaternion(r).setY(t.y+Ts.waist).applyQuaternion(n)}function Ru([e,t,n],r){let i=new E;return r.setFromAxisAngle(wu,n*sr).multiply(i.setFromAxisAngle(Eu,t*sr)).multiply(i.setFromAxisAngle(Tu,e*sr)).multiply(Du)}function zu(e,t,n,r){let[i,a,o,s]=[Math.sin(e*sr),Math.cos(e*sr),Math.sin(t*sr),Math.cos(t*sr)],c=new D(i*s,o,a*s),l=new D(i*o,-s,a*o).multiplyScalar(Math.cos(n*sr)).addScaledVector(new D(a,0,-i),Math.sin(n*sr)).normalize();return r.setFromRotationMatrix(new Be().makeBasis(new D().crossVectors(c,l),c,l))}function Bu(e,t){let n=new D(0,1,0).applyQuaternion(e),r=new D(0,0,1).applyQuaternion(e),i=Math.hypot(n.x,n.z),a=i>1e-4?Math.atan2(n.x,n.z):0,o=Math.atan2(n.y,i),[s,c]=[Math.sin(a),Math.cos(a)],l=new D(s*Math.sin(o),-Math.cos(o),c*Math.sin(o)),u=new D(c,0,-s);t.az=a/sr,t.el=o/sr,t.ro=Math.atan2(r.dot(u),r.dot(l))/sr}var Vu=class extends _u{strokes;feet;known=null;sky;footed;constructor(e,t,{feet:n,aloft:r},i=.07){super(e,t,i),this.feet=new _u(e,n,0),this.sky=new _u(e,r,0),this.footed=n[n.length-1].t,this.strokes=this.frames.map(({t:e,pose:n},r)=>{let i=t[r].blade??null,a=new E;return i?Ru(i,a):Iu(n,a).multiply(zu(n.az,n.el,n.ro,new E)),{t:e,blade:i,q:a}})}sample(e,t,n){this.stir(e,t,n);let{i:r,k:i}=this.seat(e,t),a=this.strokes[r],o=this.strokes[r-1],s=new E;if(a.blade&&o?.blade)Ru([A(o.blade[0],a.blade[0],i),A(o.blade[1],a.blade[1],i),A(o.blade[2],a.blade[2],i)],s);else{o?s.copy(o.q):Iu(t,s).multiply(zu(t.az,t.el,t.ro,new E));let e=o||i>=1?Pu:this.route(t,s);s.slerp(a.q,i),e!==Pu&&s.premultiply(Fu(e,i,new E))}return Bu(Iu(n,new E).invert().multiply(s),n),this.step(this.feet,e,t,n)}stir(e,t,n){let{lead:r,duration:i}=this,a=/* @__PURE__ */ new Map,o=n=>{let o=a.get(n);return o||a.set(n,o=this.seat(Math.min(e+r*n*Math.min(e/.11,1),i),t)),o};for(let e of Object.keys(t)){if(Su.has(e)||Cu.has(e))continue;let{a:t,b:r,k:i}=o(yu.get(e)??0);n[e]=A(t[e],r[e],i)}}route(e,t){let n=bu.map(t=>e[t]).concat(t.toArray());if(this.known&&n.every((e,t)=>e===this.known.key[t]))return this.known.route;let{t:r,ease:i}=this.frames[0],{q:a}=this.strokes[0],o={...e},s=new E,c=new E,l=new D,u=new D,d=new D,f=Nu.map(n=>{this.stir(r*n,e,o);let s=ur[i](n),l=Lu(o,new D),d=Iu(o,c).clone().invert(),f=new D(o.gx,o.gy+1.6,o.gz),p=Ts.hipHeight+o.py+l.y+u.copy(f).applyQuaternion(c).y,m=[...Ou,[l.negate().applyQuaternion(d),1]];return{t:r*n,k:s,palm:f,high:p,flesh:m,inward:d,way:new E().slerpQuaternions(t,a,s)}}),p=Math.min(f[0].high+u.copy(Tu).applyQuaternion(t).y*rs.tip,0)-ku.sunk,m=(e,n)=>{let[r,i,a,o,c]=[1/0,0,0,0,0];d.copy(Tu).applyQuaternion(t);for(let{t,k:m,palm:h,high:g,flesh:_,inward:v,way:y}of f){l.copy(Tu).applyQuaternion(y).applyQuaternion(Fu(e,m,s)),a=Math.max(a,d.angleTo(l)/(t-o)),[o]=[t,d.copy(l)];let f=Math.min((g+l.y*rs.tip-p)*ku.dirt,0)||1/0;l.applyQuaternion(v);for(let[e,t]of _){let n=Math.min(Math.max(u.copy(e).sub(h).dot(l),rs.base),rs.tip);f=Math.min(f,u.copy(h).addScaledVector(l,n).distanceTo(e)-t)}if(f<r&&([r,i]=[f,m]),c=Math.max(ku.skin-r,0)*8+Math.max(ku.clear-r,0)/2+Math.max(a-ku.haste,0)/25,c>=n)break}return{cost:c,gap:r,k:i}},h=m(Pu,1/0),[g,_]=[Pu,h.cost];if(h.gap<ku.clear){let e=Tu.clone().applyQuaternion(new E().slerpQuaternions(t,a,h.k));for(let t of Au){let n=new E().setFromUnitVectors(e,t);for(let e of ju)for(let t of Mu){let r={turn:new E().slerp(n,e),crest:t},{cost:i}=m(r,_);i<_&&([g,_]=[r,i])}}}return this.known={key:n,route:g},g}hang(e,t,n){return this.step(this.sky,e,t,n)}step(e,t,n,r){let i=e.sample(Math.min(t,e.duration),n,{...pu});for(let e of xu)r[e]=i[e];return r}seat(e,t){let{frames:n}=this,r=0;for(;r<n.length-1&&e>n[r].t;)r++;let i=n[r],a=r>0?n[r-1]:{t:0,pose:t},o=i.t-a.t;return{i:r,a:a.pose,b:i.pose,k:ur[i.ease](o>0?Math.min(Math.max((e-a.t)/o,0),1):1)}}};let{lx:Hu,ly:Uu,lz:Wu,lw:Gu,lp:Ku,rx:qu,ry:Ju,rz:Yu,rw:Xu,rp:Zu}=pu,Qu={lx:Hu,ly:Uu,lz:Wu,lw:Gu,lp:Ku,rx:qu,ry:Ju,rz:Yu,rw:Xu,rp:Zu,lf:0,rf:0,ly:1.4,lz:-.3,lp:30,ry:2.4,rz:-2.6,rp:44},$u={...pu},ed={py:-1.7,pz:.3,hx:12,hy:4,hz:0,wx:6,wy:2,wz:0,cx:6,cy:0,cz:0,nx:-16,ny:-2,nz:0,gx:-1.6,gy:-2.6,gz:4.2,two:0,af:6,ao:34,ae:46,wo:.2,bo:0},td={py:-2.4,pz:.4,hx:18,hy:-14,wx:8,wy:-6,cx:6,cy:-8,nx:-20,ny:26,gx:-4.6,gy:-1.6,gz:2.6,two:0,af:20,ao:40,at:0,ae:44},nd={from:[`R`],clip:new Vu(`scoop`,[{t:.145,ease:`out`,blade:[-126,20,4],pose:{px:-.3,py:-3,pz:-.5,hx:24,hy:-30,hz:5,wx:12,wy:-14,wz:5,cx:10,cy:-18,cz:6,nx:-34,ny:52,nz:-8,gx:-4,gy:-3.2,gz:.4,two:0,re:34,af:30,ao:40,at:0,ae:60,wo:.3,bo:.4}},{t:.288,ease:`in`,blade:[0,34,1],pose:{px:.1,py:-2.3,pz:1.1,hx:18,hy:12,hz:-3,wx:6,wy:10,wz:-4,cx:0,cy:14,cz:-6,nx:-18,ny:-28,nz:6,gx:-1.2,gy:-1.4,gz:4.8,af:-20,ao:46,ae:40,wo:.8,bo:.9}},{t:.39,ease:`out`,blade:[100,42,-8],pose:{px:.3,py:-.7,pz:1.9,hx:-2,hy:30,hz:-10,wx:-8,wy:16,wz:-8,cx:-14,cy:20,cz:-9,nx:14,ny:-52,nz:12,gx:1.6,gy:3.2,gz:3.6,af:-40,ao:62,ae:24,wo:1,bo:.4}},{t:.62,ease:`out3`,blade:[138,40,-10],pose:{py:-1.5,pz:1.5,hx:2,hy:26,hz:-7,wx:-4,wz:-6,cx:-9,cz:-6,nx:6,gx:2.1,gy:2.8,gz:2.4,ae:34,wo:.5,bo:0}},{t:.86,ease:`inout`,blade:[0,-10,14],pose:ed},{t:1.2,pose:$u}],{feet:[{t:.06,ease:`out`,pose:{lx:1.9,lz:1.6,lw:16,rx:-1.8,rz:-1.8,rw:-30,rp:24,rf:0}},{t:.1,ease:`linear`,pose:{rf:1,rz:-1.2,ry:.5,rp:34}},{t:.16,ease:`inout`,pose:{rx:-1.4,ry:1.1,rz:1.8,rw:-10,rp:10,lp:8}},{t:.215,ease:`in`,pose:{rx:-1.7,ry:0,rz:4.6,rw:-6,rp:-6,lp:26,lw:28}},{t:.225,ease:`linear`,pose:{rf:0,rp:0}},{t:.38,ease:`out`,pose:{lp:42,lw:40}},{t:.56,pose:{}}],aloft:[{t:.145,ease:`out`,pose:{lx:1.4,ly:3.4,lz:1.6,lw:6,lp:10,rx:-1.6,ry:2.6,rz:-2.6,rw:-16,rp:50}},{t:.3,ease:`in`,pose:{lx:1.2,ly:1,lz:-1.4,lp:44,rx:-1.3,ry:2.4,rz:1.4,rp:18}},{t:.4,ease:`out`,pose:{lx:1.1,ly:.2,lz:-2.4,lp:66,rx:-1.2,ry:.6,rz:-.2,rp:50}},{t:1.05,pose:Qu}]})},rd={from:[`R`],clip:new Vu(`cleave`,[{t:.15,ease:`out`,blade:[-138,-50,0],pose:{px:-.5,py:-.5,pz:-1.1,hx:-8,hy:-26,hz:6,wx:-6,wy:-14,wz:6,cx:-12,cy:-20,cz:9,nx:14,ny:50,nz:-12,gx:-2.5,gy:2.7,gz:1.4,two:1,re:66,le:40,wo:.6,bo:.3}},{t:.294,ease:`in3`,blade:[0,-44,4],pose:{px:.2,py:-2.5,pz:1.3,hx:22,hy:8,hz:-5,wx:12,wy:10,wz:-5,cx:10,cy:10,cz:-6,nx:-26,ny:-20,nz:6,gx:-.4,gy:.4,gz:5,re:40,le:40,wo:.8,bo:.8}},{t:.39,ease:`out`,blade:[88,-14,6],pose:{px:.6,py:-3.5,pz:1.8,hx:34,hy:28,hz:-8,wx:16,wy:16,wz:-6,cx:14,cy:18,cz:-8,nx:-40,ny:-46,nz:10,gx:2,gy:-1.8,gz:3.9,two:.6,wo:.4,bo:.2}},{t:.64,ease:`out3`,blade:[112,-8,4],pose:{py:-3.3,hx:31,hy:30,cx:12,nx:-34,gx:2.5,gy:-2.1,gz:3.2,two:.2,wo:.2,bo:0}},{t:.86,ease:`inout`,blade:[0,-10,14],pose:ed},{t:1.2,pose:$u}],{feet:[{t:.07,ease:`out`,pose:{lx:1.7,lz:.8,lp:16,lw:8,rx:-2,rz:-1.9,rw:-40,lf:0}},{t:.11,ease:`linear`,pose:{lf:1,ly:1,lz:1.4,lp:4}},{t:.17,ease:`linear`,pose:{ly:1.5,lz:3.4,lp:-10}},{t:.225,ease:`in`,pose:{lx:2.2,ly:0,lz:5,lw:4,lp:-4}},{t:.235,ease:`linear`,pose:{lf:0,lp:0}},{t:.37,ease:`out`,pose:{rp:34,rw:-22}},{t:.6,pose:{}}],aloft:[{t:.15,ease:`out`,pose:{lx:1.5,ly:2.4,lz:-2,lw:4,lp:56,rx:-1.5,ry:2.8,rz:-2.8,rw:-8,rp:62}},{t:.29,ease:`in`,pose:{lx:1.9,ly:4.4,lz:3,lp:0,rx:-1.7,ry:2.6,rz:-2.4,rp:50}},{t:.4,ease:`out`,pose:{lx:2.1,ly:3.8,lz:3.4,lp:12,rx:-1.9,ry:3.6,rz:-3.6,rp:66}},{t:1.05,pose:Qu}]})},id={from:[`R`],clip:new Vu(`reap`,[{t:.145,ease:`out`,blade:[-116,-3,7],pose:{px:-.4,py:-3.6,pz:-.4,hx:30,hy:-38,hz:8,wx:12,wy:-18,wz:4,cx:8,cy:-20,cz:4,nx:-40,ny:66,nz:-6,gx:-4.4,gy:-1.6,gz:1.8,two:0,re:52,af:20,ao:58,at:0,ae:34,wo:.8,bo:.6}},{t:.288,ease:`in`,blade:[0,2,5],pose:{px:0,py:-4.3,pz:1.4,hx:38,hy:6,hz:0,wx:14,wy:8,wz:0,cx:8,cy:12,cz:0,nx:-50,ny:-18,nz:2,gx:-1,gy:.4,gz:5,af:-26,ao:66,ae:24,wo:1,bo:1}},{t:.39,ease:`out`,blade:[104,6,5],pose:{px:.4,py:-4,pz:1.7,hx:30,hy:36,hz:-6,wx:10,wy:20,wz:-4,cx:6,cy:24,cz:-4,nx:-36,ny:-64,nz:8,gx:2.2,gy:-.6,gz:3.7,af:-48,ao:70,ae:16,bo:.4}},{t:.62,ease:`out3`,blade:[132,8,4],pose:{py:-3.5,hx:26,hy:38,cy:26,nx:-30,ny:-66,gx:2.6,gy:-.8,gz:2.8,wo:.5,bo:0}},{t:.86,ease:`inout`,blade:[0,-10,14],pose:ed},{t:1.2,pose:$u}],{feet:[{t:.05,ease:`out`,pose:{lx:2.1,lz:1.7,lw:24,rx:-1.8,rz:-1.8,rw:-30,rp:20,rf:0}},{t:.09,ease:`linear`,pose:{rf:1,rz:-1,ry:.4,rp:26}},{t:.155,ease:`inout`,pose:{rx:-2.4,ry:.7,rz:2.4,rw:-4,rp:0}},{t:.205,ease:`in`,pose:{rx:-2.6,ry:0,rz:5.4,rw:-4,rp:-4,lp:30}},{t:.215,ease:`linear`,pose:{rf:0,rp:0}},{t:.38,ease:`out`,pose:{lp:48,lw:44}},{t:.56,pose:{}}],aloft:[{t:.145,ease:`out`,pose:{lx:2,ly:4.6,lz:1.2,lw:14,lp:8,rx:-2.2,ry:4,rz:-3.2,rw:-20,rp:60}},{t:.3,ease:`in`,pose:{lx:1.8,ly:4.4,lz:-3.2,lp:66,rx:-2.4,ry:4.4,rz:2.8,rp:0}},{t:.42,ease:`out`,pose:{lx:1.6,ly:3.8,lz:-4.4,lp:78,rx:-2.4,ry:3.8,rz:3,rp:6}},{t:1.05,pose:{...Qu,ly:2.4,lz:-2,lp:48,ry:2,rz:.4,rp:20}}]})},ad={from:[`L`],clip:new Vu(`fold`,[{t:.19,ease:`out`,blade:[-132,228,0],pose:{px:.2,py:-1,pz:.9,hx:2,hy:30,hz:-8,wx:-4,wy:16,wz:-7,cx:-12,cy:22,cz:-9,nx:14,ny:-58,nz:12,gx:.5,gy:3,gz:2.3,two:1,re:70,le:60,wo:.6,bo:.3}},{t:.314,ease:`in3`,blade:[0,222,4],pose:{px:-.2,py:-2.7,pz:1.2,hx:24,hy:-6,hz:6,wx:12,wy:-8,wz:5,cx:10,cy:-10,cz:6,nx:-28,ny:20,nz:-6,gx:-.6,gy:.3,gz:5,re:40,le:44,wo:.8,bo:.8}},{t:.41,ease:`out`,blade:[92,194,6],pose:{px:-.6,py:-3.6,pz:1.5,hx:32,hy:-34,hz:9,wx:14,wy:-18,wz:6,cx:12,cy:-22,cz:8,nx:-36,ny:62,nz:-10,gx:-4,gy:-2,gz:2.8,two:0,af:28,ao:66,at:0,ae:22,wo:.4,bo:.3}},{t:.68,ease:`out3`,blade:[120,188,4],pose:{py:-3.2,hx:28,hy:-36,cx:10,nx:-30,gx:-4.2,gy:-2.4,gz:1.6,ao:58,wo:.2,bo:0}},{t:1.1,pose:$u}],{feet:[{t:.07,ease:`out`,pose:{rx:-1.9,lp:28,lf:0}},{t:.12,ease:`linear`,pose:{lf:1,lx:1.6,ly:1,lz:-.8,lw:14,lp:20,rw:-12}},{t:.18,ease:`linear`,pose:{lx:1.7,ly:1.4,lz:2.6,lw:6,lp:-6}},{t:.24,ease:`in`,pose:{lx:2.2,ly:0,lz:4.9,lw:0,lp:-4,rp:22,rw:-26}},{t:.25,ease:`linear`,pose:{lf:0,lp:0}},{t:.4,ease:`out`,pose:{rp:40,rw:-44}},{t:.62,pose:{}}],aloft:[{t:.19,ease:`out`,pose:{lx:1.4,ly:2.8,lz:-2.6,lw:14,lp:60,rx:-1.6,ry:3.6,rz:1.4,rw:-6,rp:8}},{t:.31,ease:`in`,pose:{lx:1.9,ly:4.2,lz:2.4,lp:0,rx:-1.6,ry:2.4,rz:-2,rp:48}},{t:.42,ease:`out`,pose:{lx:2.1,ly:3.4,lz:3,lp:10,rx:-1.8,ry:3.2,rz:-4,rp:74}},{t:1.1,pose:Qu}]})},od={from:[`L`],clip:new Vu(`haul`,[{t:.19,ease:`out`,blade:[-122,170,4],pose:{px:.5,py:-3.3,pz:-.3,hx:28,hy:40,hz:-8,wx:12,wy:18,wz:-4,cx:8,cy:22,cz:-4,nx:-34,ny:-70,nz:8,gx:2.2,gy:-2,gz:2.8,two:.5,re:46,le:40,wo:.4,bo:.4}},{t:.314,ease:`in`,blade:[0,146,0],pose:{px:-.1,py:-2.2,pz:1,hx:14,hy:-6,hz:4,wx:4,wy:-8,wz:4,cx:-2,cy:-10,cz:5,nx:-14,ny:22,nz:-5,gx:-.6,gy:-1,gz:5,two:.2,af:10,ao:40,at:0,ae:50,wo:.9,bo:1}},{t:.41,ease:`out`,blade:[104,140,-6],pose:{px:-.5,py:-.3,pz:1.4,hx:-8,hy:-32,hz:11,wx:-9,wy:-18,wz:9,cx:-14,cy:-24,cz:10,nx:16,ny:62,nz:-14,gx:-4.4,gy:3,gz:2.4,two:0,af:44,ao:58,ae:30,wo:1,bo:.5}},{t:.68,ease:`out3`,blade:[134,142,-8],pose:{py:-1,pz:.8,hx:-3,hy:-34,cx:-10,nx:8,gx:-4.4,gy:2.4,gz:1,ae:40,wo:.5,bo:0}},{t:1.1,pose:$u}],{feet:[{t:.07,ease:`out`,pose:{rx:-2,lp:24,lf:0}},{t:.12,ease:`linear`,pose:{lf:1,lx:1.8,ly:.7,lz:-1.4,lw:20,lp:26}},{t:.19,ease:`linear`,pose:{lx:2.4,ly:.8,lz:1.6,lw:12,lp:0}},{t:.24,ease:`in`,pose:{lx:2.7,ly:0,lz:3.8,lw:10,lp:-4,rw:-20,rp:14}},{t:.25,ease:`linear`,pose:{lf:0,lp:0}},{t:.41,ease:`out`,pose:{rp:50,rw:-40,lp:12}},{t:.6,pose:{lp:0}}],aloft:[{t:.19,ease:`out`,pose:{lx:1.8,ly:4.4,lz:1.6,lw:16,lp:0,rx:-1.9,ry:4.8,rz:.6,rw:-10,rp:20}},{t:.32,ease:`in`,pose:{lx:1.4,ly:1.6,lz:.6,lp:34,rx:-1.7,ry:1.8,rz:-2.8,rp:60}},{t:.43,ease:`out`,pose:{lx:1.3,ly:2.6,lz:1.8,lp:20,rx:-1.7,ry:.4,rz:-2.6,rp:72}},{t:1.1,pose:Qu}]})},sd={from:[`L`],clip:new Vu(`wipe`,[{t:.19,ease:`out`,blade:[-124,182,0],pose:{px:.9,py:-2,pz:.3,hx:10,hy:48,hz:-14,wx:4,wy:24,wz:-8,cx:2,cy:26,cz:-8,nx:-8,ny:-76,nz:14,gx:2,gy:.4,gz:3,two:1,re:64,le:52,wo:.5,bo:.5}},{t:.314,ease:`in`,blade:[0,178,3],pose:{px:.3,py:-2.9,pz:.5,hx:6,hy:-2,hz:4,wx:2,wy:-6,wz:5,cx:2,cy:-8,cz:6,nx:-6,ny:14,nz:-8,gx:-.4,gy:-.8,gz:5.2,two:.9,re:34,le:34,wo:.9,bo:.9}},{t:.41,ease:`out`,blade:[100,174,2],pose:{px:-.6,py:-2.8,pz:.2,hx:-8,hy:-36,hz:16,wx:-4,wy:-22,wz:10,cx:-2,cy:-26,cz:9,nx:8,ny:70,nz:-18,gx:-4.2,gy:-.4,gz:3,two:0,af:54,ao:78,at:0,ae:16,wo:1,bo:.4}},{t:.68,ease:`out3`,blade:[130,172,0],pose:{py:-2.5,hx:-4,hy:-40,hz:12,cz:7,gx:-4.5,gy:-.8,gz:1.8,ao:66,ae:24,wo:.6,bo:0}},{t:1.1,pose:$u}],{feet:[{t:.06,ease:`out`,pose:{rx:-1.9,lp:20,lf:0}},{t:.11,ease:`linear`,pose:{lf:1,lx:2.4,ly:.7,lz:-1.6,lw:30,lp:16}},{t:.18,ease:`linear`,pose:{lx:3.6,ly:.8,lz:.4,lw:34,lp:0}},{t:.235,ease:`in`,pose:{lx:4.4,ly:0,lz:1.6,lw:36,lp:0,rw:-10}},{t:.245,ease:`linear`,pose:{lf:0}},{t:.41,ease:`out`,pose:{rw:-42,rp:8,lw:10,lp:30}},{t:.62,pose:{}}],aloft:[{t:.19,ease:`out`,pose:{lx:2.6,ly:3.6,lz:-1.8,lw:30,lp:40,rx:-1.4,ry:2.6,rz:1.8,rw:-10,rp:10}},{t:.31,ease:`in`,pose:{lx:3.2,ly:3.8,lz:1.6,lp:6,rx:-1.8,ry:1.8,rz:-.6,rp:36}},{t:.43,ease:`out`,pose:{lx:3,ly:3.4,lz:3.2,lp:0,rx:-2.4,ry:1.6,rz:-2.6,rp:60}},{t:1.1,pose:Qu}]})},cd={from:[`R`],clip:new Vu(`batter`,[{t:.2,ease:`out`,blade:[-150,-10,0],pose:{px:-.8,py:-1.8,pz:-1.2,hx:6,hy:-52,hz:10,wx:2,wy:-26,wz:6,cx:0,cy:-28,cz:6,nx:-4,ny:78,nz:-12,gx:-2.4,gy:.8,gz:2.4,two:1,re:70,le:30,wo:.4,bo:.4}},{t:.32,ease:`in`,blade:[0,-2,3],pose:{px:.4,py:-2.9,pz:1.3,hx:20,hy:14,hz:-4,wx:8,wy:12,wz:-4,cx:6,cy:12,cz:-4,nx:-20,ny:-30,nz:6,gx:-.2,gy:-.6,gz:5.2,re:36,le:36,wo:.9,bo:.9}},{t:.43,ease:`out`,blade:[118,6,0],pose:{px:.9,py:-2.6,pz:1.7,hx:22,hy:54,hz:-10,wx:8,wy:26,wz:-6,cx:4,cy:30,cz:-8,nx:-20,ny:-80,nz:14,gx:2,gy:.8,gz:3.6,two:.9,re:60,le:60,wo:.8,bo:.4}},{t:.72,ease:`out3`,blade:[150,10,0],pose:{py:-2.2,pz:1.2,hx:16,hy:56,gy:1.4,gz:2.8,two:.6,wo:.4,bo:0}},{t:.86,ease:`inout`,blade:[0,-10,14],pose:ed},{t:1.2,pose:$u}],{feet:[{t:.1,ease:`out`,pose:{lx:1.6,lz:.6,lw:-10,lp:24,lf:0,rx:-2.2,rz:-2,rw:-56}},{t:.14,ease:`linear`,pose:{lf:1,ly:1.4,lz:1.6,lp:0}},{t:.2,ease:`linear`,pose:{ly:1.6,lz:3.6,lw:10,lp:-14}},{t:.25,ease:`in`,pose:{lx:2.4,ly:0,lz:4.8,lw:20,lp:-4,rw:-40,rp:10}},{t:.26,ease:`linear`,pose:{lf:0,lp:0}},{t:.43,ease:`out`,pose:{rp:46,rw:4,lw:34}},{t:.64,pose:{}}],aloft:[{t:.2,ease:`out`,pose:{lx:1.6,ly:4.6,lz:2.2,lw:-10,lp:0,rx:-2,ry:2.6,rz:-2.4,rw:-40,rp:54}},{t:.34,ease:`in`,pose:{lx:2,ly:3,lz:-1,lw:10,lp:40,rx:-1.8,ry:3.8,rz:1,rw:-10,rp:20}},{t:.46,ease:`out`,pose:{lx:2,ly:2.6,lz:-3.2,lp:70,rx:-1.6,ry:4.6,rz:2.6,rp:6}},{t:1.1,pose:Qu}]})},ld={from:[`R`],clip:new Vu(`hoist`,[{t:.2,ease:`out`,blade:[-112,34,8],pose:{px:-.7,py:-3.8,pz:-.3,hx:34,hy:-36,hz:8,wx:16,wy:-16,wz:6,cx:12,cy:-18,cz:6,nx:-50,ny:60,nz:-8,gx:-2.6,gy:-1.4,gz:3,two:1,re:30,le:30,wo:.2,bo:.4}},{t:.32,ease:`in`,blade:[0,58,0],pose:{px:0,py:-2.8,pz:1,hx:20,hy:6,hz:-4,wx:6,wy:8,wz:-4,cx:0,cy:10,cz:-4,nx:-18,ny:-20,nz:6,gx:-.4,gy:-1.6,gz:5,re:30,le:30,wo:.8,bo:1}},{t:.43,ease:`out`,blade:[112,66,-6],pose:{px:.3,py:.1,pz:1.4,hx:-10,hy:24,hz:-9,wx:-12,wy:14,wz:-8,cx:-16,cy:16,cz:-8,nx:22,ny:-44,nz:12,gx:.8,gy:4.2,gz:2.2,two:.9,re:62,le:62,wo:1,bo:.6}},{t:.72,ease:`out3`,blade:[140,62,-8],pose:{py:-1.4,pz:.6,hx:-4,wx:-7,cx:-12,nx:14,gx:1,gy:3.8,gz:1.6,wo:.5,bo:0}},{t:.86,ease:`inout`,blade:[0,-10,14],pose:ed},{t:1.2,pose:$u}],{feet:[{t:.09,ease:`out`,pose:{lx:2.4,lz:1.4,lw:20,rx:-2,rz:-2,rw:-40,rp:14,rf:0}},{t:.14,ease:`linear`,pose:{rf:1,ry:.6,rz:-.8,rp:24}},{t:.2,ease:`linear`,pose:{rx:-2,ry:.9,rz:2.2,rw:-20,rp:0}},{t:.25,ease:`in`,pose:{rx:-2.3,ry:0,rz:4.2,rw:-14,rp:-4,lp:20}},{t:.26,ease:`linear`,pose:{rf:0,rp:0}},{t:.43,ease:`out`,pose:{lp:54,lw:30,rp:14}},{t:.62,pose:{rp:0}}],aloft:[{t:.2,ease:`out`,pose:{lx:2,ly:5,lz:1.8,lw:16,lp:0,rx:-2,ry:4.8,rz:-.4,rw:-20,rp:28}},{t:.34,ease:`in`,pose:{lx:1.5,ly:1.2,lz:-1.2,lp:50,rx:-1.5,ry:1.6,rz:.4,rp:34}},{t:.46,ease:`out`,pose:{lx:1.2,ly:-.2,lz:-1.4,lp:74,rx:-1.2,ry:.2,rz:-2.4,rp:78}},{t:1.1,pose:Qu}]})},ud={from:[`L`],clip:new Vu(`whirl`,[{t:.1,ease:`linear`,blade:[-168,8,0],pose:{px:.3,py:-.4,pz:-.3,hx:2,hy:8,hz:-6,wx:-4,wy:0,wz:-4,cx:-8,cy:-6,cz:-4,nx:8,ny:-2,nz:8,gx:-1.6,gy:4.6,gz:1.6,two:0,re:80,af:40,ao:50,at:0,ae:40,wo:.7,bo:.4}},{t:.2,ease:`linear`,blade:[-96,-6,0],pose:{px:.5,py:-1.5,pz:.2,hx:12,hy:-30,hz:8,wx:4,wy:-20,wz:6,cx:2,cy:-26,cz:5,nx:-10,ny:64,nz:-12,gx:-4.9,gy:1.6,gz:2,re:64,af:50,ao:64,ae:24,wo:.9,bo:.8}},{t:.31,ease:`in`,blade:[0,-8,0],pose:{px:.6,py:-2.3,pz:1,hx:22,hy:26,hz:2,wx:10,wy:14,wz:0,cx:8,cy:14,cz:0,nx:-28,ny:-44,nz:0,gx:-.8,gy:.4,gz:5.4,af:-10,ao:70,ae:30,wo:1,bo:1}},{t:.42,ease:`out`,blade:[116,-4,0],pose:{px:.7,py:-2.5,pz:1.2,hx:20,hy:78,hz:-12,wx:9,wy:28,wz:-6,cx:6,cy:28,cz:-6,nx:-22,ny:-84,nz:14,gx:2,gy:-.2,gz:3.8,af:-50,ao:74,ae:18,bo:.5}},{t:.7,ease:`out3`,blade:[146,0,0],pose:{py:-2.2,hx:10,hy:84,gx:2.4,gy:-.6,gz:3,wo:.5,bo:0}},{t:.92,ease:`inout`,blade:[0,-10,14],pose:ed},{t:1.25,pose:$u}],{feet:[{t:.1,ease:`out`,pose:{lx:1.8,lz:2.2,lw:10,rf:0,rx:-2.2,rz:-2.2,rw:-20,rp:26}},{t:.14,ease:`linear`,pose:{rf:1,ry:.4,rp:34}},{t:.24,ease:`linear`,pose:{rx:-5.2,ry:.9,rz:.6,rw:10,rp:6,lw:30}},{t:.33,ease:`linear`,pose:{rx:-3.6,ry:.5,rz:4.6,rw:56,rp:-4,lw:60,lp:14}},{t:.37,ease:`in`,pose:{rx:-2.6,ry:0,rz:5.4,rw:74,lw:72,lp:20}},{t:.38,ease:`linear`,pose:{rf:0,rp:0}},{t:.66,pose:{lp:34,lw:84}}],aloft:[{t:.2,ease:`out`,pose:{lx:1.2,ly:.4,lz:-.4,lw:10,lp:60,rx:-4.4,ry:2.8,rz:-2.4,rw:-20,rp:40}},{t:.32,ease:`linear`,pose:{lx:1,ly:.2,lz:-.2,lw:40,lp:66,rx:-5,ry:3.4,rz:2.4,rw:40,rp:10}},{t:.44,ease:`out`,pose:{lx:1.4,ly:.8,lz:-1.4,lw:70,lp:66,rx:-2.4,ry:3.6,rz:4.6,rw:80,rp:0}},{t:1.1,pose:Qu}]})},dd={from:[`R`,`L`],clip:new Vu(`leap`,[{t:.17,ease:`out`,blade:[-206,-90,0],pose:{px:0,py:-3.9,pz:-.4,hx:38,hy:-16,hz:0,wx:14,wy:-8,wz:0,cx:10,cy:-10,cz:0,nx:-50,ny:32,nz:0,gx:-3.4,gy:-2.4,gz:.2,two:.3,re:40,le:34,wo:.2,bo:.4}},{t:.4,ease:`out`,blade:[-150,-90,0],pose:{py:4.8,pz:.6,hx:-14,hy:-6,wx:-12,wy:0,cx:-18,cy:0,nx:22,ny:6,gx:-.7,gy:4.7,gz:.2,two:1,re:74,le:60,wo:1,bo:1}},{t:.5,ease:`linear`,blade:[-158,-90,0],pose:{py:5.1,hx:-16,cx:-21,gy:4.8,gz:0}},{t:.605,ease:`in`,blade:[4,-90,0],pose:{py:-1.8,pz:1,hx:28,hy:0,wx:14,cx:12,nx:-40,ny:0,gx:-.6,gy:.2,gz:4.8,wo:.4,bo:.2}},{t:.66,ease:`out`,blade:[18,-90,0],pose:{py:-4,pz:1,hx:34,wx:15,cx:12,nx:-46,gy:1.4,gz:4.4,wo:.1,bo:0}},{t:1.04,ease:`out3`,blade:[17,-90,0],pose:{py:-3.7,hx:31,wo:0}},{t:1.29,ease:`inout`,blade:[-78,0,8],pose:td},{t:1.5,pose:$u}],{feet:[{t:.13,ease:`out`,pose:{lx:2.2,lz:1.2,lw:14,rx:-2.2,rz:-1.2,rw:-14}},{t:.2,ease:`in`,pose:{lp:30,rp:34,lf:0,rf:0}},{t:.215,ease:`linear`,pose:{lf:1,rf:1,ly:.6,ry:.6,lp:46,rp:50}},{t:.4,ease:`out`,pose:{lx:1.5,ly:7.4,lz:1.9,lp:14,rx:-1.5,ry:6.2,rz:-1.6,rp:40}},{t:.5,ease:`linear`,pose:{ly:7.9,lz:2.4,ry:6.8,rz:-.8}},{t:.596,ease:`in`,pose:{lx:2.8,ly:0,lz:3,lw:18,lp:0,rx:-2.8,ry:0,rz:-1.4,rw:-24,rp:0}},{t:.606,ease:`linear`,pose:{lf:0,rf:0}},{t:1,pose:{rp:16}}],aloft:[{t:.17,ease:`out`,pose:{lx:1.6,ly:4.6,lz:.4,lp:30,rx:-1.6,ry:5,rz:-1.6,rp:50}},{t:.4,ease:`out`,pose:{lx:1.4,ly:4.6,lz:1.8,lp:20,rx:-1.4,ry:2.6,rz:-2.8,rp:56}},{t:.5,ease:`linear`,pose:{ly:5,lz:2.4,ry:3.2}},{t:.62,ease:`in`,pose:{lx:2,ly:-.6,lz:.6,lp:44,rx:-1.8,ry:0,rz:-2.2,rp:62}},{t:1.5,pose:Qu}]},.03)},fd={from:[`L`,`R`],clip:new Vu(`hammer`,[{t:.2,ease:`out`,blade:[-196,-78,0],pose:{px:.2,py:-2.5,pz:-.9,hx:14,hy:18,hz:-5,wx:4,wy:10,wz:-3,cx:0,cy:12,cz:-4,nx:-12,ny:-38,nz:8,gx:.4,gy:3.6,gz:1.9,two:.6,re:76,le:60,wo:.4,bo:.3}},{t:.4,ease:`inout`,blade:[-106,-90,0],pose:{px:-.6,py:-2.2,pz:-1.3,hx:-4,hy:4,hz:4,wx:-6,wy:2,wz:3,cx:-12,cy:0,cz:0,nx:6,ny:-6,nz:-4,gx:-.6,gy:4.9,gz:.8,two:1,re:70,le:66,wo:1,bo:.6}},{t:.47,ease:`out`,blade:[-124,-90,0],pose:{py:-1.9,pz:-1.3,hx:-7,cx:-15,nx:10,gy:5,gz:.4}},{t:.53,ease:`in`,blade:[-99,-90,0],pose:{px:.2,py:-2.7,pz:.3,hx:12,hy:0,hz:0,wx:2,wy:0,wz:0,cx:-8,nx:-8,ny:0,nz:0,gx:-.5,gy:4.2,gz:1.8}},{t:.57,ease:`linear`,blade:[-54,-90,0],pose:{py:-2.9,pz:.8,hx:19,wx:9,cx:2,nx:-22,gy:2.4,gz:3.6}},{t:.605,ease:`linear`,blade:[3,-90,0],pose:{py:-3,pz:1.2,hx:24,wx:13,cx:10,nx:-36,gy:.8,gz:4.7,wo:.5,bo:.4}},{t:.66,ease:`out`,blade:[13,-90,0],pose:{py:-3.3,pz:1.4,hx:26,wx:15,cx:12,nx:-42,gy:2,gz:4.2,wo:.1,bo:0}},{t:1.04,ease:`out3`,blade:[12,-90,0],pose:{py:-2.9,hx:23,wo:0}},{t:1.29,ease:`inout`,blade:[-78,0,8],pose:td},{t:1.5,pose:$u}],{feet:[{t:.03,ease:`linear`,pose:{rf:1,ry:.4,lf:0,lp:6}},{t:.15,ease:`inout`,pose:{rx:-2,ry:0,rz:-1.5,rw:-34,rp:0}},{t:.16,ease:`linear`,pose:{rf:0,lp:24}},{t:.22,ease:`linear`,pose:{lf:1,lx:1.8,ly:.7,lz:1.6,lp:14}},{t:.4,ease:`inout`,pose:{lx:1.5,ly:3.4,lz:2.8,lw:0,lp:-8}},{t:.47,ease:`out`,pose:{ly:3.9,lz:3.2,lp:-12,rp:0}},{t:.53,ease:`in`,pose:{lx:2.4,ly:0,lz:4.3,lp:0,rp:30}},{t:.535,ease:`linear`,pose:{lf:0}},{t:.6,ease:`out`,pose:{rp:42}},{t:1,pose:{}}],aloft:[{t:.2,ease:`out`,pose:{lx:1.6,ly:2.2,lz:.6,lp:26,rx:-1.5,ry:1,rz:-1.8,rp:60}},{t:.42,ease:`inout`,pose:{lx:1.5,ly:6.2,lz:3.4,lp:6,rx:-1.3,ry:-.2,rz:-1.6,rp:74}},{t:.51,ease:`out`,pose:{ly:6.8,lz:3.8}},{t:.62,ease:`in`,pose:{lx:2,ly:.8,lz:4,lp:10,rx:-1.6,ry:1.8,rz:-3.8,rp:78}},{t:1.5,pose:Qu}]},.045)};new Vu(`heel`,[{t:.17,ease:`out`,blade:[-150,-90,0],pose:{px:0,py:3.8,pz:.2,hx:-18,hy:-8,hz:0,wx:-12,wy:0,wz:0,cx:-18,cy:0,cz:0,nx:24,ny:6,nz:0,gx:-.7,gy:4.7,gz:.2,two:1,re:74,le:60,wo:1,bo:1}},{t:.23,ease:`linear`,blade:[-158,-90,0],pose:{py:4.1,hx:-20,cx:-20,gy:4.8,gz:0}},{t:.33,ease:`in`,blade:[4,-90,0],pose:{py:-1.8,pz:1,hx:30,hy:0,wx:14,cx:12,nx:-40,ny:0,gx:-.6,gy:.4,gz:4.8,wo:.4,bo:.2}},{t:.385,ease:`out`,blade:[20,-90,0],pose:{py:-3.8,hx:38,wx:15,cx:11,nx:-48,gy:1.6,gz:4.4,wo:.1,bo:0}},{t:.76,ease:`out3`,blade:[19,-90,0],pose:{py:-3.5,hx:34,wo:0}},{t:1,ease:`inout`,blade:[-78,0,8],pose:td},{t:1.2,pose:$u}],{feet:[{t:.02,ease:`linear`,pose:{lf:1,rf:1}},{t:.17,ease:`out`,pose:{lx:1.6,ly:3.2,lz:-2.8,lp:62,rx:-1.6,ry:6.4,rz:1.8,rp:10}},{t:.23,ease:`linear`,pose:{ly:3.6,ry:6.9,rz:2.2}},{t:.322,ease:`in`,pose:{lx:2.4,ly:0,lz:-1.8,lw:24,lp:0,rx:-2.4,ry:0,rz:3.4,rw:-8,rp:0}},{t:.332,ease:`linear`,pose:{lf:0,rf:0}},{t:.74,pose:{lp:22}}],aloft:[{t:.17,ease:`out`,pose:{lx:1.4,ly:2.6,lz:-3.4,lp:66,rx:-1.4,ry:5,rz:2,rp:10}},{t:.23,ease:`linear`,pose:{ly:3,ry:5.4}},{t:.35,ease:`in`,pose:{lx:1.8,ly:1.8,lz:-3.4,lp:74,rx:-1.8,ry:.2,rz:1.6,rp:40}},{t:1.2,pose:Qu}]},.03),new Vu(`plunge`,[{t:.09,ease:`in`,blade:[-14,-90,0],pose:{px:0,py:-2,pz:1,hx:28,hy:0,hz:0,wx:14,wy:0,wz:0,cx:12,cy:0,cz:0,nx:-40,ny:0,nz:0,gx:-.6,gy:.2,gz:4.8,two:1,re:74,le:60,wo:.5,bo:.2}},{t:.14,ease:`out`,blade:[16,-90,0],pose:{py:-4.6,pz:1.2,hx:40,wx:16,cx:11,nx:-50,gy:1.8,gz:4.3,wo:.2,bo:0}},{t:.54,ease:`out3`,blade:[15,-90,0],pose:{py:-4.2,hx:36,wo:0}},{t:.82,ease:`inout`,blade:[-78,0,8],pose:td},{t:1.05,pose:$u}],{feet:[{t:.02,ease:`linear`,pose:{lf:1,rf:1}},{t:.08,ease:`in`,pose:{lx:3,ly:0,lz:2.6,lw:24,lp:0,rx:-3,ry:0,rz:-2,rw:-30,rp:0}},{t:.09,ease:`linear`,pose:{lf:0,rf:0}},{t:.5,pose:{rp:18}}],aloft:[{t:.12,ease:`in`,pose:{lx:2.2,ly:.2,lz:1.8,lp:10,rx:-2.2,ry:.6,rz:-2,rp:40}},{t:1.05,pose:Qu}]},.03),new Vu(`carve`,[{t:.08,ease:`out`,blade:[-104,24,6],pose:{px:-.4,py:-2.6,pz:-.2,hx:16,hy:-32,hz:-18,wx:8,wy:-14,wz:-7,cx:6,cy:-18,cz:-5,nx:-20,ny:54,nz:18,gx:-4.1,gy:-2.6,gz:1.8,two:0,re:44,af:36,ao:44,at:0,ae:44,wo:.9,bo:1}},{t:.17,ease:`in`,blade:[0,24,2],pose:{px:0,py:-2.4,pz:.8,hx:12,hy:10,hz:-16,wx:4,wy:10,wz:-6,cx:0,cy:14,cz:-4,nx:-10,ny:-22,nz:14,gx:-1,gy:-1.2,gz:5,af:-20,ao:56,ae:30}},{t:.26,ease:`out`,blade:[104,28,-4],pose:{py:-1.8,pz:.8,hx:4,hy:44,hz:-10,wx:0,wy:20,wz:-3,cx:-6,cy:26,cz:0,nx:0,ny:-66,nz:8,gx:2,gy:1.6,gz:3.6,af:-44,ao:62,ae:22,bo:.5}},{t:.48,ease:`out3`,blade:[134,28,-6],pose:{py:-1.5,hy:48,gx:2.4,gy:1.6,gz:2.6,wo:.5,bo:0}},{t:.72,ease:`inout`,blade:[0,-10,14],pose:ed},{t:1,pose:$u}],{feet:[{t:.03,ease:`linear`,pose:{rf:1,lf:1}},{t:.1,ease:`out`,pose:{lx:3.4,ly:.05,lz:1.8,lw:34,lp:0,rx:-2.4,ry:.9,rz:-3.4,rw:-20,rp:40}},{t:.24,ease:`linear`,pose:{lx:3,lz:2.6,lw:40,rx:-3.4,ry:.5,rz:-2.6,rp:34}},{t:.27,ease:`linear`,pose:{ly:0,ry:0,rp:20}},{t:.28,ease:`linear`,pose:{rf:0,lf:0}},{t:.46,pose:{}}],aloft:[{t:.08,ease:`out`,pose:{lx:2.8,ly:3,lz:1.4,lw:20,lp:6,rx:-2.6,ry:1.6,rz:-3.4,rw:-20,rp:56}},{t:.2,ease:`inout`,pose:{lx:2.6,ly:1.6,lz:.6,lp:26,rx:-3.6,ry:1,rz:-2.6,rp:60}},{t:1,pose:Qu}]},.045),new Vu(`skim`,[{t:.08,ease:`out`,blade:[-108,-16,0],pose:{px:.3,py:-3.4,pz:-.4,hx:24,hy:-30,hz:18,wx:10,wy:-14,wz:7,cx:8,cy:-18,cz:5,nx:-34,ny:54,nz:-18,gx:-4.6,gy:.4,gz:1.6,two:0,re:60,af:24,ao:60,at:0,ae:34,wo:.9,bo:1}},{t:.17,ease:`in`,blade:[0,-16,2],pose:{px:0,py:-3.6,pz:.8,hx:30,hy:12,hz:16,wx:12,wy:10,wz:6,cx:8,cy:14,cz:5,nx:-42,ny:-26,nz:-14,gx:-.8,gy:.2,gz:5.2,af:-30,ao:70,ae:20}},{t:.26,ease:`out`,blade:[106,-4,2],pose:{py:-3.2,pz:1,hx:26,hy:46,hz:12,wx:8,wy:20,cx:6,cy:26,nx:-32,ny:-76,gx:2,gy:-.8,gz:3.8,af:-50,ao:72,ae:16,bo:.5}},{t:.48,ease:`out3`,blade:[134,2,0],pose:{py:-2.7,hx:22,hy:50,gx:2.4,gz:2.8,wo:.5,bo:0}},{t:.72,ease:`inout`,blade:[0,-10,14],pose:ed},{t:1,pose:$u}],{feet:[{t:.03,ease:`linear`,pose:{rf:1,lf:1}},{t:.1,ease:`out`,pose:{lx:1.8,ly:.5,lz:-2.6,lw:30,lp:36,rx:-4.4,ry:.05,rz:2,rw:-30,rp:0}},{t:.24,ease:`linear`,pose:{lx:2.2,lz:-3,rx:-4,rz:2.6,rw:-10}},{t:.27,ease:`linear`,pose:{ly:0,ry:0,lp:30}},{t:.28,ease:`linear`,pose:{rf:0,lf:0}},{t:.46,pose:{}}],aloft:[{t:.08,ease:`out`,pose:{lx:2.4,ly:3.4,lz:-3.2,lw:20,lp:66,rx:-3.4,ry:3.4,rz:2,rw:-20,rp:0}},{t:.2,ease:`inout`,pose:{lx:2,ly:3,lz:-3.8,lp:72,rx:-4,ry:2.6,rz:2.6,rp:6}},{t:1,pose:Qu}]},.045),new Vu(`pierce`,[{t:.09,ease:`out`,blade:[-6,0,2],pose:{px:0,py:-1.8,pz:-.8,hx:30,hy:-30,hz:4,wx:8,wy:-12,wz:2,cx:4,cy:-16,cz:0,nx:-34,ny:54,nz:-4,gx:-5,gy:-1.2,gz:.4,two:0,re:60,af:60,ao:40,at:0,ae:20,wo:1,bo:1}},{t:.17,ease:`in`,blade:[0,0,1],pose:{py:-2,pz:1.6,hx:40,hy:24,hz:-4,wx:8,wy:14,wz:-2,cx:2,cy:22,nx:-40,ny:-52,nz:4,gx:-2.9,gy:1.6,gz:5.6,af:-50,ao:56,ae:14}},{t:.32,ease:`out`,blade:[0,0,1],pose:{pz:1.8,hy:28,cy:24,ny:-58,gz:5.7,bo:.8}},{t:.42,blade:[-14,0,4],pose:{py:-2.4,hx:28,bo:.2}},{t:.64,ease:`out3`,blade:[-46,0,6],pose:{py:-1.8,pz:.4,hx:14,hy:6,hz:0,wy:2,wz:0,cy:4,nx:-14,ny:-6,nz:0,gx:-3.6,gy:-1.6,gz:2.8,wo:.5,bo:0}},{t:1,pose:$u}],{feet:[{t:.02,ease:`linear`,pose:{lf:1,rf:1}},{t:.09,ease:`out`,pose:{lx:1.5,ly:1.6,lz:-2.4,lw:4,lp:50,rx:-1.6,ry:2.6,rz:-1.6,rw:-8,rp:44}},{t:.17,ease:`in`,pose:{lx:1.6,ly:1.5,lz:-5.4,lp:72,rx:-1.8,ry:.4,rz:4.2,rp:-4}},{t:.31,ease:`linear`,pose:{ly:1,lz:-5,lp:60,ry:.1,rz:4.6}},{t:.35,ease:`in`,pose:{ly:0,lz:-3.6,lp:34,ry:0,rp:0}},{t:.36,ease:`linear`,pose:{lf:0,rf:0}},{t:.56,pose:{}}],aloft:[{t:.09,ease:`out`,pose:{lx:1.3,ly:2.6,lz:-3.2,lp:66,rx:-1.4,ry:4.4,rz:-1,rp:40}},{t:.17,ease:`in`,pose:{lx:1.2,ly:3.2,lz:-6,lp:82,rx:-1.4,ry:5,rz:1.8,rp:20}},{t:.34,ease:`linear`,pose:{ly:3,lz:-5.8,ry:4.6,rz:1.4}},{t:1,pose:Qu}]},.03),{...mu},{...mu};let pd={...mu,py:-.2,hx:7,wx:3,cx:3,nx:-8,gx:-4.2,gy:-3.2,gz:.2,az:-138,el:-28,af:8,ao:44,at:0,ae:40,re:60,lx:1.6,ly:1.5,lz:1.3,lw:8,lp:16,rx:-1.7,ry:2.8,rz:-1.6,rw:-16,rp:40,wo:1,bo:.4,air:1};({...pd}),{...pd},{...mu},new _u(`kick`,[{t:.07,ease:`out`,pose:{...pd,py:-.6,pz:-.4,hx:-6,hy:26,wx:-4,cx:-4,nx:2,ry:5.4,rz:1.8,rp:8,rx:-1.2,lz:-1.6,ly:.8,lp:40,bo:.8}},{t:.15,ease:`in`,pose:{hx:-26,hy:-16,wx:-10,cx:-8,nx:22,pz:.9,rx:-.6,ry:7.2,rz:6.6,rp:-62,rw:0,af:-30,ao:62,gx:-4.6,gz:-.8,bo:1}},{t:.26,ease:`out`,pose:{hx:-30,ry:7.4,rz:6.9}},{t:.62,ease:`inout`,pose:{...pd}}],.02),new _u(`shaken`,[{t:.1,ease:`out`,pose:{py:-1.4,pz:-1.2,hx:-18,hy:-14,wx:-12,wy:-8,cx:-14,cy:-10,nx:20,ny:12,gx:-4.8,gy:-2.4,gz:-.6,az:-120,el:8,two:0,af:34,ao:72,ae:24,lx:2.1,lz:2.4,rx:-2.1,rz:-3,wo:.9,bo:0}},{t:.4,ease:`out`,pose:{py:-3.2,pz:-.2,hx:24,hy:-6,wx:14,wy:0,cx:18,cy:0,nx:12,ny:0,gx:-4.2,gy:-4.6,gz:.8,az:-104,el:-30,af:8,ao:18,ae:14,wo:.1}},{t:.95,ease:`inout`,pose:{py:-3.4,hx:27,cx:21,nx:16}},{t:1.35,pose:{...pu}}],.02),{...mu},new _u(`flash`,[{t:.05,ease:`out`,pose:{...mu,py:-2.6,pz:-.4,hx:24,hy:30,wx:10,wy:14,cx:8,cy:22,nx:-30,ny:-62,gx:1.4,gy:-2.7,gz:1.4,az:152,el:-4,ro:-90,two:.85,re:40,le:56,lx:1.9,lz:-2.6,rx:-1.8,rz:2.8,lw:38,rw:-4,wo:.55,bo:.35,py:-2.9,hx:30,wo:1,bo:1,air:1,ry:.2,ly:.3,lp:22}},{t:.13,ease:`in`,pose:{py:-2.5,hx:30,hy:-4,wx:8,wy:-8,cx:4,cy:-10,nx:-28,ny:20,gx:-.8,gy:-1.6,gz:5,az:0,el:-2,ro:-90,two:0,af:-30,ao:40,ae:20}},{t:.2,ease:`out`,pose:{py:-2.7,hx:26,hy:-32,wx:6,wy:-20,cx:2,cy:-24,nx:-22,ny:60,gx:-4.2,gy:-1.4,gz:2.2,az:-118,el:-6,af:20,ao:76,ae:14,lx:2,lz:3.4,lp:0,ly:0,rx:-1.8,rz:-3.4,rp:26}},{t:.34,ease:`out`,pose:{air:0,rp:0,bo:.2}},{t:.85,ease:`out3`,pose:{az:-128,el:-9,py:-2.5,wo:.7,bo:0}},{t:1.35,pose:{...pu}}],.02),new _u(`kneel`,[{t:.12,ease:`out`,pose:{py:-1.4,pz:-1.2,hx:-20,wx:-12,cx:-16,nx:20,gx:-4.6,gy:-1.6,gz:.4,az:-110,el:30,af:40,ao:70,ae:20,wo:.8}},{t:.8,ease:`in`,pose:{py:-4.9,pz:.3,hx:20,hy:-6,wx:12,wy:0,cx:14,cy:0,nx:-4,ny:0,gx:-1.6,gy:-2,gz:4.4,az:0,el:-72,ro:0,two:1,re:40,le:40,lx:3.05,lz:3.2,lw:38,rx:-1.7,rz:-2.6,rp:34,wo:0}},{t:1,ease:`out`,pose:{py:-5.1,hx:24,cx:18,nx:14}},{t:2.4,ease:`inout`,pose:{nx:24,cx:22}}],.02);let md={name:`rise`,forms:[nd,rd,id],lunge:[.13,.36,7.5],hit:[.225,.36],chain:.42,done:1.05,loose:.38,power:1},hd={name:`sweep`,forms:[ad,od,sd,ud],lunge:[.16,.38,8],hit:[.255,.385],chain:.46,done:1.1,loose:.43,power:1.25},gd={name:`crash`,forms:[dd,fd],lunge:[.2,.6,10],hit:[.55,.66],chain:.98,done:1.5,loose:.98,power:2.1},_d={...hd,forms:[cd,ld,sd]},vd={dawn:[md,hd,gd],mute:[_d,gd],after:[md,hd,md,hd,gd]};Object.fromEntries(Object.entries({gun:`arms`,pod:`shoulders`,cannon:`back`}).map(([e,t])=>[t,e])),vd.dawn,vd.mute,vd.after;function yd(e,t,n,r,i,a,o=5){let s=e.sub(t,n),c=Math.max(r,i),l=.05+.08*Math.min(r,i);s.shell({closed:!0,thick:l,paint:B.under,back:z.pit,bevel:.02,bend:14,plain:!0,stations:[{y:-.26,ring:N(r*1.06,i*1.06,o,14)},{y:.2,ring:N(r,i,o,14)}],hem:{width:[0,0,.08,0],height:.03,paint:B.rim}}),s.shell({closed:!0,plain:!0,bevel:0,paint:z.hot,bend:20,stations:[{y:-.06,ring:N(r*.9,i*.9,o,12)},{y:0,ring:N(r*.9,i*.9,o,12)}]});for(let e=0;e<a;e++){let t=(e+.5)/a*2-1,n=t*(c-.06),l=1.9*(1-Math.abs(t)**o)**(1/o);s.box(r>i?[.08,.1,i*l]:[r*l,.1,.08],r>i?[n,-.19,0]:[0,-.19,n],B.iron,{bevel:.015})}}let bd=()=>U(e=>{eo(e,[-.16,.16,0],.86,[0,0,90]),W(e,[[-.3,.16,0],[.7,.3,0],[1.6,.6,0]],[[1.3,1.2],[1.7,1],[1.2,.9]],B.frame,[0,1,0],{pow:4});for(let t of[1,-1])W(e,[[.73,.26,t*.6],[.73,.28,t*1.2]],[[1.24,.66],[1.1,.46]],B.under,[0,1,0],{pow:4}),yd(e,[.73,.28,t*1.26],[t*-90,0,0],.5,.18,4);let t=(t,n,r,i)=>ri(e,t,()=>[[-n,-.62],[-n*.96,-.2,.06],[-n*.5,.1,.07],[n*.5,.1,.07],[n*.96,-.2,.06],[n,-.62]],r,e=>[[-.6,1,0],[0,1,0],[.5,1,0],[.8,1,0]][e],{thick:.2,back:z.pit,bend:9,bevel:.055,plain:!0,hi:i});t([[.1,1.22,0],[.7,1.28,0],[1.3,1.1,0],[1.72,.78,0]],1.2,B.under,Ra(1,4,.1,[2]));let n=t([[-.42,.94,0],[.06,1.38,0],[.72,1.44,0],[1.16,1.3,0]],1.34,B.hull,G(1,[0,.1],[.16,0],[.28,.12],[.5,.02],[.64,.14],[.82,0],[1,.12]));for(let t of[.36,.64])Ka(e.onto(n.stand(t,.62)),.14,Ji);let r=e.sub([1.62,.62,0],[-6,90,0]),i=Ba(r,{R:1.84,r:.56,from:-118,to:104,count:15,dish:.3,thick:.22,tall:.34,lost:[3,8],paint:B.hull,edge:B.rim,rip:[[[0,.02],[.26,0],[.36,.08],[.56,.03],[.7,.12],[1,.06]],[[0,0],[.22,.06],[.34,0],[.5,.12],[.66,.06],[.82,.16],[1,.1]]]});for(let[t,n]of[[.42,.24],[.42,.34],[.42,.44],[.62,.3],[.62,.4]])Ka(e.onto(i.stand(t,n)),.13,Ji);for(let[t,n,r]of[[.5,.72,.62],[.42,.77,.4]])e.onto(i.hang(t,n,0)).box([r,.05,.04],[0,0,0],z.pit,{rot:[0,0,38],bevel:.01});r.lathe([0,0,.12],[[.5,-.2],[.72,-.2],[.76,.08],[.66,.16],[.5,.16],[.5,-.2],[0,-.2]],B.under,{rot:[90,0,0],seg:24,paints:{2:B.rim,4:z.pit,5:z.pit}}),yd(e,[1.84,.73,0],[0,0,94],.44,.44,4,2.2);for(let[t,n]of[-.5,-.96].entries())La(e,[.62,n,0],[160-t*8,20+t*8],1.28-t*.14,1.3-t*.16,()=>Qa(.42,.14,.2),t?B.frame:B.under,{n:6,thick:.13,back:z.pit,plain:!0,bend:12})}),xd=()=>U(e=>{ci(e,[0,0,0],.58,1.72,Yi,{studs:6,barrel:.4}),W(e,[[0,-.3,0],[0,-.9,0],[0,-2.88,0]],[[.86,.96],[.94,1],[.9,.96]],B.frame,[0,0,1],{pow:3,n:12}),eo(e,[0,-.72,0],.76),e.lathe([0,0,0],[[.5,-2.3],[.62,-2.16],[.62,-1.3],[.5,-1.16]],z.fire,{seg:18});for(let[t,n]of[-2.24,-1.73,-1.22].entries())$a(e,n,.62,.16,t===1?B.iron:B.under);ui(e,[-.7,-.92,.18],[-.74,-2.66,.14],.24,Yi,.6);for(let t of[-.36,.62])e.tube([[-.56,-.86,t],[-.62,-2.66,t*1.1]],.08,B.rod,{steps:1,seg:9});mi(e,[0,-2.72,0],.88,.3,Yi,{rollers:12,studs:8}),e.lathe([0,-2.72,0],[[.62,.13],[.62,-.13]],B.iron,{seg:32});let t=e=>M(-62,206,e,e*.98,{n:9}),n=e.shell({thick:.17,paint:B.hull,back:z.pit,bevel:.05,bend:9,plain:!0,stations:[{y:-2.98,ring:t(1.2)},{y:-2.5,ring:t(1.02)},{y:-1.7,ring:t(.92)},{y:-1,ring:t(.84)}],marks:[{s:[.36,.56],t:[.34,.74],depth:`open`,corner:.07,paint:B.rim}],lo:G(0,[0,.12],[.1,.02],[.24,0],[.3,.13],[.38,.02],[.6,0],[.66,.07],[.74,.22],[.82,.1],[.92,.16],[1,.3]),hi:G(1,[0,.1],[.14,0],[.3,.06],[.44,0],[.7,.02],[.84,.2],[1,.12])});for(let[t,n]of[[42,4],[59,-5],[76,3]])e.sub([0,-1.94,0],[0,t,0]).box([.12,1,.16],[0,-.02,.92],B.iron,{rot:[-6,0,n],bevel:.025});let r=e=>M(-50,20,e,e*.98,{n:5}),i=e.shell({thick:.12,paint:B.under,back:z.pit,bevel:.04,bend:10,plain:!0,stations:[{y:-2.44,ring:r(1.1)},{y:-1.7,ring:r(1.02)},{y:-1.2,ring:r(.96)}],hi:Ra(1,3,.14,[1])});for(let[t,n]of[[.16,.16],[.84,.16],[.16,.7],[.84,.7]])Ka(e.onto(i.stand(t,n)),.085,Ji);Ja(e,n,[[.72,.8],[.72,.68],[.72,.56]],.075,B.rim),za(e,[0,0,0],[0,-90,0],{R:1.12,r:.6,thick:.38,count:11,from:-142,to:-24,lost:[2],tall:.24,paint:B.under,edge:B.rim})}),Sd=()=>U(e=>{ci(e,[0,0,0],.64,1.9,Yi,{barrel:.3,studs:6}),za(e,[0,0,.02],[0,-90,0],{R:1.38,r:.8,thick:.56,count:13,from:8,to:128,tall:.3,lost:[1],paint:B.under,edge:B.rim}),W(e,[[0,-.4,0],[0,-1.3,-.08],[0,-2.8,-.12],[0,-4.3,0]],[[.94,.96],[.86,.9],[.72,.76],[.9,.9]],B.frame,[0,0,1],{pow:3.2,n:12}),eo(e,[0,-.94,-.04],.84),Ja(e,e.shell({thick:.18,paint:B.under,back:z.pit,bevel:.05,bend:9,plain:!0,stations:[{y:-4.5,ring:Wa(1.2,1.5,.1)},{y:-4,ring:Wa(1.12,1.24,.04)},{y:-3.5,ring:Wa(1.06,1.06,0)}],lo:G(0,[0,.3],[.14,.12],[.3,.2],[.36,0],[.62,0],[.7,.16],[.86,.08],[1,.3])}),[[.34,.24],[.66,.24]],.075,B.rim),Ga(e,{top:-.96,low:-4.02,hull:B.hull,under:B.under,stud:Ji,lost:[1]}),za(e,[0,-2.72,-.16],[-90,0,0],{R:1.52,r:1.04,thick:.34,count:17,from:-122,to:122,tall:.24,lost:[2,3,9],paint:B.under,edge:B.rim});for(let t of[-1,1])W(e,[[t*.3,-2.74,-.2],[t*1.18,-2.74,-.4]],[[.4,.3],[.34,.26]],B.frame,[0,1,0],{pow:4,n:8});for(let t of[-.46,.46])ui(e,[t*1.5,-1.12,-.4],[t*1.7,-2.6,-.5],.17,Yi),e.lathe([t,-3,-1.02],[[.34,-.2],[.42,-.1],[.42,.3],[.3,.44],[0,.44]],B.under,{rot:[36,0,0],seg:16,paints:{1:B.rim}}),yd(e,[t,-3.08,-1.08],[36,0,0],.36,.36,4,2.2),pi(e,[[t,-2.7,-.84],[t*1.1,-2.3,-1],[t,-1.7,-.86],[t*.7,-1.2,-.5]],.13,Yi,{steps:14})}),Cd=new L(new j,[.95,2.5,-1.9],[-34,0,-38]),wd=()=>U(e=>{let t=e.sub(Cd.back([0,0,0]),Cd.undo([0,0,0]));e.lathe([.2,.1,0],[[0,-.62],[.42,-.62],[.5,-.52],[.5,.52],[.42,.62],[0,.62]],B.iron,{rot:[0,0,90],seg:18});let n=e.sub([.62,0,-.05]);W(n,[[-.1,0,0],[0,.5,0],[0,1,0]],[[.9,.9],[1.1,1.1],[1.3,1.3]],B.frame,[0,0,1],{pow:2.4}),eo(n,[0,.64,0],.84),n.lathe([0,0,0],[[.7,1.2],[.74,1.3],[.7,3.9],[.6,4],[0,3.96]],z.fire,{seg:18,paints:{3:z.pit}});let r=Ha(n,[[.86,.78],[1.24,1.04],[3.5,.98]],B.hull,{n:11,thick:.15,marks:[{s:[.685,.8],t:[.3,.72],depth:`open`,corner:.05,paint:B.rim}]});Ha(n,[[3.5,.92],[4.4,.76],[5.02,.82]],B.under,{n:11,thick:.15,hi:G(1,[0,.06],[.18,0],[.2,.16],[.36,.2],[.38,.04],[.54,.08],[.56,.3],[.72,.26],[.74,.1],[.9,.14],[.92,.02],[1,.06])});for(let e of[74,96,118])n.box([.09,1.4,.13],[Math.sin(e*I)*.96,2.42,Math.cos(e*I)*.96],B.iron,{rot:[0,e,0],bevel:.02});$a(n,1.24,1.02,.24,B.rim),Ua(n,3.5,.98,.16,11,B.iron,Ji),Ja(n,r,[[.9,.3],[.9,.38],[.9,.46]],.075,B.rim);for(let[t,n]of[[2.2,.44],[4.1,.35]])e.lathe([.62,t,-.78],[[n*1.1,.16],[n*1.3,.06],[n*1.3,-.1],[n*1.05,-.16]].map(([e,t])=>[e,-t]),B.under,{rot:[80,0,0],seg:18,paints:{1:B.rim}}),yd(e,[.62,t,-.84],[80,0,0],n,n,4,2.2);let i=t.sub([.98,2.9,-3.5],[-14,0,0]);W(i,[[-.3,-.7,.9],[-.06,-.3,.3],[0,.4,0]],[[1,.9],[1.1,1],[1.2,1.2]],B.frame,[0,0,-1],{pow:2.6}),Ha(i,[[.1,.88],[1.5,.76]],B.hull,{n:9}),Ha(i,[[1.5,.7],[3.4,.62]],B.under,{n:9,marks:[{s:[.018,.093],t:[.14,.84],depth:`open`,corner:.03,paint:B.rim}]}),Ha(i,[[3.4,.6],[4.6,.62],[5.5,.76]],B.under,{n:9,hi:G(1,[0,.3],[.055,.28],[.06,.16],[.165,.2],[.17,.04],[.275,0],[.28,.14],[.385,.18],[.39,.42],[.5,.46],[.505,.26],[.61,.3],[.615,.08],[.72,.04],[.725,.2],[.94,.26],[.945,.34],[1,.3])}),i.lathe([0,0,0],[[.44,1.7],[.48,1.8],[.48,3.1],[.44,3.2]],z.fire,{seg:14}),i.lathe([0,0,0],[[.5,4],[0,4.02]],z.hot,{seg:14}),Ia(i.sub([0,1.5,0],[0,200,0]),[[0,.24,.68],[0,.6,.82],[.02,1,1.1],[.05,1.28,1.46]],[[.4,.12],[.42,.12],[.38,.12],[.18,.08]],B.under,[0,.3,1],{side:.6}),Ua(i,1.5,.76,.15,9,B.iron,Ji),Ua(i,3.4,.63,.14,9,B.iron,Ji),za(i,[0,4.42,0],[-90,0,0],{R:.96,r:.54,thick:.28,count:13,from:-80,to:214,tall:.2,lost:[1,6,7],paint:B.under,edge:B.rim}),eo(i,[0,.24,0],.86);let a=t.sub([0,3.9,-4.4],[-5,0,0]);za(a,[0,0,0],[0,0,0],{R:4.24,r:3.2,thick:.42,count:26,from:12,to:82,tall:.44,lost:[2],paint:B.hull,edge:B.rim});for(let[e,t,n]of[[36,3.36,.62],[64,1.3,.76]]){let[r,o]=[Math.sin(e*I)*3.5,Math.cos(e*I)*3.5],[s,,c]=i.back(a.at([r,o,-.5])),[l,u]=[s/Math.hypot(s,c),c/Math.hypot(s,c)];i.toward([l*(n-.12),t,u*(n-.12)],[l*2,t,u*2]).lathe([0,0,0],[[.32,0],[.32,.16],[.26,.22],[.2,.34],[0,.34]],B.iron,{seg:14,paints:{1:B.rim}});let d=a.back(i.at([l*n,t,u*n])),f=a.back(i.at([l*(n+.5),t+.14,u*(n+.5)])),p=[r,o,-.24];Ia(a,[d,f,[(f[0]+p[0])/2,(f[1]+p[1])/2,(f[2]+p[2])/2-.1],p],[[.36,.34],[.32,.3],[.3,.26],[.36,.24]],B.iron,[0,0,-1]),a.box([.62,.5,.12],[r,o,-.24],P.ivory,{rot:[0,0,-e],bevel:.03}),si(a.sub([r,o,-.3],[-90,0,0]),[0,0,0],.2,4,.06,P.trim)}}),Td=()=>U(e=>{e.lathe([0,0,0],[[0,-2.4],[.2,-2.4],[.2,2.1],[0,2.1]],P.dark,{seg:14});for(let t=0;t<9;t++)e.lathe([0,-1.86+t*.41,0],[[.2,-.17],[.265,-.12],[.265,.12],[.2,.17]],t%4==0?P.trim:P.dark,{seg:10});za(e,[0,-2.3,0],[-90,0,0],{R:.6,r:.18,thick:.26,count:9,from:-150,to:150,tall:.12,lost:[3],paint:B.under,edge:B.rim}),e.lathe([0,-2.5,0],[[0,-.56],[.2,-.46],[.34,-.2],[.34,.04],[.24,.14]],B.under,{seg:14,paints:{2:B.rim}}),eo(e,[0,2.24,0],.5),e.lathe([0,0,0],[[0,1.97],[.36,1.97],[.4,2.9],[.32,3.4],[.34,6.6],[.44,10.6],[.44,14.2],[0,14.2]],B.iron,{seg:16,paints:{1:B.under}});for(let[t,n]of[[3.6,.52],[6.3,.56],[8.7,.6]])e.lathe([0,t,0],[[.3,-.42],[n*.8,-.34],[n*.86,-.15],[n,-.1],[n,.1],[n*.86,.15],[n*.8,.34],[.3,.42]],B.under,{seg:16,paints:{3:B.rim}});for(let t of[-1,1])Ia(e,[[t*.42,8.9,0],[t*.54,9.8,0],[t*.86,10.8,0],[t*1,11.6,0]],[[.3,.2],[.42,.28],[.58,.32],[.66,.32]],B.under,[t,0,0]);pi(e,[[.4,8.6,-.2],[.66,9.8,-.62],[.62,10.9,-1.1],[.46,11.7,-1.06]],.12,Yi,{steps:14});let t=e.sub([0,12.8,0]),n=e=>N(e,e*.92,3.6,16);t.lathe([0,0,0],[[.92,-.8],[1,-.7],[1,.56],[.92,.64]],z.fire,{rot:[90,0,0],seg:18}),Ja(e,t.shell({closed:!0,thick:.23,paint:B.hull,back:z.pit,rot:[90,0,0],bend:11,bevel:.055,plain:!0,stations:[{y:-1.16,ring:n(.94)},{y:-.9,ring:n(1.18)},{y:.18,ring:n(1.34)},{y:.86,ring:n(1.5)}],marks:[.125,.375,.625,.875].map(e=>({s:[e-.032,e+.032],t:[.3,.72],depth:`open`,corner:.07,paint:B.rim}))}),[[.21,.5],[.25,.5],[.29,.5]],.085,B.rim);for(let[e,r,i]of[[-.62,1.3,.3],[.76,1.57,.32]])t.shell({closed:!0,plain:!0,paint:B.rim,rot:[90,0,0],bend:12,bevel:.045,stations:[{y:e-i/2,ring:n(r)},{y:e+i/2,ring:n(r+.03)}]});let r=[1,1.03,.97,1.02,.96,1,1.04,.99,1,.95,1.02,1,1.03,.98,1.01,.97],i=(e,t=1)=>n(e).map(([e,n],i)=>{let a=i===10||i===11?t:1;return[e*r[i]*a,n*r[(i+5)%16]*a,.045]});t.shell({closed:!0,plain:!0,paint:B.hull,rot:[90,0,0],bend:60,bevel:.09,caps:[!0,!1],stations:[{y:.9,ring:i(1.5)},{y:1.12,ring:i(1.74),crease:.05},{y:1.82,ring:i(1.78,.9),crease:.07},{y:2.08,ring:i(1.52,.82)}]}),t.shell({closed:!0,plain:!0,paint:B.under,rot:[90,0,0],bend:60,bevel:.04,caps:[!1,B.under],stations:[{y:1.98,ring:i(1.56,.82)},{y:2.1,ring:i(1.42,.82)}]}),qa(t.sub([0,0,2.04]),1.28,B,[3,7]),za(t,[0,0,-1],[0,0,0],{R:1.5,r:.7,thick:.26,count:16,from:-150,to:150,tall:.22,lost:[2,7,8],paint:B.under,edge:B.rim});for(let[e,n,r,i]of[[0,0,.5,.74],[.68,.36,.22,.58],[-.66,.42,.22,.44],[.12,-.78,.2,.5]])t.lathe([e,n,-1.08],[[r*1.2,0],[r*1.2,.14],[r,.2],[r*.96,i-.2],[r*1.18,i-.15],[r*1.18,i],[r*.84,i],[r*.76,i-.26],[0,i-.28]],B.iron,{rot:[-90,0,0],seg:16,paints:{0:B.under,1:B.under,4:B.rim,5:B.rim,6:z.pit,7:z.fire}});e.lathe([0,14.1,0],[[.6,-.24],[.7,-.16],[.7,.1],[.58,.18],[.42,.2],[.38,.44],[0,.48]],B.under,{seg:16,paints:{1:B.rim}}),si(e,[0,14.27,0],.55,6,.065,B.rim)}),Ed={at:[.72,-1.24,-.98],rot:[26,0,0]};function Dd(e){let t=e.sub(Ed.at,Ed.rot);Ha(t,[[-.86,.94],[-.4,.78],[.2,.66],[.74,.66],[1.06,.48]],B.hull,{n:10,bend:11,thick:.16,lo:G(0,[0,0],[.13,0],[.14,.1],[.29,.12],[.3,.01],[.5,0],[.51,.06],[.68,.08],[.7,.18],[.8,.15],[.81,0],[1,0])}),$a(t,.02,.66,.2,B.rim),$a(t,.72,.64,.2,B.under),t.lathe([0,0,0],[[0,-.02],[.5,-.04],[.52,-.2],[.7,-.34]],z.fire,{seg:18,paints:{2:z.hot}}),t.lathe([0,0,0],[[0,-.56],[.14,-.5],[.3,-.24],[.26,-.08],[.16,.04]],B.iron,{seg:14,paints:{1:B.rim}});for(let e of[40,130,220,310])t.sub([0,0,0],[0,e,0]).box([.12,.2,.46],[0,-.3,.42],B.iron,{bevel:.02})}let Od=()=>{let e=U(e=>{W(e,[[0,0,-.08],[0,0,-.5],[0,0,-1]],[[1.9,1.8],[1.5,1.4],[1.3,1.2]],B.frame,[0,1,0],{pow:3.4}),eo(e,[0,.02,-.34],.94,[90,0,0]);let t=e.sub([0,0,-1.52],[0,180,0]);t.lathe([0,0,0],[[.56,-.7],[.66,-.56],[.66,.5],[.5,.66]],z.fire,{seg:20});let n=Ha(t,[[-1.06,.52],[-.66,.92],[.42,.9]],B.hull,{n:11,bend:11,thick:.15,marks:[{s:[.41,.59],t:[.38,.82],depth:`open`,corner:.06,paint:B.rim}]});Ha(t,[[.42,.84],[.96,.56],[1.34,.54]],B.under,{n:11,thick:.14,hi:G(1,[0,.04],[.16,0],[.18,.16],[.36,.2],[.38,.02],[.62,.06],[.64,.26],[.8,.2],[.82,0],[1,.04])});for(let[e,n]of[[-24,0],[-2,-6],[20,0]])t.box([.13,.98,.15],[Math.sin(e*I)*.86,-.1,Math.cos(e*I)*.86],B.iron,{rot:[0,e,n],bevel:.03});$a(t,-.64,.92,.22,B.iron),$a(t,.44,.9,.24,B.rim),Ja(t,n,[[.66,.36],[.66,.44],[.66,.52]],.075,B.rim),t.lathe([0,0,0],[[.4,1.1],[0,1.12]],z.hot,{seg:14}),t.lathe([0,0,0],[[0,-1.42],[.24,-1.4],[.34,-1.22],[.34,-1.06],[.5,-1]],B.under,{seg:14,paints:{0:z.hot,2:B.rim}}),za(e,[0,-.12,-1.06],[0,0,0],{R:1.66,r:1.02,thick:.4,count:15,from:-112,to:98,tall:.3,lost:[2,7],paint:B.under,edge:B.rim});for(let t of[1,-1])W(e,[[t*.34,.36,-1.1],[t*.72,.28,-.98],[t*.74,-.1,-.62]],[[.56,.6],[.66,.66],[.78,.78]],B.frame,[0,0,-1],{pow:2.4}),ui(e,[t*.5,.5,-1.86],[t*.74,-.72,-1.5],.13,Yi),pi(e,[[t*.5,-.86,-1.9],[t*.86,-.5,-2.06],[t*1.02,.1,-1.7],[t*.8,.5,-1.36]],.12,Yi,{steps:16}),W(e,[[t*.8,-.3,-.5],[t*1.3,-.46,-.58]],[[.44,.44],[.46,.5]],B.iron,[0,1,0],{pow:3})}),t=U(Dd);return e.append(t).append(U(Dd).mirrored())},kd=new L(new j,[.85,-.5,-.6],[24,0,22]),Ad=()=>U(e=>{let t=e.sub(kd.back([0,0,0]),kd.undo([0,0,0]));t.lathe([.85,-.5,-.6],[[0,0],[.18,0],[.18,.98],[.26,1.02],[.26,1.16],[.16,1.22],[0,1.22]],B.iron,{rot:[0,0,-90],seg:14,paints:{3:P.ivory,4:P.trim}});let n=t.sub(Ed.at,Ed.rot);Ia(n,[[1.02,.9,.06],[1.12,.3,.02],[1.2,-.44,0]],[[.4,.26],[.44,.3],[.32,.24]],B.iron,[1,0,0]);let r=(e,t,n)=>M(e,t,n,n,{n:7});n.shell({thick:.12,paint:B.under,back:z.pit,bevel:.035,bend:11,plain:!0,stations:[{y:-.72,ring:r(28,152,1.02)},{y:.36,ring:r(34,146,.94)}]}),Ja(e,n.shell({thick:.17,paint:B.hull,back:z.pit,bevel:.05,bend:10,plain:!0,stations:[{y:-1.62,ring:r(24,158,1.52)},{y:-1,ring:r(22,160,1.2)},{y:-.3,ring:r(26,156,1.08)}],lo:G(0,[0,.3],[.12,.2],[.2,.28],[.34,.04],[.46,.1],[.56,0],[.7,.06],[.8,.26],[.9,.18],[1,.36])}),[[.44,.8],[.5,.8],[.56,.8]],.075,B.rim)}),jd=()=>({pack:Od(),tailL:Ad()}),Md=()=>({core:U(e=>{let t=e.sub(hs.at,hs.lean);t.lathe([0,0,0],[[1.16,-.24],[1.2,-.08],[1.04,0],[.86,-.02],[0,-.06]],B.frame,{rot:[90,0,0],seg:28}),eo(t,[0,0,.02],1.18,[-90,0,0]),za(t,[0,0,.16],[0,0,0],{R:1.42,r:.86,thick:.3,count:16,from:-164,to:118,tall:.24,lost:[3,9],paint:B.hull,edge:B.rim});let n=Kc(t.sub([.1,-.02,.2],[0,0,16]),[[-.84,.12,.1,0,0],[-.66,.44,.34,0,0],[-.2,.72,.52,0,0],[.28,.7,.52,0,0],[.64,.4,.34,0,0],[.76,.12,.1,0,0]],z.flesh,14);Kc(t.sub([-.42,.04,.22],[0,0,-14]),[[-.72,.1,.1,0,0],[-.54,.32,.3,0,0],[-.08,.46,.44,0,0],[.3,.4,.4,0,0],[.56,.12,.12,0,0]],z.clot),Jc(e,n,[[.56,.86],[.62,.6],[.66,.34]],.34,.24,z.flesh),Jc(e,n,[[.4,.4],[.46,.24],[.54,.12]],.3,.2,z.clot),Yc(t,n,[[.44,.88],[.5,.66],[.55,.46],[.6,.18]],.085),Yc(t,n,[[.5,.66],[.44,.54],[.42,.42]],.055),Yc(t,n,[[.66,.84],[.7,.6],[.72,.34]],.07),Yc(t,n,[[.55,.46],[.5,.34],[.49,.24]],.05);for(let[e,n]of[[62,1],[104,1],[-58,1],[-98,.5],[-136,1]]){let[r,i]=[Math.sin(e*I),Math.cos(e*I)],a=(e,t)=>[r*e,i*e-(1-e)*.1,t],o=[a(1.16,.22),a(1.12,.6),a(.78,.86),a(.34,.84)];Ia(t,n<1?[o[0],o[1],a(.96,.78)]:o,n<1?[[.36,.3],[.32,.26],[.24,.2]]:[[.36,.3],[.32,.28],[.24,.22],[.06,.06]],B.hull,e=>[r,i,[.1,.5,1,1][e]]);let s=t.sub(a(1.14,.24),[0,0,-e]);s.box([.5,.34,.26],[0,0,0],B.under,{bevel:.05}),n===1&&si(s.sub([0,0,.13],[90,0,0]),[0,0,0],.17,2,.055,B.rim,90)}Ja(t,La(t,[0,-1,.02],[70,-70],1,.62,()=>Qa(.24,.12),B.under,{n:6,thick:.13,back:z.pit,plain:!0,bend:11}),[[.5,.42],[.5,.5],[.5,.58]],.065,B.rim),Ya(t,[[-1,.62,.36],[-.5,.3,.72],[.1,.36,.76],[.96,.6,.42]],.27,.045,B.rim)})}),Nd=({one:e,pair:t})=>[...e?[e]:[],...t?[t,t.mirrored()]:[]].map(e=>or(e.toGeometry())),Pd={mute:{blade:()=>({one:Td()}),arms:()=>({pair:xd()}),shoulders:()=>({pair:bd()}),legs:()=>({pair:Sd()}),back:()=>({pair:wd()}),jets:()=>{let{pack:e,tailL:t}=jd();return{one:e,pair:t}},core:()=>({one:Md().core})},after:{blade:()=>({one:gc()}),arms:()=>({pair:ic()}),shoulders:()=>({pair:$s()}),legs:()=>({pair:uc()}),back:()=>({pair:hc()}),jets:()=>{let{pack:e,tailL:t}=Fs();return{one:e,pair:t}},core:()=>({one:js().core})}},Fd=e=>Object.fromEntries(yr.map(t=>[t,Nd(Pd[e][t]())]));var Id=/* @__PURE__ */ t({bareArm:()=>Ud,bareBack:()=>Kd,bareCore:()=>Yd,bareFore:()=>Wd,bareJets:()=>qd,bareLeg:()=>Jd,bareShoulder:()=>Gd});let Ld={color:5979056,metal:.2,rough:.5,glow:1},Rd=[[0,.7,1],[.16,.96,1],[.27,.66,1],[.44,.9,1],[.55,.52,1],[.72,.84,1],[.84,.58,1],[1,.76,1]];function zd(e,t,n,r){let i=Rd.map(([e,t])=>[e,r>0?t*r:1+t*r,1]),{hem:a=.07}=n,o=a;return Lo(e,t,{...n,hem:r>0?[o,o,o,0]:[o,o,0,o],...r>0?{hi:i}:{lo:i}})}function Bd(e,t,n,{paint:r=P.iron,hot:i=!1}={}){e.tube(t,n,r,{steps:t.length*2,seg:8});let[a,o]=[t.at(-2),t.at(-1)],s=e.toward(o,[2*o[0]-a[0],2*o[1]-a[1],2*o[2]-a[2]]);s.shell({closed:!0,plain:!0,thick:n*.16,paint:r,back:K,bend:26,bevel:.008,stations:[{y:-n*1.2,ring:N(n*1.03,n*1.03,2,8)},{y:0,ring:N(n*1.16,n*1.16,2,8)},{y:n*1.3,ring:N(n*1.8,n*1.8,2,8)}],hi:[[0,.98,1],[.12,.6,1],[.28,.9,1],[.42,.55,1],[.6,1,1],[.74,.62,1],[.88,.86,1],[1,.98,1]]}),s.lathe([0,-n*.4,0],[[n*1.04,0],[0,0]],i?Ld:P.dark,{seg:8})}function Vd(e,t,n,r,i){let a=Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2]),o=e.toward(t,n);o.shell({closed:!0,plain:!0,paint:i,bend:26,bevel:.015,caps:[!0,Ld],stations:[{y:0,ring:N(r,r,2,8)},{at:[0,a,0],rot:[24,0,0],ring:N(r,r*1.1,2,8)}]}),pc(o,[0,a,0,r*.8,r*.8])}function Hd(e,t,n,r){Bo(e,t.map(([e,t,n,r,i])=>({at:[e,t,n],w:r,d:i})),n,{face:r,caps:[!0,P.iron]})}function Ud(){let e=new j,t=new L(e,[0,0,0]);return Jo(t,[0,0,0],.44,1.1),t.shell({closed:!0,plain:!0,paint:P.iron,bend:20,bevel:.03,stations:[{y:-.62,ring:N(.3,.27,2.6)},{y:-.3,ring:N(.38,.34,2.8)}]}),Vd(t,[0,-.56,0],[.05,-1.02,.03],.17,P.iron),zd(t,ec.slice(2),tc,-.42),li(t,[-.1,-.02,-.1],.3,.8,.16,Po,{rot:[90,0,0],foot:.7,holes:!1}),Bd(t,[[-.24,-.3,.12],[-.4,-.72,.08],[-.34,-1.12,.26]],.07,{hot:!0}),Bd(t,[[.16,-.36,-.24],[.26,-.76,-.4],[.2,-1.2,-.32]],.1),Uo(t,[[.02,-.4,-.3],[.04,-1,-.4],[.16,-1.4,-.2],[.34,-1.5,.06]]),Uo(t,[[-.06,-.4,-.3],[-.1,-.9,-.52],[-.28,-1.1,-.66]]),{foreL:e}}function Wd(){let e=new j,t=new L(e,[0,0,0]);rc(t),Yo(t,[.06,-.5,-.28],[.1,-2.6,-.3],.09);let n=nc.slice(0,3);Hd(t,n,K,[0,0,-1]),pc(t,n.at(-1)),Hd(t,[[.23,-.6,-1.46,.16,.25],...nc.slice(4,6)].reverse(),K,[0,0,-1]),zd(t,ec.slice(0,4),tc,.36),zd(t,ec.slice(2),tc,-.4);for(let[e,n]of[[-2.2,1],[-1.7,-.6],[-.9,.8]])Uo(t,[[.04,e,-.24],[.06,e+.12,-.56],[.06+.2*n,e+.02,-.78],[.06+.34*n,e-.24,-.7]],.02);return Bd(t,[[-.12,-.5,.26],[-.16,-.9,.42],[-.12,-1.24,.62]],.07,{hot:!0}),{foreL:e}}function Gd(){let e=new j,t=new L(e,[0,0,0]);Xo(t,[-.8,-.3,0],[0,0,90],.64,{bore:.3}),t.shell({closed:!0,plain:!0,paint:P.iron,bend:18,bevel:.03,at:[-.7,-.3,0],rot:[0,0,-72],stations:[{y:0,ring:N(.36,.4,2.6)},{y:.4,ring:N(.24,.3,2.6)}]});let n=t.sub([.55,-.05,0],[0,0,14]),r=(e,t)=>{let r=[[-1,.1,0,.1,.15],[-.86,.6,0,.09,.14],[-.44,.88,0,.09,.13],[.1,.94,0,.08,.12],[.62,.8,0,.07,.11],[1,.4,0,.06,.1]].slice(0,t),i=n.sub([0,0,0],[0,e,0]);Hd(i,r,e?P.iron:K,[0,0,1]),t<6&&pc(i,r.at(-1))};r(0,6),r(38,3),r(-46,4),n.lathe([.1,.98,0],[[.14,-.02],[.24,-.04],[.32,0],[.3,.08],[.14,.06]],K,{seg:14}),qo(n.sub([.1,1,0]),.06,.22,4,.05,V.silver);let i=Xs.slice(0,6).map(([e,t])=>({y:t,ring:M(128,252,e,e*1.02,{n:7})}));return n.shell({plain:!0,thick:.13,paint:V.silver,back:P.dark,bend:12,bevel:.03,stations:i,hem:{width:[0,0,.1,0],height:.05,paint:K},hi:[[0,.34,1],[.14,.62,1],[.24,.5,1],[.42,.96,1],[.6,.98,1],[.7,.66,1],[.86,.76,1],[1,.3,1]]}),Hd(n,[[-.64,.3,-.68,.08,.1],[-.3,.32,-.94,.08,.1],[0,.44,-1.12,.08,.1],[.2,.34,-1.2,.07,.09]],K,[0,1,0]),Bd(t,[[-.6,0,.3],[-.3,.24,.72],[.1,.3,1.06]],.13,{hot:!0}),Bd(t,[[-.5,-.1,-.3],[-.3,.3,-.6],[0,.62,-.6]],.1),{pauldronL:e}}function Kd(){let e=new j,t=new L(e,[0,0,0]);t.shell({closed:!0,plain:!0,paint:P.iron,bend:16,bevel:.03,stations:[{at:[0,-.1,0],ring:N(.34,.34,2.4)},{at:[.06,.5,0],ring:N(.22,.24,2.4)},{at:[.16,1.2,0],ring:N(.26,.3,2.6)}]});let n=[[-.3,1.86,0,.21,.31],[-.22,1.5,0,.23,.33],[.17,1.16,.02,.27,.35],[.56,1.5,0,.23,.33],[.74,2.1,-.04,.21,.31],[.8,2.7,-.1,.19,.28]];Bo(t,n.map(([e,t,n,r,i])=>({at:[e,t,n],w:r,d:i})),V.silver,{lining:K,caps:[P.iron,P.iron]});for(let e of[n[0],n.at(-1)])pc(t,e);for(let e of[1,-1])zd(t,[{at:[.02,-.2,e*.3],w:.08,d:.06},{at:[.08,.36,e*.34],w:.32,d:.2,k:.08},{at:[.16,1.1,e*.42],w:.46,d:.26,k:.1},{at:[.18,1.8,e*.42],w:.24,d:.14,k:.05}],{paint:V.indigo,trim:K,face:[0,0,e],wrap:76,thick:.09,hem:.055},e>0?.6:.78);return Bd(t,[[.3,.8,-.3],[.5,1.3,-.6],[.6,1.86,-.84]],.17,{hot:!0}),Uo(t,[[.06,1.5,0],[.1,2.2,.1],[.3,2.6,.36],[.2,2.5,.7]]),Uo(t,[[.28,1.5,0],[.24,1.96,.14],[.02,2.1,.4]]),{wingL:e}}function qd(){let e=new j,t=new L(e,[0,0,0]);Zr(e,e=>{Hd(e,[[.3,-1.16,.02,.08,.12],[.42,-.4,-.1,.1,.14],[.46,.4,-.12,.1,.14],[.3,1.14,.02,.08,.12]],P.iron,[0,0,1]),e.sub([.95,.75,-.55],[-30,0,-26]).lathe([0,-.3,0],[[.3,0],[.48,.03],[.5,.1],[.44,.16],[.4,.16],[.4,.24],[.44,.28],[.3,.3]],P.iron,{seg:18,paints:{1:K,4:P.dark,5:K}}),e.shell({closed:!0,plain:!0,paint:P.iron,bend:18,bevel:.03,stations:[{at:[.4,.3,-.04],rot:[-30,0,-40],ring:N(.24,.22)},{at:[.88,.62,-.46],rot:[-30,0,-26],ring:N(.34,.32)}]}),Yo(e,[.4,-.66,-.12],[.84,.44,-.46],.08);for(let t of[-.24,.24])li(e,[1.14+t,-.56,-.66],.15,.6,.1,Po,{rot:[-104,0,0],foot:1.4,holes:!1})}),t.shell({closed:!0,plain:!0,paint:K,bend:20,bevel:.03,rot:[0,0,90],at:[0,-.62,-.06],stations:[{y:-.92,ring:N(.12,.15,3)},{y:.92,ring:N(.12,.15,3)}]}),t.sub([0,-.02,-.1],[-90,0,0]).lathe([0,0,0],[[0,-.16],[.4,-.16],[.4,.16],[.34,.22],[.3,.02],[0,.02]],P.iron,{seg:16,paints:{2:K,3:P.dark,4:P.dark}}),Bd(t,[[.2,-.1,-.2],[.42,-.3,-.56],[.62,-.5,-.96]],.21,{hot:!0}),Bd(t,[[-.2,-.14,-.2],[-.4,-.5,-.5],[-.46,-.96,-.8]],.21),t.tube([[-.34,1,-.02],[.34,1,-.02]],.1,K,{steps:1,seg:8}),Hd(t,[[0,.98,-.06,.1,.07],[0,1.36,-.3,.08,.06],[0,1.72,-.34,.05,.05]],P.iron,[0,0,1]),zd(t,[{at:[0,.16,-.7],w:.44,d:.38,k:.16},{at:[0,1,-.62],w:.42,d:.36,k:.14},{at:[0,1.66,-.4],w:.18,d:.16,k:.05},{at:[0,2.02,-.26],w:.02,d:.03}],{paint:V.silver,trim:K,face:[0,.1,-1],wrap:84,thick:.11,hem:.07},-.62),Uo(t,[[.1,.5,-.24],[.3,.9,-.7],[.1,1,-1],[-.1,.8,-1]],.035,P.iron);let n=new j,r=new L(n,[0,0,0]);r.lathe([0,0,-.06],[[0,-.16],[.24,-.16],[.36,-.1],[.36,.1],[.24,.16],[0,.16]],K,{rot:[90,0,0],seg:18,paints:{1:V.silver,3:V.silver}});for(let[e,t]of[[4,1.5],[30,.9]])Vd(r,[Math.sin(e*I)*.3,-Math.cos(e*I)*.3,-.06],[Math.sin(e*I)*t,-Math.cos(e*I)*t,-.16],.06,K);return{pack:e,tailL:n}}function Jd(){let e=new j,t=new L(e,[0,0,0]);lc(t);for(let e of[1,-1])Xo(t,[e*.94,0,0],[0,0,e*-90],.62,{bore:.26});return Yo(t,[0,-.7,.5],[0,-3.5,.7],.14,.5),t.shell({closed:!0,plain:!0,paint:K,bend:20,bevel:.03,stations:[{y:-.92,ring:N(.5,.56,2.6)},{y:-.78,ring:N(.5,.56,2.6)}]}),zd(t,ac().slice(4),oc,-.72),zd(t,ac().slice(0,5),oc,.6),zd(t,ac(.13,.17).slice(3,7),{...oc,trim:void 0,paint:V.indigo,thick:.08,bend:16},-.8),zd(t,sc(1).slice(2),cc(1),-.62),zd(t,sc(-1).slice(0,4),cc(-1),.4),t.tube([[-.12,-3.72,-.12],[-.42,-3.62,-.46]],.06,K,{steps:1,seg:6}),Bd(t,[[.26,-.7,-.36],[.36,-1.3,-.74],[.5,-1.86,-1]],.15,{hot:!0}),Bd(t,[[-.26,-.7,-.36],[-.34,-1.2,-.72],[-.5,-1.6,-.96]],.11),Bd(t,[[.2,-3.9,-.3],[.36,-3.6,-.66],[.44,-3.2,-.9]],.14),Uo(t,[[.14,-1.2,.5],[.3,-1.9,.72],[.56,-2.1,.6],[.6,-1.9,.4]],.03),{shinL:e}}function Yd(){let e=new j,t=new L(e,[0,1.02,.86],[-4,0,0]);return t.lathe([0,0,0],[[.8,-.26],[1.16,-.14],[1.2,0],[1.12,.06],[.7,.06],[.62,-.1],[0,-.14]],V.deep,{rot:[90,0,0],seg:24,paints:{1:K,2:K,3:P.dark,4:K,5:P.dark}}),As(t,[0,0,.1],.235,!0),Bd(t,[[.12,.14,-.1],[.16,.16,.16],[.28,.24,.4]],.11,{hot:!0}),Bd(t,[[-.16,-.06,-.1],[-.16,-.12,.12],[-.28,-.28,.32]],.09,{paint:K}),Bd(t,[[.1,-.24,-.1],[.1,-.26,.06],[.14,-.38,.22]],.07),Uo(t,[[-.1,.26,-.06],[-.2,.4,.3],[.06,.3,.54],[.12,0,.5]],.035,P.iron),{core:e}}var Xd=/* @__PURE__ */ t({bareArm:()=>tf,bareBack:()=>af,bareCore:()=>cf,bareFore:()=>nf,bareJets:()=>of,bareLeg:()=>sf,bareShoulder:()=>rf});let Zd=[[[0,.2],[.1,.44],[.16,.12],[.28,0],[.36,.3],[.46,.62],[.54,.4],[.66,.56],[.74,.14],[.88,.06],[.94,.36],[1,.2]],[[0,.6],[.14,.5],[.22,.14],[.4,0],[.5,.26],[.56,.7],[.7,.56],[.82,.2],[.9,.42],[1,.6]]];function Qd(e,t,n,r,i=0){e.shell({closed:!0,thick:t*.26,paint:z.iron,back:z.pit,bevel:t*.05,bend:18,plain:!0,stations:[{y:-t*.4,ring:N(t,t,2,10)},{y:n*.5,ring:N(t*1.02,t*1.02,2,10)},{y:n,ring:N(t*1.16,t*1.16,2,10)}],hi:G(1,...Zd[i]),...r?{hem:{width:[0,0,0,t*.22],height:.01,paint:z.hot}}:{}}),e.lathe([0,0,0],[[t*.86,0],[0,t*.1]],r?z.fire:z.pit,{seg:12})}function $d(e,t,n,r){pi(e,t,n,Ki,{ends:1,steps:12});let[i,a]=[t.at(-2),t.at(-1)],o=e.toward(a,[a[0]*2-i[0],a[1]*2-i[1],a[2]*2-i[2]]);$a(o,-n*.7,n*1.2,n*.9,z.under),Qd(o,n*1.12,n*2.1,r)}function ef(e,t,n,[r,i],a,o,s=0){e.sub(t,n).shell({thick:.17,paint:z.hull,back:z.pit,bevel:.04,bend:11,plain:!0,stations:[{y:0,ring:M(r,i,a,a,{n:7})},{y:o*.6,ring:M(r,i,a*1.03,a*1.03,{n:7})},{y:o,ring:M(r,i,a*1.16,a*1.16,{n:7})}],hi:G(1,...Zd[s]),hem:{width:[0,0,0,.08],height:.012,paint:z.hot}})}let tf=()=>({foreL:U(e=>{ci(e,[0,0,0],.56,1.7,Ki,{studs:0,barrel:.36}),W(e,[[0,-.3,0],[.02,-.66,.02],[.06,-.98,.06]],[[.8,1],[.72,.82],[.62,.66]],z.frame,[0,0,1],{pow:3}),Qd(e.sub([.06,-.94,.06],[174,20,5]),.36,.52,!0),e.lathe([-.44,-.62,.12],[[0,-.5],[.2,-.5],[.27,-.42],[.27,.1],[.2,.2]],z.iron,{rot:[0,0,-4],seg:16,paints:{1:z.rim}}),e.tube([[-.46,-1,.12],[-.5,-1.3,.14],[-.66,-1.5,.2]],.1,z.rod,{steps:6,seg:9}),e.toward([-.66,-1.5,.2],[-.5,-1.3,.14]).lathe([0,0,0],[[0,0],[.1,0]],z.rod,{seg:9}),$d(e,[[.26,-.3,.5],[.4,-.7,.78],[.42,-1.2,.8],[.3,-1.62,.66]],.15,!0),$d(e,[[.1,-.2,-.5],[.12,-.6,-.8],[.2,-1.1,-.74]],.11,!1)})}),nf=()=>({foreL:U(e=>{xc(e),za(e,[0,0,0],[0,-90,0],{R:1.2,r:.6,thick:.46,count:9,from:-142,to:-78,tall:.3,paint:z.under,edge:z.under}),ef(e,[0,-2.62,0],[0,0,0],[30,150],.96,.66),ef(e,[0,-.92,0],[180,0,0],[40,104],.78,.5,1),$d(e,[[-.1,-.7,.62],[-.16,-1.1,.92],[0,-1.6,1]],.13,!0)})}),rf=()=>({pauldronL:U(e=>{Ec(e),za(e.sub([.86,-.12,.3],[-12,60,0]),[0,0,0],[0,0,0],{R:1.7,r:1,thick:.4,count:14,from:-46,to:34,tall:.32,lost:[1],paint:z.hull});for(let[t,n,r]of[[.78,.94,3],[.02,1.08,4],[-.76,.96,2]]){let i=[[-.6,.62*n,t*.86],[.06,1.12*n,t],[.8,1.1*n,t*1.12],[1.36,.7*n,t*1.3]],a=[[-.6,1,0],[-.1,1,0],[.5,1,0],[.8,.8,0]];Ia(e,i.slice(0,r),[[.42,.3],[.46,.34],[.42,.3],[.34,.26]].slice(0,r),z.bone,e=>a[e],{side:.3});let[o,s]=[i[r-2],i[r-1]];Qd(e.toward(s,[s[0]*2-o[0],s[1]*2-o[1],s[2]*2-o[2]]),.19,.3,r===4,1)}$d(e,[[-.1,.1,.62],[.3,-.3,.98],[.5,-.86,.9]],.12,!1)})}),af=()=>({wingL:U(e=>{let t=e.sub([.24,0,-.66]);Lc(t),Ha(t,[[.26,.94],[1,.9],[1.8,.98]],z.hull,{n:6,hi:G(1,[0,.74],[.075,.7],[.085,.84],[.24,.8],[.25,.54],[.41,.48],[.42,.04],[.5,0],[.575,.06],[.585,.26],[.74,.2],[.75,.5],[.91,.58],[.92,.72],[1,.74]),hem:{width:[0,0,0,.09],height:.012,paint:z.hot}}),t.lathe([0,0,0],[[.62,.36],[.36,.42],[0,.44]],z.fire,{seg:18,paints:{0:z.pit}}),W(e,[[.5,.9,-.56],[.98,1,-.4]],[[.34,.24],[.36,.26]],z.frame,[0,0,1],{pow:4,n:8}),Qd(e.toward([.96,1,-.4],[1.3,1.1,-.3]),.17,.3,!1,1),$d(e,[[-.4,.2,-.2],[-.72,.7,-.36],[-.86,1.3,-.5]],.12,!0)})});function of(){let e=new j;for(let t of[`L`,`R`])Pa(e,t,e=>{Oc(e),za(e,[1.86,.62,-.96],[-90,0,0],{R:1.16,r:.76,thick:.34,count:9,from:t===`L`?84:120,to:306,tall:.22,lost:[2],paint:z.under,edge:z.under}),za(e,[1.84,-.36,-.86],[-84,0,8],{R:1.02,r:.74,thick:.28,count:9,from:150,to:330,tall:.16,lost:[1],paint:z.hull});for(let[t,n]of[[1.06,-.62],[2.5,-.5],[2.68,-1.2]])e.toward([t*.98+.02,-.38,n+.06],[t,.66,n]).lathe([0,0,0],[[0,0],[.1,0],[.1,1.04]],z.rod,{seg:9});za(e.sub(Dl.wing,[-18,0,-9]),[.24,-.28,-.66],[-90,0,0],{R:1.14,r:.66,thick:.3,count:9,from:40,to:330,tall:.2,lost:[1,5],paint:z.under,edge:z.under}),W(e,[[.5,.98,-.3],[.86,1.1,-.7],[1.1,1.12,-1.1]],[[.4,.36],[.36,.32],[.44,.34]],z.iron,[0,1,0],{pow:4}),e.lathe([1.84,.3,-.4],[[0,-.74],[.24,-.74],[.32,-.62],[.32,.62],[.24,.74],[0,.74]],z.iron,{rot:[0,0,90],seg:18,paints:{1:z.rim,3:z.rim}}),si(e.sub([2.58,.3,-.4],[0,0,-90]),[0,0,0],.17,5,.05,z.rim),t===`L`?($d(e,[[1.5,.34,-.6],[1.5,.1,-1.2],[1.34,.24,-1.8],[1,.7,-2.2]],.24,!0),$d(e,[[2.16,.24,-.6],[2.3,-.2,-1.1],[2.5,-.8,-1.4]],.17,!1)):($d(e,[[1.5,.24,-.6],[1.54,-.2,-1.2],[1.46,-.8,-1.7]],.24,!1),$d(e,[[2.16,.34,-.6],[2.3,.3,-1.2],[2.6,.6,-1.66]],.17,!0))});return{pack:e}}let sf=()=>({shinL:U(e=>{il(e),za(e,[0,-.02,.02],[0,-90,0],{R:1.42,r:.5,thick:.62,count:13,from:6,to:66,tall:.32,lost:[0],paint:z.hull}),za(e,[0,-2.96,-.1],[-90,0,0],{R:1.4,r:.94,thick:.34,count:13,from:-122,to:250,tall:.26,lost:[3,9],paint:z.under,edge:z.under});for(let t of[40,140,218,320])W(e,[[.3*Math.sin(t*I),-2.98,.3*Math.cos(t*I)-.1],[1.14*Math.sin(t*I),-2.98,1.14*Math.cos(t*I)-.1]],[[.4,.28],[.34,.24]],z.frame,[0,1,0],{pow:4,n:8});for(let t of[-1,1])W(e,[[t*.2,-1.5,-.1],[t*.66,-1.48,.1],[t*.9,-1.46,.34]],[[.34,.3],[.3,.26],[.34,.28]],z.frame,[0,1,0],{pow:4,n:8}),Qd(e.toward([t*.88,-1.46,.32],[t*1.1,-1.4,.7]),.17,.3,t>0,1);e.shell({thick:.24,paint:z.under,back:z.pit,bevel:.05,bend:10,plain:!0,stations:[{y:-3.72,ring:Wa(1.36,1.34,.12)},{y:-3.2,ring:Wa(1.24,1.28,.06)},{y:-2.3,ring:Wa(1.12,1.26,.04)}],hi:G(1,[0,.66],[.08,.72],[.14,.5],[.24,.62],[.3,.8],[.4,.6],[.46,.68],[.54,.34],[.62,.42],[.7,0],[.76,.12],[.86,.06],[.93,.34],[1,.26]),hem:{width:[0,0,0,.09],height:.012,paint:z.hot}}),$d(e,[[.16,-.7,.5],[.24,-1.1,.86],[.1,-1.6,.98]],.16,!0)})}),cf=()=>({core:U(e=>{let t=e.sub([-.1,.1,.5],[12,0,24]);Zc(t);for(let[e,n,r]of[[50,!1,1.06],[118,!0,1.12],[-150,!1,.96],[-78,!1,1.16],[-14,!0,1]])Xc(t,e,n,r);let n=Kc(t.sub([.02,.62,-.1],[0,0,8]),[[-.62,.1,.12,.1,.1],[-.4,.3,.34,.06,.04],[-.02,.52,.5,0,0],[.3,.34,.34,0,0]],z.clot);Yc(e,n,[[.44,.9],[.5,.6],[.56,.3],[.6,.08]],.08),Yc(e,n,[[.5,.6],[.42,.46],[.4,.3]],.05);for(let[t,n]of[[.5,[.44,1.5,1]],[-.5,[-.8,1.54,.84]]])$d(e,[[t,2.5,.52],[t*1.3,2.16,.74],[t*1.2,1.8,.86],n],.2,t>0);Ya(e,[t.at([-1.02,.7,.2]),[-1.5,1.3,.64],[-1.8,2,.6]],.32,.05,z.iron),Ya(e,[t.at([1,.66,.3]),[1.6,1.4,.3],[2,2.1,.1]],.32,.05,z.iron),Ya(e,[t.at([0,1.2,0]),[-.2,1.9,.66],[0,2.44,.6]],.36,.06,z.rim)})});function lf(e){let t={mute:Xd,after:Id}[e],n=t=>or(e===`after`?fr(t.toGeometry(),ea):t.toGeometry()),r=(e,t)=>({[`${e}L`]:n(t),[`${e}R`]:n(t.mirrored())}),i=t.bareJets();return{arms:{foreL:n(t.bareArm().foreL),handL:null,foreR:n(t.bareFore().foreL.mirrored())},shoulders:r(`pauldron`,t.bareShoulder().pauldronL),legs:r(`shin`,t.bareLeg().shinL),back:r(`wing`,t.bareBack().wingL),jets:{pack:n(i.pack),...i.tailL?r(`tail`,i.tailL):{}},core:{core:n(t.bareCore().core)}}}function uf(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Rt,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=df(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=df(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}return c}function df(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Dt(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new qt,new Be,new D;function ff(e){let t=new Rt,n=e.map(e=>e.getAttribute(`position`).count),r=n.reduce((e,t)=>e+t,0);for(let[n,{itemSize:i}]of Object.entries(e[0].attributes)){let a=new Float32Array(r*i),o=0;for(let t of e){let{array:e}=t.getAttribute(n);a.set(e,o),o+=e.length}t.setAttribute(n,new Dt(a,i))}let i=new(r<65536?Uint16Array:Uint32Array)(e.reduce((e,t)=>e+t.index.count,0)),[a,o]=[0,0],s=e.map((e,t)=>{let{array:r}=e.index;for(let e=0;e<r.length;e++)i[a+e]=r[e]+o;let s={start:a,count:r.length,ball:e.boundingSphere};return a+=r.length,o+=n[t],s});return t.setIndex(new Dt(i,1)),{geometry:t,patches:s}}function*pf(e){let t=[],n=0;for(let r of e){let e=Object.values(r.attributes).reduce((e,t)=>e+t.array.byteLength,0);(n<e||t.length===0)&&(t.push([]),n=4e6),t[t.length-1].push(r),n-=e}for(let e of t)yield ff(e)}let J={color:12884565,metal:.95,rough:.3},mf={color:3352090,metal:.8,rough:.62},hf={color:16750128,metal:0,rough:.4,glow:5},gf={color:10111506,metal:0,rough:.5,glow:1.2};function _f(e,t,n){let r=Math.min(Math.max(t,0),1)*(e.length-1),i=Math.min(Math.floor(r),e.length-2),a=r-i,[o,s]=[e[i],e[i+1]];if(!n)return o.clone().lerp(s,a);let c=e[i-1]??o.clone().multiplyScalar(2).sub(s),l=e[i+2]??s.clone().multiplyScalar(2).sub(o),u=(e,t,n,r)=>.5*(2*t+(n-e)*a+(2*e-5*t+4*n-r)*a*a+(3*t-e-3*n+r)*a*a*a);return new D(u(c.x,o.x,s.x,l.x),u(c.y,o.y,s.y,l.y),u(c.z,o.z,s.z,l.z))}var vf=class{pos=[];nor=[];col=[];surf=[];face=[];seed=[];pieces=0;held;together(e){this.held=this.begin(),e(),this.held=void 0}begin(){if(this.held!==void 0)return this.held;let e=Math.sin(++this.pieces*91.7+4.3)*24634.6345;return e-Math.floor(e)}tri(e,t,n,r,i,a,o,s){let c=new D().subVectors(t[1],t[0]).cross(new D().subVectors(t[2],t[0]));if(c.lengthSq()<1e-10)return;let l=new D().add(n[0]).add(n[1]).add(n[2]),u=new D,d=xf(a.color);for(let f of c.dot(l)<0?[0,2,1]:[0,1,2])u.copy(t[f]).applyMatrix4(e),this.pos.push(u.x,u.y,u.z),u.copy(n[f]).transformDirection(e),this.nor.push(u.x,u.y,u.z),this.col.push(...d),this.surf.push(a.metal,a.rough,a.glow??0,o),this.face.push(r[f][0],r[f][1],i[f]),this.seed.push(s)}shell(e,t,n){let{paint:r,thick:i=.9,bevel:a=.3,skirt:o=1.6,edge:s=r}=n,[c,l]=n.round??[!0,!0],u=t.map(e=>e.map(e=>new D(...e))),d=(e,t)=>_f(u.map(t=>_f(t,e,c)),t,l),f=(e,t)=>{let n=.004,r=d(Math.min(e+n,1),t).sub(d(Math.max(e-n,0),t)).normalize(),i=d(e,Math.min(t+n,1)).sub(d(e,Math.max(t-n,0))).normalize();return{du:r,dv:i,n:new D().crossVectors(r,i).normalize()}},p=f(.5,.5).n.dot(new D(...n.out??[0,0,1]))<0?-1:1,m=this.begin(),h=[[0,-o],[0,i-a],[a,i]],g=[{use:r,kind:`wall`},{use:s,kind:`bevel`}],_=e=>{let t=0;for(let n=0;n<8;n++)t+=e(n/8).distanceTo(e((n+1)/8));return t},v=Math.min(_(e=>d(e,0)),_(e=>d(e,.5)),_(e=>d(e,1)),_(e=>d(0,e)),_(e=>d(.5,e)),_(e=>d(1,e)));for(let e of[a+1.3,a+3.8,v*.46])e<=h.at(-1)[0]+.2||e>v*.47||h.push([e,i]);let y=h.length-1,b=e=>[...h.map((e,t)=>({level:t,end:-1,t:0})),...Array.from({length:e-1},(t,n)=>({level:y,end:0,t:(n+1)/e})),...h.map((e,t)=>({level:y-t,end:1,t:1}))],[x,S]=n.fine??[c?3:1,l?3:1],C=b((u[0].length-1)*x),w=b((u.length-1)*S),ee=w.map(e=>_(t=>d(t,e.t))),T=C.map(e=>_(t=>d(e.t,t))),te=(e,t)=>{let n=Math.min(h[e.level][0]/t,.48),r=Math.min(h[y][0]/t,.48);return e.end<0?n:e.end>0?1-n:Math.min(Math.max(e.t,r),1-r)},ne=w.map((e,t)=>C.map((n,r)=>{let i=te(n,ee[t]),a=te(e,T[r]),{du:o,dv:s,n:c}=f(i,a);c.multiplyScalar(p);let l=Math.min(n.level,e.level);return{p:d(i,a).addScaledVector(c,h[l][1]),n:c,du:o,dv:s,u:i,v:a,level:l}})),re=f(.5,.5).dv.y<0?-1:1,ie=(e,t,n)=>[e.u*ee[t]*p*re,e.v*T[n]*re],ae=(e,t,n)=>Math.min(e.u*ee[t],(1-e.u)*ee[t],e.v*T[n],(1-e.v)*T[n]);for(let t=0;t+1<w.length;t++)for(let n=0;n+1<C.length;n++){let i=[[t,n],[t,n+1],[t+1,n+1],[t+1,n]],a=i.map(([e,t])=>ne[e][t]),o=C[n].level===C[n+1].level?y:Math.min(C[n].level,C[n+1].level),s=w[t].level===w[t+1].level?y:Math.min(w[t].level,w[t+1].level),u=a.reduce((e,t,n)=>t.level<a[e].level?n:e,0),[d,h]=[(a[0].u+a[2].u)/2,(a[0].v+a[2].v)/2],_=e=>c&&l?e.n:f(e.u+(d-e.u)*.04,e.v+(h-e.v)*.04).n.multiplyScalar(p),v=(c,l)=>{let u=l===`u`?o:s,{use:d,kind:f}=g[u]??{use:r,kind:`flat`},p=l===`u`?C[n].level<C[n+1].level?-1:1:w[t].level<w[t+1].level?-1:1,h=c.map(e=>{let t=a[e];if(f===`flat`)return _(t);let n=(l===`u`?t.du:t.dv).clone().multiplyScalar(p);return n.addScaledVector(t.n,-n.dot(t.n)).normalize(),f===`wall`?n:t.level>u?_(t):n.multiplyScalar(.75).addScaledVector(t.n,.65).normalize()});this.tri(e,c.map(e=>a[e].p),h,c.map(e=>ie(a[e],i[e][0],i[e][1])),c.map(e=>ae(a[e],i[e][0],i[e][1])),d,+(f===`bevel`),m)},b=u^1,x=3-u,S=(u+2)%4;if(o===s&&o<y)v([u,b,S],`v`),v([u,x,S],`u`);else{let e=o<s?`u`:`v`;v([u,b,S],e),v([u,S,x],e)}}}arc(e,t){let[n,r]=t.r,[i,a]=t.z,[o,s]=t.a??[0,360],{paint:c,edge:l=c,step:u=6}=t,d=t.bevel??Math.min(r-n,a-i)*.14,f=this.begin(),p=[[n+d,a],[r-d,a],[r,a-d],[r,i+d],[r-d,i],[n+d,i],[n,i+d],[n,a-d]],m=[[0,1],[1,0],[0,-1],[-1,0]],h=Math.max(1,Math.ceil(Math.abs(s-o)/u)),g=(e,t,n)=>new D(Math.sin(n*I)*e,Math.cos(n*I)*e,t),_=new T().getNormalMatrix(e),v=0;for(let t=0;t<8;t++){let[n,i]=[p[t],p[(t+1)%8]],a=Math.hypot(i[0]-n[0],i[1]-n[1]),u=t%2==1,d=m[t>>1],y=u?m[((t>>1)+1)%4]:d,b=(e,t)=>new D(Math.sin(t*I)*e[0],Math.cos(t*I)*e[0],e[1]),x=!u&&a>2.4?[0,.5,1]:[0,1];for(let t=0;t+1<x.length;t++){let[p,m]=[x[t],x[t+1]],S=e=>[n[0]+(i[0]-n[0])*e,n[1]+(i[1]-n[1])*e],C=e=>u?0:x.length>2?a*Math.min(e,1-e):a*.3;for(let t=0;t<h;t++){let[x,w]=[o+(s-o)*t/h,o+(s-o)*(t+1)/h],ee=[g(...S(p),x),g(...S(p),w),g(...S(m),w),g(...S(m),x)],T=[b(d,x),b(d,w),b(y,w),b(y,x)],te=(Math.abs(s-o)<120?(o+s)/2:(x+w)/2)*I,ne=Ar(new D(Math.sin(te)*(i[0]-n[0]),Math.cos(te)*(i[0]-n[0]),i[1]-n[1]),_),re=[[x,p],[w,p],[w,m],[x,m]].map(([e,t])=>[e*I*r*ne,(v+a*t)*ne]),ie=[C(p),C(p),C(m),C(m)];for(let t of[[0,1,2],[0,2,3]])this.tri(e,t.map(e=>ee[e]),t.map(e=>T[e]),t.map(e=>re[e]),t.map(e=>ie[e]),u?l:c,+!!u,f)}}v+=a}if(!(Math.abs(s-o)>359.9))for(let[t,n]of[[o,-1],[s,1]]){let r=new D(Math.cos(t*I),-Math.sin(t*I),0).multiplyScalar(n*Math.sign(s-o)),i=p.map(([e,n])=>g(e,n,t));for(let t=1;t<7;t++)this.tri(e,[i[0],i[t],i[t+1]],[r,r,r],[p[0],p[t],p[t+1]],[.3,.3,.3],c,0,f)}}block(e,t,n,r){let i=r.bevel??Math.min(...t)*.12,[a,o]=r.top??[1,1],s=this.begin(),c=t.map(e=>1-2*i/e),l=Math.min(...t)*.35,u=(e,n)=>{let[r,i,s]=n.map((t,n)=>n===e?t:t*c[n]),l=(i+1)/2;return new D(r*t[0]*(1+(a-1)*l)/2,i*t[1]/2,s*t[2]*(1+(o-1)*l)/2)},d=(e,t,n,r)=>{let i=[0,0,0];return[i[e],i[(e+1)%3],i[(e+2)%3]]=[t,n,r],i},f=(e,t)=>{let[n,r,i]=[u(e,d(e,t,-1,-1)),u(e,d(e,t,1,-1)),u(e,d(e,t,-1,1))];return r.sub(n).cross(i.sub(n)).normalize().multiplyScalar(t)},p=[0,1,2].map(e=>[f(e,-1),f(e,1)]),m=(e,t)=>p[e][+(t[e]>0)],h=new T().getNormalMatrix(e),[g,_]=[Ar(new D(0,1,0),h),Ar(new D(0,0,1),h)],v=(t,r)=>{let i=t.map(([e,t])=>u(e,t)),a=t.map(([e,t])=>m(e,t)),o=Math.abs(a[0].y)>.7,c=i.map((e,t)=>o?[e.x*_,e.z*_]:Math.abs(a[t].x)>.7?[e.z*g,e.y*g]:[e.x*g,e.y*g]);for(let o=1;o+1<t.length;o++)this.tri(e,[i[0],i[o],i[o+1]],[a[0],a[o],a[o+1]],[c[0],c[o],c[o+1]],[l,l,l],n,r,s)},y=r.omit&&new D(...r.omit).normalize();for(let e=0;e<3;e++)for(let t of[-1,1])y&&p[e][+(t>0)].dot(y)>.9||v([[-1,-1],[1,-1],[1,1],[-1,1]].map(([n,r])=>[e,d(e,t,n,r)]),0);if(!(i<=0)){for(let e=0;e<3;e++)for(let t of[-1,1])for(let n of[-1,1]){let[r,i]=[(e+1)%3,(e+2)%3],[a,o]=[d(e,-1,t,n),d(e,1,t,n)];v([[r,a],[r,o],[i,o],[i,a]],1)}for(let e of[-1,1])for(let t of[-1,1])for(let n of[-1,1])v([[0,[e,t,n]],[1,[e,t,n]],[2,[e,t,n]]],1)}}toGeometry(){let e=new Rt;for(let[t,n,r]of[[`position`,this.pos,3],[`normal`,this.nor,3],[`color`,this.col,3],[`aSurf`,this.surf,4],[`aFace`,this.face,3],[`aSeed`,this.seed,1]])e.setAttribute(t,new Dt(new Float32Array(n),r));return e}};function yf(e,t=[0,0,0]){return new Be().compose(new D(...e),new E().setFromEuler(new Xe(t[0]*I,t[1]*I,t[2]*I,`YXZ`)),new D(1,1,1))}let bf=/* @__PURE__ */ new Map;function xf(e){let t=bf.get(e);if(!t){let n=new vt(e);t=[n.r,n.g,n.b],bf.set(e,t)}return t}var Sf=class e{cast;sink;f;m;constructor(e=new vf,t=new j,n=[0,0,0],r=[0,0,0]){this.cast=e,this.sink=t,this.f=new L(t,n,r),this.m=yf(n,r)}on(t,n=[0,0,0]){return new e(this.cast,this.sink,this.f.at(t),this.f.rot(n))}shell(e,t){return this.cast.shell(this.m,e,t),this}arc(e){return this.cast.arc(this.m,e),this}together(e){return this.cast.together(e),this}block(e,t,n,r={}){return this.cast.block(this.m.clone().multiply(yf(t,r.rot)),e,n,r),this}cog(e,t,n,r,i,a,o=[0,0,0],s=i){let c=this.on(e,o);c.arc({r:[n,t],z:[-r/2,r/2],paint:i,step:360/Math.min(Math.max(a,18),40)});let l=Math.PI*2*t/Math.max(a,1)*.52,u=Math.min(l*.95,t*.2);for(let e=0;e<a;e++)lp(c,e*360/a,t).block([l,u*1.3,r*.86],[0,u*.35,0],s,{top:[.66,.9],bevel:Math.min(l,u)*.12,omit:[0,-1,0]});return this}bake(){return Cf([this.cast.toGeometry(),this.sink.toGeometry()])}};function Cf(e){return uf(e.filter(e=>e.getAttribute(`position`).count>0))}function wf(e){let t=e.clone();for(let[e,n]of Object.entries(t.attributes)){let{array:t,itemSize:r,count:i}=n;if(e===`position`||e===`normal`||e===`aFace`)for(let e=0;e<i;e++)t[e*r]*=-1;if(e===`aSeed`)for(let e=0;e<i;e++)t[e]*=-1;for(let e=0;e<i;e+=3)for(let n=0;n<r;n++){let[i,a]=[(e+1)*r+n,(e+2)*r+n];[t[i],t[a]]=[t[a],t[i]]}}return t}function Tf(e,t,n,r,i,a=0){let o=new D(n[0]-t[0],n[1]-t[1],n[2]-t[2]),s=o.length();e.block([r,s,r],[(t[0]+n[0])/2,(t[1]+n[1])/2,(t[2]+n[2])/2],i,{rot:[Math.acos(o.y/s)/I,Math.atan2(o.x,o.z)/I,0],bevel:a})}function Ef(e,t,n,r=3){let i=Math.max(1,Math.round(Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2])/r)),a=(e,r)=>[t[0]+(n[0]-t[0])*e,t[1]+(n[1]-t[1])*e+r,t[2]+(n[2]-t[2])*e];for(let t=0;t<=i;t++)Tf(e,a(t/i,0),a(t/i,1.15),.16,F.bronze);for(let t of[.6,1.15])Tf(e,a(0,t),a(1,t),t>1?.18:.12,F.brass)}function Df(e,[t,n,r],i,a,o,s,c){for(let l=0;l<a;l++)e.block([i,o*(l+1),s],[t,n+o*(l+1)/2,r-s*(l+.5)],c,{bevel:0,omit:[0,-1,0]})}function Of(e,[t,n,r],i,a=1){let[o,s]=[1.3*a,2.4*a],c=[0,0,-1];e.block([o*1.7,s*1.22,.5],[t,n+s*.61,r],F.bronze,{bevel:.1,omit:c}),e.block([o*1.25,s*1.08,.8],[t,n+s*.54,r],F.brass,{bevel:.1,omit:c}),e.block([o,s,.9],[t,n+s*.5,r],i?F.window:F.dark,{bevel:0,omit:c})}function kf(e,t,n,r){let[i,a,o]=[3.1,2.2,.42];e.f.lathe([0,0,0],[[i+.9,-1],[i+.9,1.4],[i,2],[i*.94,t-1.2],[i+.7,t-.7],[i+.7,t+.2],[0,t+.2]],F.stoneWarm,{seg:8,rot:[0,22.5,0],paints:{1:F.stoneDark,4:F.stoneDark}});for(let n=7;n<t-3;n+=7)e.f.lathe([0,n,0],[[i*.9,0],[i+.3,0],[i+.3,.8],[i*.9,.8]],F.bronze,{seg:8,rot:[0,22.5,0]});let s=Math.round(t/o),c=(e,i,a)=>{let o=(r+e/s*n*360)*I;return[Math.sin(o)*i,e/s*t+a,Math.cos(o)*i]};for(let t=0;t<s;t++)e.block([n*Math.PI*2*(i+a)/s+.25,o*1.7,a],c(t,i+a*.45,-o*.3),F.stone,{rot:[0,r+t/s*n*360,0],bevel:0});for(let t=0;t+4<=s;t+=4)Tf(e,c(t,i+a*.9,0),c(t,i+a*.9,1.3),.16,F.bronze),Tf(e,c(t,i+a*.9,1.3),c(t+4,i+a*.9,1.3),.2,F.brass)}function Af(e,t,n,r,i){for(let a=0;a<r;a++){let o=(a+i()*.5)/r*360,s=.92+i()*.34,c=.7+i()*.7,l=e.on([Math.sin(o*I)*t*s,.4+i()*1.2,Math.cos(o*I)*n*s],[10+i()*34,o+(i()-.5)*40,(i()-.5)*24]);l.f.box([7.5*c,1.5,6*c],[0,0,0],a%3?F.stone:F.stoneDark,{bevel:.16,cut:[[1,0,i()-.5,.86],[i()-.5,0,1,.84]]}),a%2&&l.f.box([2.6*c,1.7*c,2.2*c],[3*c,1,4.4*c],F.stoneDark,{bevel:.14,rot:[i()*60,i()*90,20],cut:[[1,1,.3,.7]]})}}let jf=[[0,14.6],[4.8,14.2],[9.2,11.6],[12.2,6.4],[13.4,-1],[12.8,-8.6],[10,-15],[5.2,-18.8],[0,-19.8]],Mf=(e,t,n)=>{let[r,i]=jf[e];return[r*t,n,(i+2.5)*t-2.5]},Nf=e=>[jf[e][0]+jf[e+1][0]+.1,0,jf[e][1]+jf[e+1][1]+5];function Pf(e,t,[n,r],[i,a],o){e.shell([[Mf(t,a,i),Mf(t+1,a,i)],[Mf(t,r,n),Mf(t+1,r,n)]],{round:[!1,!1],out:Nf(t),...o})}let Ff={round:[!1,!1],edge:J};function If(e){let t=(e,t)=>[[.6,e[0],17+t],[5.4,e[1],16.1+t],[10.2,e[2],12.7+t],[13,e[3],7.2+t]];e.shell([t([-1.5,-.5,.5,.5],.3),t([2,3,3.9,3.7],.1)],{...Ff,paint:F.brass,thick:1.9,bevel:.5,skirt:8}),e.shell([t([2.4,3.4,4.3,4.1],-.7),t([3.9,4.7,5.4,5.2],-.8)],{...Ff,paint:F.bronze,thick:1.2,bevel:.3,skirt:5}),e.shell([t([4.3,5.1,5.8,5.6],-1.9),t([7.8,7.8,7.8,7.8],-2.2)],{round:[!1,!1],paint:F.brass,thick:1,bevel:.28,skirt:4}),e.shell([[[.85,1,17.4],[2.8,.6,12]],[[1.05,-5,19],[3.6,-5.4,12.9]],[[1.35,-10.7,20.9],[4.4,-10.7,14]]],{paint:F.brass,thick:.4,bevel:.14,skirt:1.6,out:[1,0,.6],round:[!1,!1]}),e.shell([[[2.1,-7.9,18.6],[3.8,-7.8,16.6],[4.6,-7.7,13.6]],[[2.5,-10.9,19.6],[4.5,-10.8,17.2],[5.3,-10.7,13.6]]],{...Ff,paint:F.brass,thick:.6,bevel:.28,skirt:2.4,out:[1,0,1]}),e.shell([[[2,-9.6,16.6],[5.4,-9.4,14.6],[8.4,-10,12.4]],[[2,-14,16.8],[6,-14.6,15],[8.6,-15,12.8]]],{paint:F.bronze,thick:.2,bevel:.06,round:[!1,!1]}),e.shell([[[0,-11.3,18.2],[4.2,-11.6,17.6],[7.6,-14.4,15.8],[9.1,-17.4,14]],[[0,-13.3,18.5],[3.5,-13.6,18],[6.1,-15.8,16.6],[7.3,-18.8,15]]],{...Ff,paint:F.brass,thick:1.1,bevel:.32,skirt:2.6}),e.shell([[[.3,-11.8,19.2],[4,-12.1,18.6],[7,-14.7,16.9],[8.2,-17,15.4]],[[.3,-12.8,19.4],[3.7,-13.1,18.9],[6.3,-15.4,17.3],[7.4,-17.7,15.9]]],{...Ff,paint:F.bronze,thick:.4,bevel:.16,skirt:.8});let n=[[7.6,-18,14.6],[10.6,-15.6,11.4],[12.8,-12.4,7],[13.6,-8.6,2.6]];e.shell([n.map(([e,t,n])=>[e,t+.5,n-.3]),n.map(([e,t,n])=>[e,t-2,n])],{...Ff,paint:F.bronze,thick:1.4,bevel:.36,skirt:1.4})}let Lf=[[[3.9,-7.4,14],[7.2,-7.1,14],[10.6,-6.5,11.6],[13,-5.4,6.8]],[[4.4,-9.4,14.7],[7.4,-9,14.8],[10.9,-8.2,12.3],[13.2,-7,7]]],Rf=[[[4.4,-9.6,14.3],[7.6,-9.3,14.1],[10.7,-8.5,11.7],[12.9,-7.3,6.6]],[[4.6,-13,14.6],[7.8,-12.8,13.2],[10.5,-11.8,10.9],[12.6,-10,6.6]],[[6.6,-18,14],[8.6,-17.4,12.8],[10.5,-15.8,10.9],[12.5,-12.8,6.6]]];function zf(e){e.shell(Lf,{...Ff,paint:F.brass,thick:1.4,bevel:.4,skirt:4}),e.shell(Rf,{...Ff,paint:F.brass,thick:.8,bevel:.3,skirt:3})}function Bf(e){let t=(e,t,n,r=0)=>{let i=_f(e.map(e=>_f(e.map(e=>new D(...e)),t,!1)),n,!1);return[i.x+r*.5,i.y,i.z+r]},n={...Ff,paint:F.brass,thick:1.3,bevel:.36,skirt:1.5},r=[0,.2,.4,.6,.8,1];e.shell(r.map((e,n)=>[t(Rf,0,e),t(Rf,[.36,.24,.3,.16,.3,.34][n],e)]),n),e.shell(r.map((e,n)=>[t(Rf,[.84,.93,.82,.92,.78,.7][n],e),t(Rf,1,e)]),n);let i=[0,.18,.34,.5,.66,.84,1];e.shell([i.map(e=>t(Lf,e,0)),i.map((e,n)=>t(Lf,e,[1,1,.46,.72,.36,1,1][n]))],n),e.f.box([7.6,14,.6],[8.2,-12.4,6.4],F.dark,{bevel:0,rot:[0,28,0]});for(let t=0;t<4;t++){let n=-8.2-t*2.5,r=e=>[[4.6,n+e,11.4],[7.4,n+e+.1,11],[10,n+e+.7,8.8],[11.9,n+e+1.6,5.4]];e.shell([r(0),r(-.9)],{paint:F.bronze,thick:.8,bevel:.22,skirt:.8,round:[!0,!1],edge:J})}for(let[t,n,r,i,a,o,s]of[[8.6,-13.2,12.2,2.5,12,26,0],[10.4,-9.6,10.4,1.5,8,36,14]])e.cog([t,n,r],i,i*.62,.9,F.brass,a,[0,o,s],J),e.f.lathe([t,n,r],[[i*.66,-.3],[i*.66,.1],[i*.3,.2],[i*.3,.8],[0,.9]],F.bronze,{rot:[90,o,0],seg:12});e.f.tube([[11,-8.4,7.4],[10.8,-12,9.6],[9.8,-15.6,11],[8.6,-19.4,11.2]],.6,F.bronze,{steps:12,seg:8})}function Vf(e){e.shell([[[10.6,.6,10.8],[13,.2,5.8]],[[10.7,-7.2,10.9],[13.1,-6,6]]],{paint:F.brass,thick:.6,bevel:.2,skirt:.6,out:[1,0,1],round:[!1,!1]});let t=e.on([7.2,-3.7,12.1],[-2,17,0]),n=(e,n,r,i,a,o)=>{for(let s of[-1,1])t.f.box([e,r,a],[0,s*(n-r)/2,i-a/2],o,{bevel:.16}),t.f.box([r,n,a],[s*(e-r)/2,0,i-a/2],o,{bevel:.16})};return n(8.3,7.4,.7,1,1.8,F.brass),n(7.6,6,.7,-.7,1.8,F.bronze),n(6.3,4.7,.5,-2.4,3,mf),t.f.box([7,5,.6],[0,0,-5.2],F.dark,{bevel:0}),t}function Hf(e,t){let n={...Ff,thick:.7,bevel:.24,skirt:1.4};e.shell([[[-3.1,2.4,-2.7],[3.1,2.4,-2.7]],[[-3.1,t-.14,-1.4],[3.1,t+.14,-1.5]]],{...n,paint:F.brass}),e.shell([[[-3.1,-1.15,-2.4],[3.1,-1,-2.5]],[[-3.1,-2.4,-2],[3.1,-2.4,-2.1]]],{...n,thick:.6,paint:F.bronze})}function Uf(e){Hf(e,.3),e.f.box([5.8,1.9,.5],[0,-.4,-2.6],gf,{bevel:.06}),e.f.box([3,1.7,.5],[0,-.4,-2.46],hf,{bevel:.06})}function Wf(e){Hf(e.on([.2,-.2,0],[0,0,-9]),.5),e.f.tube([[.6,0,-3.6],[.9,-1.6,-.4],[1.2,-2.7,3.2],[1.3,-4.2,5],[1.1,-7.4,5.2]],.42,F.iron,{steps:14,seg:6})}function Gf(e){let t=(e,t,n,r)=>[-1,-.42,.42,1].map(i=>[i*r,e-n*i*i,t-1.5*i*i]);e.shell([t(-11,15.6,0,7.4),t(-20,15.6,0,7.4)],{paint:F.dark,thick:.1,bevel:.04,round:[!1,!1]}),e.shell([t(-12.6,16.6,0,6),t(-14.6,16.8,.2,6)],{paint:F.bronze,thick:.4,bevel:.14,skirt:2,round:[!1,!1]}),e.shell([t(-14.2,17.2,.1,5.2),t(-15.3,17.5,.1,5.4)],{...Ff,paint:F.brass,thick:.6,bevel:.24,skirt:2}),e.shell([t(-15.65,17.3,.1,5.2),t(-16.9,17,.1,4.6)],{...Ff,paint:F.brass,thick:.8,bevel:.3,skirt:2}),e.f.box([2,2.7,1.6],[0,-12.4,19.2],F.bronze,{bevel:.3,cut:[[1,-1,0,.8],[-1,-1,0,.8]]}),e.f.box([1,1.5,1.4],[0,-12.4,19.8],J,{bevel:.24}),e.shell([[[-1,3,17.6],[1,3,17.6]],[[-1.7,-11,21.6],[1.7,-11,21.6]]],{...Ff,paint:F.brass,thick:.7,bevel:.34,skirt:2.4}),e.f.box([3,1.4,6.4],[0,-11,18.4],F.bronze,{bevel:.3});for(let[t,[n,r]]of[[5.6,3],[3.9,1.8],[2.2,.4]].entries())e.f.extrude([[-n/2,5.4],[n/2,5.4],[n*.34,r-3],[-n*.34,r-3]],5,[0,3,15.6+t*.8],[F.bronze,F.brass,J][t],{bevel:.3,rot:[-12,0,0]})}let Kf=[[0,17,0,-17.2,3.4],[3.7,16.6,6,-17.4,3.3],[7.1,14.8,25,-18.8,3.3],[10,11.9,43,-16.4,3.4],[12.2,7.8,60,-12.8,3.7]];function qf(e,[t,n,r,i,a]){let o=e.on([t,0,n],[0,r,0]),s=[0,0,-1],[c,l]=[-28.4,9.6],u=l/5;for(let e=0;c-l*(e-1)>-46;e++){let t=c-l*e,n=Math.min(t+l,i),r=-e*.9;o.block([a*1.2,n-t,1],[0,(t+n)/2,r-1.7],F.dark,{bevel:0,omit:s}),o.together(()=>{for(let e=t+.6;e<n-.4;e+=u)for(let t of[-1,1])o.block([a*.86,u*.74,1.9],[t*a*.2,e+(t>0?u/2:0)+.4,r-.7],F.brass,{rot:[0,t*20,t*56],bevel:.3,omit:s})}),e===0&&o.block([a*.98,1.8,2.4],[0,i-.6,.1],F.bronze,{bevel:.3,omit:s}),o.block([a*1.04,2.4,2.8],[0,t,r],F.bronze,{bevel:.34,omit:s}),o.block([a*.66,1.1,.8],[0,t,r+1.4],J,{bevel:.22,omit:s})}}function Jf(e,[t,n,r],i,a,o){let[s,c]=[.26,o?-1:1],l=(o,s,l,u)=>e.block([l,u,.36],[t+o*i,n+c*s*a,r],J,{bevel:.07,omit:[0,0,-1]});l(-.4,0,s,a),l(-.03,.5,i*.74+s,s),l(.34,.12,s,a*.76),l(.16,-.26,i*.36+s,s),l(-.02,-.07,s,a*.38)}function Yf(e){for(let t=0;t<8;t++){if(Pf(e,t,[7.7,1.04],[8.9,1.04],{paint:F.brass,thick:1.2,bevel:.26,edge:J,skirt:2}),Pf(e,t,[9.1,1.02],[12.6,1.03],{paint:F.bronze,thick:.7,bevel:.2,skirt:2}),t<4){let[n,r]=[Mf(t,1.025,10.85),Mf(t+1,1.025,10.85)],i=Math.hypot(r[0]-n[0],r[2]-n[2]),a=Math.atan2(n[2]-r[2],r[0]-n[0]),o=e.on([(n[0]+r[0])/2+Math.sin(a)*.72,10.85,(n[2]+r[2])/2+Math.cos(a)*.72],[0,a/I,0]);for(let e of[-1,1])Jf(o,[e*(i-.7)*.25,0,0],(i-.7)*.46,2.3,e>0)}Pf(e,t,[12.8,1.06],[14.6,1.1],{paint:F.brass,thick:1.4,bevel:.34,edge:J,skirt:2})}}function Xf(e){let t=[],n=0;for(let[r,i]of e)t.push([r,n],[r,i]),n=i;return[...t,...t.map(([e,t])=>[-e,t]).reverse()]}function Zf(e,t,n,r){let i=e=>Math.hypot(jf[e+1][0]-jf[e][0],jf[e+1][1]-jf[e][1]),a=jf.slice(1).reduce((e,t,n)=>e+i(n),0),o=t=>{let[n,o]=[t*a,0];for(;o<jf.length-2&&n>i(o);)n-=i(o++);let[s,c,l]=[Mf(o,e,r),Mf(o+1,e,r),n/i(o)];return[s[0]+(c[0]-s[0])*l,r,s[2]+(c[2]-s[2])*l]},[s,c]=[o(n/t),o((n+1)/t)];return{at:[(s[0]+c[0])/2,r,(s[2]+c[2])/2],yaw:Math.atan2(s[2]-c[2],c[0]-s[0])/I,half:Math.hypot(c[0]-s[0],c[2]-s[2])/2}}let Qf=[[14.4,9.4,.99,6],[18.6,11,.79,5],[24,10,.58,4]];function $f(e,t){for(let[n,[r,i,a,o]]of Qf.entries()){for(let t=0;t<o;t++){let{at:s,yaw:c,half:l}=Zf(a,o,t,r),u=e.on(s,[-5,c,0]),d=(e,t)=>Xf([[l-.1-e,i*.6-t],[l*.68-e,i*.81-t],[l*.36-e*.8,i-t]]);u.f.extrude(d(0,0),1.8,[0,0,0],F.brass,{bevel:.36,edgePaint:F.bronze}),n<2&&u.f.extrude(d(.9,1.2),1.2,[0,0,.75],n===1?F.brass:F.bronze,{bevel:.24,edgePaint:J})}if(n>0)for(let t=0;t<8;t++)Pf(e,t,[r-.6,a+.09],[r+.9,a+.07],{paint:F.bronze,thick:.8,bevel:.26,skirt:3,edge:J});let s=jf.map(([e,t])=>[e*a,-((t+2.5)*a-2.5)]);t.f.extrude([...s,...s.slice(1,-1).reverse().map(([e,t])=>[-e,t])],1,[0,r+4.2,0],F.bronze,{rot:[-90,0,0],bevel:.2})}t.f.lathe([0,28.4,-2.5],[[5.6,0],[5.6,2.4],[5,2.8],[4.8,4.2],[3.8,5.8],[2.2,6.8],[1.7,7],[1.7,8.2],[.9,8.7],[0,11.4]],F.bronze,{seg:16,paints:{1:J,5:F.brass,6:F.brass,7:J}});let n=t.on([0,14.4,14.2],[-5,0,0]);n.f.extrude(Xf([[4.4,14],[3,18.6],[1.6,21.4]]),5,[0,0,-2],F.bronze,{bevel:.4}),n.f.extrude(Xf([[5.4,11],[4.2,15.4],[2.8,18.8],[1.2,21.8]]),2.6,[0,0,0],F.brass,{bevel:.4,edgePaint:F.bronze}),n.f.extrude(Xf([[4.4,10],[3.2,14.4],[1.8,17.6]]),2.2,[0,0,.9],F.bronze,{bevel:.3,edgePaint:J}),n.f.extrude(Xf([[1.7,13.4],[.9,16.2]]),2,[0,0,1.6],F.brass,{bevel:.3}),n.cog([0,6,3],4.4,3.2,1.6,F.bronze,20,[0,0,0],F.brass),n.f.lathe([0,6,2.2],[[3.1,0],[3.1,1.4],[2.3,1.8],[2.3,1.2],[1.4,1.2],[1.4,2.2],[.7,2.7],[0,2.7]],F.brass,{rot:[90,0,0],seg:20,paints:{1:J,5:J}})}function ep(e){let t=e.on([13.6,-1.8,-1.6],[0,74,0]);t.cog([0,0,.6],7,5.2,2.2,F.bronze,20,[0,0,0],F.brass),t.arc({r:[4.4,5.8],z:[-1,2.8],paint:F.brass,edge:J,step:10}),t.arc({r:[2.7,4.2],z:[-1,1.8],paint:F.bronze,step:12}),t.f.lathe([0,0,0],[[2.6,0],[2.6,2.6],[2,3.2],[1.3,3.2],[1.3,2.4],[0,2.4]],F.brass,{rot:[90,0,0],seg:16,paints:{1:J}})}function tp(e,t){let n=8.2;for(let r=0;7.4-r*n>-46;r++){let i=7.4-r*n,a=1.03+r*.014;for(let t=3;t<8;t++)Pf(e,t,[i-n-.6,a],[i,.93+r*.014],{paint:F.brass,thick:.7,bevel:.2,skirt:1.6}),Pf(e,t,[i-n-1,a+.02],[i-n+1,a],{paint:F.bronze,thick:1,bevel:.34,skirt:1.6,edge:J});let o=-2.7-17.3*a;t.f.box([4.4,7.799999999999999,2.6],[0,i-n/2,o-.3],F.bronze,{bevel:.4,rot:[2,0,0],cut:[[1,0,-1,.8],[-1,0,-1,.8]]}),t.f.box([2.2,5.6,1.6],[0,i-n/2,o-1.7],F.brass,{bevel:.34,rot:[2,0,0]})}}function np(e){for(let[t,n]of[[1.7,.9],[-1,.7],[-3.7,.9]]){e.f.tube([[13.8,-6.6,t],[16.3,-10.4,t],[16.7,-24,t-.2],[17.8,-46,t-.6]],n,n>.8?F.brass:F.bronze,{steps:12,seg:8});for(let r of[-13,-21.4,-29.8,-38.2])e.f.lathe([16.2-r*.018,r,t-.1],[[n,-.7],[n*1.5,-.5],[n*1.5,.5],[n,.7]],J,{seg:8})}}function rp(e){for(let t=0;t<8;t++){let n=t<3?.56:.9;for(let[r,i,a]of[[-46,6,n],[6,15,.9]])Pf(e,t,[r,a],[i,a],{paint:F.dark,thick:.1,bevel:.03,skirt:.1})}}function ip(e,t){for(let t=0;t<6;t++)Ef(e,Mf(t,1.13,14.9),Mf(t+1,1.13,14.9),2.6);for(let[t,n]of[[1,!0],[2,!1],[3,!0],[5,!1]]){let{at:r,yaw:i}=Zf(1.05,6,t,14.8);Of(e.on(r,[0,i,0]),[0,0,.2],n)}let n=t.on([0,14.4,14.2],[-5,0,0]);for(let[e,t,r]of[[0,13.4,2.7],[-2.45,12,2.1],[2.45,12,2.1]])n.block([.5,1.9,.4],[e,t,r],F.window,{bevel:.05})}function ap(){let[e,t,n,r]=[new Sf,new Sf,new Sf,new Sf];If(e),rp(e),Yf(e),$f(e,r),ep(e),tp(e,r),np(e),ip(e,r),Kf.forEach((t,n)=>qf(n===0?r:e,t)),zf(t),Uf(Vf(t)),Bf(n),Wf(Vf(n)),Gf(r);let i=e.bake();return Cf([i,wf(i),wf(t.bake()),n.bake(),r.bake()])}let op=[[1,0,1,.84],[-1,0,1,.84],[1,0,-1,.84],[-1,0,-1,.84]];function sp(e,t,n,r,i=!1){let a=e;n.forEach((e,o)=>{a=a.on([0,o===0?0:n[o-1],0],[t[o],0,0]);let{f:s}=a,[c,l]=[r*(1-o*.1),r*(.9-o*.1)],u=o===n.length-1,d=c*.43;s.lathe([0,0,0],[[0,-c*.5],[d*.86,-c*.5],[d,-c*.44],[d,c*.44],[d*.86,c*.5],[0,c*.5]],F.bronze,{rot:[0,0,90],seg:16});for(let e of[-1,1])s.lathe([e*c*.48,0,0],[[d*.92,0],[d*.92,.24],[d*.7,.4],[d*.5,.4],[d*.5,.18],[d*.3,.18],[d*.3,.6],[0,.72]],F.brass,{rot:[0,0,-90*e],seg:12,paints:{1:J,5:J,6:J}});let f=a.on([0,0,0],[-t[o]/2,0,0]);f.f.box([c*.84,d*1.9,d*.8],[0,0,-d*.86],F.bronze,{bevel:.26,cut:[[0,1,-1,.82],[0,-1,-1,.82]]}),f.f.box([c*.5,d*1.2,d*.7],[0,0,-d*1.12],F.brass,{bevel:.24,cut:[[0,1,-1,.84],[0,-1,-1,.84]]});let p=d*.7;if(i&&u){s.box([c*.92,e*.5,c*.86],[0,p+e*.25,0],F.brass,{bevel:.2,cut:[...op,[.6,1,.5,.62],[-.8,1,-.2,.74]]}),s.box([c*.36,e*.66,c*.36],[.1,p+e*.42,0],F.iron,{bevel:.12,rot:[6,20,5],cut:[[.5,1,.3,.7]]}),s.tube([[-.5,p+e*.3,.3],[-.9,p+e*.62,.7],[-1.7,p+e*.7,1.7]],.22,F.bronze,{steps:8,seg:6});return}let m=u?e:e-l*.3,[h,g]=[(p+m)/2,m-p],_=u?.56:l/c;s.box([c*.94,g,c*.9],[0,h,0],F.brass,{bevel:.32,top:[_,_],cut:op}),s.box([c*1.1,g*.17,c*1.06],[0,p+g*.1,0],F.bronze,{bevel:.24,cut:op}),s.box([c*1.02,g*.1,c*.98],[0,p+g*.24,0],J,{bevel:.18,cut:op}),s.box([c*.66,g*.62,c*.36],[0,p+g*.62,-c*.36*(1+_)/2],F.bronze,{bevel:.24,top:[_,.8],rot:[(1-_)*c*.45/g/I,0,0]}),s.box([c*.34,g*.46,c*.34],[0,p+g*.62,-c*.45*(1+_)/2],F.brass,{bevel:.2,top:[_,.8],rot:[(1-_)*c*.45/g/I,0,0]}),s.box([c*.6,g*.56,c*.3],[0,p+g*.6,c*.36*(1+_)/2],F.bronze,{bevel:.24,top:[_,.7],rot:[-(1-_)*c*.45/g/I,0,0]}),u&&s.box([c*.5,g*.4,c*.26],[0,m-g*.12,-c*.24],J,{bevel:.18,rot:[10,0,0],top:[.7,.7]})})}function cp(){let e=new Sf,t=e.on([0,0,0],[6,0,-9]);t.f.lathe([0,0,0],[[7.6,-9],[7,1.2],[8,1.8],[8,3.6],[6.9,4.1],[6.2,7.6],[7.1,8.1],[7.1,10],[5.7,10.6],[5,12.6],[0,12.6]],F.brass,{seg:8,rot:[0,22.5,0],paints:{1:J,2:F.bronze,3:J,5:J,6:F.bronze,7:J}});let n=/* @__PURE__ */ new Map([[0,!0],[1,!1],[6,!1]]);for(let e=0;e<8;e++){let r=t.on([0,5.9,0],[0,e*45,0]);r.f.stud([0,3.1,6.5],.42,J);let i=n.get(e);i===void 0?(r.f.box([2.9,2.8,.9],[0,0,6.1],F.bronze,{bevel:.24,rot:[-11,0,0]}),r.f.box([1.7,1.6,.9],[0,0,6.4],F.brass,{bevel:.24,rot:[-11,0,0]})):Of(r.on([0,-2,6.3],[-11,0,0]),[0,0,0],i,.95)}for(let e=0;e<8;e++){let n=e=>[Math.sin((e*45+22.5)*I)*7.7,3.7,Math.cos((e*45+22.5)*I)*7.7];e!==7&&Ef(t,n(e),n(e+1),2.4)}t.f.lathe([0,13.4,0],[[0,-5.6],[3.1,-5.6],[3.6,-5],[3.6,5],[3.1,5.6],[0,5.6]],F.bronze,{rot:[0,0,90],seg:20});for(let e of[0,180]){let n=t.on([0,13.4,0],[e?24:-16,e,0]);n.f.box([8.4,5,1.6],[0,-.2,3.5],F.brass,{bevel:.36,top:[.86,.8],cut:[[1,1,0,.84],[-1,1,0,.84]]}),n.f.box([5.4,3.4,1.4],[0,-.3,4.2],F.bronze,{bevel:.3,top:[.86,.8],cut:[[1,1,0,.84],[-1,1,0,.84]]}),n.f.box([2.8,1.8,1.2],[0,-.4,4.8],F.brass,{bevel:.26})}for(let e of[-1,1])t.cog([e*5.2,13.4,0],3.3,2,1.2,F.bronze,14,[0,90,0],F.brass),t.f.lathe([e*5.2,13.4,0],[[2,0],[2,.8],[1.2,1.2],[0,1.2]],J,{rot:[0,0,-90*e],seg:12});let r=t.on([0,13.4,0],[-38,0,0]).on([0,1.6,0]),i=[[1,-1,0,.82],[-1,-1,0,.82]];r.f.box([11.6,11.8,4],[0,5.9,0],F.bronze,{bevel:.4,top:[1.2,.9],cut:i});for(let[e,[t,n,a]]of[[11,10.6,-1.7],[8,7.8,-2.6],[4.8,5,-3.4]].entries())r.f.box([t,n,1.8],[0,6.2,a],e===1?F.bronze:F.brass,{bevel:.38,top:[1.18,.9],cut:i});r.f.box([13.6,2.4,4.8],[0,11.6,0],F.brass,{bevel:.46}),r.f.box([5,9.4,2.8],[-4.2,4.8,1.8],F.brass,{bevel:.6,rot:[0,0,10],cut:[[1,1,0,.8],[-1,-1,0,.84]]}),r.f.box([3.9,8.8,2.6],[4.5,5.2,1.7],F.brass,{bevel:.6,rot:[0,0,-6],cut:[[-1,1,0,.84],[1,-1,0,.82]]});let a=r.on([.7,5.8,1.6]);a.arc({r:[2.4,3.5],z:[0,2.2],paint:F.brass,edge:J,step:15}),a.arc({r:[1.3,2],z:[0,1.4],paint:F.bronze,edge:J,step:20}),a.f.lathe([0,0,0],[[2.4,.5],[.8,.5],[.8,1.1],[0,1.2]],F.dark,{rot:[90,0,0],seg:16}),r.f.studs([-5.4,11.6,2.45],[5.4,11.6,2.45],5,.36,J);let o=(e,t,n,i=0)=>r.on([e,t,0],[0,i,n]);return sp(o(-5.4,13,21,12),[12,40,46],[9,7,6],4.1),sp(o(-1.8,13.7,6),[0,36,44],[10,7.8,6.6],4.3),sp(o(2.1,13.5,-8),[12,48,24],[9.2,7,5.4],4.1,!0),sp(o(5.7,12.6,-25,-12),[2,50,46],[7.6,5.8,5],3.5),sp(r.on([-5.2,3.2,1.8],[22,30,58]),[0,30,40],[7.6,6.6,6],4.7),e.f.lathe([0,0,0],[[16,-1],[12.5,.9],[9.4,2.2],[0,2.4]],F.stoneDark,{seg:15}),Af(e,11.6,11.6,15,dr(77)),e.bake()}let lp=(e,t,n,r=0)=>e.on([Math.sin(t*I)*n,Math.cos(t*I)*n,r],[0,0,-t]);function up(e){e.f.box([10.2,4,12],[0,.8,-.5],F.bronze,{top:[.94,.96],bevel:.7}),e.f.box([7.2,4,11],[0,3.8,-.5],F.brass,{top:[.92,.96],bevel:.7}),e.f.box([4.2,3.6,10],[0,7,-.5],F.bronze,{top:[.86,.94],bevel:.7})}function dp(e){let t=/* @__PURE__ */ new Set([3,4,19]),n=/* @__PURE__ */ new Set([4,6,7,9,15,31,32,38,41]);for(let n=0;n<24;n++){let[r,i]=[n*360/24+.35,(n+1)*360/24-.35];if(!(r>128&&i<232)){if(t.has(n))for(let[t,a]of[[95,-3],[101,-3],[98,3]])e.arc({r:[t-.8,t+.8],z:[a-.8,a+.8],a:[r-.6,n===19?i:n===3?i+.6:r+5+t%5*1.6],paint:F.iron,step:3});else{e.arc({r:[91,105],z:[-7,6],a:[r,i],paint:n%2?F.brass:F.bronze,edge:J,bevel:1.1,step:3}),e.arc({r:[93.4,102.6],z:[5,7.6],a:[r+1.1,i-1.1],paint:n%2?F.bronze:F.brass,edge:J,bevel:.7,step:3}),e.arc({r:[95.6,100.4],z:[7,9],a:[r+2.3,i-2.3],paint:n%6==1?F.verdigris:F.brass,bevel:.5,step:3});for(let t of[r+.8,i-.8])for(let n of[92.6,103.4])lp(e,t,n,6).f.stud([0,0,0],.7,J)}}}for(let r=0;r<48;r++){let i=(r+.5)*360/48;n.has(r)||i>128&&i<232||t.has(Math.floor(i*24/360))||up(lp(e,i,105))}}function fp(e){for(let[t,n]of[[-126,21],[27,126]])e.arc({r:[76,86],z:[-3,2.4],a:[t,n],paint:F.brass,edge:J,bevel:.7,step:3}),e.arc({r:[75.4,77.4],z:[-4,4],a:[t,n],paint:F.bronze,edge:J,bevel:.5,step:3}),e.arc({r:[84.6,86.6],z:[-4,4],a:[t,n],paint:F.bronze,edge:J,bevel:.5,step:3});for(let t=-126;t<=126;t+=3){if(t>20&&t<28)continue;let n=t%15==0,r=lp(e,t,81,2.6);r.block([n?1.5:.6,n?6.4:3.2,1],[0,n?0:1.6,0],n?F.brass:J,{bevel:n?.2:0}),n&&(r.block([4,4,1],[0,0,0],F.bronze,{bevel:.3}),r.block([2.7,2.7,1.8],[0,0,0],F.brass,{bevel:.26}),t%30==0&&t!==60&&t!==-90&&r.f.lathe([0,0,1],[[1,0],[1,.5],[.6,.9],[0,1]],F.lamp,{rot:[90,0,0],seg:10}))}for(let t=-120;t<=120;t+=20)t!==60&&t!==-60&&lp(e,t,89).f.box([4.4,9,5],[0,0,0],F.iron,{bevel:.5,top:[1.5,1]})}function pp(e){e.arc({r:[20,26],z:[-10.4,-3.6],paint:F.bronze,edge:J,bevel:.7,step:6}),e.arc({r:[21.6,24.4],z:[-11.2,-2.4],paint:F.brass,bevel:.5,step:6});for(let[t,n]of[[0,77],[36,77],[72,44],[108,77],[-36,77],[-72,77],[-108,77]]){let r=lp(e,t,0,-7),[i,a]=[(24+n)/2,n-24],o=n<70,s=o?.86:.7,c=o?[[.7,1,.2,.86]]:[];r.f.box([7,a,4],[0,i,0],F.bronze,{bevel:.6,top:[s,.86],cut:c}),r.f.box([3.4,a-3,5.6],[0,i,0],F.brass,{bevel:.5,top:[s,.86],cut:c});for(let[e,t,n]of[[11,4,27],[9,3.4,30.2]])r.f.box([e,t,6.4],[0,n,0],n<28?F.brass:F.bronze,{bevel:.6});if(!o)for(let[e,t,n]of[[14,3.6,76.4],[10.4,3.4,73.4],[7.6,3,70.6]])r.f.box([e,t,7],[0,n,0],n>76||n<72?F.bronze:F.brass,{bevel:.6})}}function mp(e,t,n,r,i,a,o){e.arc({r:[t-r,t],z:[-1.7,1.7],paint:F.brass,edge:J,bevel:.6,step:4}),e.arc({r:[t-r*.72,t-r*.28],z:[-2.5,2.5],paint:F.bronze,edge:J,bevel:.4,step:4});for(let n=0;n<o;n++){let i=n*360/o;n%17!=5&&lp(e,i,t-r).block([t*3.1/o,1.8,2.6],[0,-.6,0],F.bronze,{bevel:0,omit:[0,1,0]}),n%12==4&&lp(e,i,t-r*.5,2.6).f.lathe([0,0,0],[[.8,0],[.8,.4],[.4,.7],[0,.8]],F.lamp,{rot:[90,0,0],seg:8})}for(let r of[0,180])lp(e,r,t).f.lathe([0,-.5,0],[[2.6,0],[2.6,1.4],[1.5,1.8],[1.5,n-t+1]],F.bronze,{seg:12});let s=lp(e,a,t-r/2);s.f.lathe([0,0,0],hp(i),F.verdigris,{seg:18}),s.cog([0,0,0],i*1.45,i*1.1,i*.3,F.brass,0,[70,0,0])}let hp=(e,t=12)=>Array.from({length:t+1},(n,r)=>[Math.sin(r/t*Math.PI)*e,-Math.cos(r/t*Math.PI)*e]);function gp(e){let t=e.on([0,0,-7],[0,0,-22]);t.f.lathe([0,0,0],hp(13.4,16),F.bronze,{seg:32});for(let e=0;e<6;e++)t.on([0,0,0],[0,e*30,0]).arc({r:[13,14.4],z:[-.8,.8],paint:F.brass,edge:J,bevel:.2,step:8});for(let e of[-7.6,7.6])t.f.lathe([0,e,0],[[10.6,-.9],[12.2,-.9],[12.2,.9],[10.6,.9]],F.brass,{seg:32});for(let e of[0,180])t.on([0,0,0],[0,0,e]).f.lathe([0,12.8,0],[[4,0],[4,1.2],[2.6,1.8],[2.6,3.6],[1.7,4],[1.7,9]],F.brass,{seg:16,paints:{1:J}});e.on([0,0,-7],[28,0,-22]).cog([0,0,0],17.6,15.6,1.8,F.brass,30,[90,0,0],J);for(let e=0;e<12;e++){let n=e*30*I;e%5!=2&&t.block([1.5,3,.7],[Math.sin(n)*13.2,0,Math.cos(n)*13.2],F.window,{rot:[0,n/I,0],bevel:.1})}}function _p(e,t,n,r){let i=[0,0,-1];e.block([t*.6,n*.66,.6],[0,n*.42,.1],F.stoneDark,{bevel:0,omit:i});for(let r of[-1,1])e.block([t*.17,n*.7,2.6],[r*t*.42,n*.41,.9],F.stoneWarm,{bevel:.3,omit:i}),e.block([t*.1,n*.62,1.5],[r*t*.29,n*.4,.5],F.stone,{bevel:.2,omit:i});for(let[r,a]of[1.12,.8,.46].entries())e.block([t*a,n*.07,3-r*.5],[0,n*(.785+r*.068),1],r===1?F.stoneDark:F.stoneWarm,{bevel:.26,omit:i});if(e.block([t*.08,n*.6,1.1],[0,n*.41,.4],F.stone,{bevel:.16,omit:i}),r)for(let r of[-1,1])e.block([t*.07,n*.2,.3],[r*t*.14,n*.5,.45],F.window,{bevel:.04,omit:i})}function vp(e,t,n){let r=[[50,26,.92],[40,27,.9],[30,24,.9],[21,19,.9],[13,13,.9]],i=[[1,0,1,.92],[-1,0,1,.92],[1,0,-1,.92],[-1,0,-1,.92]],a=-4;for(let[o,[s,c,l]]of r.entries()){if(t&&o===4){for(let[t,n,r,i,o,s]of[[0,5,0,12,7,.6],[-5,0,90,11,11,-.5],[0,-5,0,12,4.6,-.4],[5,-1.6,90,7,5,.7]])e.f.box([i,o,2.8],[t,a+o/2,n],F.stone,{bevel:.3,rot:[0,r,0],cut:[[s,1,0,.7]]});for(let t=0;t<5;t++)e.f.box([3+n()*3,2+n()*2,3+n()*3],[(n()-.5)*13,a+1.4,(n()-.5)*13],F.stoneDark,{bevel:.3,rot:[n()*30,n()*80,n()*30],cut:[[n()-.5,1,n()-.5,.7]]});return}e.f.box([s,c,s],[0,a+c/2,0],o%2?F.stoneWarm:F.stone,{bevel:.6,top:[l,l],cut:i}),o>0&&e.f.box([s*1.05,2,s*1.05],[0,a+1,0],F.stoneDark,{bevel:.4,cut:i}),e.f.box([s*l+.8,1.2,s*l+.8],[0,a+c-3,0],F.brass,{bevel:.3,cut:i}),e.f.box([s*l+2.2,1.8,s*l+2.2],[0,a+c-1.2,0],F.stoneDark,{bevel:.4,cut:i}),e.f.box([s*l+4,1.6,s*l+4],[0,a+c+.3,0],F.stone,{bevel:.4,cut:i});let r=2.4+s*.05,u=s*(1+l)/4-r*.2;for(let t of[-1,1])for(let n of[-1,1])e.f.box([r,c+3.6,r],[t*u,a+(c+3.6)/2,n*u],F.stoneWarm,{bevel:.4,top:[.84,.84]}),e.f.box([r*1.1,1,r*1.1],[t*u,a+c+3.6,n*u],F.bronze,{bevel:.24}),e.f.lathe([t*u,a+c+4,n*u],[[r*.52,0],[r*.36,r*.5],[r*.14,r*.9],[0,r*1.9]],F.brass,{seg:4,rot:[0,45,0]});for(let t of[0,90,-90]){let r=e.on([0,a,0],[0,t,0]).on([0,0,s/2],[-Math.atan(s*(1-l)/2/c)/I,0,0]);if(t===0&&o===0)for(let e of[-1,1])_p(r.on([e*15.2,0,0]),8.6,c,!1);else(t!==0||o!==1)&&_p(r,s*.46,c,o>1||n()<.5)}if(o<3){let t=s*l/2+1.6;for(let[n,r]of[[[-t,t],[t,t]],[[t,t],[t,-t]],[[-t,t],[-t,-t]]])Ef(e,[n[0],a+c+1.1,n[1]],[r[0],a+c+1.1,r[1]],4)}a+=c}e.f.lathe([0,a,0],[[7,0],[7,2.6],[8,3.2],[8,5],[7.2,5.4],[6.8,8.4],[5,11.6],[2.4,13.4],[1.8,13.8],[1.8,16],[1,16.6],[0,24]],F.brass,{seg:8,rot:[0,22.5,0],paints:{0:F.stoneDark,1:F.bronze,2:F.bronze,3:J,8:F.bronze}}),e.cog([0,a+15,0],4,2.8,.8,F.brass,0,[90,0,0])}function yp(e){let t=e.on([0,0,47]);Df(t,[0,0,0],13,40,.56,.61,F.stoneWarm);for(let e of[-1,1])t.f.extrude([[0,0],[24.6,0],[24.6,23.6],[0,1.4]],2.2,[e*7.6,0,0],F.stone,{rot:[0,90,0],bevel:.24}),Ef(t,[e*7.6,1.4,-.3],[e*7.6,23.4,-24.2],3),t.f.box([3.4,5.4,3.4],[e*7.6,2.7,1.4],F.stoneWarm,{bevel:.3,top:[.86,.86]}),t.block([1.5,2,1.5],[e*7.6,6.4,1.4],F.lamp,{bevel:.2}),t.f.box([2.4,.8,2.4],[e*7.6,7.8,1.4],F.bronze,{bevel:.2});let n=e.on([0,22,20],[-4.2,0,0]);Of(n,[0,.6,.6],!0,1.7);for(let e of[-1,1])n.block([3,21,2.6],[e*11.6,11,.6],F.stoneWarm,{bevel:.36,omit:[0,0,-1]});n.block([22,13.4,.5],[0,14.6,0],F.stoneDark,{bevel:0,omit:[0,0,-1]});for(let[e,t,r,i]of[[-3.6,13.4,5.6,20],[5.2,17,3.4,12]]){let a=n.on([e,t,1.3]);a.cog([0,0,0],r,r*.66,1.5,F.bronze,i,[0,0,0],F.brass);for(let e of[0,60,120])a.block([r*.16,r*1.4,.8],[0,0,0],F.brass,{rot:[0,0,e],bevel:.12});a.f.lathe([0,0,0],[[r*.24,0],[r*.24,1.2],[r*.14,1.7],[0,1.7]],J,{rot:[90,0,0],seg:12})}}function bp(){let e=dr(4091),t=new Sf,n=t.on([0,55,0]);dp(n),fp(n),pp(n);let r=n.on([0,0,0],[0,0,24]).on([0,0,0],[0,32,0]);mp(r,69,76,7.4,4.6,58,96),mp(r.on([0,0,0],[0,0,78]).on([0,0,0],[0,-40,0]),47,62,5.6,3.4,212,72),gp(n);for(let n of[-1,1]){let r=n*124,i=t.on([r,0,-4]);vp(i,n<0,e),yp(i);for(let e of[38,72])t.f.box([24,6,22],[n*101,e,0],F.bronze,{bevel:.8}),t.f.box([18,3,24],[n*101,e,0],F.brass,{bevel:.6}),t.f.studs([n*101-6,e,12.1],[n*101+6,e,12.1],4,.7,J)}for(let[e,[n,r]]of[[176,60],[156,48],[136,36]].entries())t.f.box([n,2.4,r],[0,1.2+e*2.4,0],e%2?F.stoneWarm:F.stone,{bevel:.4});Df(t,[0,0,40.6],34,18,.4,.55,F.stoneWarm);for(let e of[-1,1]){Ef(t,[e*17.6,.2,40],[e*17.6,7.3,30.6],2.4),Ef(t,[e*18,7.2,17.4],[e*67,7.2,17.4],4);for(let n of[22,44])t.block([2,7,2],[e*n,8.3,20],F.stone,{bevel:.24,top:[.7,.7]}),t.block([1.3,1.8,1.3],[e*n,12.4,20],F.lamp,{bevel:.2}),t.block([2,.6,2],[e*n,13.6,20],F.bronze,{bevel:.16})}let i=t.on([74,-76,62],[-30,-34,8]);i.arc({r:[91,105],z:[-7,6],a:[-12,7],paint:F.brass,edge:J,bevel:1.1,step:3}),i.arc({r:[93.4,102.6],z:[5,7.6],a:[-10.6,5.6],paint:F.bronze,edge:J,bevel:.7,step:3});for(let e of[-8,.4])up(lp(i,e,105));for(let[e,n,r]of[[-62,58,30],[-48,74,110],[96,66,-40]])up(t.on([e,2,n],[64,r,14]));return t.bake()}function xp(e,t,n,r=1){return e.applyMatrix4(yf(t,n).scale(new D(r,r,r)))}function Sp(){let e=new Sf;return e.f.lathe([0,0,0],[[30,-1.5],[25,.8],[19,2.4],[0,2.8]],F.stoneDark,{seg:19}),Af(e,22,24,24,dr(311)),e.bake()}function Cp(){let[e,t]=[33,17.4],n=new Sf;kf(n,e,2.75,0);let r=n.on([0,e+.2,0],[0,0,3]);r.f.box([t,.8,2.6],[t/2,0,0],F.bronze,{bevel:.16});for(let e of[-1,1])Ef(r,[-1,.4,e*1.2],[t-1,.4,e*1.2],2.4);return Tf(r,[1,-6,0],[8,-.3,0],.7,F.bronze,.12),n.bake()}let wp={at:[150,26,210],rot:[-14,209,28],size:.95};function Tp(){return[Cf([xp(ap(),wp.at,wp.rot,wp.size),xp(Sp(),[136,0,213],[0,215.5,0]),xp(Cp(),[175,0,186],[0,223.7,0]),xp(cp(),[85,0,165],[0,172,0],.78)]),xp(bp(),[-40,0,330],[0,180,0])].flatMap(e=>[...pf(ar(e,32))])}let Ep={x:37,y:17},Dp=null;function Op(){if(Dp)return Dp;let e=/* @__PURE__ */ new Uint16Array(65536),t=49734321;for(let n=0;n<e.length;n++){t=Math.imul(t^t>>>15,t|1)+1831565813|0;let r=t^t>>>14;r=Math.imul(r^r>>>7,r|61)^r,e[n]=wt.toHalfFloat((r>>>0)/4294967296)}let r=/* @__PURE__ */ new Uint16Array(131072);for(let t=0;t<256;t++)for(let n=0;n<256;n++){let i=(t*256+n)*2;r[i]=e[t*256+n],r[i+1]=e[(t+Ep.y)%256*256+(n+Ep.x)%256]}return Dp=new Zt(r,256,256,1030,1016),Dp.wrapS=Dp.wrapT=n,Dp.minFilter=Dp.magFilter=o,Dp.needsUpdate=!0,Dp}Op();let kp=`
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }

uniform highp sampler2D tNoise;
float vnoise(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*f*(f*(f*6.-15.)+10.); return textureLod(tNoise, (i + f + .5) / 256., 0.).r; }
float vnoise3(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*(3.-2.*f);
  vec2 t = textureLod(tNoise, (i.xy + f.xy + vec2(${Ep.x}., ${Ep.y}.) * i.z + .5) / 256., 0.).rg; return mix(t.x, t.y, f.z); }
vec2 noiseAt(ivec2 k){ return texelFetch(tNoise, k & 255, 0).rg; }
float evenNoise(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*f*(f*(f*6.-15.)+10.); ivec2 k = ivec2(i);
  return mix(mix(noiseAt(k).r, noiseAt(k + ivec2(1, 0)).r, f.x), mix(noiseAt(k + ivec2(0, 1)).r, noiseAt(k + ivec2(1, 1)).r, f.x), f.y); }
float evenNoise3(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*(3.-2.*f); ivec2 k = ivec2(i.xy) + ivec2(${Ep.x}, ${Ep.y}) * int(i.z);
  vec2 t = mix(mix(noiseAt(k), noiseAt(k + ivec2(1, 0)), f.x), mix(noiseAt(k + ivec2(0, 1)), noiseAt(k + ivec2(1, 1)), f.x), f.y); return mix(t.x, t.y, f.z); }
float fbm(vec2 p){ float a = .5, s = 0.; mat2 m = mat2(.8,.6,-.6,.8); for(int i=0;i<5;i++){ s += a*vnoise(p); p = m*p*2.03; a *= .5; } return s; }
float fbm3(vec3 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vnoise3(p); p = p*2.02 + 7.3; a *= .5; } return s; }
`,Ap=[`WALL`,`SLAB`,`GRAIN`,`DRIFT`,`PACK`,`ICE`,`WEAR`,`SCAR`,`ROCK`,`FIELD`],jp={WALL:9.2,SLAB:14,GRAIN:2.4,DRIFT:16,PACK:8,ICE:12,WEAR:1,SCAR:2.8,ROCK:360,FIELD:320},Mp={WALL:[-.02,.15],SLAB:[-.04,.2],GRAIN:[-.02,.04],DRIFT:[-.08,.28],PACK:[-.08,.14],ICE:[0,1],WEAR:[0,1],SCAR:[-.5,.7],ROCK:[0,40],FIELD:[0,1]},Np={WALL:2,SLAB:2,GRAIN:1,DRIFT:.8,PACK:.8,ICE:.5,WEAR:1,SCAR:1.6,ROCK:2.5,FIELD:1},Pp=(e,t)=>`float ${e}(int k){ ${Ap.map((e,n)=>`if (k == ${n}) return ${t(e).toFixed(3)};`).join(` `)} return 1.; }`,Fp=Ap.map((e,t)=>`const int ${e} = ${t};`).join(` `);`${kp}`,`${Pp(`span`,e=>jp[e])}${Pp(`steep`,e=>Np[e])}${Pp(`low`,e=>Mp[e][0])}${Pp(`deep`,e=>Mp[e][1])}`,`${Fp}${1024 .toFixed(1)}`;function Ip(e,t){let n=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},[r,i]=[Math.floor(e),Math.floor(t)],[a,o]=[e-r,t-i],[s,c]=[a*a*(3-2*a),o*o*(3-2*o)];return(n(r,i)*(1-s)+n(r+1,i)*s)*(1-c)+(n(r,i+1)*(1-s)+n(r+1,i+1)*s)*c}function Lp(e,t){let[n,r,i]=[0,.5,1];for(let a=0;a<6;a++){let a=(1-Math.abs(Ip(e,t)*2-1))**2;n+=a*r*i,i=Math.min(a*1.6,1),r*=.5,[e,t]=[e*1.62+t*1.21+3.1,t*1.62-e*1.21-7.7]}return n}let Rp=[[45,1500,720,700],[9,1950,620,620],[-24,1700,560,560],[66,1350,470,480],[84,1650,640,640],[-58,1500,330,520],[-88,1800,420,620],[118,1450,560,560],[-122,1600,600,600],[150,1750,700,640],[-155,1850,640,620],[180,2e3,760,700]],zp=e=>640+420*Math.max(0,Math.cos((e-180)*Math.PI/180))**3;function Bp(){let[e,t]=[760,110],n=new Float32Array((e+1)*(t+1)*3),r=Rp.map(([e,t,n,r])=>[Math.sin(e*Math.PI/180)*t,Math.cos(e*Math.PI/180)*t,n,r]),i=0;for(let a=0;a<=t;a++)for(let o=0;o<=e;o++){let s=o/e*360,c=s*Math.PI/180,l=zp(s),u=l+(2480-l)*(a/t)**1.15,[d,f]=[Math.sin(c)*u,Math.cos(c)*u],p=0;for(let[e,t,n,i]of r){let r=Math.hypot(d-e,f-t)/i;r<1&&(p=Math.max(p,n*(1-r)**1.25))}let m=Lp(d/520+4,f/520-9),h=Math.min((u-l)/260,1),g=h*h*(3-2*h)*(m*210+p*(.5+m*.78))-6;n.set([d,g,f],i),i+=3}let a=Array.from({length:12},()=>[]);for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t;a[Math.floor(t/e*12)].push(r,r+e+2,r+1,r,r+e+1,r+e+2)}let o=new Rt;o.setAttribute(`position`,new Dt(n,3)),o.setIndex(a.flat()),o.computeVertexNormals();let s=[],c=0;for(let e of a)s.push({start:c,count:e.length,ball:new ze().setFromPoints(e.map(e=>new D().fromArray(n,e*3)))}),c+=e.length;return{geometry:o,patches:s}}let Y=(e,t,n,r,i,a,o={})=>({skin:e,x:22+t,z:n,w:r,d:i,top:a,low:o.low??0,yaw:o.yaw??0,...o.round?{round:!0}:{}}),Vp=(e,t,n,r,i,a)=>[Y(e,-t,n,r,i,a),Y(e,t,n,r,i,a)],Hp=(e,t,n,r)=>[...Vp(`wall`,n+8+(t-n-8)/2,e,t-n-8,8,r-8),...Vp(`post`,n+4,e,8,14,r),Y(`lintel`,0,e,n*2,12,r,{low:r-9})],Up=[Y(`hall`,0,-790,150,36,38),...[-734,-676,-612].flatMap((e,t)=>[Y(`hall`,-98,e,38,54-t*2,30+t*5),Y(`hall`,98,e,38,52+t,40-t*4)]),Y(`stack`,-46,-706,24.4,12.6,10.5),Y(`stack`,-46,-692,24.4,12.6,5.2),Y(`stack`,40,-690,12.6,24.4,13.1,{yaw:.2}),Y(`stack`,-8,-652,24.4,12.6,10.5,{yaw:-.12}),Y(`stack`,52,-628,24.4,12.6,10.5),Y(`stack`,52,-614,24.4,12.6,7.9),Y(`stack`,-30,-606,12.6,24.4,13.1),Y(`tank`,-56,-648,24,24,25,{round:!0}),Y(`tank`,24,-606,18,18,18,{round:!0}),...[-1,1].flatMap(e=>[Y(`leg`,e*66,-672,6,6,40),Y(`leg`,e*66,-650,6,6,40)]),Y(`beam`,0,-661,146,10,48,{low:40})],Wp=[...[-530,-474,-414,-364].flatMap((e,t)=>[Y(`tower`,-114,e,38,[50,54,58,42][t],[62,48,74,52][t]),Y(`tower`,114,e,38,[50,54,58,42][t],[54,70,50,66][t])]),Y(`tower`,-56,-520,42,36,30),Y(`tower`,58,-522,40,34,40),Y(`tower`,-58,-446,40,42,44),Y(`tower`,56,-446,44,38,27),Y(`tower`,-56,-384,44,36,31),Y(`tower`,60,-382,38,38,46),Y(`tower`,0,-404,30,26,19),Y(`deck`,0,-484,190,17,27,{low:23}),...Vp(`pier`,29,-484,5,9,23),...Vp(`pier`,88,-484,5,9,23)],Gp=[...[-306,-254,-204].flatMap((e,t)=>[Y(`hall`,-96,e,40,[48,52,46][t],[36,50,40][t]),Y(`hall`,96,e,40,[48,52,46][t],[44,34,52][t])]),Y(`berm`,-40,-290,24,8,12,{yaw:.18}),Y(`berm`,38,-284,24,8,12,{yaw:-.25}),Y(`berm`,-36,-228,20,8,12,{yaw:-.3}),Y(`berm`,42,-224,20,8,12,{yaw:.2}),Y(`tank`,0,-262,15,15,20,{round:!0})],Kp=[{z:-566,half:22,top:38},{z:-336,half:22,top:40},{z:-166,half:24,top:40}],qp=[...Up,...Hp(Kp[0].z,118,Kp[0].half,Kp[0].top),...Wp,...Hp(Kp[1].z,118,Kp[1].half,Kp[1].top),...Gp,...Hp(Kp[2].z,80,Kp[2].half,Kp[2].top)],Jp=Kp.map(({z:e,half:t,top:n})=>Y(`gate`,0,e,t*2,5,n-9)),Yp=Jp.flatMap((e,t)=>[-1,1].map(n=>({door:e,after:t+1,x:22+n*e.w*1.48/2,z:e.z,w:e.w/2,d:e.d,yaw:0,low:0,top:e.top}))),Xp=(e,t,n,r,i)=>{let a=(-7+e*30)*Math.PI/180,[o,s,c,l]=[Math.sin(a),Math.cos(a),(t+n)/2,142+r/2];return{x:o*l-s*c,z:s*l+o*c,w:n-t,d:r,yaw:a+Math.PI,low:0,top:i}},Zp=(e,t)=>({x:e,z:-141.4,w:21,d:12,yaw:0,low:0,top:t}),Qp={gatehouses:[Zp(-25,38),Zp(69,31)],pipes:Xp(5,-34,37,17,21),climb:Xp(7,-37,22,13,23)},$p=[...Qp.gatehouses,Qp.pipes,Qp.climb],em=(e,t,n,r)=>({after:e,how:`rect`,x0:22-t,x1:22+t,z0:n,z1:r});em(0,78,-758,-570),em(1,19,-574,-556),em(1,95,-560,-342),em(2,19,-346,-326),em(2,76,-330,-174),em(3,21,-178,-60),[...$p,...Yp];let tm=new Map([...qp,...Jp,...$p].map((e,t)=>[e,t+1]));for(let e of Yp)tm.set(e,tm.get(e.door));let nm=tm;({...vr.places[0]}),{...vr.places[1]},{...vr.places[2]},[...Kp.map(({z:e})=>({x:22,z:e+15}))];let rm=Math.SQRT1_2,im=1-rm,X={color:7236195,metal:0,rough:.88},am={...F.bronze,glow:.02},om=[0,90,180,270];var sm=class{sink=new j;heap=new Br;pieces=0;lots=[];get size(){return[this.sink.vertexCount,this.heap.size]}claim(e,t){this.lots.push({home:e,from:t,to:this.size})}next(){let e=Math.sin(++this.pieces*91.7+4.3)*43758.5453;return e-Math.floor(e)}facet(e,t,n){let r=new D().subVectors(e[1],e[0]).cross(new D().subVectors(e[2],e[0]));if(r.lengthSq()<1e-10)return;r.normalize();let i=Math.abs(r.y)>.92?new D(1,0,0):new D(r.z,0,-r.x).normalize(),a=new D().crossVectors(r,i);for(let o=1;o+1<e.length;o++)for(let s of[e[0],e[o],e[o+1]])this.heap.put(s.x,s.y,s.z,r.x,r.y,r.z,t,0,i.dot(s),a.dot(s),.16,n)}toGeometry(){let e=[this.sink.heap,this.heap];for(let{home:t,from:n,to:r}of this.lots)for(let[i,a]of e.entries())a.reseed(n[i],r[i],e=>t+Math.min(e,.9999));return Br.geometry(...e)}},cm=class e extends L{yard;fine;constructor(e,t,n,r){super(e.sink,t,n),this.yard=e,this.fine=r}sub(t,n=[0,0,0],r=this.fine){return new e(this.yard,this.at(t),this.rot(n),r)}box(e,t,n,r={}){return this.fine&&r.bevel!==0?super.box(e,t,n,r):this.slab(e,t,n,{top:r.top,shift:r.shift,rot:r.rot,under:!0})}slab([e,t,n],r,i,{top:a=[1,1],shift:o=[0,0],corner:s=0,rot:c,panel:l,slant:u=[0,0],under:d=!1}={}){let f=c?this.sub(r,c):this,[p,m,h]=c?[0,0,0]:r,g=this.yard.next(),_=r=>{let[i,c]=r?[e*a[0]/2,n*a[1]/2]:[e/2,n/2],l=r?s*Math.min(a[0],a[1]):s;return(s>0?[[l-i,c],[i-l,c],[i,c-l],[i,l-c],[i-l,-c],[l-i,-c],[-i,l-c],[-i,c-l]]:[[-i,c],[i,c],[i,-c],[-i,-c]]).map(([e,n])=>{let a=r?[u[0]*(e/i),u[1]*(n/c)].reduce((e,t,n)=>e+(t+Math.abs(u[n]))/2,0):0,[s,l]=r?o:[0,0];return new D(...f.at([p+e+s,m+(r?t/2-a:-t/2),h+n+l]))})},[v,y]=[_(!1),_(!0)],b=v.length;for(let e=0;e<b;e++){let t=(e+1)%b,n=[v[e],v[t],y[t],y[e]],r=s>0?e%2==0:!0;l&&r&&(!l.front||e===0)?this.wall(n,i,l,g):this.yard.facet(n,i,g)}return this.yard.facet(y,i,g),d&&this.yard.facet([...v].reverse(),i,g),this}wall(e,t,{inset:n,depth:r},i){let[a,o,s,c]=e,[l,u]=[n/a.distanceTo(o),n/a.distanceTo(c)];if(l>.4||u>.4)return this.yard.facet(e,t,i);let d=(e,t)=>a.clone().lerp(o,e).lerp(c.clone().lerp(s,e),t),f=[d(l,u),d(1-l,u),d(1-l,1-u),d(l,1-u)],p=new D().subVectors(o,a).cross(new D().subVectors(c,a)).normalize().multiplyScalar(-r),m=f.map(e=>e.clone().add(p));for(let n=0;n<4;n++){let r=(n+1)%4;this.yard.facet([e[n],e[r],f[r],f[n]],t,i),this.yard.facet([f[n],f[r],m[r],m[n]],F.stoneDark,i)}this.yard.facet(m,F.stoneDark,i)}};let lm=(e,t)=>(n,r,i=0)=>new cm(e,[Math.sin(n*I)*r,i,Math.cos(n*I)*r],[0,n+180,0],t);function Z(e,t,[n,r,i],a,o={}){let[s,c,l]=t,{inset:u=0,corner:d=0,cut:f=[],panel:p,...m}=o,h=m.top??[(s-u*2)/s,(l-u*2)/l];if(!e.fine||m.bevel===0){e.slab(t,[n,r+c/2,i],a,{...o,top:h});return}let g=[...f];if(d>0){let[e,t]=[s*h[0],l*h[1]],[n,r]=[(s+l)/2*rm,(e+t)/2*rm],[i,a]=[n-d*rm,r-d*Math.min(h[0],h[1])*rm],o=(i-a)/c,u=(i+a)/2/Math.max(n-o*c/2,r+o*c/2);for(let e of[-rm,rm])for(let t of[-rm,rm])g.push([e,o,t,u])}let _=p&&(p.front?[0]:om).map(e=>({dir:[Math.sin(e*I),0,Math.cos(e*I)],inset:p.inset,depth:p.depth,paint:F.stoneDark}));e.box(t,[n,r+c/2,i],a,{bevel:cr(Math.min(s,c,l)*.06,.05,.5),omit:[0,-1,0],...m,top:h,cut:g,..._?{faces:_}:{}})}function um(e,t,n,[r,i,a],o,s,c=0,l=F.stone){for(let[u,d]of[.4,.72,1].entries()){let f=o*d;Z(e,[t+f*2,s/3,n+f*2],[r,i+s*u/3,a],u===1?l:F.stone,{corner:c>0?c+f*.6:0,bevel:0,under:!0})}return i+s}function dm(e,t,n,r,i){let a=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],o=Math.hypot(...a);e.box([r,o,r],[(t[0]+n[0])/2,(t[1]+n[1])/2,(t[2]+n[2])/2],i,{rot:[Math.acos(cr(a[1]/o,-1,1))/I,Math.atan2(a[0],a[2])/I,0],bevel:0})}function fm(e,t,n,r=3){let i=Math.max(1,Math.round(Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2])/r)),a=(e,r)=>[A(t[0],n[0],e),A(t[1],n[1],e)+r,A(t[2],n[2],e)];for(let t=0;t<=i;t++)dm(e,a(t/i,0),a(t/i,1.15),.2,F.bronze);dm(e,a(0,1.1),a(1,1.1),.16,F.brass),dm(e,a(0,.6),a(1,.6),.1,F.bronze)}function pm(e,[t,n,r],i=!0){Z(e,[3,3.7,1],[t,n,r],F.stoneDark,{inset:.3}),Z(e,[3.8,.45,1.5],[t,n+3.5,r+.1],F.stone,{bevel:0}),e.box([1.3,2.4,.3],[t,n+1.2,r+.45],F.brass,{bevel:0}),e.box([3,.25,1.6],[t,n+.12,r+1.1],F.stone,{bevel:0}),i&&e.box([.7,.32,.3],[t,n+2.9,r+.5],F.lamp,{bevel:0})}function mm(e,[t,n,r],i=.6){let a=Math.round(n/i);for(let o=0;o<a;o++)e.slab([3+o*.5,n-o*i,.8],[t,(n-o*i)/2,r+.4+o*.8],F.stoneWarm)}function hm(e,[t,n,r],i,a,o){e.slab([i*1.9,a*.1,i*.9],[t,n+a*1.05,r+i*.12],F.stone,{under:!0}),e.slab([i*1.5,a*.06,i*.8],[t,n-a*.03,r+i*.1],F.stone),e.slab([i,a,i*.3],[t,n+a/2,r],o?F.window:F.dark)}function gm(e,[t,n,r],i,a,o,s){e.slab([i,a*.09,i*.16],[t,n+a*1.06,r+i*.05],F.stone,{under:!0}),e.slab([i*.84,a*.07,i*.12],[t,n-a*.035,r+i*.03],F.stone);for(let c of[-1,0,1])e.slab([i*.17,c===0?a:a*.84,i*.06],[t+c*i*.27,n+(c===0?a:a*.84)/2,r],s()<(c===0?o:o*.5)?F.window:F.dark)}function _m(e,[t,n,r],i,a,o,s=F.stone){for(let[s,c,l]of[[1,0,.44],[.8,.44,.3],[.6,.74,.2]]){let u=o*s+1;Z(e,[i*s,a*l,u],[t,n+a*c,r-1+u/2],F.stone,{inset:.18,bevel:.16,...s===1&&i>=5?{panel:{inset:i*.24,depth:.5,front:!0}}:{}}),Z(e,[i*s+.7,a*.03,u+.4],[t,n+a*(c+l)-a*.015,r-1+u/2],F.stone,{bevel:0,under:!0})}Z(e,[i*.58,a*.09,o*.6+1],[t,n+a*.95,r-1+(o*.6+1)/2],s,{inset:i*.16})}function vm(e,t,n,r,i,a=!1){let[o,s]=[n-t,(t+n)/2],c=[],[l,u]=[0,0];for(let{h:t,back:n}of r){u-=n;let r=i+u,d=t*.07;c.push({y:l,z:u}),Z(e,[o,t,r],[s,l,u-r/2],X,{top:[1,(r-d)/r],shift:[0,-d/2],bevel:.3,panel:{inset:t*.17,depth:.7,front:!a}}),Z(e,[o,t*.14,3],[s,l,u-.6],F.stone,{inset:.15});for(let[n,r]of[.35,.8,1.2].entries())Z(e,[o,.6,3],[s,l+t-1.8+n*.6,u-d-1.5+r],F.stone,{bevel:n===2?.1:0});l+=t}if(a){let t=e.sub([s,0,-i],[0,180,0],!1),n=Math.max(1,Math.round(o/13)),r=e=>A(-o/2+3,o/2-3,e/n);for(let e=0;e<=n;e++)_m(t,[r(e),0,0],4.6,l*1.06,2.4,e%2?F.stone:F.brass);for(let e=0;e<n;e++)for(let n of[.24,.66])hm(t,[r(e+.5),l*n,-.8],1.4,l*.15,(e+ +(n>.5))%3==0);for(let[e,n]of[.3,.8].entries())Z(t,[o,.8,2],[0,l-1.6+e*.8,n-1],F.stone,{bevel:0,under:!0})}return c.push({y:l,z:u}),c}let ym=2.3;function bm(e,t,n,r,i,a,o){let[s,c]=[Math.sign(n-t),Math.abs(n-t)];for(let n of[0,1])for(let l=0;l<c;){let u=Math.min(3.2+o()*4.6,Math.max(c-l,2.4)),d=A(r,i,(l+u/2)/c)*(.7+o()*.55)*(n?.75+o()*.6:1),f=Math.max(.5,Math.round(d/ym))*ym,p=a*(.46+o()*.1),m=[t+s*(l+u/2),0,-a*(.25+n*.48)+o()*1.2],h=o()<.3?F.stoneDark:X;Z(e,[u*1.04,f,p],m,h,{rot:[0,(o()-.5)*7,0],bevel:.16,cut:[[(o()-.5)*2.4,1,o()*.9,.86+o()*.12]]});for(let t=u*.92,n=-u*.46;t>1.4&&o()<.7;){let r=Math.min(t,1.4+o()*2.6);Z(e,[r,ym*(.5+o()*.5),p*(.4+o()*.4)],[m[0]+n+r/2,f-.12,m[2]+(o()-.5)*p*.3],o()<.4?F.stone:h,{rot:[(o()-.5)*6,(o()-.5)*22,(o()-.5)*6],bevel:.12}),n+=r+.2,t-=r+.2}l+=u}}function xm(e,[t,n,r],i,a){let o=()=>i*(.6+a()*.7);e.box([o(),o()*.8,o()],[t,n+i*.2,r],a()<.35?F.stoneDark:X,{rot:[(a()-.5)*50,a()*360,(a()-.5)*50],bevel:i>1.6?i*.05:0,cut:[[a()-.5,a(),a()-.5,.74+a()*.2],[a()-.5,a()-.5,1,.72+a()*.2],[1,a()-.5,a()-.5,.76+a()*.2]]})}function Sm(e,[t,n,r],i,a,o,s,c){for(let l=0;l<o;l++){let[o,l]=[c()+c()-1,c()+c()-1];xm(e,[t+o*i,n+s*.5*Math.max(0,1-Math.hypot(o,l)*1.6)*c(),r+l*a],s*(.14+.86*c()**3),c)}}function Cm(e,[t,n,r],i,a=F.brass){let[o,s]=[i*.085,i*.3];Z(e,[o*2.6,i*.46,o*2.6],[t,n,r],F.bronze,{bevel:0,inset:o*.8,corner:o*.7}),Z(e,[s,o*1.1,o*1.3],[t,n+i*.44,r],a,{bevel:0,under:!0});for(let c of[-1,1])Z(e,[o,i*.52,o*1.2],[t+c*(s-o)/2,n+i*.48,r],a,{bevel:0,inset:o*.14})}let wm=[[.86,1,0,.18],[1,.95,.18,.62],[.88,.74,.62,1],[.67,.49,1,1.32],[.42,.24,1.32,1.58]];function Tm(e,[t,n,r],i,a=!1){let o=2*Math.tan(Math.PI/8),s=(a,o,s,c)=>Z(e,[i*a*2,i*o,i*a*2],[t,n+i*s,r],c,{corner:i*a*2*im,bevel:0,under:!0});for(let[c,[l,u,d,f]]of wm.entries()){let p=c===0?F.bronze:F.brass;if(c>0&&s(l+.035,.07,d-.02,F.bronze),!a)Z(e,[l*2*i,(f-d)*i,l*2*i],[t,n+d*i,r],p,{corner:l*2*i*im,top:[u/l,u/l],bevel:0});else for(let a=0;a<8;a++){let s=a*45,m=((l+u)/2-.045)*i;e.box([l*o*i*.97,Math.hypot(u-l,f-d)*i,i*.09],[t+Math.sin(s*I)*m,n+(d+f)/2*i,r+Math.cos(s*I)*m],p,{rot:[Math.atan2(u-l,f-d)/I,s,0],top:[u/l,1],bevel:i*.02,omit:[0,0,-1]});let h=(s+22.5)*I,[g,_]=[l/Math.cos(Math.PI/8),u/Math.cos(Math.PI/8)];c>0&&dm(e,[t+Math.sin(h)*g*i,n+d*i,r+Math.cos(h)*g*i],[t+Math.sin(h)*_*i,n+(f+.03)*i,r+Math.cos(h)*_*i],i*.11,F.bronze)}}if(a)for(let a of om){let o=e.sub([t,n,r],[0,a,0]);Z(o,[i*.42,i*.36,i*.26],[0,i*.14,i*.96],F.bronze,{bevel:0,inset:i*.02}),Z(o,[i*.5,i*.2,i*.36],[0,i*.5,i*.96],F.brass,{bevel:0,inset:i*.12,under:!0});for(let e of[-1,1])o.slab([i*.09,i*.22,i*.05],[e*i*.085,i*.32,i*1.09],F.lamp)}s(.3,.09,1.56,F.bronze),Cm(e,[t,n+i*1.62,r],i*(a?.7:.8))}function Em(e,t,n,r,i,a,o){let s=(e,t=1)=>{let i=e/a*80*I;return[Math.cos(i)**.86*n*t,Math.sin(i)*r]},c=2*Math.tan(Math.PI/i);e.lathe(t,Array.from({length:a+1},(e,t)=>s(a-t,.87)),F.dark,{seg:i*2});for(let r=0;r<a;r++){let[[a,l],[u,d]]=[s(r),s(r+1)];for(let s=0;s<i;s++){let f=s/i*Math.PI*2,p=(s+.5)/i*Math.PI*2;if(dm(e,[t[0]+Math.sin(p)*a*1.02,t[1]+l,t[2]+Math.cos(p)*a*1.02],[t[0]+Math.sin(p)*u*1.02,t[1]+d,t[2]+Math.cos(p)*u*1.02],n*.05,F.bronze),o(s/i,r))continue;let[m,h]=[a*1.035,u*.995],g=(m+h)/2-n*.03;e.slab([m*c*.97,Math.hypot(h-m,d-l)*1.04,n*.07],[t[0]+Math.sin(f)*g,t[1]+(l+d)/2,t[2]+Math.cos(f)*g],r%3==1?F.bronze:F.brass,{rot:[Math.atan2(h-m,d-l)/I,f/I,0],top:[h/m,1],under:!0})}}let[l,u]=s(a);Z(e,[l*2.3,n*.1,l*2.3],[t[0],t[1]+u-n*.03,t[2]],F.bronze,{corner:l*2.3*im,under:!0}),Z(e,[l*1.7,n*.16,l*1.7],[t[0],t[1]+u+n*.07,t[2]],F.brass,{corner:l*1.7*im,inset:n*.03}),Cm(e,[t[0],t[1]+u+n*.22,t[2]],n*.46)}function Dm(e,t,n,r,i,a=[0,0,0],o=[]){let s=e.sub(t,a);s.gear([0,0,0],n,n*.7,r,F.bronze),s.gear([0,0,0],n*.92,n*.78,r*1.24,F.brass),s.gear([0,0,0],n*.72,n*.26,r*.4,F.iron),s.gear([0,0,0],n*.36,n*.22,r*1.36,F.brass),s.lathe([0,0,0],[[n*.23,-r*1.5],[n*.23,r*.8],[n*.15,r*.86],[n*.15,r*1.15],[0,r*1.15]],F.bronze,{rot:[90,0,0],seg:8});let c=Math.PI*2*n/i*.54;for(let e=0;e<i;e++){if(o.includes(e))continue;let t=e/i*Math.PI*2;s.box([c,c*1.3,r*.92],[Math.sin(t)*(n+c*.42),Math.cos(t)*(n+c*.42),0],F.brass,{rot:[0,0,-t/I],top:[.6,.9],bevel:c*.08,omit:[0,-1,0]})}for(let e=0;e<6;e++){let t=(e+.5)/6*Math.PI*2;s.box([n*.2,n*.42,r*.86],[Math.sin(t)*n*.54,Math.cos(t)*n*.54,0],F.bronze,{rot:[0,0,-t/I],top:[.8,1],bevel:n*.02}),s.stud([Math.sin(t)*n*.85,Math.cos(t)*n*.85,r*.6],n*.045,F.bronze)}}function Om(e,t,n,r=11,i=F.bronze){let a=[t[0]];for(let i=1;i<t.length;i++){let[o,s,c]=[t[i-1],t[i],t[i+1]],l=Math.hypot(s[0]-o[0],s[1]-o[1],s[2]-o[2]),u=[(s[0]-o[0])/l,(s[1]-o[1])/l,(s[2]-o[2])/l],d=Math.max(1,Math.round(l/r));for(let t=0;t<d;t++){let r=(t+.5)/d*l;e.lathe([o[0]+u[0]*r,o[1]+u[1]*r,o[2]+u[2]*r],[[n,-n*.34],[n*1.36,-n*.3],[n*1.36,n*.3],[n,n*.34]],F.brass,{rot:[Math.acos(u[1])/I,Math.atan2(u[0],u[2])/I,0],seg:12})}if(!c){a.push(s);continue}let f=Math.hypot(c[0]-s[0],c[1]-s[1],c[2]-s[2]),p=Math.min(n*2.6,l*.45,f*.45),m=[s[0]-u[0]*p,s[1]-u[1]*p,s[2]-u[2]*p],h=[s[0]+(c[0]-s[0])/f*p,s[1]+(c[1]-s[1])/f*p,s[2]+(c[2]-s[2])/f*p];for(let e of[0,.25,.5,.75,1]){let t=t=>(1-e)**2*m[t]+2*e*(1-e)*s[t]+e*e*h[t];a.push([t(0),t(1),t(2)])}}e.tube(a,n,i,{steps:a.length-1,seg:e.fine?12:8})}function km(e,[t,n,r],i,a,o){let s=o.length;o.forEach((o,c)=>{if(o===0)return;let l=[t+(c-(s-1)/2)*i,n,r];e.lathe(l,[[a*.45,0],[a*.5,a*.8],[a,a*2.2],[a,o-a*.9],[a*1.24,o-a*.7],[a*1.24,o],[a*.86,o],[a*.86,o-a*1.6],[0,o-a*1.6]],c%3==1?F.bronze:F.brass,{seg:e.fine?14:10,paints:{4:F.brass,6:F.dark,7:F.dark}}),e.box([a*1.1,a*1.3,a*.5],[l[0],n+a*3.4,r+a*.86],F.dark,{bevel:0}),e.box([a*1.5,a*.36,a*.9],[l[0],n+a*4.2,r+a*.86],F.bronze,{bevel:0})});let c=Math.min(...o.filter(e=>e>0));for(let o of[.42,.84])e.box([(s-1)*i+a*2.6,a*.6,a*2.5],[t,n+c*o,r],F.bronze,{bevel:0})}function Am(e,[t,n,r],i,a){Z(e,[i*3.4,i*3.4,1.2],[t,n-i*1.7,r-.3],F.bronze,{inset:.1});let o=e.sub([t,n,r],[48,0,0]);o.lathe([0,0,0],[[i,-i],[i,i*1.5],[i*1.34,i*1.7],[i*1.34,i*2.2],[i*.96,i*2.2],[i*.86,i*.6],[0,i*.6]],F.brass,{seg:14,paints:{4:F.dark,5:F.dark}}),a.push(o.at([0,i*2.4,0]))}function jm(e,[t,n,r],i,a=!0){Z(e,[i*2.7,i*.34,i*2.7],[t,n,r],F.bronze,{corner:i*2.7*im,bevel:0,under:!0}),Z(e,[i*1.5,i*1.64,i*1.5],[t,n+i*.34,r],a?F.lamp:F.dark,{corner:i*1.5*im,bevel:0});for(let a=0;a<8;a++){let o=(a+.5)/8*Math.PI*2;e.box([i*.24,i*1.56,i*.34],[t+Math.sin(o)*i,n+i*1.1,r+Math.cos(o)*i],F.brass,{rot:[0,o/I,0],bevel:0})}Tm(e,[t,n+i*1.96,r],i*1.22)}function Mm(e,[t,n,r],i,a,o,s){Z(e,[a*1.9,1.5,a*1.9],[t,n,r],F.stoneDark,{corner:a*.3}),Z(e,[a*1.6,2,a*1.6],[t,n+1.5,r],F.stone,{corner:a*.3,inset:.15}),Z(e,[a*1.3,4,a*1.3],[t,n+3.5,r],F.stone,{corner:a*.34,inset:.3}),pm(e,[t,n+3.5,r+a*.65]);for(let i=0;i<3;i++)e.box([3,1.16*(3-i),.7],[t,n+.58*(3-i),r+a*.8+.6+i*.7],F.stone,{bevel:0});let c=n+7.5,l=i-7.5;if(Z(e,[a,l*.56,a],[t,c,r],X,{inset:a*.04,corner:a*im,panel:{inset:a*.13,depth:a*.06},...o===`broken`?{cut:[[.5,1,.3,.86],[-.7,1,.2,.9]]}:{}}),Z(e,[a*1.12,1.4,a*1.12],[t,c+l*.1,r],F.brass,{corner:a*1.12*im}),o===`broken`){for(let n=0;n<3;n++)xm(e,[t+(s()-.5)*a*.5,c+l*.5,r+(s()-.5)*a*.5],a*.5,s);return}let u=um(e,a*.92,a*.92,[t,c+l*.56,r],a*.14,1.5,a*.92*im,F.brass);Z(e,[a*.8,c+l-u,a*.8],[t,u,r],F.stone,{inset:a*.03,corner:a*.8*im}),jm(e,[t,um(e,a*.74,a*.74,[t,c+l,r],a*.5,2.8,a*.74*im),r],a*.52,o===`lamp`)}function Nm(e,[t,n,r],i,a,o,s){let[c,l]=[Math.sin(i*I),Math.cos(i*I)],u=0;for(let d of o){let o=(s()-.5)*a*.5;Z(e.sub([t+c*(u+d/2)+l*o,n+a*.4,r+l*(u+d/2)-c*o],[90+(s()-.5)*7,i+(s()-.5)*14,0]),[a,d,a],[0,-d/2,0],X,{corner:a*im,omit:[0,0,1],cut:[[s()-.5,1,s()-.5,.86],[s()-.5,-1,s()-.5,.88]]}),u+=d+a*(.2+s()*.5)}}function Pm(e,[t,n,r],{w:i,h:a,tiers:o,top:s,lit:c=.1,shrink:l=.78},u){let d=Array.from({length:o},(e,t)=>1-t*.16),f=d.reduce((e,t)=>e+t,0),[p,m]=[n,i];for(let n=0;n<o;n++){let i=a*d[n]/f,h=n===o-1&&s===`broken`,g=h?{cut:[[.6,1,.5,.8],[-.9,1,-.2,.82]],slant:[m*.5,-m*.24]}:{};if(Z(e,[m*.88,i,m*.88],[t,p,r],X,{inset:m*.04,...g}),Z(e,[m*.97,i*.1,m*.97],[t,p,r],F.stone,{inset:m*.01,bevel:0}),!h)for(let[n,a]of[[.9,.8],[.95,.86]])Z(e,[m*n,i*.07,m*n],[t,p+i*a,r],F.stone,{bevel:0,under:!0});for(let a of[-1,1])for(let o of[-1,1]){let s=i*(h?.3+u()*.5:1.16),c=m*.27,l=[t+a*m*.365,p,r+o*m*.365];Z(e,[c,s,c],l,F.stone,{inset:c*.1,bevel:e.fine?.2:0,...h?{slant:[c*.4*a,c*.3]}:{}}),h||Z(e,[c*.72,c*.32,c*.72],[l[0],p+s,l[2]],n===0?F.brass:F.stone,{inset:c*.17,bevel:0})}let _=Math.max(1,Math.round(i/(m*.8)));for(let n of e.fine?om:[0,90,270]){let a=e.sub([t,p,r],[0,n,0]),o=e=>m*(.44-.04*e);for(let e=0;e<_;e++){let t=.14+.66*(e+.16)/_;gm(a,[0,i*t,o(t)+m*.004],m*.32,i*.66*.7/_,c,u)}for(let e of[-1,1])Z(a,[m*.05,i*.72,m*.05],[e*m*.2,i*.1,o(.1)],F.stone,{bevel:0,shift:[0,-m*.03]})}if(p+=i,h)return;p=um(e,m*.92,m*.92,[t,p,r],m*.06,m*.1,m*.1,n%2==1?F.brass:F.stone),m*=l}let h=m/l*.5;if(s===`dome`)Z(e,[h*1.7,h*.4,h*1.7],[t,p,r],F.stoneDark,{corner:h*1.7*im}),Tm(e,[t,p+h*.4,r],h*.98,e.fine||h>9);else if(s===`obelisk`){let[n,i]=[p,h*1.42];for(let[a,o]of[1.1,.95,.75].entries()){Z(e,[i,h*o,i],[t,n,r],a===2?F.brass:X,{inset:i*.04,corner:i*.16,panel:{inset:i*.19,depth:i*.07}});for(let a of[-1,1])for(let s of[-1,1])Z(e,[i*.26,h*o*.52,i*.26],[t+a*i*.42,n,r+s*i*.42],F.stone,{bevel:0,inset:i*.05});n=um(e,i*.9,i*.9,[t,n+h*o,r],i*.06,h*.16,i*.14,a===1?F.brass:F.stone),i*=.7}for(let[a,o,s]of[[1,.2,F.bronze],[.74,.24,F.brass],[.44,.24,F.brass]])Z(e,[i*a,h*o,i*a],[t,n,r],s,{inset:i*.05,bevel:0}),n+=h*o}else if(s===`wheel`){let n=h*1.42;Dm(e,[t,p+n*.86,r],n,h*.42,16);for(let i of[-1,1])Z(e,[h*1.3,n*.42,h*.5],[t,p,r+i*h*.56],F.stone,{inset:h*.06}),Z(e,[h*.8,n*.4,h*.36],[t,p+n*.42,r+i*h*.52],X,{inset:h*.08}),Z(e,[h*.62,h*.26,h*.46],[t,p+n*.76,r+i*h*.52],F.brass,{inset:h*.06,under:!0});for(let i of[-1,1])Z(e,[h*.5,n*.5,h*1.5],[t+i*h*.72,p,r],X,{inset:h*.08})}else if(s===`altar`){let[n,i]=[p,h*1.7];for(let a=0;a<2;a++)Z(e,[i,h*.34,i],[t,n,r],F.stone,{inset:h*.05,corner:i*.12}),n+=h*.34,i-=h*.3;Z(e,[i*.46,h*.8,i*.46],[t,n,r],F.lamp,{bevel:0,corner:i*.1});for(let a of[-1,1])for(let o of[-1,1])Z(e,[i*.24,h*.86,i*.24],[t+a*i*.36,n,r+o*i*.36],F.stone,{bevel:0});n+=h*.84;for(let[a,o,s]of[[1.16,.2,F.stone],[1,.24,F.brass],[.7,.3,F.bronze],[.42,.3,F.brass]])Z(e,[i*a,h*o,i*a],[t,n,r],s,{inset:i*.05,corner:i*a*.16,bevel:0,under:!0}),n+=h*o;Cm(e,[t,n,r],h*.8)}else{Z(e,[h*1.7,h*.7,h*1.2],[t,p,r],F.stoneDark,{inset:h*.1,corner:h*.3});for(let[n,i]of[-1,1].entries())km(e,[t,p+h*.6,r+i*h*.24],h*.38,h*.18,[2.1,2.9,3.7,2.7,1.8].map(e=>e*h*(.8+n*.14)))}}let Fm=[[-.5,0],[-.44,.5],[-.22,1],[.22,1],[.44,.5],[.5,0]],Im=(e,t,n)=>{let[r,i,a]=[Fm[0],Fm[1],Fm[2]];return[r,i,[A(i[0],a[0],n),A(i[1],a[1],n)]].map(([n,r])=>[n*e,r*t])};function Lm(e,t,n,{h:r,spans:i,wide:a,gone:o=[],pipe:s=0,twice:c=!1},l){let u=new cm(e,[t[0],0,t[1]],[0,Math.atan2(-(n[1]-t[1]),n[0]-t[0])/I,0],!1),d=Math.hypot(n[0]-t[0],n[1]-t[1])/i,f=d*.3,p=d-f*.94,m=Math.min(p*.56,r*.5),h=r-m-d*.13;for(let e=0;e<=i;e++){let t=d*e,n=o.includes(e)&&o.includes(e-1),i=n?h*(.3+l()*.45):h;if(Z(u,[f*1.5,r*.1,a*1.4],[t,0,0],F.stoneDark,{inset:f*.06}),Z(u,[f*1.14,i,a*1.08],[t,0,0],X,{inset:f*.08,...n?{slant:[f*.7,a*.3]}:{}}),!n){Z(u,[f*1.24,d*.05,a*1.16],[t,h-d*.05,0],F.stone);for(let e of[-1,1])for(let[n,i]of[[.62,.62],[1.14,.4]])Z(u,[f*i,r*n,a*.3],[t,0,e*a*.52],F.stone,{inset:f*.04})}}for(let e=0;e<i;e++){let t=d*(e+.5);if(c&&(!o.includes(e)||l()<.5)){let[e,n]=[r*.5-m*.8-d*.1,r*.5];u.extrude([...Fm.map(([t,n])=>[t*p,e+n*m*.8]),[d/2,e],[d/2,n],[-d/2,n],[-d/2,e]],a*.78,[t,0,0],X,{bevel:.2}),u.box([d,d*.04,a*.92],[t,n+d*.02,0],F.stone,{bevel:0})}if(o.includes(e))for(let n of[-1,1]){if(o.includes(e+n))continue;let i=Im(p,m,.25+l()*.6).map(([e,t])=>[e*-n,h+t]),[s,c]=i[2];u.extrude([...i,[s+n*d*.02,c+(r-c)*.5],[s+n*d*.07,r-d*.04],[s+n*d*.08,r],[n*d/2,r],[n*d/2,h]],a,[t,0,0],X,{bevel:.2})}else if(u.extrude([...Fm.map(([e,t])=>[e*p,h+t*m]),[d/2,h],[d/2,r],[-d/2,r],[-d/2,h]],a,[t,0,0],X,{bevel:.2}),u.box([p*.17,d*.16,a*1.08],[t,r-d*.07,0],F.brass,{top:[1.3,1],bevel:0}),u.box([d,d*.04,a*1.16],[t,r+d*.02,0],F.stone,{bevel:0}),s===0)for(let e of[-1,1])u.box([d,1.5,.9],[t,r+d*.04+.7,e*a*.52],F.stone,{bevel:0})}if(s===0)return;let g=0;for(let e=0;e<=i;e++){if(e<i&&!o.includes(e))continue;let t=d*e;t>g&&Om(u,[[g-d*.2,r+d*.04+s,0],[t+d*.24,r+d*.04+s,0]],s,d/2),g=d*(e+1)}}function Rm(e,t,n,r,i){for(let a=-t/2;;){let o=13+r()*11;if(a+o>t/2)return;let s=8+r()*10,c=17+r()*5,l=-r()*3,u=[a+o/2,n,l-c/2];Z(e,[o,s,c],u,X,{inset:.5,panel:{inset:s*.2,depth:.7}});for(let t of[-1,1])Z(e,[2.6,s*1.14,2.6],[u[0]+t*(o/2-.9),n,l-.7],F.stone,{inset:.3});let d=um(e,o-1,c-1,[u[0],n+s,u[2]],.9,1.5),f=r();if(f<.36)Z(e,[o*.86,2.6,c*.8],[u[0],d,u[2]],F.bronze,{inset:1.2}),Z(e,[o*.66,2.8,c*.6],[u[0],d+2.4,u[2]],F.brass,{inset:Math.min(o,c)*.2});else if(f<.64){let t=s*(.45+r()*.5);Z(e,[o*.64,t,c*.6],[u[0],d,u[2]-c*.1],X,{inset:.4,corner:o*.1}),hm(e,[u[0],d+t*.3,u[2]+c*.19],1,t*.4,r()<i*2),um(e,o*.64-.8,c*.6-.8,[u[0],d+t,u[2]-c*.1],.8,1.2,o*.1,F.brass)}else f<.8?Tm(e,[u[0],d,u[2]],o*.3):f<.92?km(e,[u[0],d-.4,u[2]],1.7,.8,[5,7,9,6].map(e=>e*(.7+r()*.5))):Pm(e,[u[0],d,u[2]],{w:o*.5,h:s*.7,tiers:1,top:`altar`,lit:i},r);pm(e,[u[0]+(r()-.5)*o*.3,n,l-.4],r()<.4);for(let t of[-.27,.27])hm(e,[u[0]+t*o,n+s*.42,l-.8],.9,s*.3,r()<i);a+=o+1.2+r()*5}}function zm(e,{from:t,to:n,r0:r,r1:i,y:a,h:o},s,c,l=!0){let u=lm(e,!1),d=(e,t,n)=>new D(Math.sin(e*I)*t,n,Math.cos(e*I)*t),f=a+o,p=r+o*.09,m=Math.max(1,Math.round((n-t)*I*r/46)),h=(n-t)/m;for(let n=0;n<m;n++){let[m,g]=[t+h*n,t+h*(n+1)],_=e.next(),v=u((m+g)/2,r*Math.cos(h/2*I)),y=2*r*Math.sin(h/2*I);v.wall([d(g,r,a),d(m,r,a),d(m,p,f),d(g,p,f)],X,{inset:o*.17,depth:1.2},_),e.facet([d(g,p,f),d(m,p,f),d(m,i,f),d(g,i,f)],F.stone,_);let b=4+o*.1;for(let[e,t]of[-.5,0,.5].entries())(e>0||n===0)&&_m(v,[t*y,a,-.4],b,o*(e===1?1.02:1.24),b*.7,e===1?F.stone:F.brass);for(let e of[-.32,-.18,.18,.32])s()<.8&&hm(v,[e*y,a+o*.34,-o*.03-.9],1.5,o*.3,s()<c);for(let[e,t]of[.5,1.3].entries())Z(v,[y+1,1.1,3],[0,f-1.3+e*1.1,-o*.09-1.5+t],F.stone,{bevel:0,under:!0});l&&Rm(v.sub([0,0,-o*.09-7]),y-6,f,s,c)}for(let[a,o]of[[t,-1],[n,1]]){let t=[d(a,r,0),d(a,i,0),d(a,i,f),d(a,p,f)];e.facet(o<0?t:[t[1],t[0],t[3],t[2]],X,.31);let n=u(a,r).sub([0,0,0],[0,-o*90,0]),l=i-r,m=Math.max(2,Math.round(l/15));for(let e=0;e<=m;e++)_m(n,[-o*A(3,l-3,e/m),0,0],5,f*1.04,3.2,e%2?F.stone:F.brass);for(let e=0;e<m;e++)for(let t=4;t+8<f;t+=14)s()<.8&&hm(n,[-o*A(3,l-3,(e+.5)/m),t,.1],1.5,5.6,s()<c);Z(n,[l,1.4,3],[-o*l/2,f-1.4,-.8],F.stone,{bevel:0,under:!0})}}function Bm(e,t,n,r,i,a,o,s=.16){let c=e=>1-e/i*.72,l=0;for(let a=0;a<i;a++){let u=c(a),d=r/i*(1.16-a/(i-1)*.32),f=-n*(1-u)/2;Z(e,[t*u,d,n*u],[0,l,-n/2],X,{inset:d*.1,corner:t*u*.07,panel:{inset:d*.18,depth:1.2}});let p=Math.max(1,Math.round(t*u/34));for(let n of[-1,1])for(let r=0;r<=p;r++){let i=n*A(t*.13,t*u*.41,r/p);if(t*u*.41<t*.15&&r>0)break;_m(e,[i,l,f-d*.02],d*.24,d*1.1,d*.18,r===p?F.brass:F.stone),r<p&&hm(e,[n*A(t*.13,t*u*.41,(r+.5)/p),l+d*.34,f-d*.05-.8],d*.09,d*.34,o()<s)}for(let r of[-90,90]){let i=e.sub([0,0,-n/2],[0,r,0]),a=Math.max(2,Math.round(n*u/26));for(let e=0;e<=a;e++)_m(i,[A(-n*u*.41,n*u*.41,e/a),l,t*u/2-d*.02],d*.24,d*1.1,d*.18,e%a?F.stone:F.brass);for(let e=0;e<a;e++)hm(i,[A(-n*u*.41,n*u*.41,(e+.5)/a),l+d*.34,t*u/2-d*.05-.8],d*.09,d*.34,o()<s)}l=um(e,t*u-d*.2,n*u-d*.2,[0,l+d,-n/2],d*.1,d*.15,t*u*.07,a===i-2?F.brass:F.stone)}let u=n*(1-c(i-1))/2;for(let n=0;n<24;n++){let r=A(12,-u,n/24);e.slab([t*.15,l*(n+1)/24,14],[0,l*(n+1)/24/2,r-7],F.stone)}for(let n of[-1,1])for(let r=0;r<5;r++){let i=A(14,-u,r/5),a=l*(r+1)/5+4;Z(e,[t*.036,a,u/4+6],[n*t*.093,0,i-u/8-3],X,{inset:.2}),Z(e,[t*.044,1.6,6],[n*t*.093,a,i-3.4],r%2?F.stone:F.brass,{inset:.4})}let d=Math.min(t,n)*c(i-1);Pm(e,[0,l,-n/2],{w:d*.72,h:d*.5,tiers:1,top:a,lit:.6},o)}function Vm(e,t,n,r,i,a){Z(e,[t,n,r],[0,0,-r/2],X,{inset:n*.09,corner:Math.min(t,r)*.14,panel:{inset:n*.16,depth:1.2,front:i===0}});let o=(e,t)=>{let r=Math.max(2,Math.round(t/21));for(let i=0;i<=r;i++)_m(e,[A(-t/2,t/2,i/r),0,-n*.05],6,n*(a()<.3?1.3:1.06),4.6,a()<.3?F.brass:F.stone);for(let i=0;i<r;i++)for(let o of n>30?[.26,.6]:[.36])a()<.8&&hm(e,[A(-t/2,t/2,(i+.5)/r),n*o,-n*.07-.6],2.2,n*.17,a()<.16)};return o(e,t*.8),i!==0&&o(e.sub([i*t/2,0,-r/2],[0,i*90,0]),r*.62),um(e,t-n*.18,r-n*.18,[0,n,-r/2],2.4,3.6,Math.min(t,r)*.14)}function Hm(e,t,n,r,i){let[a,o]=[1.2,3.2];for(let s=0;s<n;s++){let n=r-o*s;e.box([t,a,o+1.2],[0,a*(s+.5),n-(o+1.2)/2],F.stone,{bevel:.1,omit:[0,-1,0]});for(let t of i)for(let r=0;r<4;r++)e.box([4.4,a*(r+1)/5,o/5],[t,a*s+a*(r+1)/10,n+o*(.7-r*.2)],F.stoneWarm,{bevel:0,omit:[0,-1,0]})}for(let t of i)for(let i of[-1,1])fm(e,[t+i*2.5,0,r+o*.8],[t+i*2.5,a*n,r-o*(n-.8)],3.4)}function Um(e,[t,n,r],i,a){for(let[o,s]of[1.7,1.48,1.26].entries())Z(e,[i*s,a*(1.24-o*.07),4+o*1.1],[t,n,r-1.6+o*.5],o===1?F.stoneDark:F.stone,{inset:i*.09,bevel:.35});let o=e.sub([t,n,r+2]);o.box([i,a,1.4],[0,a/2,0],F.dark,{top:[.84,1],bevel:0});for(let t of[-1,1]){let n=t*i*.235;o.box([i*.44,a*.96,1],[n,a*.48,.7],F.bronze,{top:[.82,1],shift:[-t*i*.025,0],bevel:.16}),o.steps(i*.32,a*.3,[n*.98,a*.68,1.1],[F.brass,F.bronze,F.brass],.62,.22),o.steps(i*.34,a*.24,[n,a*.3,1.1],[F.brass,F.bronze],.62,.22),e.fine&&o.studs([t*i*.05,a*.06,1.2],[t*i*.05,a*.9,1.2],11,.32,F.brass)}o.box([i*.8,a*.035,1.1],[0,a*.48,1],F.brass,{bevel:.1}),pm(o,[i*.24,0,1.2])}let Wm=[[.31,0],[.31,.11],[.25,.13],[.185,.58],[.25,.62],[.25,.71],[.34,.73],[.34,.82],[.43,.84],[.43,.93]];function Gm(e,t,n,r,[i,a],o,s,c){let l=(n-t)/(r-1),u=Math.min(o*.32,l*.6);for(let n=0;n<r;n++){let d=t+l*n,f=s.includes(n);if(Z(e,[l*.7,o*.05,u*1.3],[d,i,a],F.stoneDark,{inset:.3}),f){let t=.28+c()*.24;e.extrude([...Wm.slice(0,3).map(([e,t])=>[e*l,t*o]),[.22*l,t*o],[.05*l,(t+.04)*o],[-.02*l,(t-.05)*o],[-.23*l,(t-.09)*o],...Wm.slice(0,3).reverse().map(([e,t])=>[-e*l,t*o])],u,[d,i,a],X,{bevel:.3});continue}e.extrude([...Wm.map(([e,t])=>[e*l,t*o]),...[...Wm].reverse().map(([e,t])=>[-e*l,t*o])],u,[d,i,a],X,{bevel:.3}),Z(e,[l*.42,o*.04,u*1.12],[d,i+o*.56,a],F.brass,{bevel:.1,under:!0});for(let t of[-1,1])Z(e,[l*.2,o*.5,u*.12],[d,i+o*.05,a+t*u*.52],F.stone,{inset:l*.02}),Z(e,[l*.3,o*.2,u*.14],[d,i+o*.73,a+t*u*.52],F.stone,{bevel:0,under:!0});let p=n+1<r&&!s.includes(n+1);if(n+1<r){let t=p?l:l*.62,n=d+(p?l/2:l*.1),r=p?{}:{cut:[[1,-.7,.2,.66]]};e.box([t,o*.12,u*1.08],[n,i+o*.99,a],X,{bevel:.2,...r}),e.box([t,o*.05,u*1.36],[n,i+o*1.075,a],F.stone,{bevel:.12,...r})}Z(e,[l*.26,o*.166,u*1.2],[d,i+o*.935,a],F.stone,{bevel:.12}),Z(e,[l*.34,o*.05,u],[d,i+o*1.1,a],F.stone,{inset:l*.02}),Z(e,[l*.22,o*.05,u*.7],[d,i+o*1.15,a],n%2?F.stone:F.brass,{inset:l*.03})}}function Km(e,t){let n=0;for(let[r,i,a]of[[100,21,74],[82,16,60],[66,12,48]]){Z(e,[r,i,a],[0,n,0],X,{inset:i*.09,corner:r*.1,panel:{inset:i*.18,depth:1.2}});let o=Math.round(r/17);for(let t=0;t<=o;t++)Math.abs(t*2-o)>1&&_m(e,[A(-r*.38,r*.38,t/o),n,a/2-.6],5.4,i*1.12,4.2,t%2?F.stone:F.brass);for(let s=0;s<o;s++)hm(e,[A(-r*.38,r*.38,(s+.5)/o),n+i*.34,a/2-1.6],1.9,i*.36,t()<.3);n=um(e,r-i*.18,a-i*.18,[0,n+i,0],2.2,3,r*.1)}Um(e,[0,0,38],17,21);for(let n of[-1,1])Pm(e,[n*40,24,24],{w:15,h:16,tiers:1,top:n<0?`broken`:`altar`,lit:.4},t);let r=n,[i,a,o]=[13,36,190],s=(e,t)=>A(35,24,cr((t-r)/(o-r),0,1)),c=[[a,o-20],[a-2.6,o-20],[a-2.6,o-12],[a-5.6,o-12],[a-5.6,o-4],[a-8.6,o],[i+8.6,o],[i+5.6,o-4],[i+5.6,o-12],[i+2.6,o-12],[i+2.6,o-20],[i,o-20]],l=[[-i,r+106],[-i-4,r+106],[-i-5,r+96],[-i-9,r+98],[-i-10,r+87],[-i-14,r+89],[-i-16,r+78],[-a,r+81]];e.s.extrude({outline:[[-16,r],[16,r],[18,r+5],[26,r+8],[33,r+15],[a,r+25],...c,[i,r+34],[8,r+26],[-8,r+26],[-i,r+34],...l,[-a,r+25],[-33,r+15],[-26,r+8],[-18,r+5]],thick:s,bevel:.9,paint:X,at:e.at([0,0,0]),rot:e.rot()}),Z(e,[40,7,42],[0,r,0],F.stone,{inset:1.4,corner:7});let u=(t,n,i,a)=>{let o=[...t,...[...n].reverse()];for(let t of[-1,1])e.s.extrude({outline:o.map(([e,n])=>[e*t,r+n]),thick:(e,t)=>s(e,t)+i,bevel:.5,paint:a,at:e.at([0,0,0]),rot:e.rot()})};u([[0,7],[17,7],[25.4,9.6],[32,16],[a-.6,25.6]],[[0,11.5],[15.6,11.5],[22.6,13.8],[27.8,18.8],[a-5,25.6]],4,F.stone),u([[0,19.6],[9.6,19.6],[i+4.6,27]],[[0,25.4],[8.2,25.4],[i+.4,32]],2.6,F.brass);for(let t of[-1,1]){let n=t*(i+a)/2,c=t>0?o-22:r+78;for(let[o,c,l]of[[25,38,4],[41,50,2]]){let u=s(0,r+o)+l*2;Z(e,[a-i+l,c-o,u],[n+t*l*.5,r+o,0],F.stone,{inset:.5,corner:3}),um(e,a-i+l-1,u-1,[n+t*l*.5,r+c,0],1.2,3,3,F.brass)}let[l,u]=[r+53,c-r-53],d=(s(0,l)-s(0,l+u))/2;for(let t of[-1,1]){let r=s(0,l)/2*t;for(let[i,a,o,s]of[[-7.4,4.4,1.6,F.stone],[7.4,4.4,1.6,F.stone],[0,4.6,.5,F.dark],[0,1.6,1.2,F.brass]])Z(e,[a,u,2],[n+i,l,r+t*(o-1)],s,{shift:[0,-t*d]})}for(let t of[r+60,r+96])t<c-8&&hm(e,[n,t,s(0,t)/2+1],2.4,8,!0);for(let t=r+76;t<c;t+=21){let r=s(0,t);Z(e,[a-i+2.6,2.6,r+4.4],[n,t,0],F.brass,{corner:2.4,bevel:0,under:!0}),Z(e,[a-i+4.2,1,r+6],[n,t+.8,0],F.bronze,{corner:2.8,bevel:0,under:!0})}}Z(e,[a-i-6,7,s(0,o)-5],[(i+a)/2,o-12,0],F.brass,{bevel:0});for(let[t,n,i]of[[-17,92,22],[-23,84,36],[-31,76,17]])dm(e,[t,r+n,4],[t-3,r+n+i,0],2.1,F.bronze);let d=r+40;e.gear([0,d,0],9.6,7.6,2.8,F.brass,20,[0,14,0],F.bronze),e.gear([0,d,0],6.8,5.5,2,F.bronze,0,[62,30,0]),e.gem([0,d,0],2.6,7,F.lamp);for(let t of[-1,1])e.box([5,3,3],[t*11.4,d,0],F.bronze,{bevel:0})}function qm(e,t){let n=0;for(let[r,i,a]of[[146,24,112],[116,18,96]]){Z(e,[r,i,a],[0,n,0],X,{inset:i*.08,corner:r*.14,panel:{inset:i*.18,depth:1.2}});let o=Math.round(r/21);for(let t=0;t<=o;t++)_m(e,[A(-r*.35,r*.35,t/o),n,a/2-.6],6,i*1.12,4.6,t%2?F.stone:F.brass);for(let s=0;s<o;s++)s%3!=1&&hm(e,[A(-r*.35,r*.35,(s+.5)/o),n+i*.34,a/2-1.4],2.2,i*.36,t()<.3);n=um(e,r-i*.16,a-i*.16,[0,n+i,0],2.4,3.4,r*.14)}Um(e,[0,0,57],18,21),Z(e,[92,14,92],[0,n,0],X,{inset:1.2,corner:92*im});for(let t=0;t<8;t++){let r=e.sub([0,n,0],[0,t*45,0]);for(let e of[-10,0,10])hm(r,[e,3.4,45.4],2.6,7.4,t%3==0&&e===0);_m(r,[19,0,45],5.6,18,4,F.brass),_m(r,[-19,0,45],5.6,18,4)}n=um(e,90,90,[0,n+14,0],2.6,3.6,90*im,F.brass),Em(e,[0,n,0],43,50,16,7,(e,n)=>{let r=Math.abs((e-.09+1.5)%1-.5);return n>0&&n<6&&(r<.17-Math.abs(n-3)*.025||r<.23&&t()<.4)}),e.gear([0,n+20,0],34,30,3,F.brass,0,[70,26,0]),e.gear([0,n+20,0],26,22.4,2.8,F.brass,24,[10,34,0],F.bronze),e.gem([0,n+20,0],9,17,F.bronze,[0,0,0],8),e.gem([0,n+20,0],2.2,44,F.lamp);for(let[n,r,i,a]of[[-64,44,42,`altar`],[64,44,40,`broken`],[-62,-40,62,`obelisk`],[60,-40,54,`organ`]])Pm(e,[n,0,r],{w:25,h:i,tiers:2,top:a,lit:.2,shrink:.84},t)}function Jm(e){Z(e,[124,7,86],[0,0,2],F.stone,{inset:.6,corner:6});for(let t=0;t<6;t++)e.box([40,1.2,4.4],[0,.6+t*1.2,55-t*2.4],F.stone,{bevel:0});Z(e,[112,32,58],[0,7,4],X,{inset:2,corner:7}),Um(e,[0,7,32],15,21);for(let t of[-1,1])for(let[n,r]of[19,31,44].entries())_m(e,[t*r,7,31],7,38-n*3,7,F.brass),n<2&&hm(e,[t*(r+6.4),14,32],2.4,14,t>0&&n===0);let t=um(e,108,54,[0,39,4],2.4,3.6,7);Z(e,[86,15,48],[0,t,2],X,{inset:1.4,corner:8});for(let n=0;n<6;n++)_m(e,[A(-35,35,n/5),t,25.4],4.6,17,3.4);for(let n=0;n<5;n++)hm(e,[A(-28,28,n/4),t+3.6,25.4],2.2,8,n===1);for(let n of[-1,1])Z(e,[23,8,23],[n*44,t,16],X,{corner:23*im,inset:.5}),Tm(e,[n*44,um(e,22,22,[n*44,t+8,16],1.2,1.8,22*im)+.4,16],10.4,!0);t=um(e,83,45,[0,t+15,2],2,3,8),km(e,[-26.6,t,-4],5.2,2.2,[22,28,35,43,52]),km(e,[26.6,t,-4],5.2,2.2,[52,43,17,0,22]),km(e,[0,t,-15],5.2,2.2,[40,47,54,60,66,66,60,54,47,40]),Z(e,[42,12,34],[0,t,6],X,{corner:9,inset:.8});for(let n of[-10,0,10])hm(e,[n,t+2.6,22.6],2.2,7,n===0);t=um(e,40,32,[0,t+12,6],2,3,9,F.brass),Z(e,[30,4,30],[0,t,6],F.stoneDark,{corner:30*im}),Tm(e,[0,t+4,6],17.6,!0)}function Ym(){let e=dr(20261223),t=new sm,n=new sm,r=[];return Xm(t,e,r),Zm(n,e),{sewn:[[t,32],[n,80]].flatMap(([e,t])=>[...pf(ar(e.toGeometry(),t))]),vents:r}}function Xm(e,t,n){let r=lm(e,!0),i=e=>r(-7+e*30,142),a=(t,n)=>{let r=e.size;n(),e.claim(nm.get(t),r)};for(let e of[54,104]){let t=Math.round(e*.36);for(let n=0;n<t;n++){let i=r(n/t*360,e);i.lathe([0,0,0],[[1.3,0],[1.16,.24],[.76,.3],[.62,.16]],am,{seg:8}),i.lathe([0,0,0],[[.62,.16],[.36,.26],[0,.29]],F.window,{seg:8})}}let o=i(0);Hm(o,52,8,7,[-19,19]),Z(o,[76,9.6,58],[0,0,-47],F.stone,{inset:.4});for(let e of[-1,1]){for(let[t,n]of[5,9.6,14.4].entries())Z(o,[12,n,9.4],[e*32,0,3-t*9],X,{inset:.4}),um(o,11.4,8.8,[e*32,n,3-t*9],.8,1.4,0,t===2?F.brass:F.stone);Mm(o,[e*45,0,-4],35,6,`lamp`,t);for(let n of[-32,-50,-68])Mm(o,[e*28,9.6,n],27,4.8,e<0&&n===-50?`broken`:e>0&&n===-32?`dark`:`lamp`,t);fm(o,[e*37,9.6,-20],[e*37,9.6,-74],3.4)}Nm(o,[-22,9.6,-48],104,4.4,[7,5,6],t);let s=i(1),[,c]=vm(s,12,31,[{h:15,back:0},{h:10,back:6}],20);for(let e of[14,29])_m(s,[e,0,.4],5.4,18,4.6);pm(s,[21.5,c.y,c.z]),fm(s,[13,c.y,-1.6],[30,c.y,-1.6]),bm(s,12,-24,21,3,16,t),Sm(s,[0,0,-.4],24,6.4,34,5.5,t),Dm(s,[-8,2.6,2.6],13,3.4,24,[-38,16,0],[1,2,7,8,21]);let l=i(2);bm(l,37,4,3,5,12,t),bm(l,4,-22,5,22,16,t),Sm(l,[14,0,.6],22,5.4,26,4.6,t),Nm(l,[30,0,1],-87,5,[9,6,8,5],t),Pm(r(68,161),[0,0,0],{w:30,h:42,tiers:2,top:`wheel`,lit:.2,shrink:.82},t);let u=i(3);for(let[e,n]of[[-37,-20],[20,29]]){let r=vm(u,e,n,[{h:19,back:0},{h:12,back:7},{h:9,back:7}],26);if(e<0)for(let{y:i,z:a}of r.slice(1,3)){fm(u,[e+1,i,a+5.4],[n-1,i,a+5.4]),pm(u,[(e+n)/2,i,a-.2],i<25);for(let r of[-1,1])hm(u,[(e+n)/2+r*4.4,i+4,a-.5],.8,3.2,t()<.3)}}Z(u,[42,40,12],[0,0,-21],F.dark,{bevel:0}),Z(u,[42,9,16],[0,32,-12],X,{bevel:.5}),um(u,42,16,[0,41,-12],1.4,2.2,0,F.brass),u.fret(37,3.6,[0,36.4,-4],7,F.brass,.7,.4);for(let e of[-1,1]){_m(u,[e*23.4,0,0],9,47,7,F.brass),e<0&&_m(u,[-36,0,0],6.4,34,5);for(let t=0;t<3;t++)u.box([4.4-t*1.2,2.4,14],[e*(19-t*.6),30.8-t*2.4,-11],F.stone,{bevel:.2})}Dm(u,[-4.6,7.4,-7],15,4.6,26,[0,0,4],[5,6]),Dm(u,[14.8,22.6,-7.4],7.6,4,14,[0,0,9]),Dm(u,[-13.6,26.4,-11],5.4,2.6,12),Dm(u,[13.4,3.6,-7],7.2,2.6,16,[90,0,0]);for(let[e,t]of[[-17.4,1.4],[2.6,1.1],[7.4,.8]])Om(u,[[e,0,-13.4],[e,32,-13.4]],t,7);for(let e of[-10,-1,10.6])u.box([1.6,6,.5],[e,16,-14.9],F.window,{bevel:0});for(let[e,t]of[-32,-27].entries())Om(u,[[t,0,3.4],[t,21.4+e*.6,3.4],[t,21.4+e*.6,-5],[t,33.4,-5],[t,33.4,-11.4],[t,42.4,-11.4],[t,42.4,-30]],1.7,8);let d=i(4);for(let[e,n]of[[-37,-15],[20,37]]){let r=vm(d,e,n,[{h:15,back:0},{h:11,back:7}],22,!0);fm(d,[e+1,15,-1.6],[n-1,15,-1.6]);for(let i of[e+6,n-6])pm(d,[i,15,r[1].z-.2],t()<.6)}km(d,[-26,26,-12],3,1.2,[9,12,15,18,15,12]),Z(d,[37,32,20],[2.5,0,-11],X,{inset:1.4}),um(d,34,17,[2.5,32,-11],1.6,2.8,0,F.brass),Z(d,[23,6,12],[2.5,34.8,-11],X,{inset:.8}),um(d,21,10,[2.5,40.8,-11],1.2,2),Um(d,[2.5,1.2,.6],15,23),Hm(d,30,1,7,[]);for(let e of[-34,-17.5,23,35])_m(d,[e,0,.2],6,19,5);for(let e of[-1,1])Mm(d,[2.5+e*19.6,0,1],28,4.8,e>0?`lamp`:`dark`,t);a(Qp.pipes,()=>{let e=i(5),[,r]=vm(e,-18,37,[{h:13,back:0},{h:8,back:6}],17,!0);bm(e,-18,-34,15,4,13,t),Sm(e,[-28,0,0],9,5,14,3.6,t);for(let t of[35,17,-1])_m(e,[t,0,.2],5.4,16.6,4.4);for(let t of[26,8])pm(e,[t,r.y,r.z-.2]),hm(e,[t+5,r.y+2.4,r.z-.4],.8,3,!1);fm(e,[-17,13,-1.4],[36,13,-1.4]),Om(e,[[34.6,4.4,1.8],[21,4.4,1.8],[21,4.4,5.7],[13,4.4,5.7],[13,4.4,1.8],[3,4.4,1.8],[3,4.4,5.7],[-5,4.4,5.7],[-5,4.4,1.8],[-12,4.4,1.8],[-12,17,1.8],[-12,17,-6]],1.6);for(let t of[26,8])Am(e,[t,9,.2],1.1,n)});for(let[t,n]of Qp.gatehouses.entries())a(n,()=>{let[r,i]=[n.top,t?-1:1],a=new cm(e,[n.x,0,n.z],[0,0,0],!0);Z(a,[21,r*.5,10.6],[0,0,0],X,{inset:1,corner:1.8,panel:{inset:2.6,depth:.7}}),um(a,18.8,8.8,[0,r*.5,0],1.3,2.2,1.8),Z(a,[15,r*.4,8.6],[0,r*.5+2.2,0],X,{inset:.8,corner:1.6}),um(a,13.4,7.4,[0,r*.9+2.2,0],1.2,1.8,1.6,F.brass);for(let e of[0,180]){let t=a.sub([0,0,0],[0,e,0]);for(let e of[-1,1])_m(t,[e*7.6,0,4.8],4,r*.56,1.5,F.brass);t.gear([0,r*.7+2,3.9],4,2.9,1.4,F.brass,12),t.gear([0,r*.7+2,3.8],2.6,1.5,1.2,F.bronze),t.slab([1.8,1.8,.9],[0,r*.7+2,3.8],F.lamp,{rot:[0,0,45]}),hm(t,[0,r*.26,4.3],1.5,r*.12,e>0)}jm(a,[0,r*.9+4,0],3.4,i>0),pm(a,[0,2.4,4.7]),mm(a,[0,2.4,5.3]);let[o,s,c]=[38,27,8],l=i>0?6:3;for(let e=0;e<l;e++){let[t,n]=[e/9*90*I,(e+1)/9*90*I],r=(e,t)=>[i*(47-Math.cos(e)*(o+t)),c+Math.sin(e)*(s+t)],u=e===l-1?.7:0,d=e%2?7.4:8.2;a.extrude([r(t,0),r(n-.012,-u),r(n-.012,6.6-u),r(t,6.6)],d,[0,0,0],e%2?X:F.stone,{bevel:.35});let[[,f],[p,m]]=[r(t,6),r(n,6)],h=Math.abs(p);h>7&&a.box([h-6,m-f+.2,6.6],[i*(h+6)/2,(m+f)/2,0],X,{bevel:.25})}a.box([8,5.6,6.4],[i*11.6,1.4,2.4],F.stone,{rot:[9,24*i,14],bevel:.35,cut:[[1,.6,.3,.82]]})});a(Qp.climb,()=>{let e=i(7),[,r,a]=vm(e,-37,5,[{h:14,back:0},{h:9,back:7}],13,!0);vm(e,5,22,[{h:14,back:0},{h:5,back:2.4}],6.8,!0);for(let t of[-35,12,21])_m(e,[t,0,.2],6,18,5);for(let[t,n,r,i,a]of[[8,0,-14,7,3.4],[-14,7,6,14,1.1]]){let o=(r-t)/24;for(let r=0;r<24;r++)e.slab([Math.abs(o),A(n,i,(r+1)/24),2.4],[t+o*(r+.5),A(n,i,(r+1)/24)/2,a],F.stone);fm(e,[t,n,a+1.1],[r,i,a+1.1],2.6)}Z(e,[4.4,7,4.8],[-16.2,0,2.2],F.stone,{inset:.1}),fm(e,[-18.2,7,4.4],[-14.2,7,4.4],2),Gm(e,-31,-1,4,[a.y,a.z-3],14,[2],t);for(let t of[-26,-4])pm(e,[t,r.y,r.z-.2],t!==-4);fm(e,[-36,14,-1.4],[21,14,-1.4]),Om(e,[[20.4,3.4,1.5],[16.6,3.4,1.5],[16.6,15.6,1.5],[16.6,15.6,-4]],1.3),Am(e,[-24,6,.2],1.2,n)});let f=i(8);for(let[e,n]of[[-37,-13],[13,37]]){let r=vm(f,e,n,[{h:17,back:0},{h:11,back:6},{h:7,back:6}],24,!0),i=(e+n)/2;for(let{y:a,z:o}of r.slice(1,3)){fm(f,[e+1,a,o+4.6],[n-1,a,o+4.6]),pm(f,[i,a,o-.2]);for(let e of[-1,1])hm(f,[i+e*6,a+2.6,o-.5],.9,3,t()<.5)}for(let t of[e+2,i,n-2])_m(f,[t,0,.2],6,21,5);for(let t of[e+7,n-7])f.box([5.6,8,1.4],[t,8,-.2],F.bronze,{bevel:.2,faces:[{dir:[0,0,1],inset:.7,depth:.6,paint:F.iron,slats:7}]})}Pm(f,[0,0,-9],{w:31,h:38,tiers:2,top:`dome`,lit:.4,shrink:.82},t),pm(f,[0,2.4,5.6]),mm(f,[0,2.4,6.2]),Om(f,[[-30,-2,6.8],[-30,13.4,6.8],[-19.6,13.4,6.8],[-19.6,4,6.8],[-19.6,4,-1]],1.5),Om(f,[[34,-2,6.6],[34,4,6.6],[19.6,4,6.6],[19.6,24,6.6],[19.6,24,-8]],1.7),km(f,[27,35,-16],3,1.2,[8,11,14,11,8]);for(let e of[-10,10])Am(f,[e,30,-3.6],1.2,n);let p=i(9);vm(p,-37,37,[{h:7,back:0}],15),Gm(p,-30,30,5,[0,-3.5],36,[3],t),Sm(p,[15,0,3.4],8,3.4,14,4.4,t);for(let e of[-22.5,-7.5])Am(p,[e,4.2,.2],1,n);let m=i(10);Hm(m,60,2,7,[0]),Z(m,[74,2.4,22],[0,0,-10],F.stone,{inset:.2});for(let e of[-1,1]){Mm(m,[e*21,2.4,-6],31,5.4,`lamp`,t);for(let t of[13,25.8,32.2])Z(m,[5,3.4,2.4],[e*t,2.4,-18],X,{inset:.2}),Z(m,[5.6,.7,3],[e*t,5.8,-18],F.stone)}Nm(m,[-33,0,1],80,4,[6,7],t);let h=i(11);vm(h,0,37,[{h:9,back:0}],17),bm(h,0,-30,9,2.4,13,t),Gm(h,6,33,3,[0,-3.2],26,[0],t),Sm(h,[-12,0,1],16,5,20,3.8,t),fm(h,[6,9,-1],[36,9,-1]),Pm(r(-30,166),[0,0,0],{w:28,h:31,tiers:2,top:`dome`,lit:.25,shrink:.84},t),Pm(r(17,165),[0,0,0],{w:26,h:28,tiers:2,top:`broken`,lit:.2},t)}function Zm(e,t){let n=lm(e,!1);Km(n(24,366),t),qm(n(-41,426),t),Jm(n(79,362,50)),Bm(n(51,376),128,100,78,4,`altar`,t),Bm(n(-105,298),156,118,66,4,`dome`,t,.3);let r=n(16,268).sub([0,0,0],[0,-52,0]).sub([0,-6,0],[0,0,-52]);Z(r,[23,58,24],[0,-8,0],X,{inset:.6,panel:{inset:6,depth:1.4}});for(let e of[12,33])Z(r,[25.6,3,27],[0,e,0],F.brass,{corner:2.6,bevel:0,under:!0});for(let[e,t,n]of[[17,7,50],[11,6,57]])Z(r,[e,t,e],[0,n,0],F.brass,{inset:.6});Sm(n(14.5,254),[0,0,0],17,12,14,8,t);for(let n of[{from:58,to:118,r0:206,r1:252,y:0,h:15},{from:60,to:118,r0:248,r1:296,y:15,h:17},{from:62,to:97,r0:292,r1:430,y:32,h:18}])zm(e,n,t,.14,n.y<32);for(let n of[{from:-118,to:-80,r0:204,r1:250,y:0,h:17},{from:-118,to:-84,r0:246,r1:300,y:17,h:16}])zm(e,n,t,.3);zm(e,{from:40,to:62,r0:338,r1:380,y:0,h:14},t,.2,!1),zm(e,{from:-58,to:-29,r0:332,r1:374,y:0,h:11},t,.2,!1),Lm(e,[-92,160],[-232,306],{h:34,spans:5,wide:13,gone:[2]},t),Lm(e,[-320,262],[-332,18],{h:68,spans:6,wide:15,gone:[2,3],twice:!0},t),Lm(e,[-250,462],[104,470],{h:66,spans:8,wide:15,gone:[3,4],pipe:3.4,twice:!0},t),Lm(e,[194,312],[262,288],{h:42,spans:2,wide:14,pipe:3},t),Lm(e,[246,-128],[264,-400],{h:46,spans:6,wide:14,gone:[3],pipe:3},t);for(let[[e,r,i,a,o],s]of[[[33,510,190,26,70],[[-44,34,46,40,2,`dome`],[44,34,50,26,1,`broken`]]],[[-5,560,190,24,70],[[62,36,42,40,2,`altar`],[-60,38,46,24,1,`broken`]]],[[-26,540,130,32,60],[[-16,32,50,52,2,`dome`],[38,34,30,26,1,`organ`]]],[[-68,450,190,16,64],[[34,32,48,54,2,`wheel`],[-50,30,36,20,1,`broken`]]],[[-92,336,120,26,60],[[-6,30,40,30,2,`obelisk`]]],[[107,342,140,54,70],[[-20,36,48,42,2,`obelisk`],[42,34,34,30,2,`altar`]]],[[122,420,140,40,60],[[0,32,48,60,2,`organ`]]]]){let c=n(e,r),l=Vm(c,i,a,o,Math.abs(e)>60?-Math.sign(e):0,t);for(let[e,n,r,i,a,o]of s)Pm(c,[e,l,-n],{w:r,h:i,tiers:a,top:o,lit:.16},t)}}function Qm(e,t,n){let r=Math.cos(e.yaw),i=Math.sin(e.yaw),a=t-e.x,o=n-e.z;return[a*r-o*i,a*i+o*r]}var $m=class{charts=/* @__PURE__ */ new Map;read(e,t){let n=0;for(let e of t)for(let t=1;t<e.length;t+=3)n=Math.max(n,e[t]);if(n<e.top+4)return;let[r,i]=[Math.ceil(e.w/2),Math.ceil((e.round?e.w:e.d)/2)],a=new Float32Array(r*i);for(let n of t)for(let t=0;t<n.length;t+=9){let[o,s,c]=[n[t+1],n[t+4],n[t+7]];if(Math.max(o,s,c)<=e.top)continue;let[l,u,d,f,p,m]=[n[t],n[t+2],n[t+3],n[t+5],n[t+6],n[t+8]],h=Math.max(Math.hypot(l-d,u-f),Math.hypot(d-p,f-m),Math.hypot(p-l,m-u)),g=Math.max(1,Math.ceil(h*1.5/2));for(let t=0;t<=g;t++)for(let n=0;n<=g-t;n++){let[h,_]=[t/g,n/g],v=1-h-_,[y,b]=Qm(e,l*h+d*_+p*v,u*h+f*_+m*v),[x,S]=[Math.floor(y/2+r/2),Math.floor(b/2+i/2)];if(x<0||S<0||x>=r||S>=i)continue;let C=S*r+x;a[C]=Math.max(a[C],o*h+s*_+c*v)}}this.charts.set(e,{nx:r,nz:i,high:a})}of(e){return this.charts.get(e)??null}put(e,t){this.charts.set(e,t)}at(e,t,n,r){let i=this.charts.get(e);if(!i)return 0;let{nx:a,nz:o,high:s}=i,[c,l]=Qm(e,t,n),u=(e,t)=>Math.min(Math.max(Math.floor(e/2+t/2),0),t-1),d=0;for(let e=u(l-r,o);e<=u(l+r,o);e++)for(let t=u(c-r,a);t<=u(c+r,a);t++)d=Math.max(d,s[e*a+t]);return d}};let Q=1-Math.SQRT1_2,eh={color:7236195,metal:0,rough:.88},th={color:7607818,metal:0,rough:.3,glow:.7};var nh=class{sink=new j;heap=new Br;lots=[];pieces=0;next(){let e=Math.sin(++this.pieces*91.7+4.3)*43758.5453;return e-Math.floor(e)}facet(e,t,n,r=0,i,a){let o=new D().subVectors(e[1],e[0]).cross(new D().subVectors(e[2],e[0]));if(o.lengthSq()<1e-10)return;o.normalize();let s=Math.abs(o.y)>.92?new D(1,0,0):new D(o.z,0,-o.x).normalize(),c=new D().crossVectors(o,s);for(let l=1;l+1<e.length;l++)for(let u of[0,l,l+1]){let l=e[u],d=a?.[u],f=d?.look??o;this.heap.put(l.x,l.y,l.z,f.x,f.y,f.z,t,r,d?d.uv[0]:s.dot(l),d?d.uv[1]:c.dot(l),i?i[u]:.16,n)}}get size(){return[this.sink.vertexCount,this.heap.size]}corners([e,t]){return[this.sink.corners(e),this.heap.corners(t)]}claim(e,t=[0,0]){return this.lots.push({home:e,from:t,to:this.size}),this}toGeometry(){let e=[this.sink.heap,this.heap];for(let{home:t,from:n,to:r}of this.lots)for(let[i,a]of e.entries())a.reseed(n[i],r[i],e=>t+Math.min(e,.9999));return Br.geometry(...e)}};let rh=(e,t,n)=>+(e.metal>.5&&Math.hypot(t[0]-n[0],t[1]-n[1])<.36);var ih=class e extends L{yard;constructor(e,t,n=[0,0,0]){super(e.sink,t,n),this.yard=e}sub(t,n=[0,0,0]){return new e(this.yard,this.at(t),this.rot(n))}put([e,t,n]){return new D(...this.at([e,t,n]))}slab([e,t,n],r,i,{top:a=[1,1],inset:o=0,shift:s=[0,0],corner:c=0,bevel:l=0,slant:u=[0,0],panel:d,rot:f,under:p=!1,flush:m=!1}={}){let h=f?this.sub(r,f):this,[g,_,v]=f?[0,0,0]:r,y=this.yard.next(),[b,x]=[e*a[0]/2-o,n*a[1]/2-o],S=(r,i=0)=>{let[a,o]=[A(e/2,b,r)-i,A(n/2,x,r)-i],l=c>0?Math.max(c*A(1,Math.min(b/(e/2),x/(n/2)),r)-i*.58,.01):0;return(c===0?[[-a,o],[a,o],[a,-o],[-a,-o]]:m?[[l-a,o],[a-l,o],[a,o-l],[a,-o],[-a,-o],[-a,o-l]]:[[l-a,o],[a-l,o],[a,o-l],[a,l-o],[a-l,-o],[l-a,-o],[-a,l-o],[-a,o-l]]).map(([e,n])=>{let i=r<1?0:[u[0]*(e/a),u[1]*(n/o)].reduce((e,t,n)=>e+(t+Math.abs(u[n]))/2,0);return h.put([g+e+s[0]*r,_+t*r-i,v+n+s[1]*r])})},[C,w]=[S(0),S(l>0?1-l/t:1)],ee=l>0?S(1,l):w,T=C.length,te=m?c>0?3:2:-1;for(let e=0;e<T;e++){if(e===te)continue;let t=(e+1)%T,n=[C[e],C[t],w[t],w[e]],r=c===0||(m?e!==1&&e!==5:e%2==0);d&&r?this.carve(n,i,d,y):r?this.face(n,i,y):this.yard.facet(n,i,y,+(c<.6)),l>0&&this.yard.facet([w[e],w[t],ee[t],ee[e]],i,y,1)}return this.yard.facet(ee,i,y),p&&this.yard.facet([...C].reverse(),i,y),this}face(e,t,n){let[r,i,,a]=e,o=Math.min(r.distanceTo(i),r.distanceTo(a))/2;if(t.metal<.5||t.glow||o<.7)return this.yard.facet(e,t,n);let s=o>3.7?3.6:Math.min(o*.96,1.3),c=this.within(e,s);for(let r=0;r<4;r++){let i=(r+1)%4;this.yard.facet([e[r],e[i],c[i],c[r]],t,n,0,[0,0,s,s])}this.yard.facet(c,t,n,0,[s,s,s,s])}within([e,t,n,r],i){let[a,o]=[i/e.distanceTo(t),i/e.distanceTo(r)],s=(i,a)=>e.clone().lerp(t,i).lerp(r.clone().lerp(n,i),a);return[s(a,o),s(1-a,o),s(1-a,1-o),s(a,1-o)]}carve(e,t,{inset:n,depth:r,paint:i=F.stoneDark},a){let[o,s,,c]=e;if(n>.4*Math.min(o.distanceTo(s),o.distanceTo(c)))return this.face(e,t,a);let l=this.within(e,n),u=new D().subVectors(s,o).cross(new D().subVectors(c,o)).normalize().multiplyScalar(-r),d=l.map(e=>e.clone().add(u));for(let n=0;n<4;n++){let r=(n+1)%4;this.yard.facet([e[n],e[r],l[r],l[n]],t,a),this.yard.facet([l[n],l[r],d[r],d[n]],i,a)}this.yard.facet(d,i,a)}cut(e,[t,n],r,i=0,a=!1){let o=e.map(([e,t])=>new ee(e,t));jn.area(o)<0&&(o=o.reverse());let s=o.length,c=this.yard.next(),l=o.map((e,t)=>{let n=o[(t+1)%s];return new ee(n.y-e.y,e.x-n.x).normalize()}),u=o.map((e,t)=>{let[n,r]=[l[(t+s-1)%s],l[t]],a=n.clone().add(r).normalize();return e.clone().addScaledVector(a,-i/Math.max(a.dot(r),.4))});for(let e of jn.triangulateShape(u,[])){let i=jn.area(e.map(e=>u[e]))<0?[...e].reverse():e;this.yard.facet(i.map(e=>this.put([u[e].x,u[e].y,n])),r,c),a&&this.yard.facet([...i].reverse().map(e=>this.put([o[e].x,o[e].y,t])),r,c)}for(let e=0;e<s;e++){let a=(e+1)%s,[l,d,f,p]=[o[e],o[a],u[a],u[e]];this.yard.facet([this.put([l.x,l.y,t]),this.put([d.x,d.y,t]),this.put([d.x,d.y,n-i]),this.put([l.x,l.y,n-i])],r,c),i>0&&this.yard.facet([this.put([l.x,l.y,n-i]),this.put([d.x,d.y,n-i]),this.put([f.x,f.y,n]),this.put([p.x,p.y,n])],r,c,1)}return this}spin([e,t,n],r,i,{n:a=32,from:o=0,to:s=360,caps:c=!1}={}){let l=this.yard.next(),u=([r,i],c)=>{let l=A(o,s,c/a)*I;return this.put([e+Math.sin(l)*r,t+Math.cos(l)*r,n+i])};if(a>=14)this.turned([e,t,n],r,i,l,a,o,s);else for(let e=0;e+1<r.length;e++){let[t,n]=[r[e],r[e+1]],o=rh(i,t,n);for(let e=0;e<a;e++){let r=t[0]===0?[u(t,e),u(n,e),u(n,e+1)]:n[0]===0?[u(t,e),u(n,e),u(t,e+1)]:[u(t,e),u(n,e),u(n,e+1),u(t,e+1)];this.yard.facet(r,i,l,o)}}return c&&(this.yard.facet(r.map(e=>u(e,0)).reverse(),i,l),this.yard.facet(r.map(e=>u(e,a)),i,l)),this}turned([e,t,n],r,i,a,o,s,c){let l=this.put([e,t,n]),u=this.put([e,t,n+1]).sub(l),d=Math.abs(u.y)<.5,f=d?new D(u.z,0,-u.x).normalize():new D(1,0,0),p=new D().crossVectors(u,f),m=Math.max(...r.map(e=>e[0])),h=e=>A(s,c,e/o)*I,g=(r,i,a)=>this.put([e+Math.sin(a)*r,t+Math.cos(a)*r,n+i]),_=r.slice(1).map((e,t)=>{let n=r[t],i=Math.hypot(e[0]-n[0],e[1]-n[1])||1;return[(e[1]-n[1])/i,(n[0]-e[0])/i]}),v=(e,t)=>{let[n,r]=[_[e],_[t]];return r&&n[0]*r[0]+n[1]*r[1]>.8?[n[0]+r[0],n[1]+r[1]]:n};for(let e=0;e+1<r.length;e++){let[t,n]=[r[e],r[e+1]],s=rh(i,t,n),c=[[t,v(e,e-1)],[n,v(e,e+1)]],y=_[e][1]>.5,b=(e,t,n)=>{if(y)return[f.dot(e),p.dot(e)];let r=Math.abs(Math.atan2(Math.sin(n),Math.cos(n)));return d?[t+f.dot(l),m*(Math.PI-r)+l.y]:[n*m+f.dot(l),u.y*t+l.y]};for(let e=0;e<o;e++){let r=(t[0]===0?[[0,e],[1,e],[1,e+1]]:n[0]===0?[[0,e],[1,e],[0,e+1]]:[[0,e],[1,e],[1,e+1],[0,e+1]]).map(([e,t])=>{let[[n,r],[i,a]]=c[e],o=h(t),s=g(n,r,o);return{at:s,look:g(i,a,o).sub(l).normalize(),uv:b(s,r,o)}});this.yard.facet(r.map(e=>e.at),i,a,s,void 0,r)}}}hoop(e,t,n,[r,i],a,o={}){let s=Math.min(.22,(n-t)*.25,(i-r)*.5);return this.spin(e,[[n,r],[n,i-s],[n-s,i],[t+s,i],[t,i-s],[t,r]],a,o)}disc(e,t,[n,r],i,a=24){let o=Math.min(.2,t*.2,(r-n)*.5);return this.spin(e,[[t,n],[t,r-o],[t-o,r],[0,r]],i,{n:a})}};function ah(e,t,n,[r,i,a],o,s,c=0,l=F.stone){for(let[u,d]of[.4,.72,1].entries()){let f=o*d;e.slab([t+f*2,s/3,n+f*2],[r,i+s*u/3,a],u===1?l:F.stone,{corner:c>0?c+f*.6:0,under:!0})}return i+s}function oh(e,t,n,r,i){let a=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],o=Math.hypot(...a);e.slab([r,o,r],t,i,{rot:[Math.acos(cr(a[1]/o,-1,1))/I,Math.atan2(a[0],a[2])/I,0]})}function sh(e,t,n,r=3){let i=Math.max(1,Math.round(Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2])/r)),a=(e,r)=>[A(t[0],n[0],e),A(t[1],n[1],e)+r,A(t[2],n[2],e)];for(let t=0;t<=i;t++)oh(e,a(t/i,0),a(t/i,1.15),.18,F.bronze);oh(e,a(0,1.1),a(1,1.1),.16,F.brass),oh(e,a(0,.6),a(1,.6),.1,F.bronze)}function ch(e,[t,n,r],i=!0){e.slab([2.8,3.5,.5],[t,n,r+.05],F.stoneDark,{inset:.12,flush:!0}),e.slab([3.4,.4,.9],[t,n+3.3,r+.2],F.stone,{flush:!0,under:!0}),e.slab([1.3,2.4,.3],[t,n,r+.3],F.brass,{flush:!0,bevel:.08}),i&&e.slab([.6,.3,.3],[t,n+2.75,r+.35],F.lamp,{flush:!0})}function lh(e,[t,n,r],i,a,o){e.slab([i*1.9,a*.08,.7],[t,n+a,r+.1],F.stone,{flush:!0,under:!0}),e.slab([i*1.5,a*.06,.6],[t,n-a*.06,r+.05],F.stone,{flush:!0}),e.slab([i,a,.3],[t,n,r-.05],o?F.window:F.dark,{flush:!0}),o&&uh(e,[t,n,r+.1],i,a,1)}function uh(e,[t,n,r],i,a,o){for(let s=1;s<=o;s++)e.slab([Math.min(.34,i/(o+1)*.5),a,.3],[t-i/2+i*s/(o+1),n,r],F.iron,{flush:!0})}function dh(e,[t,n,r],[i,a,o],s=F.brass){for(let[c,l,u]of[[1,0,.34],[.68,.34,.32],[.36,.66,.34]])e.slab([i*c,a*u,o*A(.8,1,c)],[t,n+a*l,r],c<.5?s:F.stone,{inset:.08,under:!0})}function fh(e,[t,n,r],i,a,o,s,c){for(let[l,u]of o.entries()){let[o,d]=[i-s*2*l,a-s*2*l];e.slab([o,d,.5+c*(l+1)],[t,n-d/2,r+(c*(l+1)-.5)/2],u,{flush:!0,corner:Math.min(o,d)*.1,under:!0})}}function ph(e,t,n,r,i){for(let[a,[o,s]]of r.entries())for(let r of[-1,1])e.slab([s-o,n,1],[r*(o+s)/2,t+a*n,.1],i[a%2],{inset:.08,under:!0})}function $(e,t,n,r,i,a,o,s={}){e.slab([n-t,i-r,1+a],[(t+n)/2,r,(a-1)/2],o,{flush:!0,...s})}function mh(e,t,n,r,i,a,o=F.stone){for(let[s,c,l]of[[1,0,.46],[.78,.46,.3],[.56,.76,.18]])$(e,t-r*s/2,t+r*s/2,n+i*c,n+i*(c+l),a*s,F.stone,{corner:r*.1}),$(e,t-r*s/2-.25,t+r*s/2+.25,n+i*(c+l)-.5,n+i*(c+l),Math.min(a*s+.2,.98),s===.78?o:F.stone,{under:!0});$(e,t-r*.24,t+r*.24,n+i*.94,n+i,a*.4,o,{top:[.4,.8]})}function hh(e,t,n,[r,i,a],o,s,c,l){let u=t/o,d=(t,n,r,i)=>void e.slab([r,i,l*2],[t,n-i/2,a],s,{flush:!0,under:!0});for(let e=0;e<o;e++){let a=r-t/2+u*e,s=t=>i+n*(e%2==1?1-t:t);d(a+u*.12,s(.5),c,n),d(a+u*.46,s(1),u*.68+c,c),d(a+u*.8,s(.62),c,n*.76),d(a+u*.63,s(.24),u*.34+c,c),d(a+u*.46,s(.42),c,n*.36+c),e+1<o&&d(a+u,s(1),u*.4,c)}}function gh(e,t,n,r,i,a=0,o=[]){let s=e.sub(t,[0,0,a]),[c,l]=[r/2,cr(Math.round(n*5),20,44)];s.hoop([0,0,0],n*.72,n,[-c,c],F.bronze,{n:l}),s.hoop([0,0,0],n*.79,n*.92,[c*.8,c*1.3],F.brass,{n:l}),s.disc([0,0,0],n*.74,[-c,-c*.2],F.iron,l),s.spin([0,0,0],[[n*.34,-c*.4],[n*.34,c*1.1],[n*.24,c*1.3],[n*.24,c*1.6],[n*.12,c*1.6],[n*.12,c*1.9],[0,c*1.9]],F.brass,{n:8});let u=Math.PI*2*n/i*.54;for(let e=0;e<i;e++)o.includes(e)||s.sub([0,0,0],[0,0,-360*e/i]).slab([u,u*1.2,r*.94],[0,n*.98,0],F.brass,{top:[.6,.9],bevel:u*.1});for(let e=0;e<6;e++)s.sub([0,0,0],[0,0,e*60+30]).slab([n*.2,n*.44,r*.86],[0,n*.31,0],F.bronze,{top:[.76,1]})}function _h(e,t,n,r=9,i=F.bronze){let a=[t[0]];for(let i=1;i<t.length;i++){let[o,s,c]=[t[i-1],t[i],t[i+1]],l=Math.hypot(s[0]-o[0],s[1]-o[1],s[2]-o[2]),u=[(s[0]-o[0])/l,(s[1]-o[1])/l,(s[2]-o[2])/l],d=Math.max(1,Math.round(l/r));for(let t=0;t<d;t++){let r=(t+.5)/d*l;e.lathe([o[0]+u[0]*r,o[1]+u[1]*r,o[2]+u[2]*r],[[n,-n*.4],[n*1.34,-n*.34],[n*1.34,n*.34],[n,n*.4]],F.brass,{rot:[Math.acos(cr(u[1],-1,1))/I,Math.atan2(u[0],u[2])/I,0],seg:10})}if(!c){a.push(s);continue}let f=Math.hypot(c[0]-s[0],c[1]-s[1],c[2]-s[2]),p=Math.min(n*2.6,l*.45,f*.45);for(let e of[0,.33,.67,1]){let t=t=>(1-e)**2*(s[t]-u[t]*p)+2*e*(1-e)*s[t]+e*e*(s[t]+(c[t]-s[t])/f*p);a.push([t(0),t(1),t(2)])}}e.tube(a,n,i,{steps:a.length-1,seg:9})}function vh(e,t,n,r,i=F.brass){e.lathe(t,[[n*.5,0],[n,n*2],[n,r-n*.9],[n*1.22,r-n*.7],[n*1.22,r],[n*.84,r],[n*.84,r-n*1.4],[0,r-n*1.4]],i,{seg:10,paints:{5:F.dark,6:F.dark}}),e.slab([n*1.1,n*1.3,n*.4],[t[0],t[1]+n*2.7,t[2]+n*.86],F.dark,{flush:!0}),e.slab([n*1.5,n*.36,n*.9],[t[0],t[1]+n*4,t[2]+n*.8],F.bronze,{flush:!0,under:!0})}function yh(e,[t,n,r],i,a,o){let s=o.length;o.forEach((o,c)=>{o>0&&vh(e,[t+(c-(s-1)/2)*i,n,r],a,o,c%3==1?F.bronze:F.brass)});let c=Math.min(...o.filter(e=>e>0));for(let o of[.44,.86])e.slab([(s-1)*i+a*2.6,a*.6,a*2.5],[t,n+c*o,r],F.bronze,{under:!0})}function bh(e,[t,n,r],i){let a=(a,o,s,c,l=0,u=0)=>void e.slab([i*a,i*o,i*a],[t,n+i*s,r],c,{corner:i*a*Q,inset:i*l,bevel:i*u,under:!0});a(1.76,.14,-.06,F.bronze);for(let[a,o,s,c,l]of[[.78,.06,1,.24,F.brass],[1,.24,1,.44,F.bronze],[1,.44,.86,.78,F.brass],[.86,.78,.6,1.04,F.brass],[.6,1.04,.34,1.18,F.brass]])e.slab([a*2*i,(c-o)*i,a*2*i],[t,n+o*i,r],l,{corner:a*2*i*Q,top:[s/a,s/a]});for(let a=0;a<8;a++)e.sub([t,n,r],[0,a*45+22.5,0]).slab([i*.14,i*.62,i*.18],[0,i*.12,i*1.06],F.bronze,{top:[.6,.6],shift:[0,-i*.04]});a(.86,.12,1.12,F.bronze),a(.5,.3,1.24,F.brass,.04),a(.62,.08,1.54,F.bronze),a(.32,1.3,1.62,F.brass,.14)}function xh(e,[t,n,r],i,a=!0){e.slab([i*2.7,i*.34,i*2.7],[t,n,r],F.bronze,{corner:i*2.7*Q,under:!0}),e.slab([i*1.5,i*1.64,i*1.5],[t,n+i*.34,r],a?F.lamp:F.dark,{corner:i*1.5*Q});for(let a=0;a<8;a++)e.sub([t,n,r],[0,a*45+22.5,0]).slab([i*.24,i*1.6,i*.34],[0,i*.32,i],F.brass);bh(e,[t,n+i*1.96,r],i*1.24)}function Sh(e,[t,n,r],i,a){e.slab([i,a*.2,i],[t,n,r],F.stone,{inset:i*.04}),e.slab([i*1.2,a*.06,i*1.2],[t,n+a*.2,r],F.bronze,{under:!0}),e.slab([i*.74,a*.16,i*.74],[t,n+a*.26,r],F.brass,{corner:i*.74*Q}),e.slab([i*.9,a*.05,i*.9],[t,n+a*.42,r],F.bronze,{corner:i*.9*Q,under:!0}),e.slab([i*.56,a*.53,i*.56],[t,n+a*.47,r],F.brass,{corner:i*.56*Q,top:[.08,.08]})}function Ch(e,t,n,r,i=!0){for(let[i,a,o,s]of[[1.62,1.2,.95,F.stone],[1.4,1.13,.6,F.stoneDark],[1.2,1.06,.3,F.stone]]){let[c,l,u,d]=[n*i/2,n*i*.86/2,n*(i-.22)/2,n*(i-.22)*.86/2];e.sub([t,0,0]).cut([[-c,0],[-u,0],[-d,r*(a-.09)],[d,r*(a-.09)],[u,0],[c,0],[l,r*a],[-l,r*a]],[-1,o],s,.12)}let a=e.sub([t,0,0]);a.slab([n*1.04,r,1],[0,0,-.6],F.dark,{top:[.88,1],flush:!0});for(let e of[-1,1])a.slab([n*.47,r*.97,.7],[e*n*.245,0,-.1],F.bronze,{top:[.86,1],shift:[-e*n*.032,0],bevel:.1,flush:!0}),a.slab([n*.05,r*.9,.5],[e*n*.42,r*.02,.2],F.brass,{shift:[-e*n*.05,0],flush:!0});let o=[0,r*.56,0];a.hoop(o,n*.3,n*.36,[0,.62],F.brass,{n:28}),a.hoop(o,n*.17,n*.22,[0,.56],F.brass,{n:24}),a.disc(o,n*.1,[0,.8],F.brass,8);for(let e=0;e<8;e++)a.sub(o,[0,0,e*45+22.5]).slab([n*.045,n*.1,.7],[0,n*.21,.2],F.bronze,{flush:!0});a.slab([n*.9,r*.035,.6],[0,r*.14,.2],F.brass,{flush:!0,under:!0}),i&&ch(a,[n*.25,0,.35])}function wh(e,[t,n,r],i,a){let o=()=>i*(.6+a()*.7);e.slab([o(),o()*.8,o()],[t,n-i*.15,r],a()<.35?F.stoneDark:eh,{rot:[(a()-.5)*50,a()*360,(a()-.5)*50],top:[.6+a()*.4,.6+a()*.4],corner:i*.14,slant:[i*a()*.3,i*a()*.3]})}function Th(e,[t,n,r],i,a,o,s,c){for(let l=0;l<o;l++){let[o,l]=[c()+c()-1,c()+c()-1];wh(e,[t+o*i,n+s*.4*Math.max(0,1-Math.hypot(o,l)*1.6)*c(),r+l*a],s*(.14+.86*c()**3),c)}}function Eh(e,[t,n,r],i,a,o,s){let c=0;for(let[l,u]of o.entries()){let o=(s()-.5)*a*.5,[d,f]=[Math.sin(i*I),Math.cos(i*I)],p=e.sub([t+d*c+f*o,n+a*.38,r+f*c-d*o],[90+(s()-.5)*7,i+(s()-.5)*14,0]);p.slab([a,u,a],[0,0,0],eh,{corner:a*Q,slant:[a*.3*(s()-.5),a*.3*(s()-.5)],under:!0}),l===0?p.slab([a*1.34,a*.36,a*1.34],[0,-a*.3,0],F.stone,{corner:a*1.34*Q,under:!0}):l%2==0&&p.slab([a*1.12,a*.2,a*1.12],[0,u*.6,0],F.bronze,{corner:a*1.12*Q,under:!0}),c+=u+a*(.2+s()*.5)}}let Dh=(e,t,n,r)=>$(e,-t/2,t/2,0,n,0,r.body),Oh=(e,t,n=0)=>[[-.5,0],[-.5,.58],[-.42,.82],[-.2,1],[.2,1],[.42,.82],[.5,.58],[.5,0]].map(([r,i])=>[r*(e+n*2),i*t+(i>0?n:0)]);function kh(e,t,n,r,i,a){let o=Oh(r,i);e.cut([[-t/2,0],...o,[t/2,0],[t/2,n],[-t/2,n]],[-1,0],a.body,.15),e.cut([...o,...Oh(r,i,1.5).reverse()],[-.2,.55],F.stone,.2),n-i>5&&hh(e,t*.86,Math.min(2.2,(n-i)*.24),[0,n-Math.min(2.4,(n-i)*.3),0],Math.round(t/4.4),a.trim,.34,.3),e.slab([r*.16,3.4,1.9],[0,i-.5,-.05],a.trim,{top:[1.35,1],flush:!0,bevel:.15,under:!0});for(let t of[-1,1])e.slab([2.2,.8,1.6],[t*(r/2+.75),i*.56,0],a.trim,{flush:!0,under:!0})}let Ah=(e,t,n,r)=>{let i=Math.max(2,Math.round(t/6.4)),[a,o]=[t/i,cr(n*.24,5.5,9)];$(e,-t/2,t/2,0,o,0,r.body),e.slab([t,.9,1.9],[0,o-.45,0],r.trim,{flush:!0,under:!0});let s=Math.floor(i/2);for(let n=0;n<i;n++){let r=a*(n+.5)-t/2;n===s?(ch(e,[r,1.2,0]),e.slab([3.4,.6,1.9],[r,.7,0],F.stone,{flush:!0})):$(e,r-a*.3,r+a*.3,1.2,o-1.4,.3,F.stone,{panel:{inset:.5,depth:.5}})}let c=o+(n-o)*.6;for(let s=0;s<=i;s++){let i=cr(a*s-t/2,.4-t/2,t/2-.4);$(e,i-1.15,i+1.15,o,c,.75,F.stone,{corner:.35,top:[.9,1]}),$(e,i-.75,i+.75,c,n,.4,F.stone,{corner:.25}),e.slab([2.7,.9,1.95],[i,c-.6,0],r.trim,{flush:!0,under:!0})}for(let s=0;s<i;s++)for(let[i,l]of[[o,c],[c,n]]){let[n,o]=[a*(s+.5)-t/2,l-i];$(e,n-a/2,n+a/2,i,l,-.6,F.stoneDark),$(e,n-a/2,n+a/2,l-o*.13,l,-.1,r.body,{under:!0}),$(e,n-a/2,n+a/2,i,i+o*.11,-.2,r.body),lh(e,[n,i+o*.2,-.65],a*.17,o*.54,r.rnd()<r.lit)}},jh=(e,t=.5)=>(n,r,i,a)=>{let o=cr(r*t,8,20),s=Math.min(i*.76,o*1.9);kh(n,r,i,o,s,a),e(n,o,s,a);let c=(r-o)/2-1.5;for(let e of[-1,1]){let t=e*(o/2+1.5+c/2),r=Math.max(1,Math.floor(i/10));for(let e=0;e<r;e++)c>3&&lh(n,[t,4.5+e*(i-8)/r,0],1.15,Math.min(5,i/r*.52),a.rnd()<a.lit)}},Mh=(e,t,n)=>{Ch(e.sub([0,0,-.95]),0,t*.5,n*.56),e.slab([t,.9,1.2],[0,n*.72,-.4],F.stone,{flush:!0,under:!0});for(let r of[-.24,0,.24])e.slab([t*.1,n*.16,.3],[r*t,n*.78,-.85],r===0?F.window:F.dark,{flush:!0});uh(e,[0,n*.78,-.65],t*.1,n*.16,2)},Nh=(e,t,n)=>{let r=t*.4;gh(e,[-t*.05,r*.82,-.2],r,1,18,6,[4,5]),gh(e,[t*.2,r*2.18,-.35],r*.5,.9,11,12);for(let r of[-.36,-.28])e.lathe([r*t,0,-.6],[[.4,0],[.4,n*.8]],F.bronze,{seg:8})},Ph=(e,t,n,r)=>{let i=Math.max(5,Math.floor(t/1.9)|1);e.slab([t,n*.14,1.6],[0,0,-.2],F.stone,{flush:!0}),e.slab([t*.96,.7,1.9],[0,n*.14,-.1],r.trim,{flush:!0}),e.slab([t*.7,n*.05,.2],[0,n*.2,-.88],F.window,{flush:!0}),yh(e,[0,n*.14+.7,-.15],t*.9/i,Math.min(.72,t/i/2.5),Array.from({length:i},(e,t)=>n*(.62-Math.abs(t-(i-1)/2)*(.34/i)-(r.rnd()<.14?.3:0))))},Fh=(e,t,n)=>{let r=t*.42,i=[0,n*.55,-.5];e.hoop(i,r*.9,r,[0,.9],F.brass,{n:40}),e.hoop(i,r*.6,r*.68,[0,.7],F.bronze,{n:32}),e.hoop([r*.12,i[1]-r*.12,-.5],r*.32,r*.39,[0,.95],F.brass,{n:24}),e.disc(i,r*.14,[0,1.1],F.lamp,8);for(let[t,n,a]of[[40,.95,.13],[165,.64,.1],[285,.95,.09]])e.disc([Math.sin(t*I)*r*n,i[1]+Math.cos(t*I)*r*n,-.5],r*a,[0,1.3],F.brass,10);for(let t=0;t<12;t++)e.sub(i,[0,0,t*30]).slab([r*.05,r*.24,.5],[0,r*.68,.1],F.bronze,{flush:!0})},Ih=(e,t)=>[[-.5,0],[-.5,.6],[-.36,.6],[-.36,.8],[-.2,.8],[-.2,1],[.2,1],[.2,.8],[.36,.8],[.36,.6],[.5,.6],[.5,0]].map(([n,r])=>[n*e,r*t]),Lh=(e,t,n,r)=>{let i=cr(n*.24,5.5,10);$(e,-t/2,t/2,0,i,.5,r.body,{top:[1,.84],shift:[0,-.12]}),ch(e,[-t*.18,1.1,.3]),e.slab([t,1,1.95],[0,i-.6,0],r.trim,{flush:!0,under:!0}),sh(e,[-t/2+.6,i+.4,.82],[t/2-.6,i+.4,.82],3.4);let a=Math.max(1,Math.round((n-i)/9.5)),o=Math.max(2,Math.round(t/7.4)),[s,c]=[(n-i)/a,t/o];for(let n=0;n<a;n++)for(let a=0;a<o;a++){let o=e.sub([c*(a+.5)-t/2,i+s*n,0]),[l,u]=[c*.64,s*.74];o.cut([[-c/2,0],...Ih(l,u),[c/2,0],[c/2,s],[-c/2,s]],[-1,-.1],n%2?F.stone:r.body,.14),o.slab([l,s*.15,.9],[0,.3,-.5],F.stone,{flush:!0,inset:.06});let d=r.rnd()<r.lit*1.4;o.slab([l*.24,u*.56,.3],[0,u*.24,-.85],d?F.window:F.dark,{flush:!0}),d&&uh(o,[0,u*.24,-.68],l*.24,u*.56,2),o.slab([1.5,s*.8,1.5],[c/2,0,-.2],F.stone,{flush:!0,corner:.3}),o.slab([2.2,.7,1.9],[c/2,s*.8,-.1],r.trim,{flush:!0,under:!0})}for(let n=1;n<a;n++)e.slab([t,.8,1.9],[0,i+s*n-.5,0],F.stone,{flush:!0,under:!0})},Rh=(e,t,n,r)=>{let i=n*.4;$(e,-t/2,t/2,0,i,.7,r.body,{top:[1,.76],shift:[0,-.2]}),e.slab([t,.9,1.95],[0,i-.1,0],r.trim,{flush:!0,under:!0}),ch(e,[t*.28,1.1,.42]);for(let n of[-.44,-.2,0,.2,.44])$(e,n*t-1.2,n*t+1.2,0,i*.72,.98,F.stone,{corner:.3,top:[.7,.86],shift:[0,-.12]});for(let n of[-.32,-.1,.1])lh(e,[n*t,i*.3,.4],1.2,i*.36,r.rnd()<r.lit);hh(e,t*.88,i*.13,[0,i*.86,.25],Math.round(t/4.4),r.trim,.36,.34);let[a,o]=[t*.38,n*.94];for(let r of[-1,1])$(e,r>0?a:-t/2,r>0?t/2:-a,i,n,.2,F.stone,{panel:{inset:Math.min(1,t*.03),depth:.4}});$(e,-a,a,o,n,.1,F.stone,{under:!0});let s=Math.max(5,Math.round(a*2/2.7)),c=(r.rnd()-.5)*.7;yh(e,[0,i+.8,-.05],a*2/s,.78,Array.from({length:s},(e,t)=>(o-i-1.4)*(1-.4*Math.abs(t/(s-1)*2-1-c)-(r.rnd()<.12?.3:0)))),e.slab([a*1.5,.5,.2],[0,i+1.6,-.86],F.window,{flush:!0}),uh(e,[0,i+1.6,-.76],a*1.5,.5,s*2)},zh=(e,t,n,r)=>{$(e,-t/2,t/2,0,n,-.55,F.stoneDark);for(let i of[-1,1]){$(e,i>0?t*.32:-t/2,i>0?t/2:-t*.32,0,n,0,r.body);for(let a of[.36,.45])mh(e,i*t*a,0,2.6,n*.94,.9,r.trim)}let i=Math.min(n/34,t/38),[a,o]=[e=>e*i,e=>n-(34-e)*i],s=(t,n,r,i)=>{for(let s of[-1,1])e.cut(t.map(([e,t])=>[a(e)*s,o(t)]),[n,r],i,.14)},c=(t,n,r,s,c,l,u={})=>void e.slab([r*i,s*i,1+c],[a(t),o(n),(c-1)/2],l,{flush:!0,under:!0,...u});s([[0,25.6],[9.6,23.4],[9.6,27],[7.6,29.6],[0,29.6]],-.9,.3,F.bronze),s([[0,29.4],[7,29.4],[5.4,32.6],[0,32.6]],-.9,.05,F.brass);for(let[e,t]of[[-3.4,33],[0,35],[3.4,33]])c(e,25.4,1.3,t-25.4,.75,F.brass,{top:[.6,.9]});s([[.4,22.2],[9.9,24.6],[9.9,22.2],[2.2,19.9],[.4,19.9]],-.9,.95,F.brass);for(let e of[-1,1])c(e*5,18.6,5.8,2.8,-.45,F.dark),c(e*5.1,19,3.6,.95,-.25,F.window),c(e*5,17.9,6.2,.8,.3,F.bronze);s([[2,18],[8.8,18],[9.6,22],[9.6,12.4],[6.4,9.8],[3,10.6]],-.9,.12,F.brass),e.cut([[-1.1,21.6],[-2.1,12.6],[2.1,12.6],[1.1,21.6]].map(([e,t])=>[a(e),o(t)]),[-.9,.98],F.brass,.3),c(0,10,7,1.9,-.35,F.dark);for(let e=-3;e<=3;e++)c(e*.95,10,.34,1.9,-.05,F.bronze);c(0,11.8,8.4,.9,.5,F.bronze);for(let t=-5;t<=5;t++){let n=o(-2+Math.abs(t)*1.6);vh(e,[a(t*1.5),Math.max(n,.6),-.05],.66*i,o(9.8-Math.abs(t)*.1)-Math.max(n,.6),t%2?F.bronze:F.brass)}c(0,9,17.4,.9,.7,F.brass);for(let t of[-1,1])gh(e,[a(t*11.2),o(18.6),0],2.9*i,1.1,12,t*8)},Bh=(e,t,n,r)=>{let i=Math.max(3,Math.round(t/7))|1,a=t/i,[o,s]=[1.5,n*.84];$(e,-t/2,t/2,s,n,.1,r.body,{under:!0}),$(e,-t/2,t/2,0,2.2,.4,F.stone),hh(e,t*.92,(n-s)*.42,[0,n-(n-s)*.46,.1],Math.round(t/5),r.trim,.42,.3);for(let n=0;n<=i;n++){let i=a*n-t/2;e.slab([o*2.7,1.5,1.9],[i,2.2,0],F.stone,{flush:!0}),$(e,i-o,i+o,3.7,s-2.8,.8,F.stone,{corner:.75,top:[.9,1]});for(let t of[.24,.8])$(e,i-o-.1,i+o+.1,A(3.7,s-2.8,t),A(3.7,s-2.8,t)+.9,.95,r.trim,{corner:.75,under:!0});for(let[t,n]of[1.1,1.36,1.66].entries())e.slab([o*2*n,.94,1.7+t*.12],[i,s-2.8+t*.93,0],t===1?r.trim:F.stone,{flush:!0,under:!0})}for(let n=0;n<i;n++){let r=a*(n+.5)-t/2;if(n===(i-1)/2){Ch(e.sub([0,2.2,-.9]),0,Math.min(a*.62,6),s*.48,!1);continue}let o=Math.abs(n-(i-1)/2)===1;e.slab([a*.36,s*.66,.3],[r,s*.17,-.86],F.dark,{flush:!0}),o&&e.slab([a*.13,s*.5,.3],[r,s*.23,-.78],F.window,{flush:!0});for(let t of[.3,.4,.5,.6,.7])e.slab([a*.4,.4,.5],[r,s*t,-.7],F.bronze,{flush:!0,under:!0});for(let t of[-1,1])e.slab([.3,s*.66,.5],[r+t*a*.14,s*.17,-.7],F.bronze,{flush:!0})}},Vh=(e,t,n,r)=>{let[i,a]=[t*.33,n*.78];for(let a of[-1,1])$(e,a>0?i:-t/2,a>0?t/2:-i,0,n,0,r.body),mh(e,a*(i+1.7),0,3.2,n*.97,.95,r.trim),lh(e,[a*(i+t/2+3)/2,n*.3,0],1.2,n*.2,r.rnd()<r.lit),ch(e,[a*(i+t/2+3)/2,1.1,0]);$(e,-i,i,a,n,.15,F.stone,{under:!0}),hh(e,i*1.8,(n-a)*.46,[0,(n+a)/2,.15],Math.round(i/2.6),r.trim,.5,.3);let o=Math.min(a*.36,i*.62);gh(e,[-i*.3,o*.8,-.15],o,1.1,20,4,[3,4]),gh(e,[i*.44,o*1.62,-.3],o*.56,.9,12,10),gh(e,[-i*.5,a-o*.42,-.4],o*.42,.8,10,3);for(let[t,n]of[[.72,.5],[.86,.36],[.2,.42]])e.lathe([t*i,0,-.5],[[n,0],[n,a]],F.bronze,{seg:8});for(let t of[-.8,.06])e.slab([1.4,4.5,.2],[t*i,a*.6,-.88],F.window,{flush:!0})},Hh=(e,t,n,r)=>{let i=Math.max(2,Math.round(t/13)),a=t/i;$(e,-t/2,t/2,n*.42,n,0,r.body),e.slab([t,1,1.95],[0,n*.42-.2,0],r.trim,{flush:!0,under:!0});for(let o=0;o<i;o++){let i=e.sub([a*(o+.5)-t/2,0,0]);kh(i,a,n*.42,a*.52,n*.32,r),i.slab([a*.52,n*.05,1.7],[0,0,-.1],F.iron,{flush:!0}),i.slab([a*.36,n*.07,.2],[0,n*.09,-.85],o===1?F.dark:F.lamp,{flush:!0});for(let e=-3;e<=3;e++)i.slab([.36,n*.24,.5],[e*a*.46/6,n*.05,-.65],F.iron,{flush:!0});i.slab([a*.5,n*.05,.6],[0,n*.19,-.6],F.bronze,{flush:!0,under:!0}),i.slab([a*.5,n*.17,1.8],[0,n*.45,-.05],F.brass,{top:[.34,1],flush:!0}),i.slab([a*.24,.8,1.95],[0,n*.62,0],F.bronze,{flush:!0,under:!0}),i.lathe([0,n*.62,-.05],[[.95,0],[.95,n*.5]],F.bronze,{seg:10});for(let e of[.72,.86])i.lathe([0,n*e,-.05],[[.9,0],[1.02,.1],[1.02,.8],[.9,.9]],F.brass,{seg:10});for(let e of[-1,1])lh(i,[e*a*.34,n*.6,0],1.1,n*.17,r.rnd()<r.lit)}},Uh=(e,t,n,r)=>{$(e,-t/2,t/2,0,n,0,r.body);let i=Math.min(n*.62,21);Ch(e,0,i*.74,i);for(let i of[-.32,-.16,0,.16,.32])lh(e,[i*t,n*.79,0],1.3,n*.12,r.rnd()<r.lit);for(let i of[-1,1]){for(let a of[.31,.46])mh(e,i*t*a,0,3,n*.72,.95,r.trim);_h(e,[[i*t*.5,n*.3,.2],[i*t*.36,n*.3,.2],[i*t*.36,n*.74,.2],[i*t*.5,n*.74,.2]],.62,5),$(e,i>0?t*.36:-t*.42,i>0?t*.42:-t*.36,n*.08,n*.24,.3,F.bronze,{bevel:.1})}},Wh=(e,t,n,r)=>{let i=[.4,.33,.27],a=0;for(let[o,s]of i.entries()){let[i,c]=[n*s,[.55,.05,-.45][o]];$(e,-t/2,t/2,a,a+i,c,r.body,{panel:{inset:Math.min(i*.16,2),depth:.4,paint:r.body}}),e.slab([t,.8,1+c+.35],[0,a+i-.8,(c+.35-1)/2],o===1?r.trim:F.stone,{flush:!0,under:!0});let l=Math.max(2,Math.round(t/9));for(let n=0;n<l;n++){let s=t*(n+.5)/l-t/2,u=r.rnd()<r.lit;if(o===0&&n===Math.floor(l/2))Ch(e.sub([0,0,c-.65]),s,4.6,i*.62,!1);else for(let t of o===1?[-1.5,0,1.5]:[-.9,.9])lh(e,[s+t,a+i*.3,c-.4],.8,i*.42,u)}a+=i}};function Gh(e,[t,n,r],i,a,o){let s=[[.5,0],[.5,.26],[.42,.62],[.24,.9],[0,1],[-.24,.9],[-.42,.62],[-.5,.26],[-.5,0]],c=(e,t=0)=>s.map(([n,r])=>[n*(i*e+t),r*(a*e+t/2)]),l=e.sub([t,n,r]);l.cut(c(1),[-o/2,o/2],F.brass,0,!0);let u=Math.round(o/6.5);for(let e=0;e<=u;e++){let t=A(-o/2+.5,o/2-.5,e/u);l.cut(c(1,1.1),[t-.5,t+.5],F.bronze,0,!0)}l.slab([1.6,1.4,o*.94],[0,a*.98,0],F.bronze,{inset:.2})}function Kh(e,t,n,r,i,a){let{rnd:o}=a,s=Math.min(t,n),c=(r,i,o,s=a.body,c=0)=>(e.slab([t*r,i,n*r],[0,o,0],s,{inset:.4,corner:c}),ah(e,t*r-.8,n*r-.8,[0,o+i,0],.9,1.5,c,a.trim));if(i===`vault`){e.slab([t*.86,3,n*.92],[0,r,0],a.body,{inset:.3}),Gh(e,[0,r+3,0],t*.74,t*.3,n*.86);for(let i of[-.3,.02,.34])for(let a of[-1,1])e.lathe([a*t*.42,r,i*n],[[1.3,0],[1.3,5],[1.7,5.3],[1.7,6.2],[1.1,6.2],[1.1,5],[0,5]],F.bronze,{seg:10,paints:{4:F.dark,5:F.dark}})}else if(i===`stacks`){let i=c(.7,5,r),o=n>t,s=t>100;s&&(e.slab([30,5,n*.72],[0,i,0],a.body,{inset:.5}),e.slab([24,4,24],[0,i+ah(e,29,n*.72-1,[0,5,0],.9,1.5,0,a.trim),0],F.stoneDark,{corner:24*Q}),bh(e,[0,i+10.6,0],12.6));for(let[r,a]of(s?[16,23,23,16]:[18,25,21]).entries()){let[c,l,u]=[o?-t*.16:s?[-.31,-.22,.22,.31][r]*t:(r-1)*t*.26,o?(r-1)*n*.22:0,s?2.3:2.1-r*.2];e.slab([u*3.4,2.4,u*3.4],[c,i,l],F.stoneDark,{inset:.4}),e.lathe([c,i+2.4,l],[[u*1.3,0],[u,a*.2],[u*.9,a*.86],[u*1.3,a*.9],[u*1.3,a],[u*.9,a],[u*.9,a*.9],[0,a*.9]],F.bronze,{seg:12,paints:{2:F.brass,3:F.brass,5:F.dark,6:F.dark}});for(let t of[.34,.6])e.lathe([c,i+2.4+a*t,l],[[u*.9,0],[u*1.14,.2],[u*1.14,.9],[u*.9,1.1]],F.brass,{seg:12})}o&&e.slab([t*.24,4,n*.5],[t*.2,i,0],F.stone,{inset:.3}),o&&Gh(e,[t*.2,i+4,0],t*.24,3.4,n*.5)}else if(i===`bell`){let t=c(.72,7,r),n=s*.27;e.slab([n*2,5,n*2],[0,t,0],F.stoneDark,{corner:n*2*Q});for(let r=0;r<8;r++)e.sub([0,t,0],[0,r*45,0]).slab([n*.3,3.4,.4],[0,.8,n],r%3==0?F.window:F.dark,{flush:!0});bh(e,[0,t+5.4,0],n*1.1)}else if(i===`steps`){let t=r;for(let e of[.8,.6,.4])t=c(e,7,t);e.slab([s*.22,3,s*.22],[0,t,0],F.lamp);for(let n of[-1,1])for(let r of[-1,1])e.slab([1.6,3,1.6],[n*s*.11,t,r*s*.11],F.bronze);e.slab([s*.32,1,s*.32],[0,t+3,0],F.bronze,{under:!0}),e.slab([s*.24,11,s*.24],[0,t+4,0],F.brass,{top:[.06,.06]})}else if(i===`organ`){let t=c(.7,6,r);for(let[r,i]of[-.14,.14].entries())yh(e,[0,t,i*n],s*.09,s*.035,[.5,.66,.84,1,.8,0,.46].map(e=>e*(22-r*5)))}else if(i===`crown`){let t=c(.7,6,r),n=s*.28;e.slab([n*1.7,3,n*1.7],[0,t,0],F.stoneDark,{corner:n*1.7*Q}),e.slab([n*2.3,2.6,n*2.3],[0,t+3,0],F.bronze,{corner:n*2.3*Q,under:!0});for(let r=0;r<16;r++)e.sub([0,t+2.6,0],[0,r*22.5,0]).slab([n*.27,3.6,n*.46],[0,0,n*1.28],F.brass,{top:[.8,.76],under:!0});t+=5.6,e.slab([n*1.5,4,n*1.5],[0,t,0],F.stone,{corner:n*1.5*Q,inset:.6}),bh(e,[0,t+4.4,0],n*.7)}else if(i===`needle`){let i=c(.62,9,r),o=s*.17;for(let i of[-1,1])for(let a of[-1,1])Sh(e,[i*t*.38,r,a*n*.38],3,13);e.slab([o*2,13,o*2],[0,i,0],a.body,{corner:o*2*Q,inset:.5,panel:{inset:1,depth:.5}}),xh(e,[0,ah(e,o*2-1,o*2-1,[0,i+13,0],1,1.8,(o*2-1)*Q,a.trim),0],o*.6)}else if(i===`dial`){let t=c(.66,5,r),n=s*.34;e.slab([n*.8,n*.5,n*.8],[0,t,0],F.stone,{inset:.8});for(let[r,i,a,o]of[[1,24,0,F.brass],[.78,70,62,F.bronze]])for(let s of[0,180])e.sub([0,t+n*1.24,0],[a,i,0]).sub([0,0,0],[0,s,0]).hoop([0,0,0],n*r*.82,n*r,[-1.2,1.2],o,{n:32});for(let r=0;r<24;r++)e.sub([0,t+n*1.24,0],[0,24,0]).sub([0,0,0],[0,0,r*15]).slab([n*.09,n*.1,1.5],[0,n*.98,0],F.bronze,{top:[.6,1]});e.slab([2.6,3,2.6],[0,t+n*1.24-1.5,0],F.lamp,{corner:.8,under:!0}),e.slab([.8,n*2.7,.8],[0,t,0],F.bronze)}else{e.slab([t*.8,1.4,n*.8],[0,r,0],F.stoneDark);let i=9+o()*6;for(let s=0;s<4;s++){let[c,l]=s%2==1?[n*.8,t*.4]:[t*.8,n*.4],u=e.sub([Math.sin(s*90*I)*l,r+1.2,Math.cos(s*90*I)*l],[0,s*90,0]),d=Math.round(c/4.2);for(let e=0;e<d;e++){i=cr(i+(o()-.5)*8,2,17);let t=c*(e+.5)/d-c/2;u.slab([c/d+.1,i,2.2],[t,0,-1.1],o()<.2?F.stone:a.body,{slant:[(o()-.5)*4,.8]}),i>7&&e%2==0&&u.slab([1.1,i*.4,.3],[t,2.2,0],F.dark,{flush:!0})}}for(let i=0;i<9;i++)wh(e,[(o()-.5)*t*.6,r+2,(o()-.5)*n*.6],4,o)}}function qh(e,{w:t,d:n,top:r},i,a,o){let s={body:i.body,trim:i.trim,lit:i.lit??.1,rnd:o},c=cr(r*.07,1.8,3.4),l=i.corner===`none`?0:cr(Math.min(t,n)*.1,2.6,4.4);e.slab([t-1.8,r-.4,n-1.8],[0,0,0],F.stoneDark),e.slab([t+1.5,1.1,n+1.5],[0,0,0],F.stoneDark,{inset:.12});for(let o=0;o<4;o++){let u=o*90,[d,f]=o%2==1?[n,t/2]:[t,n/2],p=e.sub([Math.sin(u*I)*f,0,Math.cos(u*I)*f],[0,u,0]),m=a[o];(m===`hidden`?Dh:i[m])(p,d-l*2+(l>0?1.4:0),r-c,s)}let u=(r,a,o,s,c,l,u,d=0)=>{let f=e=>e+l-o/2;e.slab([o,c,o],[r*f(t/2),s,a*f(n/2)],u,{corner:i.corner===`round`?o*Q:0,inset:d,under:!0})};if(l>0)for(let e of[-1,1])for(let t of[-1,1]){let n=r-c;u(e,t,l,0,n*.5,.7,F.stone,.05),u(e,t,l+.3,n*.5-.6,1.1,.9,s.trim),u(e,t,l-.5,n*.5,n*.32,.4,F.stone),u(e,t,l-.1,n*.82-.4,.9,.62,F.stone),u(e,t,l-.9,n*.82,n*.18,.15,F.stone)}if(ah(e,t-.2,n-.2,[0,r-c,0],.95,c,0,s.trim),i.roof)return Kh(e,t,n,r,i.roof,s);for(let a=0;a<4;a++){let[o,s]=a%2==1?[n,t/2]:[t,n/2],c=e.sub([Math.sin(a*90*I)*s,r,Math.cos(a*90*I)*s],[0,a*90,0]);c.slab([o-3,.55,.8],[0,0,.35],F.stone,{inset:.06});for(let e of o>34?[-.24,.24]:[0])dh(c,[o*e,.1,.3],[4.6,1.5,.9],i.trim)}let d=[2.2,1.7,0,1.9],f=Math.floor(o()*4);for(let[i,[a,o]]of[[-1,-1],[1,-1],[1,1],[-1,1]].entries()){let s=d[(i+f)%4],c=[a*(t/2-.9),r,o*(n/2-.9)];s===0?xh(e,c,.38):Sh(e,c,2.6,s)}}let Jh=[{front:jh(Ph),side:Ah,corner:`square`,body:eh,trim:F.brass,roof:`bell`},{front:Ah,side:Lh,corner:`round`,body:F.stoneDark,trim:F.verdigris,roof:`broken`},{front:Lh,side:Wh,corner:`square`,body:eh,trim:F.bronze,roof:`crown`},{front:jh(Fh),side:Ah,corner:`none`,body:F.stoneWarm,trim:F.brass,roof:`needle`},{front:Rh,side:Ah,corner:`round`,body:eh,trim:F.verdigris,roof:`steps`},{front:Wh,side:Lh,corner:`square`,body:F.stoneDark,trim:F.brass,roof:`organ`},{front:Ah,side:Wh,corner:`none`,body:F.stoneWarm,trim:F.bronze,roof:`broken`},{front:jh(Mh),side:Lh,corner:`round`,body:eh,trim:F.brass,roof:`dial`},{front:jh(Mh),side:Lh,corner:`square`,body:eh,trim:F.brass,lit:.12},{front:Ah,side:Wh,corner:`round`,body:F.stoneDark,trim:F.bronze,lit:.1},{front:Rh,side:Lh,corner:`round`,body:eh,trim:F.verdigris,lit:.1},{front:Lh,side:jh(Nh),corner:`square`,body:F.stoneWarm,trim:F.bronze,lit:.14},{front:jh(Fh),side:Wh,corner:`none`,body:F.stoneDark,trim:F.brass,lit:.1},{front:Wh,side:Ah,corner:`square`,body:eh,trim:F.verdigris,lit:.1},{front:jh(Ph,.4),side:jh(Nh,.5),corner:`square`,body:eh,trim:F.brass,lit:.2}],Yh=(e,t,n,r)=>{let i=t.x-22,a=Math.abs(i)>90,o=e=>Math.abs(i)<5||e===(i>0?3:1),s=[0,1,2,3].map(e=>o(e)||!a&&e===2?`front`:a&&e%2==1?`hidden`:`side`);qh(e,t,Jh[n%Jh.length],s,r)},Xh=[{front:(e,t,n,r)=>{for(let[i,a]of[[-1,Vh],[0,Uh],[1,Hh]])a(e.sub([i*t/3,0,0]),t/3,n,r)},side:Dh,corner:`square`,body:eh,trim:F.brass,roof:`stacks`},{front:Vh,side:Uh,corner:`square`,body:eh,trim:F.brass,roof:`vault`},{front:Hh,side:Lh,corner:`square`,body:F.stoneWarm,trim:F.bronze,roof:`stacks`},{front:Uh,side:Vh,corner:`round`,body:F.stoneWarm,trim:F.brass,roof:`stacks`},{front:Vh,side:Lh,corner:`square`,body:eh,trim:F.bronze,roof:`vault`},{front:Hh,side:Vh,corner:`square`,body:eh,trim:F.brass,roof:`bell`},{front:Uh,side:Hh,corner:`square`,body:F.stoneWarm,trim:F.brass,roof:`vault`},...[0,1].map(()=>({front:Bh,side:Bh,corner:`square`,body:F.stoneWarm,trim:F.brass,roof:`bell`,lit:.3})),...[0,1].map(()=>({front:zh,side:Bh,corner:`square`,body:eh,trim:F.brass,roof:`dial`,lit:.3})),...[0,1].map(()=>({front:Bh,side:Bh,corner:`square`,body:F.stoneWarm,trim:F.brass,roof:`needle`,lit:.3}))],Zh=(e,t,n,r)=>{let i=t.x-22,a=i===0?[`front`,`hidden`,`hidden`,`hidden`]:[`side`,i>0?`hidden`:`front`,`side`,i>0?`front`:`hidden`];qh(e,t,Xh[n%Xh.length],a,r)},Qh=(e,[t,n,r])=>{e.slab([t-.7,.5,r-.7],[0,0,0],F.iron),e.slab([t-.4,n*.72,r-.4],[0,.4,0],F.bronze,{corner:.5}),e.slab([t,n*.11,r],[0,n*.7,0],F.brass,{corner:.6,bevel:.14,under:!0}),e.slab([t-.5,n*.11,r-.5],[0,n*.8,0],F.bronze,{corner:.5}),e.slab([t-.2,n*.1,r-.2],[0,n*.9,0],F.brass,{corner:.6,bevel:.14,under:!0});for(let i=0;i<4;i++){let[a,o]=i%2==1?[r,t/2]:[t,r/2],s=e.sub([Math.sin(i*90*I)*(o-.2),0,Math.cos(i*90*I)*(o-.2)],[0,i*90,0]);fh(s,[0,n*.37,0],a*.72,n*.5,[F.brass,F.bronze,F.brass],n*.08,.13);for(let e of[-.44,.44])s.slab([.9,n*.68,.6],[e*a,.3,0],F.iron,{flush:!0});i%2==0&&(s.hoop([0,n*.76,0],n*.06,n*.13,[0,.5],F.brass,{n:16}),s.disc([0,n*.76,0],n*.07,[0,.3],F.dark,8))}},$h=(e,[t,n,r],i)=>{let a=Math.max(1,Math.round(n/2.3)),o=n/a;for(let n=0;n<a;n++){let s=Math.max(1,Math.round(t/5.4))+(a>1?n%2:0);for(let c=0;c<s;c++)e.slab([t/s-.02,o-(n+1<a?.02:0),r-i()*.7],[t*(c+.5)/s-t/2,o*n,(i()-.5)*.4],i()<.3?F.stoneWarm:F.stone,{bevel:.16,corner:.18})}for(let i of[-.3,.3])e.slab([.6,n-.06,r+.16],[i*t,0,0],F.iron)},eg=[[{tall:.56,row:[[Qh,.5],[Qh,.5]]},{tall:.44,row:[[$h,.42],[Qh,.58]]}],[{tall:1,row:[[$h,.6],[Qh,.4]]}],[{tall:.6,row:[[(e,[t,n,r])=>{let i=Math.max(1,Math.round(t/(r/2))),[a,o]=[t/i,r/2];e.slab([t-1.4,n-.5,r-1.4],[0,0,0],F.iron);for(let r=0;r<i;r++)for(let i of[-1,1]){let s=e=>[a*(r+.5)-t/2,e,i*o/2];e.slab([a-.16,n,o-.16],s(0),F.stoneWarm,{corner:Math.min(a,o)*.22,bevel:.2});for(let[t,r]of[[.08,F.bronze],[.78,F.brass]])e.slab([a,.7,o],s(n*t),r,{corner:Math.min(a,o)*.23,bevel:.12,under:!0})}},1]]},{tall:.4,row:[[Qh,.5],[Qh,.5]]}],[{tall:.62,row:[[(e,[t,n,r])=>{e.slab([t-1.9,n-.5,r-1.9],[0,0,0],F.iron),e.slab([t,.9,r],[0,0,0],F.iron,{bevel:.16}),e.slab([t,.9,r],[0,n-.9,0],F.bronze,{bevel:.16,under:!0});for(let i=0;i<4;i++){let[a,o]=i%2==1?[r,t/2]:[t,r/2],s=e.sub([Math.sin(i*90*I)*o,0,Math.cos(i*90*I)*o],[0,i*90,0]),c=Math.max(1,Math.round(a/8));for(let e=0;e<c;e++)gh(s,[a*(e+.5)/c-a/2,n/2,-.45],Math.min(n*.36,a/c*.36),.8,14,e*13+i*7,e===1?[3,4]:[]);for(let e=0;e<=c;e++)s.slab([1.1,n-1.4,.9],[(a-1.1)*e/c-a/2+.55,.7,-.45],F.bronze,{flush:!0,corner:.2})}},1]]},{tall:.38,row:[[Qh,.6],[$h,.4]]}],[{tall:.6,row:[[$h,1]]},{tall:.4,row:[[Qh,.46],[$h,.54]]}],[{tall:1,row:[[Qh,.5],[Qh,.5]]}],[{tall:.56,row:[[(e,[t,n,r])=>{e.slab([t-1.2,n,r-1.4],[0,0,0],F.iron);let i=Math.max(1,Math.round(t/n)),a=Math.min(t/i,n)/2;for(let n=0;n<i;n++)for(let o of[0,180]){let s=e.sub([t*(n+.5)/i-t/2,a,0],[0,o,0]);s.spin([0,0,0],[[a*.94,0],[a*.94,r/2-1],[a*.89,r/2-.66],[a*.74,r/2-.36],[a*.5,r/2-.14],[0,r/2]],n%2?F.bronze:F.brass,{n:30});for(let e of[.7,r/2-1])s.hoop([0,0,0],a*.9,a,[e-.3,e+.3],F.iron,{n:30});s.hoop([0,0,r/2-.4],a*.4,a*.58,[0,.42],F.iron,{n:24});for(let e=0;e<8;e++)s.disc([Math.sin((e+.5)*45*I)*a*.49,Math.cos((e+.5)*45*I)*a*.49,r/2-.02],a*.045,[0,.12],F.brass,6);s.disc([0,0,r/2-.3],a*.24,[0,.5],F.brass,16)}},1]]},{tall:.44,row:[[$h,.45],[Qh,.55]]}]],tg=(e,t,n,r)=>{let[i,a,o]=[Math.max(t.w,t.d),Math.min(t.w,t.d),t.top],s=e.sub([0,0,0],[0,t.w>t.d?0:90,0]);s.slab([i-1.6,o-.5,a-1.6],[0,0,0],F.iron);let c=0;for(let{tall:e,row:t}of eg[n%eg.length]){let n=-i/2;for(let[l,u]of t){let t=i*u;l(s.sub([n+t/2,c,0]),[t-.12,o*e,a-.12],r),n+=t}c+=o*e}},ng=(e,t,n)=>{if(n===2)return rg(e,t);let[r,i]=[t.w/2,t.top],a=(t,n,r,i,a={})=>void e.slab([t*2,r,t*2],[0,n,0],i,{corner:t*2*Q,under:!0,...a}),o=2*r*Math.tan(Math.PI/8);a(r-.95,0,i-.4,F.iron),a(r,0,i*.05,F.stoneDark,{inset:.15}),a(r-.25,i*.05,i*.05,F.stone,{inset:.12}),a(r-.05,i*.46,i*.055,F.bronze,{bevel:.3}),e.lathe([0,0,0],[[-.5,.51],[.05,.53],[.4,.58],[.5,.64],[.36,.71],[.1,.77]].map(([e,t])=>[r+e,i*t]),F.brass,{seg:48}),e.lathe([0,0,0],[[.1,.765],[.32,.772],[.32,.8],[.02,.808]].map(([e,t])=>[r+e,i*t]),F.bronze,{seg:48}),e.lathe([0,0,0],[[-.02,.8],[-.14,.86],[-.38,.92],[-.7,.97],[-.98,1],[-r,1]].map(([e,t])=>[r+e,i*t]),F.brass,{seg:48});for(let t=0;t<8;t++){let n=e.sub([0,0,0],[0,t*45,0]);if(n.slab([o*.98,i*.37,1.2],[0,i*.095,r-.85],F.bronze,{flush:!0,top:[.985,1],shift:[0,-.12],...t%2?{panel:{inset:o*.15,depth:.45,paint:F.bronze}}:{}}),t%4==1&&_h(n,[[0,0,r+.15],[0,i*.6,r+.15],[0,i*.6,r-1]],.62,4.5,F.brass),t%2==0){let e=n.sub([0,i*.275,r-.25]),a=Math.min(i*.155,o*.38);for(let[t,n,r]of[[1.12,.3,F.brass],[.96,.55,F.bronze]])e.slab([a*2*t,a*2*t,.6+n],[0,-a*t,(n-.6)/2],r,{flush:!0,corner:a*2*t*Q,bevel:.12,under:!0});e.disc([0,0,.5],a*.84,[0,.12],F.dark,24),gh(e,[0,0,.72],a*.62,.5,12,t*9);let s=n.sub([0,i*.64,r+.3]),c=Math.min(i*.085,o*.24);s.hoop([0,0,0],c*.74,c,[-.4,.6],F.bronze,{n:24}),s.disc([0,0,0],c*.76,[-.4,.3],F.iron,24);for(let e=-3;e<=3;e++)s.sub([0,0,.3],[0,0,e*40]).slab([c*.06,c*.16,.2],[0,c*.54,0],F.brass,{flush:!0});s.sub([0,0,.42],[0,0,48+t*11]).slab([c*.09,c*.66,.16],[0,0,0],t===4?F.window:F.brass),s.disc([0,0,0],c*.16,[0,.5],F.brass,8)}let a=e.sub([0,0,0],[0,t*45+22.5,0]);a.slab([2.3,i*.36,2.6],[0,i*.06,r-.35],F.brass,{corner:.4,inset:.12}),a.slab([2.8,i*.045,2.5],[0,i*.415,r-.35],F.bronze,{corner:.5,bevel:.16,under:!0});let s=[[.55,.505],[.86,.6],[.8,.72],[.5,.83],[.15,.93],[-.3,1.01]];for(let e=0;e+1<s.length;e++)oh(a,[0,i*s[e][1],r+s[e][0]-.35],[0,i*s[e+1][1]+.15,r+s[e+1][0]-.35],1.3,F.bronze);for(let[e,t]of[[.9,.62],[.42,.86]])a.slab([2,.8,1.6],[0,i*t,r+e-.55],F.brass,{corner:.4,bevel:.14,under:!0});a.lathe([0,i-.6,r-.75],[[.8,0],[.62,.7],[.62,1.9],[.9,2.2],[.9,2.8],[.58,2.8],[.58,1.8],[0,1.8]],F.bronze,{seg:8,paints:{3:F.brass,5:F.dark,6:F.dark}})}};function rg(e,t){let[n,r]=[t.w/2,t.top],i=(t,n,r,i,a={})=>void e.slab([t*2,r,t*2],[0,n,0],i,{corner:t*2*Q,under:!0,...a});i(n+.3,0,1.2,F.stoneDark,{inset:.12}),i(n-.1,1.2,1.1,F.stone,{inset:.12}),i(n-.5,2.3,1.1,F.bronze,{bevel:.2}),i(n-.92,3.4,r-5.4,F.iron);for(let[e,t]of[n-.5,n-.2,n-.02].entries())i(t,r-2.1+e*.7,.7,e===1?F.brass:F.bronze,{bevel:e===2?.14:0});for(let t=0;t<4;t++){let i=e.sub([0,0,0],[0,t*90,0]).sub([0,0,n]),a=[[1.15,2.4],[.95,5.8],[1.9,6.5],[1.9,7.3],[3,8],[2.85,r+2.9],[1.4,r+2.9],[1.4,10],[.7,9.4]];i.cut([...a,...[...a].reverse().map(([e,t])=>[-e,t])],[-1.2,.45],F.brass,.18,!0);for(let e of[-1,1])i.slab([1.9,.8,2],[e*2.13,r+1.7,-.35],F.bronze,{bevel:.16,corner:.3,under:!0});i.slab([2.6,1.1,1.7],[0,3.3,-.2],F.bronze,{flush:!0,corner:.4,bevel:.14,under:!0}),i.slab([2.4,r*.42,.4],[0,9.6,-.95],F.dark,{flush:!0}),i.slab([.5,r*.34,.4],[0,10.4,-.8],F.lamp,{flush:!0});let o=e.sub([0,0,0],[0,t*90+45,0]).sub([0,0,n-1.75]);o.lathe([0,3.3,0],[[2.3,0],[2.3,.9],[1.9,1.5],[1.9,r*.6],[2.2,r*.6+.3],[2.2,r*.6+1.2],[1.6,r*.6+1.9],[1.6,r-5.2]],F.bronze,{seg:20,paints:{0:F.brass,3:F.brass,4:F.brass,5:F.brass}}),o.slab([2,2.4,.5],[0,5.6,1.6],F.dark,{flush:!0,top:[.7,1]}),o.slab([2.7,.6,1.4],[0,8,1.35],F.brass,{flush:!0,corner:.4,under:!0})}}let ig=(e,t,n,r)=>{let{w:i,d:a,top:o}=t,s=n%2?1:-1,c=i/2-4.7;e.slab([i-1.9,o-.2,a-1.9],[0,0,0],F.stoneDark),e.slab([i-1.2,1.1,a-.5],[0,o-1.1,0],eh,{bevel:.14,under:!0}),e.slab([i+.8,1.3,a+1.1],[0,0,0],F.stoneDark,{inset:.16});for(let t of[-1,1]){let n=t*(i/2-2.4);e.slab([5.6,o*.16,a+.9],[n,1.1,0],F.stone,{inset:.14,corner:.5,bevel:.2}),e.slab([4.6,o*.52,a-.2],[n,o*.2,0],F.stone,{inset:.42,corner:.5}),e.slab([4.7,1,a-.1],[n,o*.6,0],F.bronze,{corner:.6,bevel:.16,under:!0});for(let[i,c]of[.05,.75,1.4].entries()){let l=o*(.7+i*.1);if(t===s||i===0)e.slab([4.5+c,o*.1,a-.2+c],[n,l,0],i===1?F.stone:eh,{corner:.5,bevel:.16,under:!0});else for(let t of[-1,0,1])t!==i-1&&e.slab([4.3+c-r()*.7,o*.1,(a+c)/3-.2],[n,l,t*(a+c)/3],t?eh:F.stone,{corner:.3,bevel:.16,rot:[0,(r()-.5)*9,0],under:!0})}t===s?e.slab([4.4,2.8,1.3],[n+t*.4,o,-a/2+.4],eh,{slant:[-t*2,.3],corner:.25}):e.slab([2.6,1.1,1.3],[n,o,a/2-.4],F.stone,{slant:[-t*.7,.3],corner:.25})}for(let t of[-1,1]){let l=e.sub([0,0,t*a/2],[0,t>0?0:180,0]);if($(l,-c,c,o*.8,o-1,.25,F.stone,{bevel:.14,under:!0}),n%2==0){let[e,n]=[Math.min(c*1.1,7.4),o*.64];l.cut([[-c,0],...Oh(e,n),[c,0],[c,o*.8],[-c,o*.8]],[-1,-.1],eh,.16),l.cut([...Oh(e,n),...Oh(e,n,.9).reverse()],[-.3,.4],F.stone,.16),gh(l,[t*s*.5,1.5,-.35],e*.33,.9,14,8,[2,3])}else{$(l,-c,c,0,o*.8,-.1,eh);let e=[0,o*.42,0],t=Math.min(o*.34,c*.94);l.hoop(e,t*.8,t,[-.3,.6],F.brass,{n:26,from:38,to:322,caps:!0}),l.hoop(e,t*.4,t*.52,[-.3,.5],F.bronze,{n:24});for(let n of[-150,-90,90,150])l.sub(e,[0,0,n]).slab([.8,t*.36,.7],[0,t*.48,.1],F.bronze,{flush:!0})}let u=-s*t;l.cut([[.98,.8],[.74,.62],[.8,.5],[.56,.3],[.6,.28],[.86,.5],[.8,.61],[1.04,.78]].map(([e,t])=>[u*e*c,t*o]),[-.2,-.06],F.dark),Th(e,[-s*i*.3,0,t*(a/2+.6)],i*.24,1,9,2.4,r)}Th(e,[-s*(i/2+.6),0,0],1.4,a*.5,9,2.6,r);let l=n===3?1:-1;Eh(e,[-l*i*.36,0,l*(a/2+1.7)],l*82,2.3,[5.4,4,4.8],r)},ag=(e,t)=>{let{w:n,d:r,low:i,top:a}=t,o=a-i,s=[-88,-29,29,88];e.slab([n,o-.4,r-1.9],[0,i+.2,0],F.stoneDark,{under:!0}),e.slab([n,.9,r],[0,a-.9,0],F.stone,{bevel:.14,under:!0});for(let t of[-1,1]){let a=e.sub([0,i,t*r/2],[0,t>0?0:180,0]);for(let[e,t]of[-n/2,...s].entries()){let r=s[e]??n/2,[i,c,l]=[(t+r)/2,(r-t)/2,o-.9];if(c<6){$(a,t,r,0,l,-.05,eh,{under:!0});continue}let u=e=>Array.from({length:13},(t,n)=>{let r=n/6-1;return[i+r*(c-3),2.1*(1-r*r)+e]});a.cut([[t,0],...u(0),[r,0],[r,l],[t,l]],[-.96,-.05],eh,.12),a.cut([...u(0),...u(.72).reverse()],[-.96,.45],F.stone,.14),a.slab([2.2,1.5,1.7],[i,l-1.3,-.05],F.brass,{top:[1.3,1],bevel:.14,flush:!0,under:!0}),a.slab([c*2-5,.5,.7],[i,o,-.15],F.stone,{inset:.06,under:!0});for(let e=-3;e<=3;e++)a.slab([1.3,.85,1],[i+c*.27*e,o,-.15],F.stone,{inset:.14,under:!0})}for(let e of s)$(a,e-2.7,e+2.7,-.3,o-.3,.7,F.stone,{corner:.5,under:!0}),a.hoop([e,o*.46,.55],.75,1.3,[0,.35],F.brass,{n:20}),dh(a,[e,o,.2],[5.6,2.7,1.4]),a.slab([1.3,1.2,.5],[e,o+.35,.75],Math.abs(e)<60?F.lamp:F.dark,{flush:!0,corner:.3})}for(let t=0;t<=16;t++)e.slab([2.6,.8,r-1.6],[(n-2.6)*(t/16-.5),i-.5,0],F.stone,{under:!0});for(let t of[-.34,0,.34])e.slab([n,.6,2.2],[0,i-.3,t*r],eh,{under:!0});for(let t of s)for(let n of[-1,1]){if(t*n>80)continue;let a=[[0,.3],[7,.3],[7,-.4],[4.4,-.4],[4.4,-1],[1.05,-1],[1.05,-3.8],[.5,-3.8],[.5,-6.6],[0,-6.6]].map(([e,r])=>[t+n*(2.4+e),i+r]);for(let t of[-.33,.33])e.cut(a,[t*r-1.5,t*r+1.5],F.stone,.14,!0)}},og=(e,t)=>{let{w:n,d:r,top:i}=t;e.slab([n-.2,i,r-.2],[0,0,0],eh,{corner:.9}),e.slab([n+1.6,1.4,r+1.6],[0,0,0],F.stoneDark,{corner:1.2}),e.slab([n+.9,2.2,r+.9],[0,1.4,0],F.stone,{corner:1,inset:.2});for(let[t,a]of[[.42,F.brass],[.7,F.stone]])e.slab([n+.7,.9,r+.7],[0,i*t,0],a,{corner:1.1,under:!0});ah(e,n,r,[0,i-1.6,0],.9,1.6,.9);for(let t=0;t<4;t++){let[a,o]=t%2==1?[r,n/2]:[n,r/2],s=e.sub([Math.sin(t*90*I)*o,0,Math.cos(t*90*I)*o],[0,t*90,0]);$(s,-a*.24,a*.24,3.6,i*.42,.45,F.stone,{panel:{inset:.5,depth:.5}}),lh(s,[0,i*.5,-.05],.9,i*.15,!1)}},sg=(e,t)=>{let{w:n,d:r,top:i}=t,a=Math.sign(-661-t.z);e.slab([n-.6,i-.2,r-.6],[0,0,0],F.bronze,{corner:1.3}),e.slab([n+1.7,2,r+1.7],[0,0,0],F.stoneDark,{corner:1.6,inset:.15}),e.slab([n+1,3.4,r+1],[0,2,0],F.stone,{corner:1.4,inset:.3});for(let[t,a]of[[.42,2],[.76,1.6]])e.slab([n+.4,a,r+.4],[0,i*t,0],F.brass,{corner:1.5,bevel:.2,under:!0}),e.slab([n+1.1,a*.4,r+1.1],[0,i*t+a*.3,0],F.iron,{corner:1.7,bevel:.12,under:!0});ah(e,n-.6,r-.6,[0,i-1.8,0],.8,1.8,1,F.brass);for(let t=0;t<4;t++){let r=e.sub([Math.sin(t*90*I)*(n/2-.3),0,Math.cos(t*90*I)*(n/2-.3)],[0,t*90,0]);if(t===1)for(let e=5.8;e<i*.75;e+=1.3)r.slab([1.7,.4,.9],[0,e,0],F.brass,{flush:!0,under:!0});else for(let[e,t]of[[.15,.4],[.49,.74]])r.slab([n*.46,i*(t-e),1.1],[0,i*e,0],F.brass,{flush:!0,corner:.6,inset:.06,under:!0})}let o=e.sub([0,0,0],[0,-90*a,0]),s=[[2.4,-8.4],[3.3,-8.4],[3.3,-5.6],[3.9,-5.6],[3.9,-1.15],[11.05,-1.15],[11.05,-.05],[2.4,-.05]].map(([e,t])=>[e,i+t]);o.cut(s,[-2.5,2.5],F.bronze,.2,!0),o.cut(s.map(([e,t],n)=>[n>0&&n<6?e-.4:e,n<6?t+.35:t-.3]),[-2.8,2.8],F.brass,.12,!0)},cg=(e,t)=>{let{w:n,d:r,low:i,top:a}=t,o=a-i;e.slab([n,o-.8,r-1.9],[0,i+.4,0],F.iron,{under:!0}),e.slab([n,.9,r-.2],[0,a-.9,0],F.bronze,{under:!0}),e.slab([n,.9,r*.3],[0,i-.4,0],F.bronze,{bevel:.16,under:!0});for(let t=0;t<=28;t++)e.slab([1.3,.7,r-1.4],[(n-1.3)*(t/28-.5),i-.1,0],t%4?F.bronze:F.brass,{under:!0});let[s,c]=[5,4.7];for(let t of[-1,1]){let a=e.sub([0,i,t*r/2],[0,t>0?0:180,0]);for(let e of[-1,1]){let t=(t,n,r,i,o,s,c={})=>$(a,Math.min(e*t,e*n),Math.max(e*t,e*n),r,i,o,s,{under:!0,...c});t(c*.45,n/2,0,1.4,.5,F.brass,{bevel:.2}),t(c*.62,n/2,1.4,2,.1,F.bronze);for(let[e,r]of[.05,.4,.75].entries())t(c,n/2,o-2+e*.62,e===2?o:o-1.38+e*.62,r,e===1?F.brass:F.bronze);for(let[n,r,i]of[[24,3.4,1.7],[44,3.4,1.7],[66,8,2.8]])t(n-r/2,n+r/2,-.3,o,.9,F.brass,{corner:.5}),dh(a,[e*n,o,0],[r*1.15,i,1.6]);fh(a,[e*66,o*.48,.8],5,4.6,[F.bronze,F.brass,F.bronze],.6,.06),a.slab([2,1.5,.5],[e*66,o+.4,.7],F.lamp,{flush:!0,corner:.4}),fh(a,[e*14.6,4,-.7],14,3.4,[F.brass,F.bronze,F.brass],.5,.28),fh(a,[e*54,4,-.7],14.6,3.4,[F.brass,F.bronze,F.brass],.5,.28),$(a,e*34-7.8,e*34+7.8,2.2,5.8,-.45,F.bronze),hh(a,14.4,2.3,[e*34,4,-.45],5,F.brass,.42,.5);for(let t=0;t<26;t++){let r=c+1.4+t*(n/2-c-2.4)/25;a.slab([1.15,1.2,1.5],[e*r,-.85,-.2],F.brass,{top:[1.4,1],under:!0})}}ph(a,o,1.05,[[3.9,8.5],[2.9,6.2]],[F.brass,F.bronze]),a.disc([0,s,0],c,[-.95,-.55],F.dark,32),a.hoop([0,s,0],c-.6,c+.5,[-.9,.85],F.brass,{n:40}),gh(a,[0,s,0],c*.68,.9,16,6);let l=t*34;$(a,l-5,l+5,-.9,2.6,.95,F.bronze,{corner:.9,bevel:.2,under:!0});for(let e of[-1,1])a.hoop([l+e*2.5,.85,.6],.8,1.5,[0,.45],F.brass,{n:20}),a.disc([l+e*2.5,.85,.6],.5,[0,.4],F.iron,8)}e.slab([8.6,1.3,r*.84],[34,i-1,0],F.bronze,{bevel:.2,corner:.8,under:!0}),e.lathe([34,i-1.5,0],[[0,-3],[1,-3],[1,-2.2],[.7,-2.2],[.7,2.2],[1,2.2],[1,3],[0,3]],F.brass,{rot:[90,0,0],seg:14})},lg=(e,t,n,r)=>{let{w:i,d:a,top:o}=t,s=Math.floor(n/2),c=Math.sign(22-t.x),l={body:eh,trim:s===2?F.brass:F.bronze,lit:.12,rnd:r},[u,d]=[o*.4,o*.34];e.slab([i,o-.6,a-1.6],[0,0,0],F.stoneDark);for(let t of[-1,1]){let n=e.sub([0,0,t*a/2],[0,t>0?0:180,0]);$(n,-i/2,i/2,0,u,.6,eh,{top:[1,.86],shift:[0,-.1]}),n.slab([i,.9,1.9],[0,u-.6,0],F.stone,{flush:!0,under:!0}),$(n,-i/2,i/2,u,u+d,.1,eh),n.slab([i,.9,1.6],[0,u+d-.5,-.1],l.trim,{flush:!0,under:!0}),$(n,-i/2,i/2,u+d,o,-.35,F.stone);let f=t<0?s:s+1,p=Math.round(i/11);for(let e=0;e<p;e++){let a=c*t*(i/2-(e+.5)*11);if(e>5)break;let s=n.sub([a,0,0]);if(mh(s,c*t*5.5,0,2.6,o*.98,.95,e%2?F.stone:F.brass),f===0)e%3==1&&(s.disc([0,5.4,.3],4.5,[0,.35],F.dark,28),gh(s,[0,5.4,.6],3.5,.42,14,e*9)),e%3==2&&_h(s,[[0,0,.18],[0,o*.7,.18]],.6,6,F.brass),e%2==0&&lh(s,[e%3==2?2.6:0,u+1.8,.05],1.2,d*.5,e===0);else if(f===1){if(s.cut([...Oh(5.6,u*.8),...Oh(5.6,u*.8,.9).reverse()],[0,.95],F.stone,.14),s.slab([5.4,u*.72,.4],[0,.6,.45],F.dark,{flush:!0,top:[.8,1]}),e%2)for(let e of[-1.4,1.4])lh(s,[e,u+1.8,.05],.9,d*.5,r()<.2)}else{s.slab([6.4,o*.62,.5],[0,1.4,.35],F.dark,{flush:!0,top:[.9,1]});for(let[e,t]of[.46,.56,.46].entries())vh(s,[(e-1)*1.8,1.8,.25],.66,o*t,e===1?F.brass:F.bronze);s.slab([7.2,.8,1.6],[0,o*.63,0],F.brass,{flush:!0,under:!0}),e%2==0&&lh(s,[0,o*.77,-.35],1.2,o*.12,e===2)}}f===0&&_h(n,[[-i/2,o*.7,.4],[i/2,o*.7,.4]],.5,8)}e.slab([i,.8,a+1.2],[0,o-.8,0],F.stone,{under:!0}),e.slab([i,.9,3],[0,o,0],eh,{inset:.2});for(let t=0;t<=Math.min(Math.round(i/11),6);t++)dh(e,[c*(i/2-t*11),o-.1,0],[t%2?4.4:5.8,t%2?2.4:4,a+.9],t%2?F.stone:F.brass)},ug=(e,t)=>{let{w:n,d:r,top:i}=t;e.slab([n-.6,i-.2,r-.6],[0,0,0],eh,{corner:1.2}),e.slab([n+1.7,1.6,r+1.7],[0,0,0],F.stoneDark,{corner:1.6});for(let[t,a,o]of[[0,.3,1.2],[.3,.3,.6]])e.slab([n+o,i*a,r+o],[0,i*t,0],F.stone,{corner:1.5,inset:.15}),e.slab([n+o+.6,1.1,r+o+.6],[0,i*(t+a)-.7,0],F.brass,{corner:1.7,bevel:.15,under:!0});for(let t of[-1,1]){let n=e.sub([0,0,t*r/2],[0,t>0?0:180,0]);fh(n,[0,i*.5,.3],5,i*.66,[F.stone,F.bronze],.75,.3),n.slab([1.5,i*.55,.4],[0,i*.225,.74],F.dark,{flush:!0,corner:.4});for(let e of[.34,.5,.66])n.slab([2.2,.7,1.2],[0,i*e-.35,.42],F.brass,{flush:!0,corner:.3,bevel:.12,under:!0});ch(n,[0,1.6,.3])}let a=Math.sign(22-t.x)*(n/2);e.slab([1.4,i-9,7],[a,0,0],F.stoneDark);for(let t of[-1,1])e.slab([1.8,i-9,.8],[a,0,t*3.4],F.brass,{corner:.16});for(let t=4;t<i-11;t+=5)e.slab([1.6,1.1,6],[a,t,0],F.bronze,{bevel:.14,under:!0});let o=ah(e,n-.8,r-.8,[0,i-2.4,0],1,2.4,1.2,F.brass);e.slab([n*.8,1.6,n*.8],[0,o,0],F.stone,{corner:n*.8*Q,inset:.2}),xh(e,[0,o+1.6,0],2.3);for(let t of[-1,1])Sh(e,[0,o,t*(r/2-1.4)],2.2,2.8)},dg={y:6,r:4.75},fg={stack:tg,tank:ng,hall:Zh,tower:Yh,berm:ig,deck:ag,pier:og,leg:sg,beam:cg,wall:lg,post:ug,lintel:(e,t)=>{let{w:n,d:r,low:i,top:a}=t,o=a-i;e.slab([n,o,r-1.7],[0,i,0],F.stoneDark,{under:!0});for(let t of[-1,1]){let a=e.sub([0,i,t*r/2],[0,t>0?0:180,0]),s=dg.r+.8;for(let e of[-1,1]){let[t,r]=[Math.min(e*s,e*n/2),Math.max(e*s,e*n/2)];$(a,t,r,0,2.4,.4,F.bronze,{under:!0,bevel:.2}),$(a,t,r,2.4,o-1.8,-.1,eh),hh(a,11.5,2.5,[e*13.2,4.7,-.1],4,F.brass,.46,.45),$(a,e*20.8-.9,e*20.8+.9,0,o,.7,F.stone,{corner:.2})}ph(a,o,.95,[[5.1,15],[4.5,10.5],[3.4,6.8]],[F.stone,F.bronze]),a.disc([0,dg.y,0],dg.r+.4,[-.95,-.5],F.dark,40),a.hoop([0,dg.y,0],dg.r+.3,dg.r+1.2,[-.9,.8],F.brass,{n:44}),gh(a,[0,dg.y,.05],3.55,.85,16)}for(let t of[-1,1])ah(e.sub([t*(n/4+3),0,0]),n/2-6,r-.4,[0,a-1.8,0],.9,1.8,0,F.brass);e.slab([n,.5,r-.2],[0,a-.5,0],F.stone,{under:!0})}};function pg(e,t){let n=new nh,r=new ih(n,[0,0,0]),[i,a,o]=[e.w/2,e.top,e.d];r.slab([i,a,o-1.4],[t*i/2,0,0],F.brass,{under:!0});for(let e of[-1,1]){let n=r.sub([0,0,e*(o/2-.7)],[0,e>0?0:180,0]),s=t*e,c=[0,a/2,0],l=s>0?{from:0,to:180,caps:!0}:{from:180,to:360,caps:!0},u=e=>s>0?-e:e;n.hoop(c,11.9,13.6,[-.1,.8],F.brass,{...l,n:28}),n.hoop(c,8,9,[-.1,.7],F.brass,{...l,n:24}),n.hoop(c,9,11.9,[-.1,.25],F.iron,{...l,n:24}),n.hoop(c,0,7.9,[-.1,.2],F.bronze,{...l,n:20});for(let e=0;e<9;e++)n.sub(c,[0,0,u(10+e*20)]).slab([1.9,2.3,.9],[0,9.3,.2],e%2?F.bronze:F.brass,{top:[1.24,1],bevel:.16});n.hoop(c,2.9,4.6,[0,.95],F.brass,{...l,n:18}),n.hoop(c,0,1.7,[0,1],F.brass,{...l,n:8});for(let e=0;e<6;e++)n.sub(c,[0,0,u(15+e*30)]).slab([1.5,1.4,.9],[0,4.5,.45],F.brass,{top:[.6,.9],bevel:.12});for(let e of[30,90,150])n.sub(c,[0,0,u(e)]).slab([1.3,11,.8],[0,1.5,.35],F.bronze,{bevel:.16}),n.sub(c,[0,0,u(e)]).slab([2.6,1.8,1],[0,11.8,.45],F.brass,{bevel:.2});for(let e of[4.2,a-4.2])for(let[t,r]of[7,5,2.8].entries())n.slab([r,r*.86,.6+t*.3],[s*(i-4.4),e-r*.86/2,0],t===1?F.bronze:F.brass,{flush:!0,corner:r*.18,under:!0});n.slab([.9,a,1.1],[s*.45,0,.1],F.iron,{flush:!0});for(let e=0;e<7;e++)Math.abs(e-3)>1&&n.slab([1.7,2.4,1.3],[s*.85,a*(e+.5)/7-1.2,.1],F.brass,{flush:!0,bevel:.16});n.slab([i,1.3,1.1],[s*i/2,0,.1],F.iron,{flush:!0})}return n}function mg(e,t){let n=new nh,r=new ih(n,[e.x,0,e.z]);for(let n of[-1,1]){let i=r.sub([0,0,0],[0,n>0?0:180,0]),a=e.top+9;for(let n of[-1,1])i.slab([.5,a*.49,.4],[n*(e.w/2+4),a*.255,7.78],t,{flush:!0});i.hoop([0,e.top+dg.y,6],dg.r-.25,dg.r+.15,[-.55,-.35],t,{n:44}),i.disc([0,e.top+dg.y,6.6],.62,[0,.42],t,8)}return n}function hg(e,t,n){e.slab([2.2,.7,2.2],[0,0,0],F.stoneDark,{corner:.6}),e.slab([1.5,.9,1.5],[0,.7,0],F.stone,{corner:.4,inset:.12});let r=e.sub([0,1.5,0],[n,0,n*.6]);r.slab([.7,5,.7],[0,0,0],F.bronze,{corner:.7*Q,inset:.08});for(let e of[.1,2.2,4.6])r.slab([1.05,.36,1.05],[0,e,0],F.brass,{corner:1.05*Q,under:!0});r.cut([[.3,4.9],[1.25,5.9],[1.36,10],[.96,10],[.86,6.3],[0,5.5],[-.86,6.3],[-.96,10],[-1.36,10],[-1.25,5.9],[-.3,4.9]],[-.22,.22],F.brass,.08,!0);for(let e of[6.35,8.4])r.slab([1.5,.2,.34],[0,e,0],F.bronze,{under:!0});r.slab([.84,1.7,.84],[0,6.6,0],t?F.lamp:F.dark,{corner:.84*Q}),r.slab([1.1,.24,1.1],[0,8.24,0],F.bronze,{corner:1.1*Q,under:!0}),r.slab([.7,.7,.7],[0,8.5,0],F.brass,{corner:.7*Q,top:[.2,.2]})}let gg=[(e,t)=>{let n=e.sub([0,.9,0],[82+t()*10,0,0]);n.slab([2.6,4.6,2.2],[0,-2.3,0],F.dark,{corner:.7,top:[1.2,1]});for(let e=0;e<5;e++)n.slab([3.2+e*.12,.5,2.8],[0,e*.86-2,0],e%2?F.bronze:F.brass,{corner:.9,bevel:.08,under:!0});n.slab([3.8,.8,3.2],[0,2.2,0],F.bronze,{corner:1,inset:.3,under:!0});for(let e of[-1,1])n.sub([e*1.9,1.7,0],[0,e*90,0]).hoop([0,0,0],.4,1.1,[0,.6],F.brass,{n:14});n.slab([1.1,1,1.1],[0,3,0],F.iron,{corner:.3})},(e,t)=>{let n=e.sub([0,1.2,0],[-34,t()*40,18]);for(let e=0;e<8;e++)e!==2&&n.sub([0,0,0],[0,e*45,0]).slab([1.9,1.7,.3],[0,-1.5,1],e%2?F.bronze:F.brass,{top:[1.25,1],shift:[0,1.3],under:!0});n.slab([1.8,.3,1.8],[0,-1.6,0],F.bronze,{corner:.5,under:!0});for(let e of[0,180])gh(n.sub([0,-.2,0],[-90+e,0,0]),[0,0,0],1.6,.4,12);wh(e,[2.4,0,1.4],.8,t)},e=>{let t=e.sub([0,.7,0],[90,0,0]);t.slab([1.3,3,1.3],[0,-3.4,0],F.bronze,{corner:.4,top:[1.1,1.1],under:!0}),t.slab([1.9,.5,1.9],[0,-.6,0],F.brass,{corner:.6,bevel:.08,under:!0});let n=e.sub([0,.8,0],[58,24,0]);n.slab([1.7,1.7,1.7],[0,-.8,0],F.iron,{corner:.5,under:!0}),n.slab([1.4,3,1.4],[0,.8,0],F.brass,{corner:.4,top:[1.2,1.2],under:!0}),n.slab([2.1,.6,2.1],[0,3.6,0],F.bronze,{corner:.6,bevel:.08,under:!0});for(let e of[-1,0,1]){let t=n.sub([e*.66,4.1,0],[14,0,-e*16]);t.slab([.5,1.2,.6],[0,0,0],F.bronze,{corner:.1}),t.sub([0,1.2,0],[34,0,0]).slab([.44,1.2,.5],[0,0,0],F.brass,{top:[.4,.4]})}},e=>{let t=e.sub([0,.2,0],[-26,0,14]);t.slab([2.4,2.9,2.2],[0,-.6,0],F.bronze,{corner:.6,top:[.9,.9]}),t.slab([2.7,.5,2.5],[0,1.5,0],F.brass,{corner:.7,bevel:.08,under:!0}),t.slab([1.7,.8,1.7],[0,2.3,0],F.brass,{corner:.5,inset:.24}),t.slab([.4,2.1,.5],[0,.4,1.1],F.brass,{top:[.6,.7]});for(let e of[-1,1])t.slab([.66,.34,.2],[e*.62,1.02,1.08],F.dark),t.sub([e*1.25,.9,0],[0,e*90,0]).hoop([0,0,0],.24,.7,[0,.4],F.brass,{n:12});for(let e=-2;e<=2;e++)t.slab([.24,.9,.3],[e*.34,-.3,1.08],F.brass)},(e,t)=>{for(let t of[0,180])gh(e.sub([0,1.3,0],[-58,20,0]).sub([0,0,0],[0,t,0]),[0,0,0],2.4,.7,14,0,[2,3]);for(let[t,n]of[[0,30],[2.2,112]])e.sub([2.8,.3+t,.6],[n,60,0]).slab([.8,3.2,.8],[0,0,0],t?F.brass:F.bronze,{corner:.2,top:[.7,.7],under:!0});wh(e,[-2.4,0,1],1,t)}];function _g(e,t){let n=(t,n,r=0,i=0)=>new ih(e,[22+t,i,n],[0,r,0]),r=0,i=(e,t)=>{r++,hg(n(e,t),r%7!=3,r%11==5?5:0)};for(let e=-542;e<=-352;e+=27)if(Math.abs(e+484)>12)for(let t of[-1,1])i(t*18.5,e);for(let e=-726;e<=-586;e+=35)for(let t of[-1,1])i(t*76,e);for(let e=-312;e<=-186;e+=31)for(let t of[-1,1])i(t*74.5,e);for(let e=-549;e<-344;e+=9)for(let r of[-1,1])if(Math.abs(e+484)>11&&(e+549)%27!=9&&t()<.84){let i=n(r*19.6,e,t()*20,-.1),a=t()<.2?i.sub([0,0,0],[(t()-.5)*26,0,(t()-.5)*26]):i;a.slab([1,1.5,1],[0,0,0],F.stone,{corner:Q,inset:.08}),a.slab([1.04,.22,1.04],[0,1.4,0],F.bronze,{corner:1.04*Q,under:!0}),a.slab([.7,.42,.7],[0,1.62,0],F.brass,{corner:.7*Q,top:[.3,.3]})}for(let e=-318,t=0;e<=-178;e+=14,t++)for(let r of[-1,1])if(Math.abs(e+262)>13){let i=n(r*13,e);i.slab([1.6,.6,1.6],[0,0,0],F.stoneDark,{corner:1.6*Q,inset:.1}),i.slab([.5,1.7,.5],[0,.6,0],F.bronze,{corner:.5*Q}),i.slab([.8,.9,.8],[0,2.2,0],F.brass,{corner:.8*Q,top:[1.8,1.8],under:!0}),i.slab([1.1,.24,1.1],[0,3,0],(t+ +(r>0))%2?F.lamp:F.dark,{corner:1.1*Q});for(let e=0;e<4;e++)i.sub([0,2.9,0],[0,e*90,0]).slab([.22,1,.22],[0,0,.62],F.brass,{top:[.5,.5]})}for(let[e,[r,i,a]]of[[-72,-724,8],[-70,-708,64],[70,-742,174],[34,-738,96],[70,-640,12],[-26,-546,78],[25,-506,3],[-26,-468,176],[27,-424,5],[-26,-364,182],[84,-462,90],[-84,-430,88],[-68,-318,60],[68,-236,8],[-68,-214,170]].entries())gg[e%gg.length](n(r,i,a),t);for(let[e,r,i,a,o]of[[-30,-556,14,2.6,[7,5,6]],[29,-478,8,2.4,[6,4,5]],[-31,-426,60,2.6,[6,6]],[30,-416,12,2.4,[5,7,4]],[-66,-240,20,3,[8,6,5]],[66,-300,170,3,[7,6]]])Eh(n(e,r),[0,0,0],i,a,o,t);for(let[e,r,i,a,o,s]of[[-34,-556,5,4,10,2.2],[33,-500,3,8,14,2.4],[-33,-470,3,6,12,2],[32,-424,4,5,12,2.2],[-34,-362,3,5,10,2],[-73,-626,3,6,10,2.2],[73,-704,3,6,10,2],[73,-270,2,8,12,2.2]])Th(n(e,r),[0,0,0],i,a,o,s,t);for(let[e,t,r]of[[-32.6,-392,90],[35,-452,-90],[-34,-530,90],[36,-532,-90]]){let i=n(e,t,r);for(let e=0;e<6;e++)i.slab([5,.3*(6-e),.62],[0,0,e*.6],F.stone);for(let e of[-1,1])sh(i,[e*2.6,1.7,0],[e*2.6,.2,3.4],1.8)}for(let[e,t,r]of[[-705,10,79.5],[-643,14,79.5],[-582,12,79.5],[-280,12,77.5],[-228,10,77.5],[-178,12,77.5]])for(let i of[-1,1]){let a=n(i*r,e,i*-90);a.slab([t,9,1.6],[0,0,0],eh),a.slab([t,1.4,2.4],[0,0,0],F.stoneDark,{inset:.1}),a.slab([t,.7,2.4],[0,6.6,0],F.bronze,{under:!0}),a.slab([t,.7,2.2],[0,8.6,0],F.stone,{under:!0});let o=Math.round(t/3.4);dh(a,[0,9.2,0],[t*.55,2.6,2]);for(let e=0;e<o;e++)a.slab([1.1,3.4,.4],[t*(e+.5)/o-t/2,2.4,.75],F.dark,{flush:!0})}}function*vg(){let e=/* @__PURE__ */ new Map,t=(t,n)=>{let r=`${Jp.filter(e=>n>e.z).length}/${Math.floor(n%1e3/80)}/${Math.sign(Math.round((t-22)/20))}`,i=e.get(r)??new nh;return e.set(r,i),i},n=new $m,r=/* @__PURE__ */ new Map;for(let[e,i]of qp.entries()){if(i.skin===`gate`)continue;let a=r.get(i.skin)??0;r.set(i.skin,a+1);let o=t(i.x,i.z),s=o.size;fg[i.skin](new ih(o,[i.x,0,i.z],[0,i.yaw/I,0]),i,a,dr(e*7919+23)),n.read(i,o.corners(s)),o.claim(nm.get(i),s),yield}let i=new nh;_g(i,dr(20261223));let a=[];for(let t of[...e.values(),i])yield,a.push(...ar(t.toGeometry(),40));let o=[];for(let e of pf(a))yield,o.push(e);return yield,{sewn:o,doors:Jp.map(e=>{let t=t=>or(t.claim(nm.get(e)).toGeometry());return{leaves:[t(pg(e,-1)),t(pg(e,1))],shut:t(mg(e,th)),pass:t(mg(e,F.lamp))}}),roofs:qp.map(e=>n.of(e))}}let yg=e=>Object.fromEntries(Object.entries(e).map(([e,t])=>[e,or(t)])),bg={peaks:Bp,mute:()=>yg(Ol()),hero:()=>yg(Es()),after:()=>yg(yc()),arms:No,muteWounds:()=>lf(`mute`),afterWounds:()=>lf(`after`),limbs:fu,colossi:Tp,stage:Ym,muteGarb:()=>Fd(`mute`),afterGarb:()=>Fd(`after`),town:()=>{let e=vg();for(;;){let{done:t,value:n}=e.next();if(t)return n}}};self.addEventListener(`message`,({data:e})=>{let t=/* @__PURE__ */ new Set,n=ir(bg[e](),t);self.postMessage(n,{transfer:[...t]})})})();