(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=new URL(`sound-DlxEyKGK.pack`,import.meta.url).href,t=Object.fromEntries(Object.entries({"/src/audio/recorded/dash_rocket_01.ogg":[0,9405],"/src/audio/recorded/dash_rocket_02.ogg":[9405,18925],"/src/audio/recorded/dash_rocket_03.ogg":[18925,28276],"/src/audio/recorded/dash_rocket_04.ogg":[28276,37683],"/src/audio/recorded/drop_chain_01.ogg":[37683,46334],"/src/audio/recorded/drop_chain_02.ogg":[46334,54719],"/src/audio/recorded/drop_chain_03.ogg":[54719,63100],"/src/audio/recorded/drop_chain_04.ogg":[63100,71696],"/src/audio/recorded/drop_chain_big_01.ogg":[71696,85871],"/src/audio/recorded/drop_chain_big_02.ogg":[85871,99606],"/src/audio/recorded/drop_chain_big_03.ogg":[99606,113226],"/src/audio/recorded/drop_crash_01.ogg":[113226,121460],"/src/audio/recorded/drop_crash_02.ogg":[121460,129519],"/src/audio/recorded/drop_crash_03.ogg":[129519,137718],"/src/audio/recorded/drop_crash_04.ogg":[137718,145787],"/src/audio/recorded/drop_crash_big_01.ogg":[145787,159503],"/src/audio/recorded/drop_crash_big_02.ogg":[159503,172915],"/src/audio/recorded/drop_crash_big_03.ogg":[172915,186464],"/src/audio/recorded/drop_slab_01.ogg":[186464,195258],"/src/audio/recorded/drop_slab_02.ogg":[195258,204136],"/src/audio/recorded/drop_slab_03.ogg":[204136,213043],"/src/audio/recorded/drop_slab_04.ogg":[213043,221765],"/src/audio/recorded/drop_slab_big_01.ogg":[221765,235486],"/src/audio/recorded/drop_slab_big_02.ogg":[235486,249136],"/src/audio/recorded/drop_slab_big_03.ogg":[249136,262748],"/src/audio/recorded/hit_fist_01.ogg":[262748,270492],"/src/audio/recorded/hit_fist_02.ogg":[270492,278209],"/src/audio/recorded/hit_fist_03.ogg":[278209,286079],"/src/audio/recorded/hit_fist_04.ogg":[286079,294047],"/src/audio/recorded/hit_fist_05.ogg":[294047,301984],"/src/audio/recorded/hit_fist_big_01.ogg":[301984,313333],"/src/audio/recorded/hit_fist_big_02.ogg":[313333,324683],"/src/audio/recorded/hit_fist_big_03.ogg":[324683,336153],"/src/audio/recorded/mount_latch_01.ogg":[336153,345970],"/src/audio/recorded/mount_latch_02.ogg":[345970,356064],"/src/audio/recorded/mount_latch_03.ogg":[356064,365808],"/src/audio/recorded/mount_press_01.ogg":[365808,377435],"/src/audio/recorded/mount_press_02.ogg":[377435,388993],"/src/audio/recorded/mount_press_03.ogg":[388993,400601],"/src/audio/recorded/mount_wrench_01.ogg":[400601,412848],"/src/audio/recorded/mount_wrench_02.ogg":[412848,425322],"/src/audio/recorded/mount_wrench_03.ogg":[425322,437246],"/src/audio/recorded/step_plate_01.ogg":[437246,446036],"/src/audio/recorded/step_plate_02.ogg":[446036,455115],"/src/audio/recorded/step_plate_03.ogg":[455115,464277],"/src/audio/recorded/step_plate_04.ogg":[464277,473315],"/src/audio/recorded/step_plate_05.ogg":[473315,482146],"/src/audio/recorded/swing_mass_01.ogg":[482146,491866],"/src/audio/recorded/swing_mass_02.ogg":[491866,500652],"/src/audio/recorded/swing_mass_03.ogg":[500652,509464],"/src/audio/recorded/swing_mass_04.ogg":[509464,518217],"/src/audio/originals/alert_beeps_01.ogg":[518217,543464],"/src/audio/originals/alert_panel_01.ogg":[543464,588467],"/src/audio/originals/alert_ratchet_01.ogg":[588467,624511],"/src/audio/originals/blast_drone_01.ogg":[624511,674485],"/src/audio/originals/blast_mortar_01.ogg":[674485,714167],"/src/audio/originals/blast_urban_01.ogg":[714167,766127],"/src/audio/originals/cannon_beam_01.ogg":[766127,814048],"/src/audio/originals/cannon_broadside_01.ogg":[814048,876191],"/src/audio/originals/cannon_mortar_01.ogg":[876191,951079],"/src/audio/originals/charge_rev_01.ogg":[951079,1041178],"/src/audio/originals/charge_spell_01.ogg":[1041178,1083472],"/src/audio/originals/charge_static_01.ogg":[1083472,1145136],"/src/audio/originals/collapse_mech_01.ogg":[1145136,1231830],"/src/audio/originals/collapse_rubble_01.ogg":[1231830,1341257],"/src/audio/originals/collapse_steam_01.ogg":[1341257,1415498],"/src/audio/originals/dash_blast_01.ogg":[1415498,1452309],"/src/audio/originals/dash_blast_02.ogg":[1452309,1488731],"/src/audio/originals/dash_blast_03.ogg":[1488731,1527185],"/src/audio/originals/dash_blast_04.ogg":[1527185,1564787],"/src/audio/originals/dash_boom_01.ogg":[1564787,1611552],"/src/audio/originals/dash_launch_01.ogg":[1611552,1656474],"/src/audio/originals/empty_casing_01.ogg":[1656474,1666795],"/src/audio/originals/empty_glitch_01.ogg":[1666795,1682368],"/src/audio/originals/empty_panel_01.ogg":[1682368,1701254],"/src/audio/originals/evade_down_01.ogg":[1701254,1775356],"/src/audio/originals/evade_rush_01.ogg":[1775356,1846095],"/src/audio/originals/evade_surge_01.ogg":[1846095,1925676],"/src/audio/originals/evade_surge_02.ogg":[1925676,2051286],"/src/audio/originals/evade_surge_03.ogg":[2051286,2117505],"/src/audio/originals/evade_surge_04.ogg":[2117505,2195709],"/src/audio/originals/evade_surge_05.ogg":[2195709,2262883],"/src/audio/originals/evade_surge_06.ogg":[2262883,2407022],"/src/audio/originals/evade_surge_07.ogg":[2407022,2484707],"/src/audio/originals/evade_surge_08.ogg":[2484707,2606901],"/src/audio/originals/explode_broadside_01.ogg":[2606901,2721695],"/src/audio/originals/explode_drone_01.ogg":[2721695,2788390],"/src/audio/originals/explode_urban_01.ogg":[2788390,2890135],"/src/audio/originals/flash_beam_01.ogg":[2890135,2938056],"/src/audio/originals/flash_cannon_01.ogg":[2938056,2987819],"/src/audio/originals/flash_slash_01.ogg":[2987819,3023999],"/src/audio/originals/gun_alien_01.ogg":[3023999,3047120],"/src/audio/originals/gun_heavy_01.ogg":[3047120,3065594],"/src/audio/originals/gun_mech_01.ogg":[3065594,3088470],"/src/audio/originals/hit_robot_01.ogg":[3088470,3130074],"/src/audio/originals/hit_scifi_01.ogg":[3130074,3203909],"/src/audio/originals/hit_slash_01.ogg":[3203909,3239340],"/src/audio/originals/hurt_blast_01.ogg":[3239340,3314228],"/src/audio/originals/hurt_crush_01.ogg":[3314228,3375652],"/src/audio/originals/hurt_metal_01.ogg":[3375652,3417256],"/src/audio/originals/jet_engine_01.ogg":[3417256,3537530],"/src/audio/originals/jet_flame_01.ogg":[3537530,3717415],"/src/audio/originals/jet_liner_01.ogg":[3717415,3890719],"/src/audio/originals/land_cannonball_01.ogg":[3890719,3922810],"/src/audio/originals/land_debris_01.ogg":[3922810,3984234],"/src/audio/originals/land_robot_01.ogg":[3984234,4034534],"/src/audio/originals/leap_burst_01.ogg":[4034534,4084335],"/src/audio/originals/leap_cannon_01.ogg":[4084335,4111149],"/src/audio/originals/leap_cannon_02.ogg":[4111149,4138225],"/src/audio/originals/leap_cannon_03.ogg":[4138225,4165386],"/src/audio/originals/leap_cannon_04.ogg":[4165386,4192126],"/src/audio/originals/leap_cannon_05.ogg":[4192126,4218097],"/src/audio/originals/leap_steam_01.ogg":[4218097,4253763],"/src/audio/originals/load_bolt_01.ogg":[4253763,4279755],"/src/audio/originals/load_gadget_01.ogg":[4279755,4349874],"/src/audio/originals/load_gears_01.ogg":[4349874,4394670],"/src/audio/originals/missile_firework_01.ogg":[4394670,4424141],"/src/audio/originals/missile_launcher_01.ogg":[4424141,4451838],"/src/audio/originals/missile_whistle_01.ogg":[4451838,4479952],"/src/audio/originals/ping_debris_01.ogg":[4479952,4501848],"/src/audio/originals/ping_robot_01.ogg":[4501848,4518005],"/src/audio/originals/ping_steel_01.ogg":[4518005,4537393],"/src/audio/originals/ready_cock_01.ogg":[4537393,4584994],"/src/audio/originals/ready_reload_01.ogg":[4584994,4654868],"/src/audio/originals/ready_sheath_01.ogg":[4654868,4695447],"/src/audio/originals/repair_beacon_01.ogg":[4695447,4735358],"/src/audio/originals/repair_confirm_01.ogg":[4735358,4792767],"/src/audio/originals/repair_gadget_01.ogg":[4792767,4871274],"/src/audio/originals/rush_boom_01.ogg":[4871274,4945911],"/src/audio/originals/rush_flyby_01.ogg":[4945911,5005653],"/src/audio/originals/rush_surge_01.ogg":[5005653,5070572],"/src/audio/originals/skid_metal_01.ogg":[5070572,5146829],"/src/audio/originals/skid_rocks_01.ogg":[5146829,5259523],"/src/audio/originals/skid_rubble_01.ogg":[5259523,5378483],"/src/audio/originals/step_giant_01.ogg":[5378483,5426777],"/src/audio/originals/step_rusty_01.ogg":[5426777,5456664],"/src/audio/originals/swing_blade_01.ogg":[5456664,5483214],"/src/audio/originals/swing_gust_01.ogg":[5483214,5513814],"/src/audio/originals/tell_alien_01.ogg":[5513814,5545903],"/src/audio/originals/tell_cogs_01.ogg":[5545903,5585580],"/src/audio/originals/tell_gears_01.ogg":[5585580,5674625]}).map(([t,[n,r]])=>[t,{url:e,from:n,to:r}])),n=Object.keys(t),r=6e4,i=Map.groupBy(n,e=>/([a-z_]+)_\d+\.ogg$/.exec(e)[1]),a=new Map;function o(e){let t=a.get(e);return t||(t=fetch(e,{signal:AbortSignal.timeout(r)}).then(e=>{if(!e.ok)throw Error(`${e.status}`);return e.arrayBuffer()}).catch(t=>(console.warn(`녹음을 읽지 못했다: ${e}`,t),a.delete(e),null)),a.set(e,t)),t}function s(){for(let{url:e}of Object.values(t))o(e)}function c(e,n){let r=async n=>{let{url:r,from:i,to:a}=t[n],s=await o(r);try{return s&&await e.decodeAudioData(s.slice(i,a))}catch(e){return console.warn(`녹음을 풀지 못했다: ${n}`,e),null}};return new Map([...i].map(([e,t])=>[e,Promise.all(t.map(r)).then(t=>{let r=t.filter(e=>e!==null);return r.length>0&&n.set(e,r),r.length>0})]))}var l=1e3,u=1001,d=1002,f=1003,p=1004,m=1005,h=1006,g=1007,_=1008,v=1009,y=1010,b=1011,x=1012,S=1013,C=1014,w=1015,T=1016,E=1017,D=1018,ee=1020,O=35902,te=1021,k=1022,ne=1023,re=1024,ie=1025,ae=1026,oe=1027,se=1028,ce=1029,le=1030,ue=1031,de=1033,fe=33776,pe=33777,me=33778,he=33779,ge=35840,_e=35841,ve=35842,ye=35843,be=36196,xe=37492,A=37496,Se=37808,Ce=37809,we=37810,j=37811,Te=37812,M=37813,N=37814,Ee=37815,De=37816,Oe=37817,ke=37818,Ae=37819,je=37820,Me=37821,Ne=36492,Pe=36494,Fe=36495,Ie=36283,Le=36284,Re=36285,ze=36286,Be=2300,Ve=2301,He=2302,Ue=2400,We=2401,Ge=2402,Ke=3200,qe=3201,Je=`srgb`,Ye=`srgb-linear`,Xe=`linear`,Ze=`srgb`,Qe=7680,$e=35044,et=35048,tt=2e3,nt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}},rt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),it=Math.PI/180,at=180/Math.PI;function ot(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(rt[e&255]+rt[e>>8&255]+rt[e>>16&255]+rt[e>>24&255]+`-`+rt[t&255]+rt[t>>8&255]+`-`+rt[t>>16&15|64]+rt[t>>24&255]+`-`+rt[n&63|128]+rt[n>>8&255]+`-`+rt[n>>16&255]+rt[n>>24&255]+rt[r&255]+rt[r>>8&255]+rt[r>>16&255]+rt[r>>24&255]).toLowerCase()}function st(e,t,n){return Math.max(t,Math.min(n,e))}function ct(e,t){return(e%t+t)%t}function lt(e,t,n){return(1-n)*e+n*t}function ut(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function dt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var P=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},F=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(ft.makeScale(e,t)),this}rotate(e){return this.premultiply(ft.makeRotation(-e)),this}translate(e,t){return this.premultiply(ft.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ft=new F;function pt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function mt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function ht(){let e=mt(`canvas`);return e.style.display=`block`,e}var gt={};function _t(e){e in gt||(gt[e]=!0,console.warn(e))}function vt(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}function yt(e){let t=e.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function bt(e){let t=e.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var I={enabled:!0,workingColorSpace:Ye,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=xt(e.r),e.g=xt(e.g),e.b=xt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=St(e.r),e.g=St(e.g),e.b=St(e.b))),e},fromWorkingColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Xe:this.spaces[e].transfer},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}};function xt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function St(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Ct=[.64,.33,.3,.6,.15,.06],wt=[.2126,.7152,.0722],Tt=[.3127,.329],Et=new F().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Dt=new F().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);I.define({[Ye]:{primaries:Ct,whitePoint:Tt,transfer:Xe,toXYZ:Et,fromXYZ:Dt,luminanceCoefficients:wt,workingColorSpaceConfig:{unpackColorSpace:Je},outputColorSpaceConfig:{drawingBufferColorSpace:Je}},[Je]:{primaries:Ct,whitePoint:Tt,transfer:Ze,toXYZ:Et,fromXYZ:Dt,luminanceCoefficients:wt,outputColorSpaceConfig:{drawingBufferColorSpace:Je}}});var Ot,kt=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Ot===void 0&&(Ot=mt(`canvas`)),Ot.width=e.width,Ot.height=e.height;let n=Ot.getContext(`2d`);e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Ot}return t.width>2048||t.height>2048?(console.warn(`THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons`,e),t.toDataURL(`image/jpeg`,.6)):t.toDataURL(`image/png`)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=mt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=xt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(xt(t[e]/255)*255):t[e]=xt(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},At=0,jt=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:At++}),this.uuid=ot(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Mt(r[t].image)):e.push(Mt(r[t]))}else e=Mt(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Mt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?kt.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}var Nt=0,Pt=class e extends nt{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=u,i=u,a=h,o=_,s=ne,c=v,l=e.DEFAULT_ANISOTROPY,d=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Nt++}),this.uuid=ot(),this.name=``,this.source=new jt(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new P(0,0),this.repeat=new P(1,1),this.center=new P(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new F,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case l:e.x-=Math.floor(e.x);break;case u:e.x=e.x<0?0:1;break;case d:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case l:e.y-=Math.floor(e.y);break;case u:e.y=e.y<0?0:1;break;case d:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Pt.DEFAULT_IMAGE=null,Pt.DEFAULT_MAPPING=300,Pt.DEFAULT_ANISOTROPY=1;var L=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ft=class extends nt{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new L(0,0,e,t),this.scissorTest=!1,this.viewport=new L(0,0,e,t);let r={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:h,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let i=new Pt(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);i.flipY=!1,i.generateMipmaps=n.generateMipmaps,i.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let e=0;e<a;e++)this.textures[e]=i.clone(),this.textures[e].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++)this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new jt(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},It=class extends Ft{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Lt=class extends Pt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=f,this.minFilter=f,this.wrapR=u,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Rt=class extends Pt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=f,this.minFilter=f,this.wrapR=u,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},zt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0)e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;else if(o===1)e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;else{if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(st(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Vt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Vt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Bt.copy(this).projectOnVector(e),this.sub(Bt)}reflect(e){return this.sub(Bt.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Bt=new R,Vt=new zt,Ht=class{constructor(e=new R(1/0,1/0,1/0),t=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Wt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Wt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Wt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Wt):Wt.fromBufferAttribute(r,t),Wt.applyMatrix4(e.matrixWorld),this.expandByPoint(Wt);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Gt.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Gt.copy(e.boundingBox)),Gt.applyMatrix4(e.matrixWorld),this.union(Gt)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Wt),Wt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Qt),$t.subVectors(this.max,Qt),Kt.subVectors(e.a,Qt),qt.subVectors(e.b,Qt),Jt.subVectors(e.c,Qt),Yt.subVectors(qt,Kt),Xt.subVectors(Jt,qt),Zt.subVectors(Kt,Jt);let t=[0,-Yt.z,Yt.y,0,-Xt.z,Xt.y,0,-Zt.z,Zt.y,Yt.z,0,-Yt.x,Xt.z,0,-Xt.x,Zt.z,0,-Zt.x,-Yt.y,Yt.x,0,-Xt.y,Xt.x,0,-Zt.y,Zt.x,0];return!nn(t,Kt,qt,Jt,$t)||(t=[1,0,0,0,1,0,0,0,1],!nn(t,Kt,qt,Jt,$t))?!1:(en.crossVectors(Yt,Xt),t=[en.x,en.y,en.z],nn(t,Kt,qt,Jt,$t))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Wt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Wt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Ut[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ut[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ut[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ut[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ut[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ut[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ut[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ut[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ut)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Ut=[new R,new R,new R,new R,new R,new R,new R,new R],Wt=new R,Gt=new Ht,Kt=new R,qt=new R,Jt=new R,Yt=new R,Xt=new R,Zt=new R,Qt=new R,$t=new R,en=new R,tn=new R;function nn(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){tn.fromArray(e,a);let o=i.x*Math.abs(tn.x)+i.y*Math.abs(tn.y)+i.z*Math.abs(tn.z),s=t.dot(tn),c=n.dot(tn),l=r.dot(tn);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var rn=new Ht,an=new R,on=new R,sn=class{constructor(e=new R,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?rn.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;an.subVectors(e,this.center);let t=an.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(an,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(on.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(an.copy(e.center).add(on)),this.expandByPoint(an.copy(e.center).sub(on))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},cn=new R,ln=new R,un=new R,dn=new R,fn=new R,pn=new R,mn=new R,hn=class{constructor(e=new R,t=new R(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,cn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=cn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(cn.copy(this.origin).addScaledVector(this.direction,t),cn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ln.copy(e).add(t).multiplyScalar(.5),un.copy(t).sub(e).normalize(),dn.copy(this.origin).sub(ln);let i=e.distanceTo(t)*.5,a=-this.direction.dot(un),o=dn.dot(this.direction),s=-dn.dot(un),c=dn.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ln).addScaledVector(un,d),f}intersectSphere(e,t){cn.subVectors(e.center,this.origin);let n=cn.dot(this.direction),r=cn.dot(cn)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,cn)!==null}intersectTriangle(e,t,n,r,i){fn.subVectors(t,e),pn.subVectors(n,e),mn.crossVectors(fn,pn);let a=this.direction.dot(mn),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;dn.subVectors(this.origin,e);let s=o*this.direction.dot(pn.crossVectors(dn,pn));if(s<0)return null;let c=o*this.direction.dot(fn.cross(dn));if(c<0||s+c>a)return null;let l=-o*dn.dot(mn);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},z=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/gn.setFromMatrixColumn(e,0).length(),i=1/gn.setFromMatrixColumn(e,1).length(),a=1/gn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(vn,e,yn)}lookAt(e,t,n){let r=this.elements;return Sn.subVectors(e,t),Sn.lengthSq()===0&&(Sn.z=1),Sn.normalize(),bn.crossVectors(n,Sn),bn.lengthSq()===0&&(Math.abs(n.z)===1?Sn.x+=1e-4:Sn.z+=1e-4,Sn.normalize(),bn.crossVectors(n,Sn)),bn.normalize(),xn.crossVectors(Sn,bn),r[0]=bn.x,r[4]=xn.x,r[8]=Sn.x,r[1]=bn.y,r[5]=xn.y,r[9]=Sn.y,r[2]=bn.z,r[6]=xn.z,r[10]=Sn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],ee=r[13],O=r[2],te=r[6],k=r[10],ne=r[14],re=r[3],ie=r[7],ae=r[11],oe=r[15];return i[0]=a*x+o*T+s*O+c*re,i[4]=a*S+o*E+s*te+c*ie,i[8]=a*C+o*D+s*k+c*ae,i[12]=a*w+o*ee+s*ne+c*oe,i[1]=l*x+u*T+d*O+f*re,i[5]=l*S+u*E+d*te+f*ie,i[9]=l*C+u*D+d*k+f*ae,i[13]=l*w+u*ee+d*ne+f*oe,i[2]=p*x+m*T+h*O+g*re,i[6]=p*S+m*E+h*te+g*ie,i[10]=p*C+m*D+h*k+g*ae,i[14]=p*w+m*ee+h*ne+g*oe,i[3]=_*x+v*T+y*O+b*re,i[7]=_*S+v*E+y*te+b*ie,i[11]=_*C+v*D+y*k+b*ae,i[15]=_*w+v*ee+y*ne+b*oe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=gn.set(r[0],r[1],r[2]).length(),a=gn.set(r[4],r[5],r[6]).length(),o=gn.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],_n.copy(this);let s=1/i,c=1/a,l=1/o;return _n.elements[0]*=s,_n.elements[1]*=s,_n.elements[2]*=s,_n.elements[4]*=c,_n.elements[5]*=c,_n.elements[6]*=c,_n.elements[8]*=l,_n.elements[9]*=l,_n.elements[10]*=l,t.setFromRotationMatrix(_n),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=tt){let s=this.elements,c=2*i/(t-e),l=2*i/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),f,p;if(o===2e3)f=-(a+i)/(a-i),p=-2*a*i/(a-i);else if(o===2001)f=-a/(a-i),p=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return s[0]=c,s[4]=0,s[8]=u,s[12]=0,s[1]=0,s[5]=l,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=f,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=tt){let s=this.elements,c=1/(t-e),l=1/(n-r),u=1/(a-i),d=(t+e)*c,f=(n+r)*l,p,m;if(o===2e3)p=(a+i)*u,m=-2*u;else if(o===2001)p=i*u,m=-1*u;else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return s[0]=2*c,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*l,s[9]=0,s[13]=-f,s[2]=0,s[6]=0,s[10]=m,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},gn=new R,_n=new z,vn=new R(0,0,0),yn=new R(1,1,1),bn=new R,xn=new R,Sn=new R,Cn=new z,wn=new zt,Tn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(st(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-st(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(st(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-st(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(st(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-st(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Cn.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Cn,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return wn.setFromEuler(this),this.setFromQuaternion(wn,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Tn.DEFAULT_ORDER=`XYZ`;var En=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Dn=0,On=new R,kn=new zt,An=new z,jn=new R,Mn=new R,Nn=new R,Pn=new zt,Fn=new R(1,0,0),In=new R(0,1,0),Ln=new R(0,0,1),Rn={type:`added`},zn={type:`removed`},Bn={type:`childadded`,child:null},Vn={type:`childremoved`,child:null},Hn=class e extends nt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Dn++}),this.uuid=ot(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new R,n=new Tn,r=new zt,i=new R(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new z},normalMatrix:{value:new F}}),this.matrix=new z,this.matrixWorld=new z,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new En,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return kn.setFromAxisAngle(e,t),this.quaternion.multiply(kn),this}rotateOnWorldAxis(e,t){return kn.setFromAxisAngle(e,t),this.quaternion.premultiply(kn),this}rotateX(e){return this.rotateOnAxis(Fn,e)}rotateY(e){return this.rotateOnAxis(In,e)}rotateZ(e){return this.rotateOnAxis(Ln,e)}translateOnAxis(e,t){return On.copy(e).applyQuaternion(this.quaternion),this.position.add(On.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Fn,e)}translateY(e){return this.translateOnAxis(In,e)}translateZ(e){return this.translateOnAxis(Ln,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(An.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?jn.copy(e):jn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Mn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?An.lookAt(Mn,jn,this.up):An.lookAt(jn,Mn,this.up),this.quaternion.setFromRotationMatrix(An),r&&(An.extractRotation(r.matrixWorld),kn.setFromRotationMatrix(An),this.quaternion.premultiply(kn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Rn),Bn.child=e,this.dispatchEvent(Bn),Bn.child=null):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(zn),Vn.child=e,this.dispatchEvent(Vn),Vn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),An.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),An.multiply(e.parent.matrixWorld)),e.applyMatrix4(An),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Rn),Bn.child=e,this.dispatchEvent(Bn),Bn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mn,e,Nn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mn,Pn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(e=>({boxInitialized:e.boxInitialized,boxMin:e.box.min.toArray(),boxMax:e.box.max.toArray(),sphereInitialized:e.sphereInitialized,sphereRadius:e.sphere.radius,sphereCenter:e.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};Hn.DEFAULT_UP=new R(0,1,0),Hn.DEFAULT_MATRIX_AUTO_UPDATE=!0,Hn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Un=new R,Wn=new R,Gn=new R,Kn=new R,qn=new R,Jn=new R,Yn=new R,Xn=new R,Zn=new R,Qn=new R,$n=new L,er=new L,tr=new L,nr=class e{constructor(e=new R,t=new R,n=new R){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Un.subVectors(e,t),r.cross(Un);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Un.subVectors(r,t),Wn.subVectors(n,t),Gn.subVectors(e,t);let a=Un.dot(Un),o=Un.dot(Wn),s=Un.dot(Gn),c=Wn.dot(Wn),l=Wn.dot(Gn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Kn)!==null&&Kn.x>=0&&Kn.y>=0&&Kn.x+Kn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Kn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Kn.x),s.addScaledVector(a,Kn.y),s.addScaledVector(o,Kn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return $n.setScalar(0),er.setScalar(0),tr.setScalar(0),$n.fromBufferAttribute(e,t),er.fromBufferAttribute(e,n),tr.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector($n,i.x),a.addScaledVector(er,i.y),a.addScaledVector(tr,i.z),a}static isFrontFacing(e,t,n,r){return Un.subVectors(n,t),Wn.subVectors(e,t),Un.cross(Wn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Un.subVectors(this.c,this.b),Wn.subVectors(this.a,this.b),Un.cross(Wn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;qn.subVectors(r,n),Jn.subVectors(i,n),Xn.subVectors(e,n);let s=qn.dot(Xn),c=Jn.dot(Xn);if(s<=0&&c<=0)return t.copy(n);Zn.subVectors(e,r);let l=qn.dot(Zn),u=Jn.dot(Zn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(qn,a);Qn.subVectors(e,i);let f=qn.dot(Qn),p=Jn.dot(Qn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Jn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Yn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Yn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(qn,a).addScaledVector(Jn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},rr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ir={h:0,s:0,l:0},ar={h:0,s:0,l:0};function or(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var B=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Je){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,I.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=I.workingColorSpace){return this.r=e,this.g=t,this.b=n,I.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=I.workingColorSpace){if(e=ct(e,1),t=st(t,0,1),n=st(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=or(i,r,e+1/3),this.g=or(i,r,e),this.b=or(i,r,e-1/3)}return I.toWorkingColorSpace(this,r),this}setStyle(e,t=Je){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Je){let n=rr[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=xt(e.r),this.g=xt(e.g),this.b=xt(e.b),this}copyLinearToSRGB(e){return this.r=St(e.r),this.g=St(e.g),this.b=St(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Je){return I.fromWorkingColorSpace(sr.copy(this),e),Math.round(st(sr.r*255,0,255))*65536+Math.round(st(sr.g*255,0,255))*256+Math.round(st(sr.b*255,0,255))}getHexString(e=Je){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=I.workingColorSpace){I.fromWorkingColorSpace(sr.copy(this),t);let n=sr.r,r=sr.g,i=sr.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=I.workingColorSpace){return I.fromWorkingColorSpace(sr.copy(this),t),e.r=sr.r,e.g=sr.g,e.b=sr.b,e}getStyle(e=Je){I.fromWorkingColorSpace(sr.copy(this),e);let t=sr.r,n=sr.g,r=sr.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ir),this.setHSL(ir.h+e,ir.s+t,ir.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ir),e.getHSL(ar);let n=lt(ir.h,ar.h,t),r=lt(ir.s,ar.s,t),i=lt(ir.l,ar.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},sr=new B;B.NAMES=rr;var cr=0,lr=class extends nt{static get type(){return`Material`}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:cr++}),this.uuid=ot(),this.name=``,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new B(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qe,this.stencilZFail=Qe,this.stencilZPass=Qe,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn(`Material: onBuild() has been removed.`)}},ur=class extends lr{static get type(){return`MeshBasicMaterial`}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new B(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Tn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},dr=new R,fr=new P,pr=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=$e,this.updateRanges=[],this.gpuType=w,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)fr.fromBufferAttribute(this,t),fr.applyMatrix3(e),this.setXY(t,fr.x,fr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.applyMatrix3(e),this.setXYZ(t,dr.x,dr.y,dr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.applyMatrix4(e),this.setXYZ(t,dr.x,dr.y,dr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.applyNormalMatrix(e),this.setXYZ(t,dr.x,dr.y,dr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)dr.fromBufferAttribute(this,t),dr.transformDirection(e),this.setXYZ(t,dr.x,dr.y,dr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ut(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=dt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ut(t,this.array)),t}setX(e,t){return this.normalized&&(t=dt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ut(t,this.array)),t}setY(e,t){return this.normalized&&(t=dt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ut(t,this.array)),t}setZ(e,t){return this.normalized&&(t=dt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ut(t,this.array)),t}setW(e,t){return this.normalized&&(t=dt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=dt(t,this.array),n=dt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=dt(t,this.array),n=dt(n,this.array),r=dt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=dt(t,this.array),n=dt(n,this.array),r=dt(r,this.array),i=dt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},mr=class extends pr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},hr=class extends pr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},gr=class extends pr{constructor(e,t,n){super(new Float32Array(e),t,n)}},_r=0,vr=new z,yr=new Hn,br=new R,xr=new Ht,Sr=new Ht,Cr=new R,wr=class e extends nt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_r++}),this.uuid=ot(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(pt(e)?hr:mr)(e,1):e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new F().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return vr.makeRotationFromQuaternion(e),this.applyMatrix4(vr),this}rotateX(e){return vr.makeRotationX(e),this.applyMatrix4(vr),this}rotateY(e){return vr.makeRotationY(e),this.applyMatrix4(vr),this}rotateZ(e){return vr.makeRotationZ(e),this.applyMatrix4(vr),this}translate(e,t,n){return vr.makeTranslation(e,t,n),this.applyMatrix4(vr),this}scale(e,t,n){return vr.makeScale(e,t,n),this.applyMatrix4(vr),this}lookAt(e){return yr.lookAt(e),yr.updateMatrix(),this.applyMatrix4(yr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(br).negate(),this.translate(br.x,br.y,br.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new gr(t,3))}else{for(let n=0,r=t.count;n<r;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn(`THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ht);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];xr.setFromBufferAttribute(n),this.morphTargetsRelative?(Cr.addVectors(this.boundingBox.min,xr.min),this.boundingBox.expandByPoint(Cr),Cr.addVectors(this.boundingBox.max,xr.max),this.boundingBox.expandByPoint(Cr)):(this.boundingBox.expandByPoint(xr.min),this.boundingBox.expandByPoint(xr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new sn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new R,1/0);else if(e){let n=this.boundingSphere.center;if(xr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Sr.setFromBufferAttribute(n),this.morphTargetsRelative?(Cr.addVectors(xr.min,Sr.min),xr.expandByPoint(Cr),Cr.addVectors(xr.max,Sr.max),xr.expandByPoint(Cr)):(xr.expandByPoint(Sr.min),xr.expandByPoint(Sr.max))}xr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Cr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Cr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Cr.fromBufferAttribute(a,t),o&&(br.fromBufferAttribute(e,t),Cr.add(br)),r=Math.max(r,n.distanceToSquared(Cr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new pr(new Float32Array(4*n.count),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new R,s[e]=new R;let c=new R,l=new R,u=new R,d=new P,f=new P,p=new P,m=new R,h=new R;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new R,y=new R,b=new R,x=new R;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new pr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new R,i=new R,a=new R,o=new R,s=new R,c=new R,l=new R,u=new R;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Cr.fromBufferAttribute(e,t),Cr.normalize(),e.setXYZ(t,Cr.x,Cr.y,Cr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new pr(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.6,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},Tr=new z,Er=new hn,Dr=new sn,Or=new R,kr=new R,Ar=new R,jr=new R,Mr=new R,Nr=new R,Pr=new R,Fr=new R,Ir=class extends Hn{constructor(e=new wr,t=new ur){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Nr.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Mr.fromBufferAttribute(s,e),a?Nr.addScaledVector(Mr,r):Nr.addScaledVector(Mr.sub(t),r))}t.add(Nr)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Dr.copy(n.boundingSphere),Dr.applyMatrix4(i),Er.copy(e.ray).recast(e.near),Dr.containsPoint(Er.origin)===!1&&(Er.intersectSphere(Dr,Or)===null||Er.origin.distanceToSquared(Or)>(e.far-e.near)**2)||(Tr.copy(i).invert(),Er.copy(e.ray).applyMatrix4(Tr),(n.boundingBox===null||Er.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Er)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Rr(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Rr(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Rr(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Rr(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Lr(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Fr.copy(s),Fr.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Fr);return l<n.near||l>n.far?null:{distance:l,point:Fr.clone(),object:e}}function Rr(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,kr),e.getVertexPosition(c,Ar),e.getVertexPosition(l,jr);let u=Lr(e,t,n,r,kr,Ar,jr,Pr);if(u){let e=new R;nr.getBarycoord(Pr,kr,Ar,jr,e),i&&(u.uv=nr.getInterpolatedAttribute(i,s,c,l,e,new P)),a&&(u.uv1=nr.getInterpolatedAttribute(a,s,c,l,e,new P)),o&&(u.normal=nr.getInterpolatedAttribute(o,s,c,l,e,new R),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new R,materialIndex:0};nr.getNormal(kr,Ar,jr,t.normal),u.face=t,u.barycoord=e}return u}var zr=class e extends wr{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new gr(c,3)),this.setAttribute(`normal`,new gr(l,3)),this.setAttribute(`uv`,new gr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new R;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Br(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function Vr(e){let t={};for(let n=0;n<e.length;n++){let r=Br(e[n]);for(let e in r)t[e]=r[e]}return t}function Hr(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Ur(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:I.workingColorSpace}var Wr={clone:Br,merge:Vr},Gr=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Kr=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,qr=class extends lr{static get type(){return`ShaderMaterial`}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Gr,this.fragmentShader=Kr,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Br(e.uniforms),this.uniformsGroups=Hr(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Jr=class extends Hn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new z,this.projectionMatrix=new z,this.projectionMatrixInverse=new z,this.coordinateSystem=tt}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Yr=new R,Xr=new P,Zr=new P,Qr=class extends Jr{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=at*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(it*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return at*2*Math.atan(Math.tan(it*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Yr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Yr.x,Yr.y).multiplyScalar(-e/Yr.z),Yr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Yr.x,Yr.y).multiplyScalar(-e/Yr.z)}getViewSize(e,t){return this.getViewBounds(e,Xr,Zr),t.subVectors(Zr,Xr)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(it*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},$r=-90,ei=1,ti=class extends Hn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Qr($r,ei,e,t);r.layers=this.layers,this.add(r);let i=new Qr($r,ei,e,t);i.layers=this.layers,this.add(i);let a=new Qr($r,ei,e,t);a.layers=this.layers,this.add(a);let o=new Qr($r,ei,e,t);o.layers=this.layers,this.add(o);let s=new Qr($r,ei,e,t);s.layers=this.layers,this.add(s);let c=new Qr($r,ei,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ni=class extends Pt{constructor(e,t,n,r,i,a,o,s,c,l){e=e===void 0?[]:e,t=t===void 0?301:t,super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ri=class extends It{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ni(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter===void 0?h:t.minFilter}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new zr(5,5,5),i=new qr({name:`CubemapFromEquirect`,uniforms:Br(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Ir(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=h),new ti(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},ii=new R,ai=new R,oi=new F,si=class{constructor(e=new R(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ii.subVectors(n,t).cross(ai.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(ii),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||oi.getNormalMatrix(e),r=this.coplanarPoint(ii).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ci=new sn,li=new R,ui=class{constructor(e=new si,t=new si,n=new si,r=new si,i=new si,a=new si){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=tt){let n=this.planes,r=e.elements,i=r[0],a=r[1],o=r[2],s=r[3],c=r[4],l=r[5],u=r[6],d=r[7],f=r[8],p=r[9],m=r[10],h=r[11],g=r[12],_=r[13],v=r[14],y=r[15];if(n[0].setComponents(s-i,d-c,h-f,y-g).normalize(),n[1].setComponents(s+i,d+c,h+f,y+g).normalize(),n[2].setComponents(s+a,d+l,h+p,y+_).normalize(),n[3].setComponents(s-a,d-l,h-p,y-_).normalize(),n[4].setComponents(s-o,d-u,h-m,y-v).normalize(),t===2e3)n[5].setComponents(s+o,d+u,h+m,y+v).normalize();else if(t===2001)n[5].setComponents(o,u,m,v).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ci.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ci.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ci)}intersectsSprite(e){return ci.center.set(0,0,0),ci.radius=.7071067811865476,ci.applyMatrix4(e.matrixWorld),this.intersectsSphere(ci)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(li.x=r.normal.x>0?e.max.x:e.min.x,li.y=r.normal.y>0?e.max.y:e.min.y,li.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(li)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function di(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function fi(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var pi=class e extends wr{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new gr(p,3)),this.setAttribute(`normal`,new gr(m,3)),this.setAttribute(`uv`,new gr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},V={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},H={common:{diffuse:{value:new B(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new F},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new F}},envmap:{envMap:{value:null},envMapRotation:{value:new F},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new F}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new F}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new F},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new F},normalScale:{value:new P(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new F},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new F}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new F}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new F}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new B(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new B(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0},uvTransform:{value:new F}},sprite:{diffuse:{value:new B(16777215)},opacity:{value:1},center:{value:new P(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new F},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0}}},mi={basic:{uniforms:Vr([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.fog]),vertexShader:V.meshbasic_vert,fragmentShader:V.meshbasic_frag},lambert:{uniforms:Vr([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new B(0)}}]),vertexShader:V.meshlambert_vert,fragmentShader:V.meshlambert_frag},phong:{uniforms:Vr([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new B(0)},specular:{value:new B(1118481)},shininess:{value:30}}]),vertexShader:V.meshphong_vert,fragmentShader:V.meshphong_frag},standard:{uniforms:Vr([H.common,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.roughnessmap,H.metalnessmap,H.fog,H.lights,{emissive:{value:new B(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:V.meshphysical_vert,fragmentShader:V.meshphysical_frag},toon:{uniforms:Vr([H.common,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.gradientmap,H.fog,H.lights,{emissive:{value:new B(0)}}]),vertexShader:V.meshtoon_vert,fragmentShader:V.meshtoon_frag},matcap:{uniforms:Vr([H.common,H.bumpmap,H.normalmap,H.displacementmap,H.fog,{matcap:{value:null}}]),vertexShader:V.meshmatcap_vert,fragmentShader:V.meshmatcap_frag},points:{uniforms:Vr([H.points,H.fog]),vertexShader:V.points_vert,fragmentShader:V.points_frag},dashed:{uniforms:Vr([H.common,H.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:V.linedashed_vert,fragmentShader:V.linedashed_frag},depth:{uniforms:Vr([H.common,H.displacementmap]),vertexShader:V.depth_vert,fragmentShader:V.depth_frag},normal:{uniforms:Vr([H.common,H.bumpmap,H.normalmap,H.displacementmap,{opacity:{value:1}}]),vertexShader:V.meshnormal_vert,fragmentShader:V.meshnormal_frag},sprite:{uniforms:Vr([H.sprite,H.fog]),vertexShader:V.sprite_vert,fragmentShader:V.sprite_frag},background:{uniforms:{uvTransform:{value:new F},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:V.background_vert,fragmentShader:V.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new F}},vertexShader:V.backgroundCube_vert,fragmentShader:V.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:V.cube_vert,fragmentShader:V.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:V.equirect_vert,fragmentShader:V.equirect_frag},distanceRGBA:{uniforms:Vr([H.common,H.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:V.distanceRGBA_vert,fragmentShader:V.distanceRGBA_frag},shadow:{uniforms:Vr([H.lights,H.fog,{color:{value:new B(0)},opacity:{value:1}}]),vertexShader:V.shadow_vert,fragmentShader:V.shadow_frag}};mi.physical={uniforms:Vr([mi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new F},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new F},clearcoatNormalScale:{value:new P(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new F},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new F},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new F},sheen:{value:0},sheenColor:{value:new B(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new F},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new F},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new F},transmissionSamplerSize:{value:new P},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new F},attenuationDistance:{value:0},attenuationColor:{value:new B(0)},specularColor:{value:new B(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new F},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new F},anisotropyVector:{value:new P},anisotropyMap:{value:null},anisotropyMapTransform:{value:new F}}]),vertexShader:V.meshphysical_vert,fragmentShader:V.meshphysical_frag};var hi={r:0,b:0,g:0},gi=new Tn,_i=new z;function vi(e,t,n,r,i,a,o){let s=new B(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function h(t){let n=!1,i=m(t);i===null?_(s,c):i&&i.isColor&&(_(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function g(t,n){let r=m(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new Ir(new zr(1,1,1),new qr({name:`BackgroundCubeMaterial`,uniforms:Br(mi.backgroundCube.uniforms),vertexShader:mi.backgroundCube.vertexShader,fragmentShader:mi.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),gi.copy(n.backgroundRotation),gi.x*=-1,gi.y*=-1,gi.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(gi.y*=-1,gi.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(_i.makeRotationFromEuler(gi)),u.material.toneMapped=I.getTransfer(r.colorSpace)!==Ze,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new Ir(new pi(2,2),new qr({name:`BackgroundMaterial`,uniforms:Br(mi.background.uniforms),vertexShader:mi.background.vertexShader,fragmentShader:mi.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=I.getTransfer(r.colorSpace)!==Ze,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))}function _(t,n){t.getRGB(hi,Ur(e)),r.buffers.color.setClear(hi.r,hi.g,hi.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,_(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,_(s,c)},render:h,addToRenderList:g}}function yi(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n){let i=n.wireframe===!0,a=r[e.id];a===void 0&&(a={},r[e.id]=a);let o=a[t.id];o===void 0&&(o={},a[t.id]=o);let s=o[i];return s===void 0&&(s=f(c()),o[i]=s),s}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){w();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)u(n[e].object),delete n[e];delete t[e]}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)u(n[e].object),delete n[e];delete t[e]}delete r[e.id]}function C(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)u(i[e].object),delete i[e];delete n[e.id]}}function w(){T(),o=!0,a!==i&&(a=i,l(a.object))}function T(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:w,resetDefaultState:T,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function bi(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}function c(e,i,a,s){if(a===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)o(e[t],i[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,i,0,s,0,a);let t=0;for(let e=0;e<a;e++)t+=i[e]*s[e];n.update(t,r,1)}}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s,this.renderMultiDrawInstances=c}function xi(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(console.warn(`THREE.WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reverseDepthBuffer===!0&&t.has(`EXT_clip_control`),p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=m>0,S=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reverseDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,vertexTextures:x,maxSamples:S}}function Si(e){let t=this,n=null,r=0,i=!1,a=!1,o=new si,s=new F,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function Ci(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(r){if(r&&r.isTexture){let a=r.mapping;if(a===303||a===304){if(t.has(r)){let e=t.get(r).texture;return n(e,r.mapping)}{let a=r.image;if(a&&a.height>0){let o=new ri(a.height);return o.fromEquirectangularTexture(e,r),t.set(r,o),r.addEventListener(`dispose`,i),n(o.texture,r.mapping)}return null}}}return r}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function a(){t=new WeakMap}return{get:r,dispose:a}}var wi=class extends Jr{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ti=4,Ei=[.125,.215,.35,.446,.526,.582],Di=20,Oi=new wi,ki=new B,Ai=null,ji=0,Mi=0,Ni=!1,Pi=(1+Math.sqrt(5))/2,Fi=1/Pi,Ii=[new R(-Pi,Fi,0),new R(Pi,Fi,0),new R(-Fi,0,Pi),new R(Fi,0,Pi),new R(0,Pi,-Fi),new R(0,Pi,Fi),new R(-1,1,-1),new R(1,1,-1),new R(-1,1,1),new R(1,1,1)],Li=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){Ai=this._renderer.getRenderTarget(),ji=this._renderer.getActiveCubeFace(),Mi=this._renderer.getActiveMipmapLevel(),Ni=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let i=this._allocateTargets();return i.depthBuffer=!0,this._sceneToCubeUV(e,n,r,i),t>0&&this._blur(i,0,0,t),this._applyPMREM(i),this._cleanup(i),i}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ui(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hi(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ai,ji,Mi),this._renderer.xr.enabled=Ni,e.scissorTest=!1,Bi(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ai=this._renderer.getRenderTarget(),ji=this._renderer.getActiveCubeFace(),Mi=this._renderer.getActiveMipmapLevel(),Ni=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:h,minFilter:h,generateMipmaps:!1,type:T,format:ne,colorSpace:Ye,depthBuffer:!1},r=zi(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=zi(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Ri(r)),this._blurMaterial=Vi(r,e,t)}return r}_compileMaterial(e){let t=new Ir(this._lodPlanes[0],e);this._renderer.compile(t,Oi)}_sceneToCubeUV(e,t,n,r){let i=new Qr(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],s=this._renderer,c=s.autoClear,l=s.toneMapping;s.getClearColor(ki),s.toneMapping=0,s.autoClear=!1;let u=new ur({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),d=new Ir(new zr,u),f=!1,p=e.background;p?p.isColor&&(u.color.copy(p),e.background=null,f=!0):(u.color.copy(ki),f=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(i.up.set(0,a[t],0),i.lookAt(o[t],0,0)):n===1?(i.up.set(0,0,a[t]),i.lookAt(0,o[t],0)):(i.up.set(0,a[t],0),i.lookAt(0,0,o[t]));let c=this._cubeSize;Bi(r,n*c,t>2?c:0,c,c),s.setRenderTarget(r),f&&s.render(d,i),s.render(e,i)}d.geometry.dispose(),d.material.dispose(),s.toneMapping=l,s.autoClear=c,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ui()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Hi());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new Ir(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Bi(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,Oi)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=Ii[(r-t-1)%Ii.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new Ir(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):Di;m>Di&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Di}`);let h=[],g=0;for(let e=0;e<Di;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];Bi(t,3*v*(r>_-Ti?r-_+Ti:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,Oi)}};function Ri(e){let t=[],n=[],r=[],i=e,a=e-Ti+1+Ei.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-Ti?s=Ei[o-e+Ti-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new wr;h.setAttribute(`position`,new pr(f,3)),h.setAttribute(`uv`,new pr(p,2)),h.setAttribute(`faceIndex`,new pr(m,1)),t.push(h),i>Ti&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function zi(e,t,n){let r=new It(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Bi(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Vi(e,t,n){let r=new Float32Array(Di),i=new R(0,1,0);return new qr({name:`SphericalGaussianBlur`,defines:{n:Di,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Wi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Hi(){return new qr({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:Wi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ui(){return new qr({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Wi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Wi(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Gi(e){let t=new WeakMap,n=null;function r(r){if(r&&r.isTexture){let o=r.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(r),l=o===void 0?0:o.texture.pmremVersion;if(r.isRenderTargetTexture&&r.pmremVersion!==l)return n===null&&(n=new Li(e)),o=s?n.fromEquirectangular(r,o):n.fromCubemap(r,o),o.texture.pmremVersion=r.pmremVersion,t.set(r,o),o.texture;if(o!==void 0)return o.texture;{let l=r.image;return s&&l&&l.height>0||c&&l&&i(l)?(n===null&&(n=new Li(e)),o=s?n.fromEquirectangular(r):n.fromCubemap(r),o.texture.pmremVersion=r.pmremVersion,t.set(r,o),r.addEventListener(`dispose`,a),o.texture):null}}}return r}function i(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:r,dispose:o}}function Ki(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&_t(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function qi(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);for(let e in s.morphAttributes){let n=s.morphAttributes[e];for(let e=0,r=n.length;e<r;e++)t.remove(n[e])}s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER);let i=n.morphAttributes;for(let n in i){let r=i[n];for(let n=0,i=r.length;n<i;n++)t.update(r[n],e.ARRAY_BUFFER)}}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(pt(n)?hr:mr)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function Ji(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}function d(e,i,s,c){if(s===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)l(e[t]/o,i[t],c[t]);else{u.multiDrawElementsInstancedWEBGL(r,i,0,a,e,0,c,0,s);let t=0;for(let e=0;e<s;e++)t+=i[e]*c[e];n.update(t,r,1)}}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=d}function Yi(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Xi(e,t,n){let r=new WeakMap,i=new L;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Lt(h,p,m,u);g.type=w,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new P(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Zi(e,t,n,r){let i=new WeakMap;function a(a){let o=r.render.frame,c=a.geometry,l=t.get(a,c);if(i.get(l)!==o&&(t.update(l),i.set(l,o)),a.isInstancedMesh&&(a.hasEventListener(`dispose`,s)===!1&&a.addEventListener(`dispose`,s),i.get(a)!==o&&(n.update(a.instanceMatrix,e.ARRAY_BUFFER),a.instanceColor!==null&&n.update(a.instanceColor,e.ARRAY_BUFFER),i.set(a,o))),a.isSkinnedMesh){let e=a.skeleton;i.get(e)!==o&&(e.update(),i.set(e,o))}return l}function o(){i=new WeakMap}function s(e){let t=e.target;t.removeEventListener(`dispose`,s),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:a,dispose:o}}var Qi=class extends Pt{constructor(e,t,n,r,i,a,o,s,c,l=ae){if(l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);n===void 0&&l===1026&&(n=C),n===void 0&&l===1027&&(n=ee),super(null,r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o===void 0?f:o,this.minFilter=s===void 0?f:s,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},$i=new Pt,ea=new Qi(1,1),ta=new Lt,na=new Rt,ra=new ni,ia=[],aa=[],oa=new Float32Array(16),sa=new Float32Array(9),ca=new Float32Array(4);function la(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ia[i];if(a===void 0&&(a=new Float32Array(i),ia[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ua(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function da(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function fa(e,t){let n=aa[t];n===void 0&&(n=new Int32Array(t),aa[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function pa(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function ma(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ua(n,t))return;e.uniform2fv(this.addr,t),da(n,t)}}function ha(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ua(n,t))return;e.uniform3fv(this.addr,t),da(n,t)}}function ga(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ua(n,t))return;e.uniform4fv(this.addr,t),da(n,t)}}function _a(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ua(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),da(n,t)}else{if(ua(n,r))return;ca.set(r),e.uniformMatrix2fv(this.addr,!1,ca),da(n,r)}}function va(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ua(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),da(n,t)}else{if(ua(n,r))return;sa.set(r),e.uniformMatrix3fv(this.addr,!1,sa),da(n,r)}}function ya(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ua(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),da(n,t)}else{if(ua(n,r))return;oa.set(r),e.uniformMatrix4fv(this.addr,!1,oa),da(n,r)}}function ba(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function xa(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ua(n,t))return;e.uniform2iv(this.addr,t),da(n,t)}}function Sa(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ua(n,t))return;e.uniform3iv(this.addr,t),da(n,t)}}function Ca(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ua(n,t))return;e.uniform4iv(this.addr,t),da(n,t)}}function wa(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Ta(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ua(n,t))return;e.uniform2uiv(this.addr,t),da(n,t)}}function Ea(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ua(n,t))return;e.uniform3uiv(this.addr,t),da(n,t)}}function Da(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ua(n,t))return;e.uniform4uiv(this.addr,t),da(n,t)}}function Oa(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(ea.compareFunction=515,a=ea):a=$i,n.setTexture2D(t||a,i)}function ka(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||na,i)}function Aa(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||ra,i)}function ja(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ta,i)}function Ma(e){switch(e){case 5126:return pa;case 35664:return ma;case 35665:return ha;case 35666:return ga;case 35674:return _a;case 35675:return va;case 35676:return ya;case 5124:case 35670:return ba;case 35667:case 35671:return xa;case 35668:case 35672:return Sa;case 35669:case 35673:return Ca;case 5125:return wa;case 36294:return Ta;case 36295:return Ea;case 36296:return Da;case 35678:case 36198:case 36298:case 36306:case 35682:return Oa;case 35679:case 36299:case 36307:return ka;case 35680:case 36300:case 36308:case 36293:return Aa;case 36289:case 36303:case 36311:case 36292:return ja}}function Na(e,t){e.uniform1fv(this.addr,t)}function Pa(e,t){let n=la(t,this.size,2);e.uniform2fv(this.addr,n)}function Fa(e,t){let n=la(t,this.size,3);e.uniform3fv(this.addr,n)}function Ia(e,t){let n=la(t,this.size,4);e.uniform4fv(this.addr,n)}function La(e,t){let n=la(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ra(e,t){let n=la(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function za(e,t){let n=la(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Ba(e,t){e.uniform1iv(this.addr,t)}function Va(e,t){e.uniform2iv(this.addr,t)}function Ha(e,t){e.uniform3iv(this.addr,t)}function Ua(e,t){e.uniform4iv(this.addr,t)}function Wa(e,t){e.uniform1uiv(this.addr,t)}function Ga(e,t){e.uniform2uiv(this.addr,t)}function Ka(e,t){e.uniform3uiv(this.addr,t)}function qa(e,t){e.uniform4uiv(this.addr,t)}function Ja(e,t,n){let r=this.cache,i=t.length,a=fa(n,i);ua(r,a)||(e.uniform1iv(this.addr,a),da(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||$i,a[e])}function Ya(e,t,n){let r=this.cache,i=t.length,a=fa(n,i);ua(r,a)||(e.uniform1iv(this.addr,a),da(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||na,a[e])}function Xa(e,t,n){let r=this.cache,i=t.length,a=fa(n,i);ua(r,a)||(e.uniform1iv(this.addr,a),da(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||ra,a[e])}function Za(e,t,n){let r=this.cache,i=t.length,a=fa(n,i);ua(r,a)||(e.uniform1iv(this.addr,a),da(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ta,a[e])}function Qa(e){switch(e){case 5126:return Na;case 35664:return Pa;case 35665:return Fa;case 35666:return Ia;case 35674:return La;case 35675:return Ra;case 35676:return za;case 5124:case 35670:return Ba;case 35667:case 35671:return Va;case 35668:case 35672:return Ha;case 35669:case 35673:return Ua;case 5125:return Wa;case 36294:return Ga;case 36295:return Ka;case 36296:return qa;case 35678:case 36198:case 36298:case 36306:case 35682:return Ja;case 35679:case 36299:case 36307:return Ya;case 35680:case 36300:case 36308:case 36293:return Xa;case 36289:case 36303:case 36311:case 36292:return Za}}var $a=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ma(t.type)}},eo=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Qa(t.type)}},to=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},no=/(\w+)(\])?(\[|\.)?/g;function ro(e,t){e.seq.push(t),e.map[t.id]=t}function io(e,t,n){let r=e.name,i=r.length;for(no.lastIndex=0;;){let a=no.exec(r),o=no.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){ro(n,l===void 0?new $a(s,e,t):new eo(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new to(s),ro(n,e)),n=e}}}var ao=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);io(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function oo(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var so=37297,co=0;function lo(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var uo=new F;function fo(e){I._getMatrix(uo,I.workingColorSpace,e);let t=`mat3( ${uo.elements.map(e=>e.toFixed(4))} )`;switch(I.getTransfer(e)){case Xe:return[t,`LinearTransferOETF`];case Ze:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function po(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=e.getShaderInfoLog(t).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+lo(e.getShaderSource(t),r)}return i}function mo(e,t){let n=fo(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}function ho(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var go=new R;function _o(){return I.getLuminanceCoefficients(go),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${go.x.toFixed(4)}, ${go.y.toFixed(4)}, ${go.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function vo(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(xo).join(`
`)}function yo(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function bo(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function xo(e){return e!==``}function So(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Co(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var wo=/^[ \t]*#include +<([\w\d./]+)>/gm;function To(e){return e.replace(wo,Do)}var Eo=new Map;function Do(e,t){let n=V[t];if(n===void 0){let e=Eo.get(t);if(e!==void 0)n=V[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return To(n)}var Oo=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ko(e){return e.replace(Oo,Ao)}function Ao(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function jo(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function Mo(e){let t=`SHADOWMAP_TYPE_BASIC`;return e.shadowMapType===1?t=`SHADOWMAP_TYPE_PCF`:e.shadowMapType===2?t=`SHADOWMAP_TYPE_PCF_SOFT`:e.shadowMapType===3&&(t=`SHADOWMAP_TYPE_VSM`),t}function No(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function Po(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function Fo(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function Io(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Lo(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Mo(n),l=No(n),u=Po(n),d=Fo(n),f=Io(n),p=vo(n),m=yo(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(xo).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(xo).join(`
`),_.length>0&&(_+=`
`)):(g=[jo(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(xo).join(`
`),_=[jo(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:V.tonemapping_pars_fragment,n.toneMapping===0?``:ho(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,V.colorspace_pars_fragment,mo(`linearToOutputTexel`,n.outputColorSpace),_o(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(xo).join(`
`)),o=To(o),o=So(o,n),o=Co(o,n),s=To(s),s=So(s,n),s=Co(s,n),o=ko(o),s=ko(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=oo(i,i.VERTEX_SHADER,y),S=oo(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.morphTargets===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h).trim(),r=i.getShaderInfoLog(x).trim(),a=i.getShaderInfoLog(S).trim(),o=!0,s=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(o=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=po(i,x,`vertex`),r=po(i,S,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+n+`
`+e+`
`+r)}}else n===``?(r===``||a===``)&&(s=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,n);s&&(t.diagnostics={runnable:o,programLog:n,vertexShader:{log:r,prefix:g},fragmentShader:{log:a,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new ao(i,h),T=bo(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,so)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=co++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Ro=0,zo=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Bo(e),t.set(e,n)),n}},Bo=class{constructor(e){this.id=Ro++,this.code=e,this.usedTimes=0}};function Vo(e,t,n,r,i,a,o){let s=new En,c=new zo,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision),p!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`));let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0;y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3);let D,ee,O,te;if(C){let e=mi[C];D=e.vertexShader,ee=e.fragmentShader}else D=a.vertexShader,ee=a.fragmentShader,c.update(a),O=c.getVertexShaderID(a),te=c.getFragmentShaderID(a);let k=e.getRenderTarget(),ne=e.state.buffers.depth.getReversed(),re=_.isInstancedMesh===!0,ie=_.isBatchedMesh===!0,ae=!!a.map,oe=!!a.matcap,se=!!x,ce=!!a.aoMap,le=!!a.lightMap,ue=!!a.bumpMap,de=!!a.normalMap,fe=!!a.displacementMap,pe=!!a.emissiveMap,me=!!a.metalnessMap,he=!!a.roughnessMap,ge=a.anisotropy>0,_e=a.clearcoat>0,ve=a.dispersion>0,ye=a.iridescence>0,be=a.sheen>0,xe=a.transmission>0,A=ge&&!!a.anisotropyMap,Se=_e&&!!a.clearcoatMap,Ce=_e&&!!a.clearcoatNormalMap,we=_e&&!!a.clearcoatRoughnessMap,j=ye&&!!a.iridescenceMap,Te=ye&&!!a.iridescenceThicknessMap,M=be&&!!a.sheenColorMap,N=be&&!!a.sheenRoughnessMap,Ee=!!a.specularMap,De=!!a.specularColorMap,Oe=!!a.specularIntensityMap,ke=xe&&!!a.transmissionMap,Ae=xe&&!!a.thicknessMap,je=!!a.gradientMap,Me=!!a.alphaMap,Ne=a.alphaTest>0,Pe=!!a.alphaHash,Fe=!!a.extensions,Ie=0;a.toneMapped&&(k===null||k.isXRRenderTarget===!0)&&(Ie=e.toneMapping);let Le={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:ee,defines:a.defines,customVertexShaderID:O,customFragmentShaderID:te,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:ie,batchingColor:ie&&_._colorsTexture!==null,instancing:re,instancingColor:re&&_.instanceColor!==null,instancingMorph:re&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:k===null?e.outputColorSpace:k.isXRRenderTarget===!0?k.texture.colorSpace:Ye,alphaToCoverage:!!a.alphaToCoverage,map:ae,matcap:oe,envMap:se,envMapMode:se&&x.mapping,envMapCubeUVHeight:S,aoMap:ce,lightMap:le,bumpMap:ue,normalMap:de,displacementMap:f&&fe,emissiveMap:pe,normalMapObjectSpace:de&&a.normalMapType===1,normalMapTangentSpace:de&&a.normalMapType===0,metalnessMap:me,roughnessMap:he,anisotropy:ge,anisotropyMap:A,clearcoat:_e,clearcoatMap:Se,clearcoatNormalMap:Ce,clearcoatRoughnessMap:we,dispersion:ve,iridescence:ye,iridescenceMap:j,iridescenceThicknessMap:Te,sheen:be,sheenColorMap:M,sheenRoughnessMap:N,specularMap:Ee,specularColorMap:De,specularIntensityMap:Oe,transmission:xe,transmissionMap:ke,thicknessMap:Ae,gradientMap:je,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:Me,alphaTest:Ne,alphaHash:Pe,combine:a.combine,mapUv:ae&&h(a.map.channel),aoMapUv:ce&&h(a.aoMap.channel),lightMapUv:le&&h(a.lightMap.channel),bumpMapUv:ue&&h(a.bumpMap.channel),normalMapUv:de&&h(a.normalMap.channel),displacementMapUv:fe&&h(a.displacementMap.channel),emissiveMapUv:pe&&h(a.emissiveMap.channel),metalnessMapUv:me&&h(a.metalnessMap.channel),roughnessMapUv:he&&h(a.roughnessMap.channel),anisotropyMapUv:A&&h(a.anisotropyMap.channel),clearcoatMapUv:Se&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:Ce&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:we&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:j&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:M&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:N&&h(a.sheenRoughnessMap.channel),specularMapUv:Ee&&h(a.specularMap.channel),specularColorMapUv:De&&h(a.specularColorMap.channel),specularIntensityMapUv:Oe&&h(a.specularIntensityMap.channel),transmissionMapUv:ke&&h(a.transmissionMap.channel),thicknessMapUv:Ae&&h(a.thicknessMap.channel),alphaMapUv:Me&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(de||ge),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(ae||Me),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:ne,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ie,decodeVideoTexture:ae&&a.map.isVideoTexture===!0&&I.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:pe&&a.emissiveMap.isVideoTexture===!0&&I.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:Fe&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Fe&&a.extensions.multiDraw===!0||ie)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return Le.vertexUv1s=l.has(1),Le.vertexUv2s=l.has(2),Le.vertexUv3s=l.has(3),l.clear(),Le}function _(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(v(n,t),y(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function v(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function y(e,t){s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reverseDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),e.push(s.mask)}function b(e){let t=m[e.type],n;if(t){let e=mi[t];n=Wr.clone(e.uniforms)}else n=e.uniforms;return n}function x(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new Lo(e,n,t,a),u.push(r)),r}function S(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}}function C(e){c.remove(e)}function w(){c.dispose()}return{getParameters:g,getProgramCacheKey:_,getUniforms:b,acquireProgram:x,releaseProgram:S,releaseShaderCache:C,programs:u,dispose:w}}function Ho(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Uo(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Wo(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Go(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}function s(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.push(u):a.transparent===!0?i.push(u):n.push(u)}function c(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function l(e,t){n.length>1&&n.sort(e||Uo),r.length>1&&r.sort(t||Wo),i.length>1&&i.sort(t||Wo)}function u(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:s,unshift:c,finish:u,sort:l}}function Ko(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Go,e.set(t,[i])):n>=r.length?(i=new Go,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function qo(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new R,color:new B};break;case`SpotLight`:n={position:new R,direction:new R,color:new B,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new R,color:new B,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new R,skyColor:new B,groundColor:new B};break;case`RectAreaLight`:n={color:new B,position:new R,halfWidth:new R,halfHeight:new R}}return e[t.id]=n,n}}}function Jo(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new P};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new P};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new P,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Yo=0;function Xo(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Zo(e){let t=new qo,n=Jo(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new R);let i=new R,a=new z,o=new z;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(Xo);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=H.LTC_FLOAT_1,r.rectAreaLTC2=H.LTC_FLOAT_2):(r.rectAreaLTC1=H.LTC_HALF_1,r.rectAreaLTC2=H.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=Yo++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}}return{setup:s,setupView:c,state:r}}function Qo(e){let t=new Zo(e),n=[],r=[];function i(e){l.camera=e,n.length=0,r.length=0}function a(e){n.push(e)}function o(e){r.push(e)}function s(){t.setup(n)}function c(e){t.setupView(n,e)}let l={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:s,setupLightsView:c,pushLight:a,pushShadow:o}}function $o(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Qo(e),t.set(n,[a])):r>=i.length?(a=new Qo(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var es=class extends lr{static get type(){return`MeshDepthMaterial`}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Ke,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ts=class extends lr{static get type(){return`MeshDistanceMaterial`}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},ns=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,rs=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function is(e,t,n){let r=new ui,i=new P,a=new P,o=new L,s=new es({depthPacking:qe}),c=new ts,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},p=new qr({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new P},radius:{value:4}},vertexShader:ns,fragmentShader:rs}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new wr;h.setAttribute(`position`,new pr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Ir(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let m=v!==3&&this.type===3,h=v===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let g=d.getFrameExtents();if(i.multiply(g),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/g.x),i.x=a.x*g.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/g.y),i.y=a.y*g.y,d.mapSize.y=a.y)),d.map===null||m===!0||h===!0){let e=this.type===3?{}:{minFilter:f,magFilter:f};d.map!==null&&d.map.dispose(),d.map=new It(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let _=d.getViewportCount();for(let e=0;e<_;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),p.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),x(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&y(d,s),d.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,d)};function y(n,r){let a=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new It(i.x,i.y)),p.uniforms.shadow_pass.value=n.map.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value=n.mapSize,m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function b(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,S)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function x(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=b(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=b(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)x(c[e],i,a,o,s)}function S(e){e.target.removeEventListener(`dispose`,S);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var as={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function os(e,t){function n(){let t=!1,n=new L,r=null,i=new L(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let e=t.get(`EXT_clip_control`);r?e.clipControlEXT(e.LOWER_LEFT_EXT,e.ZERO_TO_ONE_EXT):e.clipControlEXT(e.LOWER_LEFT_EXT,e.NEGATIVE_ONE_TO_ONE_EXT);let n=o;o=null,this.setClear(n)}r=e},getReversed:function(){return r},setTest:function(t){t?pe(e.DEPTH_TEST):me(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=as[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?pe(e.STENCIL_TEST):me(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f=new WeakMap,p=[],m=null,h=!1,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=new B(0,0,0),w=0,T=!1,E=null,D=null,ee=null,O=null,te=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ne=!1,re=0,ie=e.getParameter(e.VERSION);ie.indexOf(`WebGL`)===-1?ie.indexOf(`OpenGL ES`)!==-1&&(re=parseFloat(/^OpenGL ES (\d)/.exec(ie)[1]),ne=re>=2):(re=parseFloat(/^WebGL (\d)/.exec(ie)[1]),ne=re>=1);let ae=null,oe={},se=e.getParameter(e.SCISSOR_BOX),ce=e.getParameter(e.VIEWPORT),le=new L().fromArray(se),ue=new L().fromArray(ce);function de(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let fe={};fe[e.TEXTURE_2D]=de(e.TEXTURE_2D,e.TEXTURE_2D,1),fe[e.TEXTURE_CUBE_MAP]=de(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),fe[e.TEXTURE_2D_ARRAY]=de(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),fe[e.TEXTURE_3D]=de(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),pe(e.DEPTH_TEST),o.setFunc(3),A(!1),Se(1),pe(e.CULL_FACE),be(0);function pe(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function me(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function he(t,n){return d[t]!==n&&(e.bindFramebuffer(t,n),d[t]=n,t===e.DRAW_FRAMEBUFFER&&(d[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(d[e.DRAW_FRAMEBUFFER]=n),!0)}function ge(t,n){let r=p,i=!1;if(t){r=f.get(n),r===void 0&&(r=[],f.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function _e(t){return m!==t&&(e.useProgram(t),m=t,!0)}let ve={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ve[103]=e.MIN,ve[104]=e.MAX;let ye={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function be(t,n,r,i,a,o,s,c,l,u){if(t===0)h===!0&&(me(e.BLEND),h=!1);else if(h===!1&&(pe(e.BLEND),h=!0),t!==5){if(t!==g||u!==T){if((_!==100||b!==100)&&(e.blendEquation(e.FUNC_ADD),_=100,b=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.SRC_ALPHA);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.SRC_ALPHA,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFunc(e.ZERO,e.SRC_COLOR);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}v=null,y=null,x=null,S=null,C.set(0,0,0),w=0,g=t,T=u}}else a||=n,o||=r,s||=i,(n!==_||a!==b)&&(e.blendEquationSeparate(ve[n],ve[a]),_=n,b=a),(r!==v||i!==y||o!==x||s!==S)&&(e.blendFuncSeparate(ye[r],ye[i],ye[o],ye[s]),v=r,y=i,x=o,S=s),(c.equals(C)===!1||l!==w)&&(e.blendColor(c.r,c.g,c.b,l),C.copy(c),w=l),g=t,T=!1}function xe(t,n){t.side===2?me(e.CULL_FACE):pe(e.CULL_FACE);let r=t.side===1;n&&(r=!r),A(r),t.blending===1&&t.transparent===!1?be(0):be(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),we(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?pe(e.SAMPLE_ALPHA_TO_COVERAGE):me(e.SAMPLE_ALPHA_TO_COVERAGE)}function A(t){E!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),E=t)}function Se(t){t===0?me(e.CULL_FACE):(pe(e.CULL_FACE),t!==D&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),D=t}function Ce(t){t!==ee&&(ne&&e.lineWidth(t),ee=t)}function we(t,n,r){t?(pe(e.POLYGON_OFFSET_FILL),(O!==n||te!==r)&&(e.polygonOffset(n,r),O=n,te=r)):me(e.POLYGON_OFFSET_FILL)}function j(t){t?pe(e.SCISSOR_TEST):me(e.SCISSOR_TEST)}function Te(t){t===void 0&&(t=e.TEXTURE0+k-1),ae!==t&&(e.activeTexture(t),ae=t)}function M(t,n,r){r===void 0&&(r=ae===null?e.TEXTURE0+k-1:ae);let i=oe[r];i===void 0&&(i={type:void 0,texture:void 0},oe[r]=i),(i.type!==t||i.texture!==n)&&(ae!==r&&(e.activeTexture(r),ae=r),e.bindTexture(t,n||fe[t]),i.type=t,i.texture=n)}function N(){let t=oe[ae];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ee(){try{e.compressedTexImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function De(){try{e.compressedTexImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Oe(){try{e.texSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function ke(){try{e.texSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Ae(){try{e.compressedTexSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function je(){try{e.compressedTexSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Me(){try{e.texStorage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Ne(){try{e.texStorage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Pe(){try{e.texImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Fe(){try{e.texImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Ie(t){le.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),le.copy(t))}function Le(t){ue.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ue.copy(t))}function Re(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function ze(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Be(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),u={},ae=null,oe={},d={},f=new WeakMap,p=[],m=null,h=!1,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=new B(0,0,0),w=0,T=!1,E=null,D=null,ee=null,O=null,te=null,le.set(0,0,e.canvas.width,e.canvas.height),ue.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:pe,disable:me,bindFramebuffer:he,drawBuffers:ge,useProgram:_e,setBlending:be,setMaterial:xe,setFlipSided:A,setCullFace:Se,setLineWidth:Ce,setPolygonOffset:we,setScissorTest:j,activeTexture:Te,bindTexture:M,unbindTexture:N,compressedTexImage2D:Ee,compressedTexImage3D:De,texImage2D:Pe,texImage3D:Fe,updateUBOMapping:Re,uniformBlockBinding:ze,texStorage2D:Me,texStorage3D:Ne,texSubImage2D:Oe,texSubImage3D:ke,compressedTexSubImage2D:Ae,compressedTexSubImage3D:je,scissor:Ie,viewport:Le,reset:Be}}function ss(e,t,n,r){let i=cs(r);switch(n){case te:return e*t;case re:return e*t;case ie:return e*t*2;case se:return e*t/i.components*i.byteLength;case ce:return e*t/i.components*i.byteLength;case le:return e*t*2/i.components*i.byteLength;case ue:return e*t*2/i.components*i.byteLength;case k:return e*t*3/i.components*i.byteLength;case ne:return e*t*4/i.components*i.byteLength;case de:return e*t*4/i.components*i.byteLength;case fe:case pe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case me:case he:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case _e:case ye:return Math.max(e,16)*Math.max(t,8)/4;case ge:case ve:return Math.max(e,8)*Math.max(t,8)/2;case be:case xe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case A:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Se:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Ce:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case we:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case j:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Te:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case M:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case N:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Ee:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case De:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Oe:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case ke:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ae:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case je:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Me:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ne:case Pe:case Fe:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Ie:case Le:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Re:case ze:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function cs(e){switch(e){case v:case y:return{byteLength:1,components:1};case x:case b:case T:return{byteLength:2,components:1};case E:case D:return{byteLength:2,components:4};case C:case S:case w:return{byteLength:4,components:1};case O:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}function ls(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new P,y=new WeakMap,b,x=new WeakMap,S=!1;try{S=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function C(e,t){return S?new OffscreenCanvas(e,t):mt(`canvas`)}function w(e,t,n){let r=1,i=Me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);b===void 0&&(b=C(n,a));let o=t?C(n,a):b;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function T(e){return e.generateMipmaps}function E(t){e.generateMipmap(t)}function D(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function ee(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),r===e.RGBA){let t=o?Xe:I.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function O(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function te(e,t){return T(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function k(e){let t=e.target;t.removeEventListener(`dispose`,k),re(t),t.isVideoTexture&&y.delete(t)}function ne(e){let t=e.target;t.removeEventListener(`dispose`,ne),ae(t)}function re(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=x.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ie(e),Object.keys(i).length===0&&x.delete(n)}r.remove(e)}function ie(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=x.get(i);delete a[n.__cacheKey],o.memory.textures--}function ae(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let se=0;function ce(){se=0}function le(){let e=se;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),se+=1,e}function ue(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function de(t,i){let a=r.get(t);if(t.isVideoTexture&&Ae(t),t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{be(a,t,i);return}}n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function fe(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?be(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)}function pe(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?be(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function me(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?xe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let he={[l]:e.REPEAT,[u]:e.CLAMP_TO_EDGE,[d]:e.MIRRORED_REPEAT},ge={[f]:e.NEAREST,[p]:e.NEAREST_MIPMAP_NEAREST,[m]:e.NEAREST_MIPMAP_LINEAR,[h]:e.LINEAR,[g]:e.LINEAR_MIPMAP_NEAREST,[_]:e.LINEAR_MIPMAP_LINEAR},_e={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ve(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,he[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,he[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,he[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ge[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ge[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,_e[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ye(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,k));let i=n.source,a=x.get(i);a===void 0&&(a={},x.set(i,a));let s=ue(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ie(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function be(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ye(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=I.getPrimaries(I.workingColorSpace),r=o.colorSpace===``?null:I.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=w(o.image,!1,i.maxTextureSize);p=je(o,p);let m=a.convert(o.format,o.colorSpace),h=a.convert(o.type),g=ee(o.internalFormat,m,h,o.colorSpace,o.isVideoTexture);ve(c,o);let _,v=o.mipmaps,y=o.isVideoTexture!==!0,b=d.__version===void 0||l===!0,x=u.dataReady,S=te(o,p);if(o.isDepthTexture)g=O(o.format===oe,o.type),b&&(y?n.texStorage2D(e.TEXTURE_2D,1,g,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,g,p.width,p.height,0,m,h,null));else if(o.isDataTexture){if(v.length>0){y&&b&&n.texStorage2D(e.TEXTURE_2D,S,g,v[0].width,v[0].height);for(let t=0,r=v.length;t<r;t++)_=v[t],y?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,h,_.data):n.texImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,m,h,_.data);o.generateMipmaps=!1}else y?(b&&n.texStorage2D(e.TEXTURE_2D,S,g,p.width,p.height),x&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p.width,p.height,m,h,p.data)):n.texImage2D(e.TEXTURE_2D,0,g,p.width,p.height,0,m,h,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){y&&b&&n.texStorage3D(e.TEXTURE_2D_ARRAY,S,g,v[0].width,v[0].height,p.depth);for(let t=0,r=v.length;t<r;t++)if(_=v[t],o.format!==1023){if(m!==null){if(y){if(x){if(o.layerUpdates.size>0){let r=ss(_.width,_.height,o.format,o.type);for(let i of o.layerUpdates){let a=_.data.subarray(i*r/_.data.BYTES_PER_ELEMENT,(i+1)*r/_.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,_.width,_.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,_.width,_.height,p.depth,m,_.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,g,_.width,_.height,p.depth,0,_.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else y?x&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,_.width,_.height,p.depth,m,h,_.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,g,_.width,_.height,p.depth,0,m,h,_.data)}else{y&&b&&n.texStorage2D(e.TEXTURE_2D,S,g,v[0].width,v[0].height);for(let t=0,r=v.length;t<r;t++)_=v[t],o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,h,_.data):n.texImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,m,h,_.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,_.data):n.compressedTexImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,_.data)}}else if(o.isDataArrayTexture){if(y){if(b&&n.texStorage3D(e.TEXTURE_2D_ARRAY,S,g,p.width,p.height,p.depth),x){if(o.layerUpdates.size>0){let t=ss(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,h,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,g,p.width,p.height,p.depth,0,m,h,p.data)}else if(o.isData3DTexture)y?(b&&n.texStorage3D(e.TEXTURE_3D,S,g,p.width,p.height,p.depth),x&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)):n.texImage3D(e.TEXTURE_3D,0,g,p.width,p.height,p.depth,0,m,h,p.data);else if(o.isFramebufferTexture){if(b){if(y)n.texStorage2D(e.TEXTURE_2D,S,g,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<S;i++)n.texImage2D(e.TEXTURE_2D,i,g,t,r,0,m,h,null),t>>=1,r>>=1}}}else if(v.length>0){if(y&&b){let t=Me(v[0]);n.texStorage2D(e.TEXTURE_2D,S,g,t.width,t.height)}for(let t=0,r=v.length;t<r;t++)_=v[t],y?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,h,_):n.texImage2D(e.TEXTURE_2D,t,g,m,h,_);o.generateMipmaps=!1}else if(y){if(b){let t=Me(p);n.texStorage2D(e.TEXTURE_2D,S,g,t.width,t.height)}x&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,h,p)}else n.texImage2D(e.TEXTURE_2D,0,g,m,h,p);T(o)&&E(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function xe(t,o,s){if(o.image.length!==6)return;let c=ye(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=I.getPrimaries(I.workingColorSpace),r=o.colorSpace===``?null:I.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=w(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=je(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=ee(o.internalFormat,g,_,o.colorSpace),y=o.isVideoTexture!==!0,b=u.__version===void 0||c===!0,x=l.dataReady,S=te(o,h);ve(e.TEXTURE_CUBE_MAP,o);let C;if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=o.mipmaps,y&&b){C.length>0&&S++;let t=Me(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}T(o)&&E(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function A(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=ee(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ke(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Oe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function Se(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=O(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=Oe(n);ke(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=ee(o.internalFormat,c,l,o.colorSpace),d=Oe(n);r&&ke(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):ke(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ce(t,i){if(i&&i.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=r.get(i.depthTexture);a.__renderTarget=i,a.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),de(i.depthTexture,0);let o=a.__webglTexture,c=Oe(i);if(i.depthTexture.format===1026)ke(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0);else if(i.depthTexture.format===1027)ke(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function we(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);Ce(i.__webglFramebuffer,t)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),Se(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),Se(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function j(t,n,i){let a=r.get(t);n!==void 0&&A(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&we(t)}function Te(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,ne);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ke(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=ee(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=Oe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),Se(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ve(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)A(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else A(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);T(i)&&E(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a);n.bindTexture(e.TEXTURE_2D,o.__webglTexture),ve(e.TEXTURE_2D,a),A(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,e.TEXTURE_2D,0),T(a)&&E(e.TEXTURE_2D)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ve(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)A(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else A(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);T(i)&&E(r),n.unbindTexture()}t.depthBuffer&&we(t)}function M(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(T(a)){let t=D(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),E(t),n.unbindTexture()}}}let N=[],Ee=[];function De(t){if(t.samples>0){if(ke(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(N.length=0,Ee.length=0,N.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(N.push(l),Ee.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Ee)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,N))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Oe(e){return Math.min(i.maxSamples,e.samples)}function ke(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Ae(e){let t=o.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function je(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(I.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function Me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=le,this.resetTextureUnits=ce,this.setTexture2D=de,this.setTexture2DArray=fe,this.setTexture3D=pe,this.setTextureCube=me,this.rebindTextures=j,this.setupRenderTarget=Te,this.updateRenderTargetMipmap=M,this.updateMultisampleRenderTarget=De,this.setupDepthRenderbuffer=we,this.setupFrameBufferTexture=A,this.useMultisampledRTT=ke}function us(e,t){function n(n,r=``){let i,a=I.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1024)return e.LUMINANCE;if(n===1025)return e.LUMINANCE_ALPHA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36492)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var ds=class extends Qr{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},fs=class extends Hn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ps={type:`move`},ms=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fs,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fs,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fs,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ps)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new fs;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},hs=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,gs=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,_s=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let r=new Pt,i=e.properties.get(r);i.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new qr({vertexShader:hs,fragmentShader:gs,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ir(new pi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},vs=class extends nt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=new _s,h=t.getContextAttributes(),g=null,_=null,y=[],b=[],x=new P,S=null,w=new Qr;w.viewport=new L;let T=new Qr;T.viewport=new L;let E=[w,T],D=new ds,O=null,te=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=y[e];return t===void 0&&(t=new ms,y[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=y[e];return t===void 0&&(t=new ms,y[e]=t),t.getGripSpace()},this.getHand=function(e){let t=y[e];return t===void 0&&(t=new ms,y[e]=t),t.getHandSpace()};function k(e){let t=b.indexOf(e.inputSource);if(t===-1)return;let n=y[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function re(){r.removeEventListener(`select`,k),r.removeEventListener(`selectstart`,k),r.removeEventListener(`selectend`,k),r.removeEventListener(`squeeze`,k),r.removeEventListener(`squeezestart`,k),r.removeEventListener(`squeezeend`,k),r.removeEventListener(`end`,re),r.removeEventListener(`inputsourceschange`,ie);for(let e=0;e<y.length;e++){let t=b[e];t!==null&&(b[e]=null,y[e].disconnect(t))}O=null,te=null,m.reset(),e.setRenderTarget(g),f=null,d=null,u=null,r=null,_=null,me.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(x.width,x.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(g=e.getRenderTarget(),r.addEventListener(`select`,k),r.addEventListener(`selectstart`,k),r.addEventListener(`selectend`,k),r.addEventListener(`squeeze`,k),r.addEventListener(`squeezestart`,k),r.addEventListener(`squeezeend`,k),r.addEventListener(`end`,re),r.addEventListener(`inputsourceschange`,ie),h.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(x),r.renderState.layers===void 0){let n={antialias:h.antialias,alpha:!0,depth:h.depth,stencil:h.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new It(f.framebufferWidth,f.framebufferHeight,{format:ne,type:v,colorSpace:e.outputColorSpace,stencilBuffer:h.stencil})}else{let n=null,a=null,o=null;h.depth&&(o=h.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=h.stencil?oe:ae,a=h.stencil?ee:C);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=new XRWebGLBinding(r,t),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new It(d.textureWidth,d.textureHeight,{format:ne,type:v,depthTexture:new Qi(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:h.stencil,colorSpace:e.outputColorSpace,samples:h.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),me.setContext(r),me.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ie(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=b.indexOf(n);r>=0&&(b[r]=null,y[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=b.indexOf(n);if(r===-1){for(let e=0;e<y.length;e++)if(e>=b.length){b.push(n),r=e;break}else if(b[e]===null){b[e]=n,r=e;break}if(r===-1)break}let i=y[r];i&&i.connect(n)}}let se=new R,ce=new R;function le(e,t,n){se.setFromMatrixPosition(t.matrixWorld),ce.setFromMatrixPosition(n.matrixWorld);let r=se.distanceTo(ce),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function ue(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;m.texture!==null&&(m.depthNear>0&&(t=m.depthNear),m.depthFar>0&&(n=m.depthFar)),D.near=T.near=w.near=t,D.far=T.far=w.far=n,(O!==D.near||te!==D.far)&&(r.updateRenderState({depthNear:D.near,depthFar:D.far}),O=D.near,te=D.far),w.layers.mask=e.layers.mask|2,T.layers.mask=e.layers.mask|4,D.layers.mask=w.layers.mask|T.layers.mask;let i=e.parent,a=D.cameras;ue(D,i);for(let e=0;e<a.length;e++)ue(a[e],i);a.length===2?le(D,w,T):D.projectionMatrix.copy(w.projectionMatrix),de(e,D,i)};function de(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=at*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)};let fe=null;function pe(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(_,f.framebuffer),e.setRenderTarget(_));let n=!1;t.length!==D.cameras.length&&(D.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(f!==null)a=f.getViewport(i);else{let t=u.getViewSubImage(d,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(_,t.colorTexture,d.ignoreDepthValues?void 0:t.depthStencilTexture),e.setRenderTarget(_))}let o=E[r];o===void 0&&(o=new Qr,o.layers.enable(r),o.viewport=new L,E[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(D.matrix.copy(o.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),n===!0&&D.cameras.push(o)}let i=r.enabledFeatures;if(i&&i.includes(`depth-sensing`)){let n=u.getDepthInformation(t[0]);n&&n.isValid&&n.texture&&m.init(e,n,r.renderState)}}for(let e=0;e<y.length;e++){let t=b[e],n=y[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}fe&&fe(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let me=new di;me.setAnimationLoop(pe),this.setAnimationLoop=function(e){fe=e},this.dispose=function(){}}},ys=new Tn,bs=new z;function xs(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Ur(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isMeshBasicMaterial||t.isMeshLambertMaterial?a(e,t):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,ys.copy(o),ys.x*=-1,ys.y*=-1,ys.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(ys.y*=-1,ys.z*=-1),e.envMapRotation.value.setFromMatrix4(bs.makeRotationFromEuler(ys)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Ss(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(m(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(p(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=h(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=h(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function g(t){let n=t.target;n.removeEventListener(`dispose`,g);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:_}}var Cs=class{constructor(e={}){let{canvas:t=ht(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);f=n.getContextAttributes().alpha}else f=a;let p=new Uint32Array(4),m=new Int32Array(4),h=null,g=null,y=[],b=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Je,this.toneMapping=0,this.toneMappingExposure=1;let x=this,S=!1,C=0,w=0,E=null,D=-1,ee=null,O=new L,te=new L,k=null,ne=new B(0),re=0,ie=t.width,ae=t.height,oe=1,se=null,ce=null,le=new L(0,0,ie,ae),ue=new L(0,0,ie,ae),de=!1,fe=new ui,pe=!1,me=!1,he=new z,ge=new z,_e=new R,ve=new L,ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},be=!1;function xe(){return E===null?oe:1}let A=n;function Se(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r170`),t.addEventListener(`webglcontextlost`,Ke,!1),t.addEventListener(`webglcontextrestored`,qe,!1),t.addEventListener(`webglcontextcreationerror`,Xe,!1),A===null){let t=`webgl2`;if(A=Se(t,e),A===null)throw Se(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let Ce,we,j,Te,M,N,Ee,De,Oe,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve,He,Ue;function We(){Ce=new Ki(A),Ce.init(),Ve=new us(A,Ce),we=new xi(A,Ce,e,Ve),j=new os(A,Ce),we.reverseDepthBuffer&&d&&j.buffers.depth.setReversed(!0),Te=new Yi(A),M=new Ho,N=new ls(A,Ce,j,M,we,Ve,Te),Ee=new Ci(x),De=new Gi(x),Oe=new fi(A),He=new yi(A,Oe),ke=new qi(A,Oe,Te,He),Ae=new Zi(A,ke,Oe,Te),Re=new Xi(A,we,N),Fe=new Si(M),je=new Vo(x,Ee,De,Ce,we,He,Fe),Me=new xs(x,M),Ne=new Ko,Pe=new $o(Ce),Le=new vi(x,Ee,De,j,Ae,f,s),Ie=new is(x,Ae,we),Ue=new Ss(A,Te,we,j),ze=new bi(A,Ce,Te),Be=new Ji(A,Ce,Te),Te.programs=je.programs,x.capabilities=we,x.extensions=Ce,x.properties=M,x.renderLists=Ne,x.shadowMap=Ie,x.state=j,x.info=Te}We();let Ge=new vs(x,A);this.xr=Ge,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){let e=Ce.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ce.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return oe},this.setPixelRatio=function(e){e!==void 0&&(oe=e,this.setSize(ie,ae,!1))},this.getSize=function(e){return e.set(ie,ae)},this.setSize=function(e,n,r=!0){Ge.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(ie=e,ae=n,t.width=Math.floor(e*oe),t.height=Math.floor(n*oe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ie*oe,ae*oe).floor()},this.setDrawingBufferSize=function(e,n,r){ie=e,ae=n,oe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(O)},this.getViewport=function(e){return e.copy(le)},this.setViewport=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),j.viewport(O.copy(le).multiplyScalar(oe).round())},this.getScissor=function(e){return e.copy(ue)},this.setScissor=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),j.scissor(te.copy(ue).multiplyScalar(oe).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(e){j.setScissorTest(de=e)},this.setOpaqueSort=function(e){se=e},this.setTransparentSort=function(e){ce=e},this.getClearColor=function(e){return e.copy(Le.getClearColor())},this.setClearColor=function(){Le.setClearColor.apply(Le,arguments)},this.getClearAlpha=function(){return Le.getClearAlpha()},this.setClearAlpha=function(){Le.setClearAlpha.apply(Le,arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(E!==null){let t=E.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=E.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=Le.getClearColor(),r=Le.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(p[0]=i,p[1]=a,p[2]=o,p[3]=r,A.clearBufferuiv(A.COLOR,0,p)):(m[0]=i,m[1]=a,m[2]=o,m[3]=r,A.clearBufferiv(A.COLOR,0,m))}else r|=A.COLOR_BUFFER_BIT}t&&(r|=A.DEPTH_BUFFER_BIT),n&&(r|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),A.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Ke,!1),t.removeEventListener(`webglcontextrestored`,qe,!1),t.removeEventListener(`webglcontextcreationerror`,Xe,!1),Ne.dispose(),Pe.dispose(),M.dispose(),Ee.dispose(),De.dispose(),Ae.dispose(),He.dispose(),Ue.dispose(),je.dispose(),Ge.dispose(),Ge.removeEventListener(`sessionstart`,rt),Ge.removeEventListener(`sessionend`,it),at.stop()};function Ke(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),S=!0}function qe(){console.log(`THREE.WebGLRenderer: Context Restored.`),S=!1;let e=Te.autoReset,t=Ie.enabled,n=Ie.autoUpdate,r=Ie.needsUpdate,i=Ie.type;We(),Te.autoReset=e,Ie.enabled=t,Ie.autoUpdate=n,Ie.needsUpdate=r,Ie.type=i}function Xe(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ze(e){let t=e.target;t.removeEventListener(`dispose`,Ze),Qe(t)}function Qe(e){$e(e),M.remove(e)}function $e(e){let t=M.get(e).programs;t!==void 0&&(t.forEach(function(e){je.releaseProgram(e)}),e.isShaderMaterial&&je.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ye);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=ft(e,t,n,r,i);j.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=ke.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;He.setup(i,r,s,n,c);let h,g=ze;if(c!==null&&(h=Oe.get(c),g=Be,g.setIndex(h)),i.isMesh)r.wireframe===!0?(j.setLineWidth(r.wireframeLinewidth*xe()),g.setMode(A.LINES)):g.setMode(A.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),j.setLineWidth(e*xe()),i.isLineSegments?g.setMode(A.LINES):i.isLineLoop?g.setMode(A.LINE_LOOP):g.setMode(A.LINE_STRIP)}else i.isPoints?g.setMode(A.POINTS):i.isSprite&&g.setMode(A.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(Ce.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Oe.get(c).bytesPerElement:1,o=M.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(A,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function et(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,dt(e,t,n),e.side=0,e.needsUpdate=!0,dt(e,t,n),e.side=2):dt(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),g=Pe.get(n),g.init(t),b.push(g),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),g.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];et(a,n,e),r.add(a)}else et(t,n,e),r.add(t)}}),b.pop(),g=null,r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){M.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ce.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let tt=null;function nt(e){tt&&tt(e)}function rt(){at.stop()}function it(){at.start()}let at=new di;at.setAnimationLoop(nt),typeof self<`u`&&at.setContext(self),this.setAnimationLoop=function(e){tt=e,Ge.setAnimationLoop(e),e===null?at.stop():at.start()},Ge.addEventListener(`sessionstart`,rt),Ge.addEventListener(`sessionend`,it),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(S===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ge.enabled===!0&&Ge.isPresenting===!0&&(Ge.cameraAutoUpdate===!0&&Ge.updateCamera(t),t=Ge.getCamera()),e.isScene===!0&&e.onBeforeRender(x,e,t,E),g=Pe.get(e,b.length),g.init(t),b.push(g),ge.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),fe.setFromProjectionMatrix(ge),me=this.localClippingEnabled,pe=Fe.init(this.clippingPlanes,me),h=Ne.get(e,y.length),h.init(),y.push(h),Ge.enabled===!0&&Ge.isPresenting===!0){let e=x.xr.getDepthSensingMesh();e!==null&&ot(e,t,-1/0,x.sortObjects)}ot(e,t,0,x.sortObjects),h.finish(),x.sortObjects===!0&&h.sort(se,ce),be=Ge.enabled===!1||Ge.isPresenting===!1||Ge.hasDepthSensing()===!1,be&&Le.addToRenderList(h,e),this.info.render.frame++,pe===!0&&Fe.beginShadows();let n=g.state.shadowsArray;Ie.render(n,e,t),pe===!0&&Fe.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=h.opaque,i=h.transmissive;if(g.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++){let a=n[t];ct(r,i,e,a)}be&&Le.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];st(h,e,r,r.viewport)}}else i.length>0&&ct(r,i,e,t),be&&Le.render(e),st(h,e,t);E!==null&&(N.updateMultisampleRenderTarget(E),N.updateRenderTargetMipmap(E)),e.isScene===!0&&e.onAfterRender(x,e,t),He.resetDefaultState(),D=-1,ee=null,b.pop(),b.length>0?(g=b[b.length-1],pe===!0&&Fe.setGlobalState(x.clippingPlanes,g.state.camera)):g=null,y.pop(),h=y.length>0?y[y.length-1]:null};function ot(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)g.pushLight(e),e.castShadow&&g.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||fe.intersectsSprite(e)){r&&ve.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ge);let t=Ae.update(e),i=e.material;i.visible&&h.push(e,t,i,n,ve.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||fe.intersectsObject(e))){let t=Ae.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),ve.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ve.copy(e.boundingSphere.center)),ve.applyMatrix4(e.matrixWorld).applyMatrix4(ge)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&h.push(e,t,s,n,ve.z,o)}}else i.visible&&h.push(e,t,i,n,ve.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)ot(i[e],t,n,r)}function st(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;g.setupLightsView(n),pe===!0&&Fe.setGlobalState(x.clippingPlanes,n),r&&j.viewport(O.copy(r)),i.length>0&&lt(i,t,n),a.length>0&&lt(a,t,n),o.length>0&&lt(o,t,n),j.buffers.depth.setTest(!0),j.buffers.depth.setMask(!0),j.buffers.color.setMask(!0),j.setPolygonOffset(!1)}function ct(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[r.id]===void 0&&(g.state.transmissionRenderTarget[r.id]=new It(1,1,{generateMipmaps:!0,type:Ce.has(`EXT_color_buffer_half_float`)||Ce.has(`EXT_color_buffer_float`)?T:v,minFilter:_,samples:4,stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:I.workingColorSpace}));let a=g.state.transmissionRenderTarget[r.id],o=r.viewport||O;a.setSize(o.z,o.w);let s=x.getRenderTarget();x.setRenderTarget(a),x.getClearColor(ne),re=x.getClearAlpha(),re<1&&x.setClearColor(16777215,.5),x.clear(),be&&Le.render(n);let c=x.toneMapping;x.toneMapping=0;let l=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),g.setupLightsView(r),pe===!0&&Fe.setGlobalState(x.clippingPlanes,r),lt(e,n,r),N.updateMultisampleRenderTarget(a),N.updateRenderTargetMipmap(a),Ce.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,ut(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(N.updateMultisampleRenderTarget(a),N.updateRenderTargetMipmap(a))}x.setRenderTarget(s),x.setClearColor(ne,re),l!==void 0&&(r.viewport=l),x.toneMapping=c}function lt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=r===null?a.material:r,l=a.group;o.layers.test(n.layers)&&ut(o,t,n,s,c,l)}}function ut(e,t,n,r,i,a){e.onBeforeRender(x,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(x,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,x.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,x.renderBufferDirect(n,t,r,i,e,a),i.side=2):x.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(x,t,n,r,i,a)}function dt(e,t,n){t.isScene!==!0&&(t=ye);let r=M.get(e),i=g.state.lights,a=g.state.shadowsArray,o=i.state.version,s=je.getParameters(e,i.state,a,t,n),c=je.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?De:Ee).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Ze),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return F(e,s),u}else s.uniforms=je.getUniforms(e),e.onBeforeCompile(s,x),u=je.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=Fe.uniform),F(e,s),r.needsLights=mt(e),r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function P(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=ao.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function F(e,t){let n=M.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ft(e,t,n,r,i){t.isScene!==!0&&(t=ye),N.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=E===null?x.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:Ye,c=(r.isMeshStandardMaterial?De:Ee).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(m=x.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=h===void 0?0:h.length,v=M.get(r),y=g.state.lights;if(pe===!0&&(me===!0||e!==ee)){let t=e===ee&&r.id===D;Fe.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Fe.numPlanes||v.numIntersection!==Fe.numIntersection)?b=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==_&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;b===!0&&(S=dt(r,t,i));let C=!1,w=!1,T=!1,O=S.getUniforms(),te=v.uniforms;if(j.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==D&&(D=r.id,w=!0),C||ee!==e){j.buffers.depth.getReversed()?(he.copy(e.projectionMatrix),yt(he),bt(he),O.setValue(A,`projectionMatrix`,he)):O.setValue(A,`projectionMatrix`,e.projectionMatrix),O.setValue(A,`viewMatrix`,e.matrixWorldInverse);let t=O.map.cameraPosition;t!==void 0&&t.setValue(A,_e.setFromMatrixPosition(e.matrixWorld)),we.logarithmicDepthBuffer&&O.setValue(A,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&O.setValue(A,`isOrthographic`,e.isOrthographicCamera===!0),ee!==e&&(ee=e,w=!0,T=!0)}if(i.isSkinnedMesh){O.setOptional(A,i,`bindMatrix`),O.setOptional(A,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),O.setValue(A,`boneTexture`,e.boneTexture,N))}i.isBatchedMesh&&(O.setOptional(A,i,`batchingTexture`),O.setValue(A,`batchingTexture`,i._matricesTexture,N),O.setOptional(A,i,`batchingIdTexture`),O.setValue(A,`batchingIdTexture`,i._indirectTexture,N),O.setOptional(A,i,`batchingColorTexture`),i._colorsTexture!==null&&O.setValue(A,`batchingColorTexture`,i._colorsTexture,N));let k=n.morphAttributes;if((k.position!==void 0||k.normal!==void 0||k.color!==void 0)&&Re.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,O.setValue(A,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(te.envMap.value=c,te.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(te.envMapIntensity.value=t.environmentIntensity),w&&(O.setValue(A,`toneMappingExposure`,x.toneMappingExposure),v.needsLights&&pt(te,T),a&&r.fog===!0&&Me.refreshFogUniforms(te,a),Me.refreshMaterialUniforms(te,r,oe,ae,g.state.transmissionRenderTarget[e.id]),ao.upload(A,P(v),te,N)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(ao.upload(A,P(v),te,N),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&O.setValue(A,`center`,i.center),O.setValue(A,`modelViewMatrix`,i.modelViewMatrix),O.setValue(A,`normalMatrix`,i.normalMatrix),O.setValue(A,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Ue.update(n,S),Ue.bind(n,S)}}return S}function pt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function mt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(e,t,n){M.get(e.texture).__webglTexture=t,M.get(e.depthTexture).__webglTexture=n;let r=M.get(e);r.__hasExternalTextures=!0,r.__autoAllocateDepthBuffer=n===void 0,r.__autoAllocateDepthBuffer||Ce.has(`WEBGL_multisampled_render_to_texture`)===!0&&(console.warn(`THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided`),r.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(e,t){let n=M.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){E=e,C=t,w=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=M.get(e);if(s.__useDefaultFramebuffer!==void 0)j.bindFramebuffer(A.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)N.setupRenderTarget(e);else if(s.__hasExternalTextures)N.rebindTextures(e,M.get(e.texture).__webglTexture,M.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&M.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);N.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=M.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&N.useMultisampledRTT(e)===!1?M.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,O.copy(e.viewport),te.copy(e.scissor),k=e.scissorTest}else O.copy(le).multiplyScalar(oe).floor(),te.copy(ue).multiplyScalar(oe).floor(),k=de;if(j.bindFramebuffer(A.FRAMEBUFFER,i)&&r&&j.drawBuffers(e,i),j.viewport(O),j.scissor(te),j.setScissorTest(k),a){let r=M.get(e.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=M.get(e.texture),i=t||0;A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,r.__webglTexture,n||0,i)}D=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let s=M.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){j.bindFramebuffer(A.FRAMEBUFFER,s);try{let o=e.texture,s=o.format,c=o.type;if(!we.textureFormatReadable(s)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!we.textureTypeReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&A.readPixels(t,n,r,i,Ve.convert(s),Ve.convert(c),a)}finally{let e=E===null?null:M.get(E).__webglFramebuffer;j.bindFramebuffer(A.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let s=M.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){let o=e.texture,c=o.format,l=o.type;if(!we.textureFormatReadable(c))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!we.textureTypeReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){j.bindFramebuffer(A.FRAMEBUFFER,s);let e=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,e),A.bufferData(A.PIXEL_PACK_BUFFER,a.byteLength,A.STREAM_READ),A.readPixels(t,n,r,i,Ve.convert(c),Ve.convert(l),0);let o=E===null?null:M.get(E).__webglFramebuffer;j.bindFramebuffer(A.FRAMEBUFFER,o);let u=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await vt(A,u,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,e),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,a),A.deleteBuffer(e),A.deleteSync(u),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){e.isTexture!==!0&&(_t(`WebGLRenderer: copyFramebufferToTexture function signature has changed.`),t=arguments[0]||null,e=arguments[1]);let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;N.setTexture2D(e,0),A.copyTexSubImage2D(A.TEXTURE_2D,n,0,0,o,s,i,a),j.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0){e.isTexture!==!0&&(_t(`WebGLRenderer: copyTextureToTexture function signature has changed.`),r=arguments[0]||null,e=arguments[1],t=arguments[2],i=arguments[3]||0,n=null);let a,o,s,c,l,u,d,f,p,m=e.isCompressedTexture?e.mipmaps[i]:e.image;n===null?(a=m.width,o=m.height,s=m.depth||1,c=0,l=0,u=0):(a=n.max.x-n.min.x,o=n.max.y-n.min.y,s=n.isBox3?n.max.z-n.min.z:1,c=n.min.x,l=n.min.y,u=n.isBox3?n.min.z:0),r===null?(d=0,f=0,p=0):(d=r.x,f=r.y,p=r.z);let h=Ve.convert(t.format),g=Ve.convert(t.type),_;t.isData3DTexture?(N.setTexture3D(t,0),_=A.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(N.setTexture2DArray(t,0),_=A.TEXTURE_2D_ARRAY):(N.setTexture2D(t,0),_=A.TEXTURE_2D),A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,t.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,t.unpackAlignment);let v=A.getParameter(A.UNPACK_ROW_LENGTH),y=A.getParameter(A.UNPACK_IMAGE_HEIGHT),b=A.getParameter(A.UNPACK_SKIP_PIXELS),x=A.getParameter(A.UNPACK_SKIP_ROWS),S=A.getParameter(A.UNPACK_SKIP_IMAGES);A.pixelStorei(A.UNPACK_ROW_LENGTH,m.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,m.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,c),A.pixelStorei(A.UNPACK_SKIP_ROWS,l),A.pixelStorei(A.UNPACK_SKIP_IMAGES,u);let C=e.isDataArrayTexture||e.isData3DTexture,w=t.isDataArrayTexture||t.isData3DTexture;if(e.isRenderTargetTexture||e.isDepthTexture){let n=M.get(e),r=M.get(t),m=M.get(n.__renderTarget),h=M.get(r.__renderTarget);j.bindFramebuffer(A.READ_FRAMEBUFFER,m.__webglFramebuffer),j.bindFramebuffer(A.DRAW_FRAMEBUFFER,h.__webglFramebuffer);for(let n=0;n<s;n++)C&&A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,M.get(e).__webglTexture,i,u+n),e.isDepthTexture?(w&&A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,M.get(t).__webglTexture,i,p+n),A.blitFramebuffer(c,l,a,o,d,f,a,o,A.DEPTH_BUFFER_BIT,A.NEAREST)):w?A.copyTexSubImage3D(_,i,d,f,p+n,c,l,a,o):A.copyTexSubImage2D(_,i,d,f,p+n,c,l,a,o);j.bindFramebuffer(A.READ_FRAMEBUFFER,null),j.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else w?e.isDataTexture||e.isData3DTexture?A.texSubImage3D(_,i,d,f,p,a,o,s,h,g,m.data):t.isCompressedArrayTexture?A.compressedTexSubImage3D(_,i,d,f,p,a,o,s,h,m.data):A.texSubImage3D(_,i,d,f,p,a,o,s,h,g,m):e.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,i,d,f,a,o,h,g,m.data):e.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,i,d,f,m.width,m.height,h,m.data):A.texSubImage2D(A.TEXTURE_2D,i,d,f,a,o,h,g,m);A.pixelStorei(A.UNPACK_ROW_LENGTH,v),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,y),A.pixelStorei(A.UNPACK_SKIP_PIXELS,b),A.pixelStorei(A.UNPACK_SKIP_ROWS,x),A.pixelStorei(A.UNPACK_SKIP_IMAGES,S),i===0&&t.generateMipmaps&&A.generateMipmap(_),j.unbindTexture()},this.copyTextureToTexture3D=function(e,t,n=null,r=null,i=0){return e.isTexture!==!0&&(_t(`WebGLRenderer: copyTextureToTexture3D function signature has changed.`),n=arguments[0]||null,r=arguments[1]||null,e=arguments[2],t=arguments[3],i=arguments[4]||0),_t(`WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.`),this.copyTextureToTexture(e,t,n,r,i)},this.initRenderTarget=function(e){M.get(e).__webglFramebuffer===void 0&&N.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?N.setTextureCube(e,0):e.isData3DTexture?N.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?N.setTexture2DArray(e,0):N.setTexture2D(e,0),j.unbindTexture()},this.resetState=function(){C=0,w=0,E=null,j.reset(),He.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return tt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=I._getDrawingBufferColorSpace(e),t.unpackColorSpace=I._getUnpackColorSpace()}},ws=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new B(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Ts=class extends Hn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Tn,this.environmentIntensity=1,this.environmentRotation=new Tn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Es=class extends Pt{constructor(e=null,t=1,n=1,r,i,a,o,s,c=f,l=f,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ds=class extends pr{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Os=new z,ks=new z,As=[],js=new Ht,Ms=new z,Ns=new Ir,Ps=new sn,Fs=class extends Ir{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ds(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ms)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ht),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Os),js.copy(e.boundingBox).applyMatrix4(Os),this.boundingBox.union(js)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new sn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Os),Ps.copy(e.boundingSphere).applyMatrix4(Os),this.boundingSphere.union(Ps)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Ns.geometry=this.geometry,Ns.material=this.material,Ns.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ps.copy(this.boundingSphere),Ps.applyMatrix4(n),e.ray.intersectsSphere(Ps)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Os),ks.multiplyMatrices(n,Os),Ns.matrixWorld=ks,Ns.raycast(e,As);for(let e=0,n=As.length;e<n;e++){let n=As[e];n.instanceId=i,n.object=this,t.push(n)}As.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ds(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Es(new Float32Array(r*this.count),r,this.count,se,w));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;i[s]=o,i.set(n,s+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:`dispose`}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}},Is=class extends Pt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ls=class e extends wr{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new gr(u,3)),this.setAttribute(`normal`,new gr(d,3)),this.setAttribute(`uv`,new gr(f,2));function _(){let a=new R,_=new R,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new P,m=new R,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Rs={triangulate:function(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=zs(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l,u,d,f,p;if(r&&(a=Ks(e,t,a,n)),e.length>80*n){s=l=e[0],c=u=e[1];for(let t=n;t<i;t+=n)d=e[t],f=e[t+1],d<s&&(s=d),f<c&&(c=f),d>l&&(l=d),f>u&&(u=f);p=Math.max(l-s,u-c),p=p===0?0:32767/p}return Vs(a,o,n,s,c,p,0),o}};function zs(e,t,n,r,i){let a,o;if(i===hc(e,t,n,r)>0)for(a=t;a<n;a+=r)o=fc(a,e[a],e[a+1],o);else for(a=n-r;a>=t;a-=r)o=fc(a,e[a],e[a+1],o);return o&&ic(o,o.next)&&(pc(o),o=o.next),o}function Bs(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(ic(n,n.next)||rc(n.prev,n,n.next)===0)){if(pc(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function Vs(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Zs(e,r,i,a);let s=e,c,l;for(;e.prev!==e.next;)if(c=e.prev,l=e.next,a?Us(e,r,i,a):Hs(e))t.push(c.i/n|0),t.push(e.i/n|0),t.push(l.i/n|0),pc(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=Ws(Bs(e),t,n),Vs(e,t,n,r,i,a,2)):o===2&&Gs(e,t,n,r,i,a):Vs(Bs(e),t,n,r,i,a,1);break}}function Hs(e){let t=e.prev,n=e,r=e.next;if(rc(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=i<a?i<o?i:o:a<o?a:o,d=s<c?s<l?s:l:c<l?c:l,f=i>a?i>o?i:o:a>o?a:o,p=s>c?s>l?s:l:c>l?c:l,m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&tc(i,s,a,c,o,l,m.x,m.y)&&rc(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Us(e,t,n,r){let i=e.prev,a=e,o=e.next;if(rc(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=s<c?s<l?s:l:c<l?c:l,m=u<d?u<f?u:f:d<f?d:f,h=s>c?s>l?s:l:c>l?c:l,g=u>d?u>f?u:f:d>f?d:f,_=$s(p,m,t,n,r),v=$s(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&tc(s,u,c,d,l,f,y.x,y.y)&&rc(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&tc(s,u,c,d,l,f,b.x,b.y)&&rc(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&tc(s,u,c,d,l,f,y.x,y.y)&&rc(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&tc(s,u,c,d,l,f,b.x,b.y)&&rc(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Ws(e,t,n){let r=e;do{let i=r.prev,a=r.next.next;!ic(i,a)&&ac(i,r,r.next,a)&&lc(i,a)&&lc(a,i)&&(t.push(i.i/n|0),t.push(r.i/n|0),t.push(a.i/n|0),pc(r),pc(r.next),r=e=a),r=r.next}while(r!==e);return Bs(r)}function Gs(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&nc(o,e)){let s=dc(o,e);o=Bs(o,o.next),s=Bs(s,s.next),Vs(o,t,n,r,i,a,0),Vs(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function Ks(e,t,n,r){let i=[],a,o,s,c,l;for(a=0,o=t.length;a<o;a++)s=t[a]*r,c=a<o-1?t[a+1]*r:e.length,l=zs(e,s,c,r,!1),l===l.next&&(l.steiner=!0),i.push(ec(l));for(i.sort(qs),a=0;a<i.length;a++)n=Js(i[a],n);return n}function qs(e,t){return e.x-t.x}function Js(e,t){let n=Ys(e,t);if(!n)return t;let r=dc(n,e);return Bs(r,r.next),Bs(n,n.next)}function Ys(e,t){let n=t,r=-1/0,i,a=e.x,o=e.y;do{if(o<=n.y&&o>=n.next.y&&n.next.y!==n.y){let e=n.x+(o-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=a&&e>r&&(r=e,i=n.x<n.next.x?n:n.next,e===a))return i}n=n.next}while(n!==t);if(!i)return null;let s=i,c=i.x,l=i.y,u=1/0,d;n=i;do a>=n.x&&n.x>=c&&a!==n.x&&tc(o<l?a:r,o,c,l,o<l?r:a,o,n.x,n.y)&&(d=Math.abs(o-n.y)/(a-n.x),lc(n,e)&&(d<u||d===u&&(n.x>i.x||n.x===i.x&&Xs(i,n)))&&(i=n,u=d)),n=n.next;while(n!==s);return i}function Xs(e,t){return rc(e.prev,e,t.prev)<0&&rc(t.next,e,e.next)<0}function Zs(e,t,n,r){let i=e;do i.z===0&&(i.z=$s(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Qs(i)}function Qs(e){let t,n,r,i,a,o,s,c,l=1;do{for(n=e,e=null,a=null,o=0;n;){for(o++,r=n,s=0,t=0;t<l&&(s++,r=r.nextZ,r);t++);for(c=l;s>0||c>0&&r;)s!==0&&(c===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,s--):(i=r,r=r.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;n=r}a.nextZ=null,l*=2}while(o>1);return e}function $s(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function ec(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function tc(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function nc(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!cc(e,t)&&(lc(e,t)&&lc(t,e)&&uc(e,t)&&(rc(e.prev,e,t.prev)||rc(e,t.prev,t))||ic(e,t)&&rc(e.prev,e,e.next)>0&&rc(t.prev,t,t.next)>0)}function rc(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function ic(e,t){return e.x===t.x&&e.y===t.y}function ac(e,t,n,r){let i=sc(rc(e,t,n)),a=sc(rc(e,t,r)),o=sc(rc(n,r,e)),s=sc(rc(n,r,t));return!!(i!==a&&o!==s||i===0&&oc(e,n,t)||a===0&&oc(e,r,t)||o===0&&oc(n,e,r)||s===0&&oc(n,t,r))}function oc(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function sc(e){return e>0?1:e<0?-1:0}function cc(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&ac(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function lc(e,t){return rc(e.prev,e,e.next)<0?rc(e,t,e.next)>=0&&rc(e,e.prev,t)>=0:rc(e,t,e.prev)<0||rc(e,e.next,t)<0}function uc(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function dc(e,t){let n=new mc(e.i,e.x,e.y),r=new mc(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function fc(e,t,n,r){let i=new mc(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function pc(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function mc(e,t,n){this.i=e,this.x=t,this.y=n,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function hc(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var gc=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];_c(e),vc(n,e);let a=e.length;t.forEach(_c);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,vc(n,t[e]);let o=Rs.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function _c(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function vc(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var yc=class e extends wr{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new R,d=new R,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new gr(p,3)),this.setAttribute(`normal`,new gr(m,3)),this.setAttribute(`uv`,new gr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},bc=class extends lr{static get type(){return`MeshStandardMaterial`}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:``},this.color=new B(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new B(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new P(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Tn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},xc=class extends bc{static get type(){return`MeshPhysicalMaterial`}constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new P(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return st(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new B(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new B(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new B(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};function Sc(e,t,n){return!e||!n&&e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Cc(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}var wc=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},Tc=class extends wc{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ue,endingEnd:Ue}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case We:i=e,o=2*t-n;break;case Ge:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case We:a=e,s=2*n-t;break;case Ge:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Ec=class extends wc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Dc=class extends wc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Oc=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Sc(t,this.TimeBufferType),this.values=Sc(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Sc(e.times,Array),values:Sc(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Dc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ec(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Tc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Be:t=this.InterpolantFactoryMethodDiscrete;break;case Ve:t=this.InterpolantFactoryMethodLinear;break;case He:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Be;case this.InterpolantFactoryMethodLinear:return Ve;case this.InterpolantFactoryMethodSmooth:return He}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Cc(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===He,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};Oc.prototype.TimeBufferType=Float32Array,Oc.prototype.ValueBufferType=Float32Array,Oc.prototype.DefaultInterpolation=Ve;var kc=class extends Oc{constructor(e,t,n){super(e,t,n)}};kc.prototype.ValueTypeName=`bool`,kc.prototype.ValueBufferType=Array,kc.prototype.DefaultInterpolation=Be,kc.prototype.InterpolantFactoryMethodLinear=void 0,kc.prototype.InterpolantFactoryMethodSmooth=void 0;var Ac=class extends Oc{};Ac.prototype.ValueTypeName=`color`;var jc=class extends Oc{};jc.prototype.ValueTypeName=`number`;var Mc=class extends wc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)zt.slerpFlat(i,0,a,c-o,a,c,s);return i}},Nc=class extends Oc{InterpolantFactoryMethodLinear(e){return new Mc(this.times,this.values,this.getValueSize(),e)}};Nc.prototype.ValueTypeName=`quaternion`,Nc.prototype.InterpolantFactoryMethodSmooth=void 0;var Pc=class extends Oc{constructor(e,t,n){super(e,t,n)}};Pc.prototype.ValueTypeName=`string`,Pc.prototype.ValueBufferType=Array,Pc.prototype.DefaultInterpolation=Be,Pc.prototype.InterpolantFactoryMethodLinear=void 0,Pc.prototype.InterpolantFactoryMethodSmooth=void 0;var Fc=class extends Oc{};Fc.prototype.ValueTypeName=`vector`;var Ic=class extends Hn{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new B(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Lc=new z,Rc=new R,zc=new R,Bc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new P(512,512),this.map=null,this.mapPass=null,this.matrix=new z,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ui,this._frameExtents=new P(1,1),this._viewportCount=1,this._viewports=[new L(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Rc.setFromMatrixPosition(e.matrixWorld),t.position.copy(Rc),zc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(zc),t.updateMatrixWorld(),Lc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Lc),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Lc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Vc=new z,Hc=new R,Uc=new R,Wc=class extends Bc{constructor(){super(new Qr(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new P(4,2),this._viewportCount=6,this._viewports=[new L(2,1,1,1),new L(0,1,1,1),new L(3,1,1,1),new L(1,1,1,1),new L(3,0,1,1),new L(1,0,1,1)],this._cubeDirections=[new R(1,0,0),new R(-1,0,0),new R(0,0,1),new R(0,0,-1),new R(0,1,0),new R(0,-1,0)],this._cubeUps=[new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,0,1),new R(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,r=this.matrix,i=e.distance||n.far;i!==n.far&&(n.far=i,n.updateProjectionMatrix()),Hc.setFromMatrixPosition(e.matrixWorld),n.position.copy(Hc),Uc.copy(n.position),Uc.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Uc),n.updateMatrixWorld(),r.makeTranslation(-Hc.x,-Hc.y,-Hc.z),Vc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Vc)}},Gc=class extends Ic{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new Wc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Kc=class extends Bc{constructor(){super(new wi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},qc=class extends Ic{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Hn.DEFAULT_UP),this.updateMatrix(),this.target=new Hn,this.shadow=new Kc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Jc=class extends wr{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},Yc=`\\[\\]\\.:\\/`,Xc=RegExp(`[\\[\\]\\.:\\/]`,`g`),Zc=`[^\\[\\]\\.:\\/]`,Qc=`[^`+Yc.replace(`\\.`,``)+`]`,$c=`((?:WC+[\\/:])*)`.replace(`WC`,Zc),el=`(WCOD+)?`.replace(`WCOD`,Qc),tl=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Zc),nl=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Zc),rl=RegExp(`^`+$c+el+tl+nl+`$`),il=[`material`,`materials`,`bones`,`map`],al=class{constructor(e,t,n){let r=n||ol.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ol=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Xc,``)}static parseTrackName(e){let t=rl.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);il.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.needsUpdate===void 0?t.matrixWorldNeedsUpdate!==void 0&&(s=this.Versioning.MatrixWorldNeedsUpdate):s=this.Versioning.NeedsUpdate;let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ol.Composite=al,ol.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ol.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ol.prototype.GetterByBindingType=[ol.prototype._getValue_direct,ol.prototype._getValue_array,ol.prototype._getValue_arrayElement,ol.prototype._getValue_toArray],ol.prototype.SetterByBindingTypeAndVersioning=[[ol.prototype._setValue_direct,ol.prototype._setValue_direct_setNeedsUpdate,ol.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ol.prototype._setValue_array,ol.prototype._setValue_array_setNeedsUpdate,ol.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ol.prototype._setValue_arrayElement,ol.prototype._setValue_arrayElement_setNeedsUpdate,ol.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ol.prototype._setValue_fromArray,ol.prototype._setValue_fromArray_setNeedsUpdate,ol.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`170`}})),typeof window<`u`&&(window.__THREE__?console.warn(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`170`);function sl(e,t,n,r,i,a){return{id:e.slice(e.indexOf(`_`)+1),name:t,note:n,trim:r,tapes:[e],build(t){let n;return(r,o)=>{let s=r>.02;s&&(n??=t.reel(e,i,o,r<1?0:i)),n?.level(s?1-a+a*r:0,o),s||(n?.stop(o),n=void 0)}}}}var cl=(e,t,n)=>Math.min(Math.max((e-t)/(n-t),0),1),ll={jet:{kind:`bed`,id:`jet`,name:`분사 이동`,when:`등에서 불을 뿜는 동안. Shift로 달릴 때 가장 크다`,loud:-28.5,seconds:2.4,rehearse:e=>cl(e,0,.35)*(1-cl(e,1.7,2.1)),takes:[sl(`jet_flame`,`타오르는 불길`,`공장 보일러의 가스 불길을 가까이서 녹음했다. 고르게 뿜는다`,.32,.5,1),sl(`jet_liner`,`여객기`,`나는 비행기 안에서 녹음한 진짜 제트 소리. 가장 낮다`,1.45,.5,1),sl(`jet_engine`,`트럭 배기구`,`큰 트럭의 배기구에 대고 녹음했다. 엔진이 우웅 돈다`,.45,.5,1),{id:`stream`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:.73,build(e){let t=e.knob(),n=e.filter(`band`,420,.5);e.loop(`white`).connect(n).connect(t);let r=e.knob();return e.loop(`brown`).connect(e.filter(`low`,170)).connect(r),(e,i)=>{t.gain.setTargetAtTime(e*.07,i,.05),r.gain.setTargetAtTime(e*.11,i,.05),n.frequency.setTargetAtTime(320+e*420,i,.08)}}}]},charge:{kind:`bed`,id:`charge`,name:`힘 모으기`,when:`오른쪽 버튼을 누르고 있는 동안`,loud:-23.5,seconds:1.8,rehearse:e=>e<1.35?cl(e,0,.7):0,takes:[sl(`charge_rev`,`치솟는 엔진`,`큰 트럭이 가속 페달을 밟는다. 누르고 있으면 점점 올라간다`,.92,2.1,.5),sl(`charge_spell`,`모이는 번개`,`전기가 지직거리며 부풀어 오른다. 다 모일 때쯤 가장 크다`,.26,.45,.5),sl(`charge_static`,`전자기 잡음`,`전자기 잡음이 거칠게 끓는다`,.8,.8,.5),{id:`saw`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:.72,build(e){let t=e.knob(),n=e.filter(`low`,300);n.connect(t);let r=[55,55.6,110.3].map(t=>{let r=e.drone(`sawtooth`,t);return r.connect(n),{o:r,f:t}});return(e,i)=>{t.gain.setTargetAtTime(e*.09,i,.04),n.frequency.setTargetAtTime(160+e*e*2600,i,.04);for(let{o:t,f:n}of r)t.frequency.setTargetAtTime(n*(1+e),i,.05)}}}]},wind:{kind:`bed`,id:`wind`,name:`공터의 공기`,when:`싸우는 내내 뒤에 깔리는 소리`,loud:-34.5,seconds:5,rehearse:()=>1,takes:[{id:`gust`,name:`바람`,note:`지금 쓰는 소리. 천천히 일렁이는 바람`,trim:.73,build(e){let t=e.knob(),n=e.filter(`band`,240,.6);return e.drone(`sine`,.09).connect(e.knob(n.frequency,120)),e.loop(`brown`).connect(n).connect(t),(e,n)=>{t.gain.setTargetAtTime(e*.09,n,.9)}}},{id:`city`,name:`먼 도시`,note:`건너편 불빛에서 넘어오는 낮은 웅웅거림`,trim:.28,build(e){let t=e.knob(),n=e.filter(`low`,190,.7);e.loop(`brown`,.7).connect(n).connect(e.knob(t,.5)),e.drone(`sine`,.05).connect(e.knob(n.frequency,50));let r=e.filter(`low`,240,.8);for(let t of[60,60.3,120.2])e.drone(`triangle`,t).connect(r);return r.connect(e.knob(t,.5)),(e,n)=>{t.gain.setTargetAtTime(e*.13,n,.9)}}},{id:`wires`,name:`우는 전선`,note:`머리 위 전선이 바람에 가늘게 운다. 가장 쓸쓸하다`,trim:.68,build(e){let t=e.knob();for(let[n,r,i,a]of[[311,.11,26,1],[466,.07,34,.7],[698,.13,40,.35]]){let o=e.filter(`band`,n,22);e.drone(`sine`,r).connect(e.knob(o.frequency,i)),e.loop(`white`,.8+r).connect(o).connect(e.knob(t,a*9))}let n=e.filter(`band`,230,.6);return e.drone(`sine`,.09).connect(e.knob(n.frequency,90)),e.loop(`brown`).connect(n).connect(e.knob(t,.45)),(e,n)=>{t.gain.setTargetAtTime(e*.1,n,.9)}}},{id:`still`,name:`거의 고요`,note:`바람을 겨우 들릴 만큼만 남긴다. 타격 소리가 가장 또렷하다`,trim:.74,under:10,build(e){let t=e.knob();return e.loop(`brown`,.6).connect(e.filter(`band`,170,.5)).connect(t),(e,n)=>{t.gain.setTargetAtTime(e*.028,n,.9)}}}]}},ul={of:`hit`,big:1.9,heavy:1.2,swell:.4},dl={of:`swing`,heavy:3,swell:.3},fl={of:`step`,heavy:3,swell:1},pl={of:`dash`,heavy:0,swell:0},ml={of:`ready`,heavy:0,swell:0},hl={of:`flash`,heavy:0,swell:0},gl={of:`skid`,heavy:0,swell:1},_l={of:`evade`,heavy:0,swell:0},vl={of:`hurt`,heavy:0,swell:0},yl={of:`tell`,heavy:0,swell:0},bl={of:`collapse`,heavy:0,swell:0},xl={of:`explode`,heavy:0,swell:0},Sl={of:`drop`,big:1.5,heavy:0,swell:0},Cl={of:`mount`,heavy:0,swell:0},wl={of:`gun`,heavy:0,swell:.8},Tl={of:`missile`,heavy:0,swell:.8},El={of:`cannon`,heavy:0,swell:1},Dl={of:`ping`,heavy:0,swell:.7},Ol={of:`blast`,heavy:0,swell:.9},kl={of:`load`,heavy:0,swell:.6},Al={of:`empty`,heavy:0,swell:0},jl={of:`rush`,heavy:0,swell:0},Ml={of:`leap`,heavy:0,swell:.8},Nl={of:`land`,heavy:0,swell:1},Pl={of:`alert`,heavy:0,swell:0},Fl={of:`repair`,heavy:0,swell:0};function Il(e,t,n,r,{of:i,big:a,heavy:o,swell:s}){let c=`${i}_${e}`,l=`${c}_big`;return{id:e,name:t,note:n,trim:r,tapes:a===void 0?[c]:[c,l],play(e,t){let n=Math.min(t,2.6);e.tape(0,a!==void 0&&n>=a?[l,c]:[c,l],{rate:2**(o*(1-n)/12),peak:1-s+s*n,wet:.2})}}}function U(e,t,n,r,{of:i,swell:a}){let o=`${i}_${e}`;return{id:e,name:t,note:n,trim:r,tapes:[o],play(e,t){e.tape(0,[o],{rate:1,steady:!0,peak:1-a+a*Math.min(t,2.6),wet:0})}}}function Ll(e,t,n,r,i,{swell:a}){return{id:`spare`,name:t,note:n,trim:r,tapes:[e],play(t,n){t.tape(0,[e],{rate:i,peak:1-a+a*Math.min(n,2.6),wet:.2})}}}var Rl={kind:`shot`,id:`swing`,name:`휘두르기`,when:`여명이나 적이 무기를 휘두를 때`,loud:-24,power:1,takes:[U(`blade`,`큰 칼`,`크고 무거운 칼이 휙 지나간다. 짧다`,.52,dl),U(`gust`,`몰아치는 바람`,`바람이 확 몰렸다가 길게 빠진다`,.33,dl),Il(`mass`,`지난번 소리`,`녹음을 겹쳐 만든 것. 비교하려고 남겼다`,.46,dl)]},zl={kind:`shot`,id:`hit`,name:`베기가 맞을 때`,when:`여명의 칼이 적의 장갑에 박힐 때`,loud:-15.6,power:1.5,takes:[U(`robot`,`로봇 쇳덩이`,`데몰리셔의 쇳덩이 타격음. 낮은 울림보다 쇠 부딪는 소리가 앞선다`,.39,ul),U(`slash`,`베고 박히는 칼`,`큰 칼이 베고 들어가 박힌다. 짧고 날카롭다`,.6,ul),U(`scifi`,`육중한 한 방`,`낮게 울리는 큰 충격. 가장 무겁고 길다`,.47,ul),Il(`fist`,`지난번 소리`,`녹음을 겹쳐 만든 것. 비교하려고 남겼다`,1,ul)]};function Bl(e,t){let n=Math.min(t,2.6);e.hiss(0,{pass:`high`,sweep:[2400,900],attack:.001,decay:.03,peak:.5,wet:.2}),e.drop(0,170,38-n*3,.09,.34+n*.17,.85+n*.12,{dirt:!0}),e.drop(.012,84,27,.2,.5+n*.24,.75),e.hiss(0,{of:`brown`,pass:`low`,sweep:[1500+n*700,110],q:.6,decay:.24+n*.12,peak:.9,dirt:!0}),e.hiss(0,{pass:`band`,sweep:[900,260],q:.9,decay:.16+n*.07,peak:.5,dirt:!0,wet:.6}),e.strike(.004,n>1?`slab`:`panel`,{rate:.82-n*.08,peak:.3+n*.09}),e.strike(.02,`lid`,{rate:1.12,peak:.16});for(let t=0;t<3+n*3;t++)e.strike(.25+e.random()*.8,t%2?`lid`:`sheet`,{rate:2.2+e.random()*2.4,peak:.02+e.random()*.035})}var Vl={swing:Rl,hit:zl,ready:{kind:`shot`,id:`ready`,name:`힘이 다 모였을 때`,when:`모아 베기를 놓아도 된다는 신호`,loud:-26,power:1,takes:[U(`cock`,`중화기 장전`,`무거운 노리쇠가 철컥 물리고 한 번 더 걸린다`,.3,ml),U(`reload`,`에너지 장전`,`철컥 끼운 뒤 전기가 차오르며 끝난다`,.23,ml),U(`sheath`,`칼 뽑는 소리`,`큰 칼이 칼집을 스치며 나온다. 가장 짧고 날카롭다`,.32,ml),{id:`bell`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:.62,play(e){e.tone(0,{wave:`triangle`,pitch:[880],decay:.5,peak:.09,wet:1}),e.tone(.06,{wave:`triangle`,pitch:[1760],decay:.7,peak:.06,wet:1}),e.drop(0,96,48,.12,.3,.45)}}]},flash:{kind:`shot`,id:`flash`,name:`모아 베기`,when:`모은 힘으로 스쳐 지나가며 벨 때`,loud:-25,power:1,takes:[U(`slash`,`베고 박히는 칼`,`큰 칼이 베고 들어가 박힌다. 가장 짧다`,.247,hl),U(`beam`,`로봇 에너지포`,`로봇이 쏘는 에너지 무기. 낮게 터지고 길게 끌린다`,.174,hl),U(`cannon`,`중화기 발사`,`굵은 포를 한 발 쏜다. 굵은 저음이 앞선다`,.186,hl),{id:`streak`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:.315,play(e){e.hiss(0,{pass:`high`,sweep:[1800,6500],q:.9,attack:.012,decay:.22,peak:.42,wet:1}),e.hiss(0,{pass:`band`,sweep:[300,2600],q:1.2,attack:.05,decay:.2,peak:.6,dirt:!0,wet:.7}),e.drop(0,140,40,.12,.3,.8),e.strike(.13,`lid`,{rate:3.4,peak:.09,wet:1})}}]},tear:{kind:`shot`,id:`tear`,name:`장갑이 뜯길 때`,when:`적의 장갑판이 떨어져 나갈 때`,loud:-20,power:1,takes:[{id:`sheet`,name:`찢기는 철판`,note:`지금 쓰는 소리. 짧게 찢기고 두 번 울린다`,trim:.88,play(e){e.hiss(0,{pass:`band`,sweep:[1800,420],q:3.2,attack:.02,decay:.5,peak:.5,dirt:!0,wet:.7}),e.strike(.02,`panel`,{rate:.55,peak:.34}),e.strike(.14,`lid`,{rate:.7,peak:.24})}},{id:`bolts`,name:`튕기는 볼트`,note:`볼트가 타다닥 끊어지고 판이 빠진다. 조각이 많이 튄다`,trim:.27,play(e){for(let[t,n]of[0,.045,.08].entries())e.strike(n,`anvil`,{rate:1.05+t*.36,decay:.2,peak:.6,dirt:!0,wet:.5}),e.hiss(n,{pass:`high`,sweep:[3e3,1600],attack:8e-4,decay:.022,peak:.5,wet:.3}),e.drop(n,190,90,.03,.08,.5,{dirt:!0});e.drop(.115,130,42,.09,.32,.8,{dirt:!0}),e.strike(.115,`panel`,{rate:.8,decay:1.1,peak:.5}),e.strike(.16,`scrap`,{rate:.95,decay:1.4,peak:.6,wet:.7})}},{id:`groan`,name:`길게 비틀리는 쇠`,note:`뚝 부러진 판이 끼이익 비틀리며 벗겨진다. 가장 아프게 들린다`,trim:.35,play(e){e.strike(0,`scrape`,{rate:.55,rateTo:1.05,attack:.03,decay:.7,peak:1.6,pass:`band`,sweep:[800,2300,1300],q:.7,dirt:!0,wet:.6}),e.tone(0,{wave:`sawtooth`,pitch:[96,148,66],attack:.03,decay:.6,peak:.42,dull:[420,1300,300],shiver:[37,.7],dirt:!0,wet:.4}),e.hiss(0,{pass:`high`,sweep:[2600,1100],attack:.001,decay:.05,peak:.8,wet:.4}),e.drop(0,150,48,.07,.24,.75,{dirt:!0}),e.strike(.004,`sheet`,{rate:.6,decay:1.2,peak:.3,wet:.8})}},{id:`shed`,name:`떨어져 구르는 판`,note:`쿵 떨어진 판이 바닥에서 한 번 더 울린다`,trim:.32,play(e){e.hiss(0,{pass:`band`,sweep:[1500,500],q:.8,attack:.002,decay:.12,peak:.7,dirt:!0,wet:.4}),e.drop(0,122,38,.1,.36,1.1,{dirt:!0}),e.strike(.004,`hull`,{rate:1.3,decay:.9,peak:.6,wet:.6}),e.drop(.42,88,42,.07,.2,.2),e.strike(.42,`slab`,{rate:1.25,decay:1.2,peak:.2,wet:.8}),e.strike(.58,`sheet`,{rate:1.3,decay:.8,peak:.16,wet:.8}),e.strike(.45,`scrap`,{rate:.8,decay:1.1,peak:.34,wet:.7})}}]},step:{kind:`shot`,id:`step`,name:`발소리`,when:`두 기체가 걸을 때. 싸우는 내내 들린다`,loud:-26,power:1.4,takes:[U(`rusty`,`녹슨 로봇`,`데몰리셔의 발소리. 쿵 디디고 관절이 삐걱댄다`,.11,fl),U(`giant`,`거대 로봇`,`바닥이 낮게 울리는 발소리. 더 낮고 조금 길다`,.1,fl),Il(`plate`,`지난번 소리`,`녹음을 겹쳐 만든 것. 비교하려고 남겼다`,.26,fl)]},dash:{kind:`shot`,id:`dash`,name:`회피 분사`,when:`Shift로 한순간 튀어 나갈 때`,loud:-20,power:1,takes:[U(`boom`,`제트 폭음`,`전투 비행체가 음속을 넘는 소리. 가장 길다`,.26,pl),U(`blast`,`공기 대포`,`진짜 공기 대포를 쏜 녹음. 가장 짧고, 쏠 때마다 다르다`,.66,pl),U(`launch`,`유탄 발사`,`유탄 발사기를 쏘는 소리. 셋 가운데 중간 길이다`,.3,pl),Il(`rocket`,`지난번 소리`,`녹음을 겹쳐 만든 것. 비교하려고 남겼다`,.73,pl)]},skid:{kind:`shot`,id:`skid`,name:`긁으며 멈추기`,when:`분사로 달리다 발로 땅을 긁으며 설 때`,loud:-25,power:1,takes:[U(`metal`,`비틀리는 쇠`,`로봇의 쇠가 긁히고 비틀린다. 가장 꽉 찬 소리`,.14,gl),U(`rubble`,`파이는 땅`,`데몰리셔의 잔해 소리. 돌 더미가 와르르 밀린다`,.17,gl),U(`rocks`,`튀는 돌덩이`,`돌이 떨어져 구른다. 툭툭 끊어진다`,.29,gl),{id:`drag`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:.41,play(e,t){let n=Math.min(t,1.4);e.hiss(0,{pass:`band`,sweep:[2300,620],q:4.5,attack:.02,decay:.34+n*.12,peak:.17*n}),e.hiss(0,{of:`brown`,pass:`band`,sweep:[420,110],q:.9,attack:.015,decay:.4,peak:.75*n,dirt:!0,wet:.4}),e.strike(.02,`sheet`,{rate:.62,peak:.06*n,wet:.8}),e.servo(.1,.05*n)}}]},evade:{kind:`shot`,id:`evade`,name:`간파`,when:`맞기 직전에 피해 시간이 느려질 때`,loud:-22.5,power:1,takes:[U(`down`,`꺼지는 동력`,`기계의 힘이 뚝 빠진다. 낮은 울림이 두 번 온다`,.65,_l),U(`surge`,`전기 바람`,`공명하는 전기가 휙 지나간다. 피할 때마다 조금씩 다르다`,.47,_l),U(`rush`,`스치는 바람`,`큰 바람이 코앞을 스치고 멀어진다. 가장 빨리 끝난다`,.27,_l),{id:`inhale`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:.44,play(e){e.hiss(0,{pass:`band`,sweep:[5200,260],q:2.4,attack:.01,decay:.6,peak:.3,wet:1}),e.drop(0,62,31,.5,.95,.7);for(let[t,n]of[[660,0],[990,.05],[1320,.1]])e.tone(n,{wave:`triangle`,pitch:[t],decay:.5,peak:.05,wet:1})}}]},hurt:{kind:`shot`,id:`hurt`,name:`여명이 맞을 때`,when:`적의 공격에 맞았을 때`,loud:-16.5,power:1,takes:[U(`crush`,`묵직한 충돌`,`낮고 짧게 쿵 부딪고 조각이 떨어진다`,.58,vl),U(`metal`,`로봇 쇳덩이`,`데몰리셔의 쇳덩이 타격음. 쇠 부딪는 소리가 앞선다`,.42,vl),U(`blast`,`포탄 폭발`,`박격포탄이 터진다. 가장 길게 남는다`,.35,vl),{id:`crash`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:.38,play(e){Bl(e,1.1),e.hiss(.02,{pass:`band`,sweep:[3200,1200],q:5,attack:.004,decay:.4,peak:.14,wet:.4})}}]},tell:{kind:`shot`,id:`tell`,name:`공격 예고`,when:`적이 곧 때린다는 신호. 듣자마자 피해야 한다`,loud:-20,power:1,takes:[U(`gears`,`거대한 기계`,`거대 기계가 드르륵 움직인다. 가장 낮고 길다`,.297,yl),U(`alien`,`낯선 신호`,`외계 기계가 짧게 두 번 운다. 가장 짧다`,.325,yl),U(`cogs`,`맞물리는 톱니`,`쇠 톱니가 철컥 물리고 한 번 더 걸린다. 가장 높고 또렷하다`,.325,yl),{id:`horn`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:2.5,play(e){for(let t of[92,138.5,185])e.tone(0,{wave:`sawtooth`,pitch:[t,t*1.06],over:.4,attack:.05,decay:.42,peak:.13,dull:[300,812,2200,2200],wet:.7});e.tone(0,{wave:`triangle`,pitch:[2349],decay:.22,peak:.05,wet:1})}}]},slam:{kind:`shot`,id:`slam`,name:`내려찍기`,when:`적의 무기가 땅을 때리거나, 묵언이 하늘에서 떨어질 때`,loud:-14.5,power:1,takes:[{id:`blast`,name:`땅의 폭발`,note:`지금 쓰는 소리. 크게 터지고 자잘하게 부서진다`,trim:.46,play(e){e.drop(0,120,24,.16,1.1,1.15,{dirt:!0}),e.drop(.03,58,21,.4,1.5,.85),e.hiss(0,{of:`brown`,pass:`low`,sweep:[2600,70],q:.4,attack:.003,decay:.95,peak:1.2,dirt:!0,wet:.9}),e.hiss(.04,{pass:`band`,sweep:[700,200],q:.6,attack:.01,decay:.5,peak:.34,wet:.9}),e.strike(.005,`slab`,{rate:.6,peak:.34});for(let t=0;t<9;t++)e.hiss(.18+e.random()*.9,{pass:`band`,sweep:[500+e.random()*1600,300],q:3,decay:.05,peak:.07})}},{id:`sink`,name:`꺼지는 땅`,note:`날카로운 소리 없이 땅이 통째로 내려앉는다. 가장 낮다`,trim:.36,play(e){e.tone(0,{wave:`triangle`,pitch:[150,52],over:.07,attack:.002,decay:.24,peak:.8,dirt:!0,wet:.3}),e.drop(0,88,22,.3,1.5,1.4,{dirt:!0,wet:.5}),e.drop(.05,47,20,.6,1.8,.9,{wet:.4}),e.hiss(0,{of:`brown`,pass:`low`,sweep:[900,220,45],q:.6,attack:.006,decay:1.4,peak:1.5,dirt:!0,wet:1}),e.strike(.12,`gravel`,{rate:.5,decay:1.9,peak:.3,pass:`low`,sweep:[1600,500],wet:.7})}},{id:`crack`,name:`갈라지는 콘크리트`,note:`쩍 갈라지고 돌덩이가 쏟아진다. 바닥의 균열과 어울린다`,trim:.35,play(e){for(let[t,n]of[0,.022,.05,.095,.15].entries())e.hiss(n,{pass:`band`,sweep:[2600-t*340,700],q:.8,attack:8e-4,decay:.05,peak:.95-t*.12,dirt:!0,wet:.5});e.drop(0,140,27,.14,.9,1.2,{dirt:!0}),e.drop(.02,60,22,.35,1.2,.8),e.hiss(0,{of:`brown`,pass:`low`,sweep:[2e3,80],decay:.6,peak:1.1,dirt:!0,wet:.7}),e.strike(.05,`gravel`,{rate:.72,decay:2.2,peak:2.2,wet:.6}),e.strike(.3,`gravel`,{rate:.5,decay:1.8,peak:1.6,wet:.7})}},{id:`pile`,name:`말뚝 박기`,note:`쾅 하는 쇠망치 한 번. 단단하고 짧다`,trim:.47,play(e){e.hiss(0,{pass:`high`,sweep:[3e3,1200],attack:8e-4,decay:.03,peak:.8,wet:.4}),e.strike(0,`anvil`,{rate:.36,decay:1.3,peak:.62,dirt:!0,wet:.7}),e.strike(.003,`slab`,{rate:.72,decay:1.7,peak:.55,wet:.7}),e.drop(0,165,34,.09,.55,1.35,{dirt:!0}),e.drop(.015,70,25,.26,.8,.8),e.hiss(0,{of:`brown`,pass:`low`,sweep:[1500,90],decay:.36,peak:1,dirt:!0,wet:.6})}}]},collapse:{kind:`shot`,id:`collapse`,name:`균형 붕괴`,when:`적의 관절이 풀려 주저앉을 때`,loud:-18,power:1,takes:[U(`mech`,`주저앉는 기계`,`거대 기계가 세 번 힘을 쓰다 뚝 멎는다. 가장 낮고 꽉 찬다`,.37,bl),U(`steam`,`터진 압축 공기`,`데몰리셔의 공기 소리. 높게 뿜고 잦아든다`,.29,bl),U(`rubble`,`무너지는 건물`,`돌과 유리가 한꺼번에 쏟아진다`,.33,bl),{id:`slump`,name:`지난번 소리`,note:`코드로 만든 것. 비교하려고 남겼다`,trim:.62,play(e){e.strike(0,`slab`,{rate:.5,peak:.3}),e.drop(.05,92,24,.3,.9,.8),e.hiss(.04,{pass:`band`,sweep:[3400,700],q:1.4,attack:.03,decay:.75,peak:.2,wet:.6}),e.servo(.02,.16),e.servo(.2,.1)}}]},explode:{kind:`shot`,id:`explode`,name:`적의 폭발`,when:`이겼을 때. 한 판에 한 번 난다`,loud:-10.5,power:1,takes:[U(`drone`,`전투 드론`,`전투 드론이 터진다. 가장 낮고, 2초 가까이 묵직하게 이어진다`,.99,xl),U(`urban`,`시가지 폭발`,`건물 사이에서 한 번에 터지고 넓게 퍼진다. 가장 또렷하다`,.8,xl),U(`broadside`,`함포 일제 사격`,`군함의 대포가 한꺼번에 터진다. 가장 길게 퍼진다`,1.25,xl),{id:`chain`,name:`지난번 소리`,note:`코드로 만든 것. 네 번 터지고 파편이 길게 떨어진다`,trim:.54,play(e){e.hiss(0,{pass:`high`,sweep:[1500,400],q:.5,attack:.001,decay:.09,peak:.8});for(let[t,n]of[[0,1],[.13,.7],[.3,.85],[.62,.5]])e.drop(t,130*n+20,20,.3,1.6*n+.4,1.2*n,{dirt:!0}),e.hiss(t,{of:`brown`,pass:`low`,sweep:[3400*n,50],q:.4,attack:.004,decay:1.9*n+.4,peak:1.5*n,dirt:!0,wet:1});for(let t=0;t<16;t++)e.strike(.5+e.random()*2.4,[`panel`,`sheet`,`lid`][t%3],{rate:.8+e.random()*2.6,peak:.03+e.random()*.07,wet:.9})}}]},drop:{kind:`shot`,id:`drop`,name:`부품이 떨어질 때`,when:`뜯어낸 부품이 땅에 떨어져 빛기둥이 설 때. 특제품과 시제품은 더 크게 울린다`,loud:-23,power:1,takes:[Il(`slab`,`박히는 강판`,`두꺼운 강판이 땅에 박히고 한 번 더 튄다`,.52,Sl),Il(`chain`,`무너지는 쇠사슬`,`쇠사슬 뭉치가 쏟아진다. 조각이 많다`,.52,Sl),Il(`crash`,`처박히는 장갑`,`우그러진 덩어리가 쿵 처박힌다. 가장 무겁다`,.51,Sl)]},mount:{kind:`shot`,id:`mount`,name:`부품을 달 때`,when:`격납고에서 고른 부품이 여명에 붙을 때`,loud:-20,power:1,takes:[Il(`wrench`,`임팩트 렌치`,`철컥 맞물리고 드르륵 볼트를 조인다`,.76,Cl),Il(`latch`,`걸리는 잠금쇠`,`철문이 닫히듯 물리고 잠금쇠가 세 번 걸린다`,.73,Cl),Il(`press`,`공기 압착`,`쿵 눌러 끼우고 치익 공기를 뱉는다`,.85,Cl)]},gun:{kind:`shot`,id:`gun`,name:`포 쏘기`,when:`팔에 단 포를 쏠 때. 누르고 있으면 잇달아 난다`,loud:-26,power:1,takes:[U(`heavy`,`중화기`,`굵은 포를 짧게 끊은 것. 저음이 앞선다`,.19,wl),U(`mech`,`거대 기계의 포`,`낮고 둔하게 쿵 쏜다. 셋 가운데 가장 묵직하다`,.15,wl),U(`alien`,`낯선 병기`,`전기가 섞인 날카로운 발사음`,.19,wl),Ll(`dash_rocket`,`겹친 녹음`,`분사음을 빠르게 튼 것. 비교하려고 남겼다`,.44,1.7,wl)]},missile:{kind:`shot`,id:`missile`,name:`유도탄 발사`,when:`어깨에서 유도탄이 하나씩 솟을 때. 여덟 번 잇달아 난다`,loud:-26,power:1,takes:[U(`launcher`,`유탄 발사기`,`퉁 하고 튀어 나간다. 가장 짧다`,.15,Tl),U(`firework`,`폭죽 발사`,`진짜 폭죽이 쉬익 솟는 녹음`,.18,Tl),U(`whistle`,`휘파람 폭죽`,`솟으면서 높게 휘파람을 분다`,.12,Tl),Ll(`dash_rocket`,`겹친 녹음`,`분사음을 빠르게 튼 것. 비교하려고 남겼다`,.4,1.35,Tl)]},cannon:{kind:`shot`,id:`cannon`,name:`어깨 포`,when:`버티고 서서 큰 포를 한 발 쏠 때`,loud:-15,power:1,takes:[U(`broadside`,`함포`,`군함의 대포. 크고 넓게 퍼진다`,.77,El),U(`mortar`,`박격포`,`짧고 낮게 쾅 터진다`,.42,El),U(`beam`,`로봇 에너지포`,`로봇이 쏘는 에너지 무기. 낮게 터지고 길게 끌린다`,.55,El),Ll(`dash_rocket`,`겹친 녹음`,`분사음을 느리게 튼 것. 비교하려고 남겼다`,1.2,.62,El)]},ping:{kind:`shot`,id:`ping`,name:`포탄이 맞을 때`,when:`쏜 것이 장갑에 맞을 때. 베기보다 작게 자주 난다`,loud:-27.5,power:1,takes:[U(`robot`,`로봇 쇳덩이`,`데몰리셔의 쇳덩이 타격음을 짧게 끊은 것`,.14,Dl),U(`debris`,`튀는 파편`,`낮고 짧게 툭 박힌다`,.16,Dl),U(`steel`,`날 선 쇠`,`쇠가 날카롭게 부딪는다. 가장 높다`,.23,Dl),Ll(`drop_chain`,`겹친 녹음`,`쇠사슬을 빠르게 튼 것. 비교하려고 남겼다`,.38,2.1,Dl)]},blast:{kind:`shot`,id:`blast`,name:`폭발`,when:`유도탄과 포탄이 터질 때. 클수록 크게 난다`,loud:-19.5,power:1,takes:[U(`drone`,`전투 드론`,`낮고 묵직하게 터진다`,.35,Ol),U(`mortar`,`박격포탄`,`짧고 단단하게 터진다`,.25,Ol),U(`urban`,`시가지 폭발`,`한 번에 터지고 넓게 퍼진다. 가장 또렷하다`,.28,Ol),Ll(`drop_crash`,`겹친 녹음`,`떨어지는 장갑을 느리게 튼 것. 비교하려고 남겼다`,.8,.7,Ol)]},load:{kind:`shot`,id:`load`,name:`장전`,when:`무기를 다시 쓸 수 있게 될 때와, 어깨 포를 내려 겨눌 때`,loud:-29,power:.6,takes:[U(`gadget`,`돌아가는 장전기`,`철컥 돌아가 물린다`,.47,kl),U(`gears`,`톱니 사슬`,`사슬이 감기며 철컥 선다`,.22,kl),U(`bolt`,`노리쇠`,`쇠가 두 번 짧게 걸린다. 가장 짧다`,.24,kl),Ll(`mount_latch`,`겹친 녹음`,`걸리는 잠금쇠를 빠르게 튼 것. 비교하려고 남겼다`,.38,1.5,kl)]},empty:{kind:`shot`,id:`empty`,name:`쓸 수 없음`,when:`장전하는 중에 누르거나 추진 에너지가 바닥났을 때`,loud:-31,power:1,takes:[U(`glitch`,`끊기는 신호`,`전자음이 지직 끊긴다`,.14,Al),U(`casing`,`빈 탄피`,`빈 쇠붙이가 딸깍 부딪는다`,.15,Al),U(`panel`,`낮은 경고`,`조작판이 짧게 되튕긴다`,.22,Al),Ll(`mount_latch`,`겹친 녹음`,`걸리는 잠금쇠를 아주 빠르게 튼 것. 비교하려고 남겼다`,.27,2.3,Al)]},rush:{kind:`shot`,id:`rush`,name:`돌격 분사`,when:`Shift를 누르고 있어 적에게 날아들 때`,loud:-17,power:1,takes:[U(`boom`,`제트 폭음`,`전투 비행체가 음속을 넘는 소리. 회피 분사보다 길게 남는다`,.36,jl),U(`flyby`,`스쳐 가는 함선`,`거대한 것이 낮게 울리며 지나간다. 가장 낮다`,.69,jl),U(`surge`,`몰아치는 충격`,`바람이 몰렸다가 쿵 터진다`,.5,jl),Ll(`dash_rocket`,`겹친 녹음`,`분사음을 느리게 튼 것. 비교하려고 남겼다`,.98,.75,jl)]},leap:{kind:`shot`,id:`leap`,name:`떠오르기`,when:`땅을 박차고 오를 때`,loud:-23.5,power:1,takes:[U(`steam`,`압축 공기`,`데몰리셔의 공기 소리. 치익 뿜고 잦아든다`,.15,Ml),U(`burst`,`터지는 물기둥`,`물이 낮게 터져 오른다`,.24,Ml),U(`cannon`,`공기 대포`,`진짜 공기 대포를 쏜 녹음. 짧게 퉁 친다`,1.04,Ml),Ll(`dash_rocket`,`겹친 녹음`,`분사음을 조금 빠르게 튼 것. 비교하려고 남겼다`,.52,1.2,Ml)]},land:{kind:`shot`,id:`land`,name:`내려앉기`,when:`공중에서 땅으로 떨어져 설 때. 빠르게 떨어질수록 크다`,loud:-20,power:1,takes:[U(`cannonball`,`떨어지는 포탄`,`무거운 쇳덩이가 땅에 박힌다. 가장 낮다`,.61,Nl),U(`robot`,`거대 로봇`,`바닥이 낮게 울리는 발소리`,.29,Nl),U(`debris`,`묵직한 충돌`,`낮고 짧게 쿵 부딪고 조각이 떨어진다`,.38,Nl),Ll(`step_plate`,`겹친 녹음`,`발소리를 느리게 튼 것. 비교하려고 남겼다`,.7,.8,Nl)]},alert:{kind:`shot`,id:`alert`,name:`유도탄 경고`,when:`적의 유도탄이 여명을 물었을 때`,loud:-27,power:1,takes:[U(`beeps`,`짧은 경보`,`삑삑삑 세 번 운다`,.37,Pl),U(`panel`,`조작판 신호`,`조작판이 세 번 짧게 튄다. 가장 조용하다`,.27,Pl),U(`ratchet`,`쇠 경보`,`쇠 톱니가 드르르 떤다. 전자음이 아니다`,.28,Pl),Ll(`mount_wrench`,`겹친 녹음`,`임팩트 렌치를 빠르게 튼 것. 비교하려고 남겼다`,.32,1.8,Pl)]},repair:{kind:`shot`,id:`repair`,name:`수리`,when:`R로 내구를 되돌릴 때`,loud:-23,power:1,takes:[U(`gadget`,`맞물리는 장치`,`장치가 끼워지고 힘이 도는 소리`,.29,Fl),U(`confirm`,`승인 신호`,`맑은 전자음이 차례로 켜진다`,.5,Fl),U(`beacon`,`낮은 신호기`,`낮게 한 번 울리고 사그라든다`,.24,Fl),Ll(`mount_press`,`겹친 녹음`,`공기 압착음을 빠르게 튼 것. 비교하려고 남겼다`,.62,1.25,Fl)]}},Hl=`none`,Ul=[{name:`여명의 칼`,cues:[Vl.hit,Vl.swing,ll.charge,Vl.ready,Vl.flash]},{name:`사격`,cues:[Vl.gun,Vl.missile,Vl.cannon,Vl.ping,Vl.blast,Vl.load,Vl.empty]},{name:`여명의 몸`,cues:[Vl.step,Vl.dash,Vl.rush,ll.jet,Vl.leap,Vl.land,Vl.skid,Vl.evade,Vl.hurt,Vl.alert,Vl.repair]},{name:`적`,cues:[Vl.tell,Vl.slam,Vl.tear,Vl.collapse,Vl.explode]},{name:`부품`,cues:[Vl.drop,Vl.mount]},{name:`배경`,cues:[ll.wind]}],Wl=Ul.flatMap(e=>e.cues),Gl=new Map(Wl.map(e=>[e.id,e])),Kl=e=>Gl.has(e),ql=e=>Gl.get(e);function Jl(e){let t={};if(typeof e!=`object`||!e)return t;for(let[n,r]of Object.entries(e))Kl(n)&&(r===`none`||ql(n).takes.some(e=>e.id===r))&&(t[n]=r);return t}function Yl(e,t){let n=t[e.id];return e.takes.find(e=>e.id===n)??e.takes[0]}var Xl={hit:`scifi`,swing:`blade`,step:`giant`,dash:`boom`,slam:`crack`,tear:`groan`,explode:`drone`,drop:`crash`,mount:`wrench`,wind:`wires`,ready:`reload`,charge:`rev`,flash:`slash`,jet:`flame`,skid:`rubble`,evade:`down`,tell:`gears`,collapse:`steam`,hurt:`crush`},Zl=`yeomyeong.picks`;function Ql(){try{let e=JSON.parse(localStorage.getItem(Zl)??`{}`);return typeof e==`object`&&e?{...e}:{}}catch{return{}}}function $l(e=Xl){let t=Jl(e),n=Ql();for(let{id:e}of Wl)n[e]===null&&delete t[e];return{...t,...Jl(n)}}async function eu(e,t){try{localStorage.setItem(Zl,JSON.stringify({...Ql(),[e]:t}))}catch{throw Error(`브라우저가 저장을 막고 있습니다.`)}}var tu=(e,t,n)=>{n===void 0?delete e[t]:e[t]=n},nu=class{save;now;kept;last=new Map;line=Promise.resolve();constructor(e=$l(),t=eu){this.save=t,this.now={...e},this.kept={...e}}async choose(e,t){let n=Symbol();this.last.set(e,n),tu(this.now,e,t);let r=this.line.then(()=>this.save(e,t??null)).then(()=>tu(this.kept,e,t));this.line=r.catch(()=>{});try{await r}catch(t){if(this.last.get(e)!==n)return;throw tu(this.now,e,this.kept[e]),t}}},ru=Math.PI/180,W=(e,t,n)=>Math.min(Math.max(e,t),n),G=(e,t,n)=>e+(t-e)*n,iu=e=>{let t=W(e,0,1);return t*t*(3-2*t)},K=(e,t)=>1-Math.exp(-e*t),au=e=>Math.atan2(Math.sin(e),Math.cos(e)),ou={linear:e=>e,in:e=>e*e,in3:e=>e*e*e,out:e=>1-(1-e)*(1-e),out3:e=>1-(1-e)**3,inout:e=>e*e*(3-2*e),hold:e=>e<1?0:1},su=class{stiffness;damping;value=0;velocity=0;constructor(e,t){this.stiffness=e,this.damping=t}kick(e){this.velocity+=e}step(e,t){let n=Math.max(1,Math.ceil(t/.008)),r=t/n;for(let t=0;t<n;t++)this.velocity+=(-(this.value-e)*this.stiffness-this.velocity*this.damping)*r,this.value+=this.velocity*r;return this.value}reset(){this.value=0,this.velocity=0}};function cu(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,t|1);return e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function lu(e,t,n,{f:r,amp:i,decay:a,phase:o=0}){if(r>=t*.46)return;let s=2*Math.PI*r/t,c=Math.exp(-a/t),l=2*c*Math.cos(s),u=i*Math.sin(o),d=i*c*Math.sin(o+s),f=Math.min(e.length,n+Math.ceil(t*9/a));for(let t=n;t<f;t++){e[t]+=u;let n=l*d-c*c*u;u=d,d=n}}function uu(e,t,n=!1){let r=1e-9;for(let t of e)r=Math.max(r,Math.abs(t));let i=Math.min(2e3,e.length>>2);for(let a=0;a<e.length;a++)e[a]*=1/r*(n?1:Math.min(1,a/t)*Math.min(1,(e.length-1-a)/i));return e}function du(e,t){let n=e.length-t,r=e.slice(0,n);for(let i=0;i<t;i++){let a=i/t;r[i]=e[i]*Math.sqrt(a)+e[n+i]*Math.sqrt(1-a)}return r}function fu(e){let t=(t,n)=>{let r=new Float32Array(Math.floor(e*t)),i=n(r)??r,a=new AudioBuffer({length:i.length,sampleRate:e,numberOfChannels:1});return a.getChannelData(0).set(i),a},n=t(2,e=>{let t=cu(11);for(let n=0;n<e.length;n++)e[n]=t()*2-1}),r=t(4,e=>{let t=cu(12),n=0;for(let r=0;r<e.length;r++)n=(n+(t()*2-1)*.04)/1.004,e[r]=n*3.2}),i=(n,r,i)=>t(r,t=>{let r=i,a=()=>(r=r*16807%2147483647)/2147483647;for(let r=0;r<26;r++)lu(t,e,0,{f:n*(1+r*.83+r*r*.071+a()*.5),amp:(.7+a()*.6)/(1+r*.22),decay:2.1+r*.42+a()*1.6,phase:a()*6.28});let o=0;for(let e of t)o=Math.max(o,Math.abs(e));for(let e=0;e<t.length;e++)t[e]*=Math.min(1,e/40)/o}),a=t(3.4,t=>{let n=cu(21);for(let r=0;r<18;r++){let i=36*(1+r*.62+r*r*.09)*(1+(n()-.5)*.06),a=1/(1+r*.34),o=1.3+r*r*.11;lu(t,e,0,{f:i,amp:a,decay:o,phase:n()*6.28}),lu(t,e,0,{f:i*(1.006+n()*.012),amp:a*.7,decay:o*1.1,phase:n()*6.28})}return uu(t,60)}),o=t(2.6,t=>{let n=cu(22);for(let[r,i,a]of[[1,.8,2.2],[2.32,1,2.6],[3.87,.8,3.4],[5.93,.72,4.2],[8.61,.5,6],[11.4,.42,8],[15.7,.3,12],[21,.24,18]]){let o=318*r;lu(t,e,0,{f:o,amp:i,decay:a,phase:n()*6.28}),lu(t,e,0,{f:o*(1.002+n()*.004),amp:i*.6,decay:a*1.2,phase:n()*6.28})}return uu(t,12)}),s=t(1.9,t=>{let n=cu(23);for(let r=0;r<46;r++){let r=n()**1.5*1.5,i=n()**2.4,a=480+(1-i)*2600*(.4+n()),o=(.25+i)*Math.exp(-r*1.5);for(let i=0;i<5;i++)lu(t,e,Math.floor(r*e),{f:a*(1+i*.71+n()*.4),amp:o/(1+i*.5),decay:16+i*9+n()*24})}return uu(t,40)}),c=t(1.7,t=>{let n=cu(24);for(let r=0;r<420;r++){let r=n()**1.9*1.45,i=n()**5,a=(.12+i)*Math.exp(-r*2.1),o=260+(1-i)*2300*n(),s=Math.floor(r*e),c=Math.floor(e*(.004+i*.022)),l=0,u=Math.min(1,o*6.28/e);for(let e=0;e<c&&s+e<t.length;e++)l+=(n()*2-1-l)*u,t[s+e]+=l*a*(1-e/c)**2*3;lu(t,e,s,{f:o,amp:a*.35,decay:90+n()*90})}return uu(t,40)}),l=t(1.5,t=>{let n=cu(25),r=[410,673,1130,1790,2740,4150].map(e=>({f:e*(.97+n()*.06),amp:.5+n()*.5})),i=0;for(;i<1.5;){let a=.35+n()**2*.9;for(let[o,s]of r.entries())lu(t,e,Math.floor(i*e),{f:s.f*(.985+n()*.03),amp:s.amp*a/(1+o*.22),decay:70+o*34,phase:n()*6.28});i+=.0055+n()**2*.014}let a=0;for(let e=0;e<t.length;e++)a+=(n()*2-1-a)*.32,t[e]+=a*.5;return uu(du(t,Math.floor(e*.12)),0,!0)}),u=new AudioBuffer({length:Math.floor(e*2.6),sampleRate:e,numberOfChannels:2});for(let t=0;t<2;t++){let n=cu(31+t),r=u.getChannelData(t),i=0;for(let a=0;a<r.length;a++){let o=a/e,s=.5*Math.exp(-o*1.1)+.03;i+=(n()*2-1-i)*s;let c=Math.exp(-(((o-.11-t*.017)/.012)**2))*1.6+Math.exp(-(((o-.27+t*.021)/.02)**2));r[a]=i*(Math.exp(-o*2.4)*.55+c)*.5}}return{sounds:{white:n,brown:r,panel:i(61,1.6,5),sheet:i(83,1.95,102),lid:i(118,2.3,199),slab:i(47,2.65,296),hull:a,anvil:o,scrap:s,gravel:c,scrape:l},tapes:new Map,room:u}}var pu=.62,mu=.9,hu=1e-4,gu=.04,_u=(e,t)=>Float32Array.from({length:e},(n,r)=>t(r/(e-1)*2-1)),vu=_u(1024,e=>Math.tanh(e*2.6)),yu=_u(2049,e=>{let t=e*2,n=Math.abs(t)-pu;return n<=0?t:Math.sign(t)*(pu+.33999999999999997*Math.tanh(n/.33999999999999997))}),bu=class{ctx;materials;random;bus;wet;out;last=new Map;constructor(e,t=fu(e.sampleRate),n=Math.random){this.ctx=e,this.materials=t,this.random=n,this.out=e.createGain(),this.out.gain.value=mu,this.bus=e.createGain(),this.bus.connect(this.out);let r=e.createGain();r.gain.value=.5;let i=e.createWaveShaper();i.curve=yu,this.out.connect(r),r.connect(i),i.connect(e.destination),this.wet=e.createGain(),this.wet.gain.value=.3;let a=e.createConvolver();a.buffer=this.materials.room,this.wet.connect(a),a.connect(this.bus)}draw(e){let t=this.materials.tapes.get(e);if(!t)return;let n=this.last.get(e),r=Math.floor(this.random()*(n===void 0?t.length:Math.max(t.length-1,1)));return n!==void 0&&r>=n&&t.length>1&&r++,this.last.set(e,r),t[r]}mute(e){this.out.gain.setTargetAtTime(e?0:mu,this.ctx.currentTime,.05)}},xu={low:`lowpass`,high:`highpass`,band:`bandpass`},Su=class{desk;at;dry;dirt;send;sources=new Set;constructor(e,t,n=1){this.desk=e,this.at=t;let{ctx:r}=e;this.dry=r.createGain(),this.dry.gain.value=n,this.dry.connect(e.bus),this.send=r.createGain(),this.send.gain.value=n,this.send.connect(e.wet),this.dirt=r.createGain();let i=r.createWaveShaper();i.curve=vu,i.oversample=`2x`,this.dirt.connect(i),i.connect(this.dry)}get ctx(){return this.desk.ctx}random(){return this.desk.random()}fade(e){let t=this.ctx.currentTime;for(let n of[this.dry,this.send])n.gain.setTargetAtTime(0,t,e/4);for(let n of this.sources)n.stop(t+e*2)}keep(e){return this.sources.add(e),e.onended=()=>this.sources.delete(e),e}gate(e,t,n,r,{dirt:i=!1,wet:a=.5}){let o=this.ctx.createGain();return o.gain.setValueAtTime(hu,e),o.gain.linearRampToValueAtTime(Math.max(t,hu),e+n),o.gain.exponentialRampToValueAtTime(hu,e+n+r),this.lead(o,{dirt:i,wet:a}),o}lead(e,{dirt:t=!1,wet:n=.5}){if(e.connect(t?this.dirt:this.dry),n<=0)return;let r=this.ctx.createGain();r.gain.value=n,e.connect(r),r.connect(this.send)}glide(e,t,n,r){e.setValueAtTime(t[0],n);for(let i=1;i<t.length;i++)e.exponentialRampToValueAtTime(t[i],n+r*i/(t.length-1))}filter(e,t,n=.7){let r=this.ctx.createBiquadFilter();return r.type=xu[e],r.frequency.value=t,r.Q.value=n,r}drop(e,t,n,r,i,a,o={}){this.tone(e,{pitch:[t,n],over:r,attack:.003,decay:i,peak:a,wet:.25,...o})}hiss(e,t){let n=this.at+e,r=t.attack??.002,i=n+r+t.decay,a=this.keep(this.ctx.createBufferSource());a.buffer=this.desk.materials.sounds[t.of??`white`],a.loop=!0;let o=this.filter(t.pass,t.sweep[0],t.q);this.glide(o.frequency,t.sweep,n,i-n),a.connect(o),o.connect(this.gate(n,t.peak,r,t.decay,t)),a.start(n,this.random()*1.5),a.stop(i+.05)}strike(e,t,n){this.spin(e,this.desk.materials.sounds[t],n,t===`scrape`)}tape(e,t,n){let r=t.find(e=>this.desk.materials.tapes.has(e)),i=r===void 0?void 0:this.desk.draw(r);i&&this.spin(e,i,n,!1)}spin(e,t,n,r){let i=this.at+e,a=this.keep(this.ctx.createBufferSource());a.buffer=t;let o=n.steady?n.rate:n.rate*(.96+this.random()*.08);a.playbackRate.setValueAtTime(o,i);let s=n.attack??.001,c=a;if(n.pass){let e=this.filter(n.pass,n.sweep?.[0]??1e3,n.q);n.sweep&&this.glide(e.frequency,n.sweep,i,s+(n.decay??1)),a.connect(e),c=e}let l={dirt:n.dirt??!1,wet:n.wet??.6};if(n.decay===void 0){let e=this.ctx.createGain();e.gain.value=n.peak,c.connect(e),this.lead(e,l),a.start(i);return}let u=i+s+n.decay;n.rateTo!==void 0&&a.playbackRate.exponentialRampToValueAtTime(n.rateTo*o/n.rate,u),a.loop=r,c.connect(this.gate(i,n.peak,s,n.decay,l)),a.start(i,a.loop?this.random():0),a.stop(u+.05)}tone(e,t){let{ctx:n}=this,r=this.at+e,i=t.attack??.004,a=r+i+t.decay,o=t.over??a-r,s=this.keep(n.createOscillator());s.type=t.wave??`sine`,this.glide(s.frequency,t.pitch,r,o);let c=s;if(t.dull){let e=this.filter(`low`,t.dull[0],.8);this.glide(e.frequency,t.dull,r,a-r),c.connect(e),c=e}if(t.shiver){let[e,i]=t.shiver,o=n.createGain();o.gain.value=1-i/2;let s=this.keep(n.createOscillator());s.frequency.value=e;let l=n.createGain();l.gain.value=i/2,s.connect(l),l.connect(o.gain),s.start(r),s.stop(a+.05),c.connect(o),c=o}c.connect(this.gate(r,t.peak,i,t.decay,t)),s.start(r),s.stop(a+.05)}servo(e,t,n=210,r=92,i=.26){let a=this.at+e,o=this.keep(this.ctx.createOscillator());o.type=`sawtooth`,this.glide(o.frequency,[n,r],a,i);let s=this.filter(`band`,780,1.6);o.connect(s),s.connect(this.gate(a,t,.03,i,{wet:.4})),o.start(a),o.stop(a+i+.08)}reel(e,t,n,r=0){let i=this.desk.draw(e);if(!i)return;let a=this.keep(this.ctx.createBufferSource());a.buffer=i,a.loop=!0,a.loopStart=t,a.loopEnd=i.duration;let o=this.knob();return a.connect(o),a.start(n,r),{level:(e,t)=>{o.gain.setTargetAtTime(e,t,gu)},stop:e=>a.stop(e+gu*8)}}loop(e,t=1){let n=this.keep(this.ctx.createBufferSource());return n.buffer=this.desk.materials.sounds[e],n.loop=!0,n.playbackRate.value=t,n.start(this.at),n}drone(e,t){let n=this.keep(this.ctx.createOscillator());return n.type=e,n.frequency.value=t,n.start(this.at),n}knob(e=this.dry,t=0){let n=this.ctx.createGain();return n.gain.value=t,`setTargetAtTime`in e,n.connect(e),n}},Cu=e=>`tapes`in e&&e.tapes||[];function wu(e,t,n,r,i){let a=new Su(e,r,n.trim);if(t.kind===`shot`)return n.play(a,i??t.power),a;let o=n.build(a);for(let e=0;e<t.seconds;e+=.05)o(t.rehearse(e),r+e);return a}async function Tu(e,t,n,r,i=1,a){let o=n.room.sampleRate,s=new OfflineAudioContext(2,Math.ceil(o*r),o);return wu(new bu(s,n,cu(i)),e,t,0,a),s.startRendering()}var Eu=class{ctx;picks;desk;loaded;loading;beds=new Map;levels={jet:0,charge:0,wind:1};trial={};sample=null;settled=!1;constructor(e,t){this.ctx=e,this.picks=t,this.desk=new bu(e),this.loading=c(e,this.desk.materials.tapes),this.loaded=Promise.all(this.loading.values()).then(e=>e.every(Boolean)),this.swap();for(let e of Object.values(ll).flatMap(e=>e.takes))Cu(e).length&&this.ready(e).then(()=>this.swap());this.loaded.then(()=>{this.settled=!0,this.swap()})}get using(){return{...this.picks,...this.trial}}play(e,t){let n=Vl[e],r=Yl(n,this.using),i=this.playable(r)?r:n.takes.find(e=>this.playable(e));i&&wu(this.desk,n,i,this.ctx.currentTime,t)}playable(e){let t=Cu(e);return t.length===0||t.some(e=>this.desk.materials.tapes.has(e))}async ready(e){return await Promise.all(Cu(e).map(e=>this.loading.get(e))),this.playable(e)}absent(e){return Cu(e).some(e=>!this.loading.has(e))}async standing(e){let t=Yl(e,this.picks);return await this.ready(t)?t:(await this.loaded,e.takes.find(e=>this.playable(e)))}drive(e,t){this.levels={...this.levels,jet:e,charge:t};for(let e of[`jet`,`charge`])this.beds.get(e)?.set(this.levels[e],this.ctx.currentTime)}chosen(e){e in this.trial&&(this.trial={}),this.swap()}swap(){for(let e of Object.values(ll)){let t=Yl(e,this.using),n=this.beds.get(e.id),r=!this.settled&&n?.take||e.takes.find(e=>this.playable(e)),i=this.playable(t)?t:r??t;if(n?.take===i)continue;n?.voice.fade(.3);let a=new Su(this.desk,this.ctx.currentTime,i.trim),o=i.build(a);o(this.levels[e.id],this.ctx.currentTime),this.beds.set(e.id,{take:i,voice:a,set:o})}}audition(e,t){this.trial={[e.id]:t.id},this.swap(),this.sample?.fade(.06),this.sample=e.id===`wind`?null:wu(this.desk,e,t,this.ctx.currentTime+.02)}settle(){this.trial={},this.sample?.fade(.1),this.sample=null,this.swap()}mute(e){this.desk.mute(e)}},Du={cols:4,rows:8,sets:{hero:[0,21],shared:[4,17],foe:[4,20],site:[24,8]}},Ou=256,ku=128,Au=`#f00`,ju=`#0f0`,Mu=`"Bahnschrift SemiCondensed", Bahnschrift, "Arial Narrow", "Malgun Gothic", sans-serif`,Nu=`"Malgun Gothic", "Noto Sans KR", sans-serif`;function q(e,t,n,r,i,a=Au,o=Mu,s=700){e.font=`${s} ${i}px ${o}`,e.fillStyle=a,e.fillText(t,n,r,Ou-n-6)}function Pu(e,t,n,r,i,a){e.fillStyle=Au;let o=a;for(let a=0;a<i;a++){let s=t,c=t+r*(a===i-1?.6:1);for(;s<c;){o=o*16807%2147483647;let t=14+o%34;e.fillRect(s,n+a*11,Math.min(t,c-s),3),s+=t+5}}}function Fu(e,t,n,r){e.strokeStyle=ju,e.lineWidth=r*.16,e.lineJoin=`round`,e.beginPath(),e.moveTo(t,n-r),e.lineTo(t+r,n+r*.8),e.lineTo(t-r,n+r*.8),e.closePath(),e.stroke(),e.fillStyle=ju,e.fillRect(t-r*.09,n-r*.38,r*.18,r*.62),e.fillRect(t-r*.09,n+r*.36,r*.18,r*.18)}function Iu(e,t,n,r,i,a){e.save(),e.beginPath(),e.rect(t,n,r,i),e.clip(),e.fillStyle=ju;for(let o=-i;o<r;o+=a*2)e.beginPath(),e.moveTo(t+o,n+i),e.lineTo(t+o+a,n+i),e.lineTo(t+o+a+i,n),e.lineTo(t+o+i,n),e.fill();e.restore()}function Lu(e,t,n,r,i,a){e.fillStyle=Au;let o=a,s=t;for(;s<t+r;){o=o*48271%2147483647;let t=2+o%6;e.fillRect(s,n,t,i),s+=t+2+o%5}}function Ru(e,t,n,r,i,a=ju){e.save(),e.translate(t,n),e.rotate(i),e.fillStyle=a,e.beginPath(),e.moveTo(0,-r),e.lineTo(r*.8,r*.1),e.lineTo(r*.28,r*.1),e.lineTo(r*.28,r),e.lineTo(-r*.28,r),e.lineTo(-r*.28,r*.1),e.lineTo(-r*.8,r*.1),e.fill(),e.restore()}var zu=[e=>{q(e,`YM-07`,8,78,84),q(e,`RELAY RECOVERY UNIT`,10,112,24,Au,Mu,400)},e=>{Lu(e,8,10,236,62,17),q(e,`RRU 07-2231-C`,8,108,32,Au,Mu,400)},e=>{q(e,`07`,6,116,138)},e=>{q(e,`여명`,8,74,78,Au,Nu,800),q(e,`DAWN`,12,116,38,ju)},e=>{Fu(e,40,62,30),q(e,`주의`,84,58,46,ju,Nu,800),Pu(e,86,74,150,4,71)},e=>{q(e,`점검구`,8,52,46,Au,Nu,800),Pu(e,10,68,210,5,13)},e=>{Iu(e,4,6,248,26,18),q(e,`NO STEP`,6,88,58),Pu(e,8,102,180,2,91)},e=>{Ru(e,34,62,30,0),q(e,`HOIST`,78,60,46),q(e,`들어 올리는 곳`,80,96,26,Au,Nu,600)},e=>{q(e,`밟지 마시오`,6,56,44,Au,Nu,800),q(e,`KEEP OFF`,8,112,50,ju)},e=>{Fu(e,38,44,28),q(e,`고온`,80,56,48,ju,Nu,800),q(e,`EXHAUST`,8,112,40)},e=>{q(e,`전원 차단`,8,48,40,Au,Nu,800),Ru(e,226,34,24,Math.PI/2),Pu(e,10,66,220,5,47)},e=>{e.strokeStyle=Au,e.lineWidth=6,e.beginPath(),e.arc(62,64,48,0,7),e.moveTo(14,64),e.lineTo(110,64),e.moveTo(62,16),e.lineTo(62,112),e.stroke(),q(e,`무게중심`,122,60,30,Au,Nu,700),Pu(e,124,74,116,3,5)},e=>{Iu(e,4,4,248,40,24),Pu(e,8,60,236,5,63)},e=>{q(e,`COOLANT`,6,46,44),Pu(e,8,60,160,5,37),Ru(e,214,82,28,Math.PI)},e=>{e.fillStyle=ju,e.fillRect(4,8,248,16),q(e,`SIGNAL IN`,6,78,54),Pu(e,8,92,200,3,83)},e=>{q(e,`3φ 440V`,6,60,60),Pu(e,8,76,220,4,101)},e=>{e.fillStyle=Au;for(let t=0;t<5;t++)e.fillRect(10+t*48,14,30,30);Pu(e,10,62,230,5,107)},e=>{q(e,`작동유`,8,50,44,Au,Nu,800),q(e,`HYD 21 MPa`,8,104,44)},e=>{Ru(e,40,64,40,Math.PI/2),Ru(e,118,64,40,Math.PI/2),Ru(e,196,64,40,Math.PI/2)},e=>{e.strokeStyle=Au,e.lineWidth=5,e.strokeRect(8,8,238,112),q(e,`취급 주의`,22,60,40,Au,Nu,800),Pu(e,24,76,200,3,59)},e=>{q(e,`LOCK`,6,60,60),Ru(e,200,42,34,Math.PI,Au),Pu(e,8,78,230,4,43)},e=>{q(e,`묵언`,8,78,84,Au,Nu,800),q(e,`JAMMER UNIT`,10,114,30,ju)},e=>{q(e,`M-02`,6,104,116)},e=>{q(e,`A-3`,6,100,112)},e=>{q(e,`07`,6,120,146)},e=>{q(e,`발진장 3`,4,88,70,Au,Nu,800)},e=>{Iu(e,0,30,256,64,40)},e=>{q(e,`중계 2국`,4,88,70,Au,Nu,800)},e=>{q(e,`B-12`,6,112,120)},e=>{Ru(e,62,64,58,-Math.PI/2,Au),q(e,`GATE 4`,128,88,60)},e=>{Fu(e,62,66,52),q(e,`고압`,126,88,60,ju,Nu,800)},e=>{q(e,`제한 60t`,4,88,66,Au,Nu,800)}],Bu=null;function Vu(){if(Bu)return Bu;let e=document.createElement(`canvas`);e.width=Ou*Du.cols,e.height=ku*Du.rows;let t=e.getContext(`2d`);return t.fillStyle=`#000`,t.fillRect(0,0,e.width,e.height),zu.forEach((e,n)=>{t.save(),t.translate(n%Du.cols*Ou,Math.floor(n/Du.cols)*ku),t.beginPath(),t.rect(2,2,252,124),t.clip(),e(t),t.restore()}),Bu=new Is(e),Bu.colorSpace=``,Bu.minFilter=_,Bu.magFilter=h,Bu.anisotropy=8,Bu}var Hu=new R(-.52,.235,.82).normalize(),Uu=new B(1,.61,.34),Wu=e=>{let[t,n,r]=e instanceof B?[e.r,e.g,e.b]:[e.x,e.y,e.z];return`vec3(${t.toFixed(5)}, ${n.toFixed(5)}, ${r.toFixed(5)})`},Gu=`
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float hash31(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash21(i), hash21(i+vec2(1,0)), f.x), mix(hash21(i+vec2(0,1)), hash21(i+vec2(1,1)), f.x), f.y); }
float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i), hash31(i+vec3(1,0,0)), f.x), mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x), mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec2 p){ float a = .5, s = 0.; mat2 m = mat2(.8,.6,-.6,.8); for(int i=0;i<5;i++){ s += a*vnoise(p); p = m*p*2.03; a *= .5; } return s; }
float fbm3(vec3 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vnoise3(p); p = p*2.02 + 7.3; a *= .5; } return s; }
`,Ku=`
const vec3 SUN_DIR = ${Wu(Hu)};
vec3 skyBase(vec3 d){
  float sun = max(dot(d, SUN_DIR), 0.);
  float az = max(dot(normalize(d.xz + 1e-5), normalize(SUN_DIR.xz)), 0.);
  float h = clamp(d.y, 0., 1.);
  vec3 zenith = vec3(.028, .054, .096);
  vec3 mid = mix(vec3(.07, .097, .14), vec3(.33, .2, .17), az*az);
  vec3 low = mix(vec3(.118, .135, .172), vec3(1.25, .5, .17), pow(az, 3.));
  vec3 c = mix(low, mid, smoothstep(0., .2, h));
  c = mix(c, zenith, smoothstep(.1, .72, h));
  c += vec3(1.6, .62, .2) * pow(sun, 24.) * .65;
  c += vec3(1., .42, .14) * pow(sun, 5.) * .2;
  return c;
}
vec3 fogTint(vec3 d){ return skyBase(normalize(vec3(d.x, max(d.y, .015) , d.z))) * vec3(.9, .92, .96); }
`;function qu(){V.fog_pars_vertex=`
#ifdef USE_FOG
  varying vec3 vFogWorld;
#endif`,V.fog_vertex=`
#ifdef USE_FOG
  vec4 fogWorld = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
    fogWorld = instanceMatrix * fogWorld;
  #endif
  vFogWorld = (modelMatrix * fogWorld).xyz;
#endif`,V.fog_pars_fragment=`
#ifdef USE_FOG
  uniform vec3 fogColor;
  uniform float fogDensity;
  varying vec3 vFogWorld;
  ${Ku}
  float fogAmount(vec3 p){
    vec3 toP = p - cameraPosition;
    float dist = length(toP);
    float k = .045;
    float dy = toP.y;
    float base = exp(-max(cameraPosition.y, 0.) * k);
    float integral = abs(dy) > .01 ? (1. - exp(-dy * k)) / (dy * k) : 1.;
    return 1. - exp(-fogDensity * dist * (base * integral * .75 + .25));
  }
#endif`,V.fog_fragment=`
#ifdef USE_FOG
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogTint(normalize(vFogWorld - cameraPosition)), fogAmount(vFogWorld));
#endif`}function Ju(e){let t={uTime:{value:0},uGlow:{value:1},uHit:{value:0},uWet:{value:e.wet??.6},uWear:{value:e.wear??.5},uCutAt:{value:Array.from({length:8},()=>new L(0,0,0,0))},uCutPlane:{value:Array.from({length:8},()=>new L(0,0,0,0))},uDecals:{value:Vu()}},n=e.marks===`site`,[r,i]=Du.sets[e.marks],a=new xc({vertexColors:!0,metalness:1,roughness:1,clearcoat:e.clearcoat??.35,clearcoatRoughness:.28,envMapIntensity:1});return a.customProgramCacheKey=()=>`armor-${e.marks}`,a.onBeforeCompile=e=>{Object.assign(e.uniforms,t),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 aSurf; attribute vec3 aFace; attribute float aSeed;
varying vec4 vSurf; varying vec3 vFace; flat varying float vSeed; varying vec3 vLocal; varying vec3 vWorldP; varying vec3 vWorldN;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vSurf = aSurf; vFace = aFace; vSeed = aSeed; vLocal = position;
vec4 inWorld = vec4(position, 1.); vec3 outward = normal;
#ifdef USE_INSTANCING
  // 피스톤과 파편은 하나씩 자리와 크기가 다르다. 무늬도 실제 크기로 그린다
  vec3 grown = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vLocal *= grown; vFace *= vec3(grown.x, grown.y, min(grown.x, grown.y));
  inWorld = instanceMatrix * inWorld; outward = mat3(instanceMatrix) * (outward / max(grown * grown, vec3(1e-6)));
#endif
vWorldP = (modelMatrix * inWorld).xyz; vWorldN = mat3(modelMatrix) * outward;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec4 vSurf; varying vec3 vFace; flat varying float vSeed; varying vec3 vLocal; varying vec3 vWorldP; varying vec3 vWorldN;
uniform float uTime, uGlow, uHit, uWet, uWear; uniform sampler2D uDecals;
uniform vec4 uCutAt[8], uCutPlane[8];
float gMolten; vec3 gCutGlow;
${Gu}
float gGroove, gLip, gBolt, gCell, gWear, gDirt, gDrip; vec2 gDecal;
const float SCALE = ${n?`4.6`:`1.`};
/** 면을 불규칙하게 거듭 쪼개 판을 나눈다. 판마다 볼트, 통풍 홈, 표식이 붙는다. */
void panels(vec2 uv, float seed, float painted){
  vec2 p = uv / SCALE + hash22(vec2(seed * 91.7, 3.1)) * 20.;
  vec2 gx = dFdx(p), gy = dFdy(p);
  float aa = max((abs(gx.x) + abs(gy.x) + abs(gx.y) + abs(gy.y)) * .7, 1e-4);
  const vec2 base = vec2(4.2, 3.6);
  vec2 id = floor(p / base), lo = id * base, hi = lo + base;
  float h = hash21(id + seed * 57.3);
  vec2 e = min(p - lo, hi - p);
  float d = min(e.x, e.y);
  for (int i = 0; i < 4; i++) {
    vec2 s = hi - lo;
    float r = hash11(h * 911.3 + float(i) * 17.7);
    if (i > 1 && r < .3) break;
    float k = .3 + .4 * fract(r * 37.3);
    if (s.x > s.y * mix(.75, 1.35, fract(r * 11.1))) {
      float c = lo.x + s.x * k; d = min(d, abs(p.x - c));
      if (p.x < c) { hi.x = c; h = fract(h * 7.31 + .137); } else { lo.x = c; h = fract(h * 5.77 + .411); }
    } else {
      float c = lo.y + s.y * k; d = min(d, abs(p.y - c));
      if (p.y < c) { hi.y = c; h = fract(h * 6.13 + .271); } else { lo.y = c; h = fract(h * 8.39 + .053); }
    }
  }
  vec2 s = hi - lo, q = p - lo, m = min(q, s - q);
  float least = min(s.x, s.y);
  gCell = hash11(h * 331.7);
  // 한 귀를 비스듬히 자른 판
  if (gCell > .55) { vec2 c = vec2(h > .5 ? q.x : s.x - q.x, fract(h * 9.1) > .5 ? q.y : s.y - q.y); d = min(d, abs(c.x + c.y - least * .36) * .707); }
  float w = .011;
  float seen = clamp(w * 3.4 / aa, 0., 1.);
  gGroove = (1. - smoothstep(w, w + aa, d)) * seen;
  gLip = (smoothstep(w, w * 1.6, d) - smoothstep(w * 2.4, w * 3.8, d)) * clamp(w * 2. / aa - .35, 0., 1.);
  gBolt = 0.;
  if (least > .34 && fract(h * 13.7) > .4) {
    float b = length(m - .075);
    gBolt = (1. - smoothstep(.017, .017 + aa, b)) * seen;
    gGroove = max(gGroove, (smoothstep(.016, .021, b) - smoothstep(.026, .034, b)) * .7 * clamp(.02 / aa, 0., 1.));
  }
  if (fract(h * 23.1) < .15 && least > .3 && max(s.x, s.y) < 1.5) {
    vec2 v = m - .1;
    float slot = smoothstep(.2, .3, abs(fract(q.y / .09) - .5)) * step(0., v.x) * step(0., v.y);
    gGroove = max(gGroove, slot * mix(.45, 1., clamp(.05 / aa - .5, 0., 1.)));
  }
  gDecal = vec2(0.);
  if (painted > .5 && hash11(h * 517.3 + 1.7) > ${n?`.72`:`.66`} && s.x > .7 && s.y > .45) {
    vec2 size = vec2(min(s.x - .2, min((s.y - .16) * 2., 1.15)));
    size.y *= .5;
    vec2 t = (q - vec2(.1, s.y - .09 - size.y)) / size;
    if (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) {
      float slot = ${r.toFixed(1)} + floor(hash11(h * 233.9 + seed * 71.) * ${i.toFixed(1)});
      const vec2 grid = vec2(${Du.cols.toFixed(1)}, ${Du.rows.toFixed(1)});
      vec2 at = vec2(mod(slot, grid.x) + (vSeed < 0. ? 1. - t.x : t.x), grid.y - 1. - floor(slot / grid.x) + t.y) / grid;
      gDecal = textureGrad(uDecals, at, gx / size / grid, gy / size / grid).rg;
    }
  }
  // 판의 윗변과 볼트에서 흘러내린 때
  float run = vnoise(vec2(p.x * 24., h * 40.)) * .6 + vnoise(vec2(p.x * 61., h * 90.)) * .4;
  gDrip = smoothstep(.5, .82, run) * exp(-(s.y - q.y) * ${n?`1.1`:`2.4`});
}`).replace(`#include <color_fragment>`,`#include <color_fragment>
{
  float edge = vSurf.w, seed = abs(vSeed), plain = 1. - step(.01, vSurf.z);
  float painted = plain * step(vSurf.x, .6);
  vec2 face = vec2(vFace.x * sign(vSeed), vFace.y);
  gGroove = gLip = gBolt = gDrip = 0.; gCell = .5; gDecal = vec2(0.);
  if (edge < .02 && plain > .5) panels(face, seed, painted);
  gGroove *= step(.012, vFace.z);
  float n1 = fbm3(vLocal * 2.6 + seed * 20.);
  float n2 = vnoise3(vLocal * 15. + seed * 9.);
  float n3 = vnoise3(vLocal * 46.);
  // 모서리와 판의 이음매부터 도장이 벗겨진다
  float chip = smoothstep(.6, .66, n1 * .46 + n2 * .34 + n3 * .22 + edge * .17 + gLip * .1 - (1. - edge) * (.1 + smoothstep(0., .035, vFace.z) * .3));
  // 스치고 지나간 긁힘
  vec2 sc = mat2(.86, .5, -.5, .86) * face / SCALE;
  float close = clamp(.02 / max(fwidth(sc.y), 1e-4), 0., 1.);
  float scratch = smoothstep(.9, .97, vnoise(vec2(sc.x * 2.4 + seed * 30., sc.y * 64.))) * smoothstep(.48, .72, vnoise(face / SCALE * 1.4 + seed * 11.)) * close;
  gWear = max(chip * uWear, scratch * (.25 + uWear * .5)) * plain;
  float cloud = fbm(face / SCALE * vec2(1.6, .7) + seed * 40.);
  gDirt = smoothstep(.42, .8, cloud) * .42 + gDrip * .7;
  gDirt += smoothstep(${n?`11., .5`:`5., .3`}, vWorldP.y) * smoothstep(.3, .66, n1) * .6;
${n?`  // 벽을 타고 내린 긴 빗물 자국
  float rain = fbm(vec2(face.x * .9 + seed * 50., face.y * .035));
  gDirt += smoothstep(.45, .75, rain) * .55;`:``}
  gDirt = clamp(gDirt * plain, 0., 1.);
  float lum = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
  // 판마다 조금씩 다른 도장. 가끔은 갈아 끼운 밑칠 판이 섞인다
  diffuseColor.rgb *= mix(.84, 1.06, gCell);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(.52, .54, .58), step(.94, gCell) * painted * .85);
  float faded = .5 + .5 * smoothstep(.25, .6, n1 * .6 + n2 * .4);
  vec3 ink = lum > .1 ? vec3(.03, .034, .042) : vec3(.5, .5, .47);
  vec3 alarm = lum > .1 ? vec3(.62, .09, .02) : vec3(.72, .3, .03);
  diffuseColor.rgb = mix(diffuseColor.rgb, ink, gDecal.r * .82 * faded);
  diffuseColor.rgb = mix(diffuseColor.rgb, alarm, gDecal.g * .88 * faded);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.3, .27, .24) + vec3(.004, .003, .002), gDirt * .62);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .25, .27), max(gWear * .85, gBolt * .6));
  diffuseColor.rgb *= 1. - gGroove * .86;
  diffuseColor.rgb += diffuseColor.rgb * gLip * .3;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.16 + .012, edge * (1. - chip) * plain * .8);
  gMolten = 0.; gCutGlow = vec3(0.);
  for (int i = 0; i < 8; i++) {
    vec4 cut = uCutPlane[i]; if (cut.w <= 0.) continue;
    vec3 q = vWorldP - uCutAt[i].xyz; float along = length(q) / uCutAt[i].w; if (along > 1.) continue;
    float taper = 1. - along * along;
    float off = abs(dot(q, cut.xyz) + (n2 - .5) * .1 * taper);
    float w = .2 * taper + .015;
    float slit = 1. - smoothstep(w * .55, w, off);
    float heat = cut.w;
    gMolten = max(gMolten, slit);
    vec3 hot = mix(vec3(1.2, .12, .02), mix(vec3(6., 1.7, .3), vec3(16., 11., 7.), smoothstep(.6, 1., heat)), smoothstep(.05, .6, heat));
    gCutGlow += hot * slit * smoothstep(0., .25, heat) + vec3(3.4, .8, .12) * exp(-off * 2.6) * taper * heat * heat * .7;
  }
  diffuseColor.rgb *= 1. - gMolten * .93;
}`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = vSurf.y;
roughnessFactor += (gCell - .5) * .12 + gDirt * .26 + gGroove * .3 + gDecal.r * .08;
roughnessFactor = mix(roughnessFactor, .34, max(gWear, gBolt));
{
  float up = clamp(normalize(vWorldN).y * .6 + .4, 0., 1.);
  float film = smoothstep(.35, .62, fbm3(vWorldP * vec3(1.7, .7, 1.7))) * up;
  roughnessFactor = mix(roughnessFactor, roughnessFactor * .42, film * uWet);
}
roughnessFactor = clamp(roughnessFactor, .07, 1.);`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor = mix(vSurf.x, .9, max(gWear, gBolt * .8)) * (1. - gDirt * .4);`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
{
  float hgt = vnoise3(vLocal * 4.) * .0014;
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
  float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dFdx(hgt) * r1 + dFdy(hgt) * r2);
  normal = normalize(abs(det) * normal - grad);
}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * vSurf.z * uGlow + gCutGlow;
{
  float fr = pow(1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0., 1.), 2.);
  totalEmissiveRadiance += vec3(1.6, .5, .12) * uHit * (fr * 1.6 + .1 + gGroove * 1.5);
}`)},{material:a,uniforms:t}}var Yu=class{mesh;target;mirror=new Qr;matrix=new z;uniforms={uMirror:{value:null},uMirrorMatrix:{value:this.matrix},uTime:{value:0},uScars:{value:Array.from({length:12},()=>new L(0,0,0,0))}};scar=0;constructor(e=1024){this.target=new It(e,Math.round(e*.5625),{type:T,samples:2,generateMipmaps:!0,minFilter:_,magFilter:h}),this.uniforms.uMirror.value=this.target.texture;let t=new bc({color:16777215,roughness:1,metalness:0});t.onBeforeCompile=e=>{Object.assign(e.uniforms,this.uniforms),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vW; varying vec4 vMirror; uniform mat4 uMirrorMatrix;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vW = (modelMatrix * vec4(position, 1.)).xyz; vMirror = uMirrorMatrix * vec4(vW, 1.);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vW; varying vec4 vMirror; uniform sampler2D uMirror; uniform float uTime; uniform vec4 uScars[12];
${Gu}
float gWetness, gPuddle, gHeat; vec2 gTilt;
float lineAt(float d, float w){ float aa = fwidth(d) + 1e-4; return 1. - smoothstep(w - aa, w + aa, abs(d)); }
float voroEdge(vec2 p){ vec2 n = floor(p), f = fract(p); vec2 mr; float md = 8.; vec2 mg;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j); vec2 o = hash22(n+g); vec2 r = g+o-f; float d = dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
  md = 8.;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g = mg+vec2(i,j); vec2 o = hash22(n+g); vec2 r = g+o-f; if(dot(mr-r,mr-r)>.00001) md = min(md, dot(.5*(mr+r), normalize(r-mr))); }
  return md; }`).replace(`#include <color_fragment>`,`
{
  vec2 p = vW.xz; float far = length(vW - cameraPosition);
  float detail = 1. - smoothstep(60., 220., far);
  float n1 = fbm(p * .06), n2 = fbm(p * .5 + 9.), n3 = vnoise(p * 9.);
  vec2 slab = p / 12.; vec2 sid = floor(slab); vec2 sf = (.5 - abs(fract(slab) - .5)) * 12.;
  float joint = lineAt(min(sf.x, sf.y), .055);
  vec3 c = mix(vec3(.105, .108, .112), vec3(.2, .196, .186), n1 * .55 + hash21(sid) * .28 + n2 * .22);
  c *= .84 + .3 * n3 * detail;
  float crack = 1. - smoothstep(.0, .022, voroEdge(p * .16 + n2 * .7)); crack *= smoothstep(.5, .66, fbm(p * .035 + 3.)) * detail;
  // 발진장 표식
  float r = length(p); float worn = smoothstep(.3, .52, n2 * .65 + n3 * .35);
  float mark = max(lineAt(r - 27., .28), lineAt(r - 25.6, .09));
  float ang = atan(p.y, p.x);
  mark = max(mark, lineAt(r - 24., .8) * step(.5, fract(ang * 36. / 6.28318)) );
  // 멀리서도 빠르기와 거리를 읽게 하는 큰 고리와 살
  mark = max(mark, lineAt(r - 56., .22));
  mark = max(mark, lineAt(r - 72., .5) * step(.5, fract(ang * 72. / 6.28318)));
  mark = max(mark, lineAt((fract(ang * 12. / 6.28318) - .5) * r * .5236, .16) * step(58., r) * step(r, 98.) * step(.4, fract(r / 8.)));
  float lane = lineAt(abs(p.x) - 7.5, .16) * step(27., abs(p.y));
  float dash = lineAt(p.x, .22) * step(.5, fract(p.y / 9.)) * step(29., abs(p.y));
  c = mix(c, vec3(.62, .6, .55), max(lane, dash) * worn * .8);
  c = mix(c, vec3(.66, .4, .06), mark * worn * .82);
  float hz = max(abs(p.x), abs(p.y)); float stripe = step(.5, fract((p.x + p.y) / 3.2)) ;
  float band = max(lineAt(hz - 46., .9) * step(min(abs(p.x), abs(p.y)), 14.), lineAt(r - 106., 1.3));
  c = mix(c, mix(vec3(.03), vec3(.62, .4, .06), stripe), band * worn * .85);
  float tire = smoothstep(.62, .8, fbm(vec2(p.x * .9, p.y * .05) + 20.)) * .4;
  c *= 1. - tire * detail;
  gHeat = 0.;
  for (int i = 0; i < 12; i++) { vec4 s = uScars[i]; if (s.w <= 0.) continue;
    vec2 q = p - s.xy; float d = length(q); if (d > s.z * 1.4) continue;
    float a = atan(q.y, q.x); float rays = voroEdge(vec2(a * 2.6 + s.x, log(d + .35) * 1.9) );
    float fissure = (1. - smoothstep(.0, .05 + .05 * (1. - d / s.z), rays)) * smoothstep(s.z * 1.25, s.z * .2, d);
    crack = max(crack, fissure); c *= 1. - .5 * smoothstep(s.z * .8, 0., d) * (.6 + .4 * n3);
    gHeat = max(gHeat, fissure * s.w * smoothstep(s.z * .75, 0., d)); }
  c *= 1. - max(joint * .7, crack * .85);
  float pud = fbm(p * .042 + 14.) + (n2 - .5) * .13 - joint * .03;
  gPuddle = smoothstep(.5, .565, pud);
  gWetness = max(gPuddle, smoothstep(.36, .55, pud) * .55);
  c *= mix(1., .42, gWetness);
  vec2 e = vec2(.06, 0.);
  float tm = uTime * .5;
  gTilt = vec2(vnoise((p + e) * 2.2 + tm) - vnoise((p - e) * 2.2 + tm), vnoise((p + e.yx) * 2.2 + tm) - vnoise((p - e.yx) * 2.2 + tm)) * .05;
  gTilt += (1. - gPuddle) * vec2(vnoise((p + e) * 5.) - vnoise((p - e) * 5.), vnoise((p + e.yx) * 5.) - vnoise((p - e.yx) * 5.)) * .13 * (1. - smoothstep(12., 55., far));
  diffuseColor.rgb = c;
}`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = mix(.78, .07, gPuddle); roughnessFactor = mix(roughnessFactor, .3, (gWetness - gPuddle) * .9);`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
normal = normalize((viewMatrix * vec4(normalize(vec3(-gTilt.x, 1., -gTilt.y)), 0.)).xyz);`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(5., 1.25, .22) * gHeat * gHeat * 3.;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
reflectedLight.indirectSpecular = vec3(0.);`).replace(`#include <opaque_fragment>`,`
{
  vec3 V = normalize(cameraPosition - vW);
  vec2 uv = vMirror.xy / vMirror.w + gTilt * vec2(.55, .9) * (.4 + 2. * gPuddle * .3);
  float lod = mix(4.2, .4, gPuddle);
  // 젖은 바닥의 잔결은 비친 빛을 세로로 길게 늘인다. 밝은 등이 얼룩이 아니라 줄기로 보인다
  vec3 refl = vec3(0.); float sum = 0.;
  float reach = mix(.05, .026, gPuddle), jit = hash21(gl_FragCoord.xy) - .5;
  for (int i = -3; i <= 3; i++) {
    float k = (float(i) + jit) / 3.; float w = exp(-k * k * 2.2);
    refl += min(textureLod(uMirror, uv + vec2(0., k * reach), lod).rgb, 9.) * w; sum += w;
  }
  refl /= sum;
  float f = .025 + .975 * pow(1. - clamp(V.y, 0., 1.), 4.5);
  outgoingLight = mix(outgoingLight, refl, f * mix(gWetness * .75, 1., gPuddle) * .92);
}
#include <opaque_fragment>`)},this.mesh=new Ir(new pi(2400,2400).rotateX(-Math.PI/2),t),this.mesh.receiveShadow=!0}crack(e,t,n){this.uniforms.uScars.value[this.scar].set(e,t,n,1),this.scar=(this.scar+1)%this.uniforms.uScars.value.length}clearScars(){for(let e of this.uniforms.uScars.value)e.set(0,0,0,0)}update(e,t){this.uniforms.uTime.value=t;for(let t of this.uniforms.uScars.value)t.w>0&&(t.w=Math.max(1e-4,t.w-e*.45))}reflect(e,t,n){let r=n.getWorldPosition(new R);if(r.y<.02)return;let i=this.mirror,a=n.getWorldDirection(new R),o=new R(0,1,0).applyQuaternion(n.quaternion);i.position.set(r.x,-r.y,r.z),i.up.set(-o.x,o.y,-o.z),i.lookAt(r.x+a.x,-(r.y+a.y),r.z+a.z),i.near=n.near,i.far=n.far,i.updateMatrixWorld(),i.projectionMatrix.copy(n.projectionMatrix),this.matrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),this.matrix.multiply(i.projectionMatrix).multiply(i.matrixWorldInverse);let s=new si(new R(0,1,0),.02).applyMatrix4(i.matrixWorldInverse),c=new L(s.normal.x,s.normal.y,s.normal.z,s.constant),l=i.projectionMatrix.elements,u=new L((Math.sign(c.x)+l[8])/l[0],(Math.sign(c.y)+l[9])/l[5],-1,(1+l[10])/l[14]);c.multiplyScalar(2/c.dot(u)),l[2]=c.x,l[6]=c.y,l[10]=c.z+1,l[14]=c.w,this.mesh.visible=!1;let d=e.shadowMap.autoUpdate;e.shadowMap.autoUpdate=!1,e.setRenderTarget(this.target),e.autoClear=!0,t.forEach((t,n)=>{e.autoClear=n===0,e.render(t,i)}),e.autoClear=!0,e.shadowMap.autoUpdate=d,this.mesh.visible=!0}},Xu=`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,Zu=6,Qu=class{renderer;fx={exposure:1.06,radial:0,radialCenter:new P(.5,.5),split:0,vignette:1,waves:Array.from({length:4},()=>new L(0,0,0,0)),desaturate:0,tint:new R(1,1,1)};shared={uDepth:{value:null},uResolution:{value:new P(1,1)},uNear:{value:.1},uFar:{value:1e3},uTime:{value:0},uMirrored:{value:0}};quad=new Ir(new pi(2,2));ortho=new wi(-1,1,1,-1,0,1);main;lit;aoA;aoB;rays;raysB;streak;streakB;down=[];up=[];mAo;mAoBlur;mApply;mDown;mUp;mStreak;mRays;mFinal;frame=0;constructor(e){this.renderer=e;let t=(e,t)=>new qr({vertexShader:Xu,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1});this.mAo=t(`
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uInvProj; uniform vec2 uPx; uniform float uScale; uniform float uFrame;
vec3 viewPos(vec2 uv){ float z = texture2D(tDepth, uv).x; vec4 p = uInvProj * vec4(vec3(uv, z) * 2. - 1., 1.); return p.xyz / p.w; }
void main(){
  float z0 = texture2D(tDepth, vUv).x;
  if (z0 >= .99999) { gl_FragColor = vec4(1., 1e4, 0., 1.); return; }
  vec3 p = viewPos(vUv);
  vec3 pr = viewPos(vUv + vec2(uPx.x, 0.)), pl = viewPos(vUv - vec2(uPx.x, 0.));
  vec3 pt = viewPos(vUv + vec2(0., uPx.y)), pb = viewPos(vUv - vec2(0., uPx.y));
  vec3 dx = abs(pr.z - p.z) < abs(p.z - pl.z) ? pr - p : p - pl;
  vec3 dy = abs(pt.z - p.z) < abs(p.z - pb.z) ? pt - p : p - pb;
  vec3 n = normalize(cross(dx, dy));
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFrame * 5.588238, vec2(.06711056, .00583715))));
  float occ = 0.;
  // 가까운 틈과 큰 덩어리 그늘을 두 반지름으로 나눠 본다
  for (int ring = 0; ring < 2; ring++) {
    float radius = ring == 0 ? .55 : 2.6;
    float px = min(radius * uScale / -p.z, .22);
    float sum = 0.;
    const int N = 9;
    for (int i = 0; i < N; i++) {
      float a = (float(i) + ign) * 2.399963;
      float r = sqrt((float(i) + .5) / float(N));
      vec2 o = vec2(cos(a), sin(a)) * r * px;
      o.x *= uPx.x / uPx.y;
      vec3 q = viewPos(vUv + o) - p;
      float d = length(q);
      float c = max(dot(n, q / max(d, 1e-4)) - .1, 0.);
      sum += c * smoothstep(radius * 1.5, radius * .3, d);
    }
    occ += sum / float(N) * (ring == 0 ? 1.15 : 1.35);
  }
  gl_FragColor = vec4(clamp(1. - occ, 0., 1.), -p.z, 0., 1.);
}`,{tDepth:{value:null},uInvProj:{value:new z},uPx:{value:new P},uScale:{value:1},uFrame:{value:0}}),this.mAoBlur=t(`
varying vec2 vUv; uniform sampler2D tAo; uniform vec2 uDir;
void main(){
  vec2 c = texture2D(tAo, vUv).xy; float s = c.x, w = 1.;
  for (int i = -4; i <= 4; i++) { if (i == 0) continue;
    vec2 q = texture2D(tAo, vUv + uDir * float(i)).xy;
    float k = exp(-float(i*i) * .09) * exp(-abs(q.y - c.y) * 3.5 / max(c.y * .05, .4)); s += q.x * k; w += k; }
  gl_FragColor = vec4(s / w, c.y, 0., 1.);
}`,{tAo:{value:null},uDir:{value:new P}}),this.mApply=t(`
varying vec2 vUv; uniform sampler2D tColor, tAo;
void main(){
  vec3 c = texture2D(tColor, vUv).rgb; float ao = texture2D(tAo, vUv).x;
  float l = dot(c, vec3(.2126, .7152, .0722));
  float k = mix(ao * ao * .55 + ao * .45, 1., smoothstep(.7, 3., l));
  gl_FragColor = vec4(max(c * mix(vec3(1.), vec3(k) * mix(vec3(1.), vec3(.94, .97, 1.05), 1. - k), .95), 0.), 1.);
}`,{tColor:{value:null},tAo:{value:null}}),this.mDown=t(`
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; uniform float uFirst;
vec3 tap(vec2 o){ vec3 c = min(texture2D(tSrc, vUv + o * uPx).rgb, 60.); if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= max(l - .95, 0.) / max(l, 1e-4); } return c; }
float wt(vec3 c){ return uFirst > .5 ? 1. / (1. + max(c.r, max(c.g, c.b))) : 1.; }
void main(){
  vec3 a = tap(vec2(-1.,-1.)), b = tap(vec2(1.,-1.)), c = tap(vec2(-1.,1.)), d = tap(vec2(1.,1.)), e = tap(vec2(0.));
  vec3 f = tap(vec2(-2.,0.)), g = tap(vec2(2.,0.)), h = tap(vec2(0.,-2.)), i = tap(vec2(0.,2.));
  float wa = wt(a), wb = wt(b), wc = wt(c), wd = wt(d), we = wt(e), wf = wt(f)*.5, wg = wt(g)*.5, wh = wt(h)*.5, wi = wt(i)*.5;
  gl_FragColor = vec4((a*wa+b*wb+c*wc+d*wd+e*we+f*wf+g*wg+h*wh+i*wi) / (wa+wb+wc+wd+we+wf+wg+wh+wi), 1.);
}`,{tSrc:{value:null},uPx:{value:new P},uFirst:{value:0}}),this.mUp=t(`
varying vec2 vUv; uniform sampler2D tSrc, tBase; uniform vec2 uPx; uniform float uMix;
void main(){
  vec3 s = texture2D(tSrc, vUv).rgb * 4.;
  s += (texture2D(tSrc, vUv + uPx*vec2(1.,0.)).rgb + texture2D(tSrc, vUv - uPx*vec2(1.,0.)).rgb + texture2D(tSrc, vUv + uPx*vec2(0.,1.)).rgb + texture2D(tSrc, vUv - uPx*vec2(0.,1.)).rgb) * 2.;
  s += texture2D(tSrc, vUv + uPx).rgb + texture2D(tSrc, vUv - uPx).rgb + texture2D(tSrc, vUv + uPx*vec2(1.,-1.)).rgb + texture2D(tSrc, vUv + uPx*vec2(-1.,1.)).rgb;
  gl_FragColor = vec4(texture2D(tBase, vUv).rgb + s / 16. * uMix, 1.);
}`,{tSrc:{value:null},tBase:{value:null},uPx:{value:new P},uMix:{value:1}}),this.mStreak=t(`
varying vec2 vUv; uniform sampler2D tSrc; uniform float uStep, uFloor;
void main(){
  vec3 s = vec3(0.); float w = 0.;
  for (int i = -14; i <= 14; i++) { float k = exp(-abs(float(i)) * .17); vec3 c = texture2D(tSrc, vUv + vec2(float(i) * uStep, 0.)).rgb;
    float l = max(c.r, max(c.g, c.b)); s += c * max(l - uFloor, 0.) / max(l, 1e-4) * k; w += k; }
  gl_FragColor = vec4(s / w, 1.);
}`,{tSrc:{value:null},uStep:{value:0},uFloor:{value:0}}),this.mRays=t(`
varying vec2 vUv; uniform sampler2D tColor, tDepth; uniform vec2 uSun; uniform float uOn, uPass, uAspect;
void main(){
  if (uPass < .5) {
    float sky = step(.99999, texture2D(tDepth, vUv).x);
    vec3 c = min(texture2D(tColor, vUv).rgb, 6.) * sky;
    vec2 d = (vUv - uSun) * vec2(uAspect, 1.);
    gl_FragColor = vec4(c * smoothstep(.75, .0, length(d)) * uOn, 1.); return;
  }
  vec2 delta = (uSun - vUv) / 40. * .92; vec2 uv = vUv; vec3 s = vec3(0.); float w = 1.;
  uv += delta * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  for (int i = 0; i < 40; i++) { s += texture2D(tColor, uv).rgb * w; w *= .955; uv += delta; }
  gl_FragColor = vec4(s / 40., 1.);
}`,{tColor:{value:null},tDepth:{value:null},uSun:{value:new P},uOn:{value:0},uPass:{value:0},uAspect:{value:1}}),this.mFinal=t(`
varying vec2 vUv; uniform sampler2D tColor, tBloom, tRays, tStreak; uniform float uTime, uAspect, uExposure, uRadial, uSplit, uVignette, uDesat;
uniform vec2 uRadialC; uniform vec4 uWaves[4]; uniform vec3 uTint;
${Gu}
vec3 tone(vec3 x){ // AgX를 어림한 곡선에 대비를 더한다
  const mat3 inM = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  const mat3 outM = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
  x = inM * x; x = clamp((log2(max(x, 1e-6)) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = x*x, x4 = x2*x2;
  x = 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + .4298*x2 + .1191*x - .00232;
  float l = dot(x, vec3(.2126, .7152, .0722));
  x = pow(max(x, 0.), vec3(1.28)); x = mix(vec3(l), x, 1.3);
  x = outM * x; return pow(max(x, 0.), vec3(2.2));
}
vec3 grab(vec2 uv){ return texture2D(tColor, uv).rgb; }
void main(){
  vec2 uv = vUv;
  float ring = 0.;
  for (int i = 0; i < 4; i++) {
    vec4 w = uWaves[i]; if (w.w <= 0.) continue;
    vec2 d = (uv - w.xy) * vec2(uAspect, 1.); float r = length(d);
    float k = exp(-pow((r - w.z) / (.022 + w.z * .12), 2.)) * w.w;
    uv -= d / max(r, 1e-4) / vec2(uAspect, 1.) * k; ring += k;
  }
  vec2 fromC = uv - uRadialC;
  vec3 c;
  if (uRadial > .0005) {
    c = vec3(0.); float w = 0.; float j = hash21(gl_FragCoord.xy + uTime);
    for (int i = 0; i < 12; i++) { float t = (float(i) + j) / 12.; float k = 1. - t * .6; c += grab(uv - fromC * t * uRadial) * k; w += k; }
    c /= w;
  } else c = grab(uv);
  // 흐린 화면 위에 또렷한 색 테두리가 얹히지 않게, 방사 흐림이 셀수록 색 어긋남은 물러난다
  float sp = uSplit * (1. - smoothstep(.004, .03, uRadial) * .8) + ring * .35;
  if (sp > .0002) { vec2 o = fromC * sp; c.r = mix(c.r, grab(uv + o).r, .85); c.b = mix(c.b, grab(uv - o).b, .85); }
  c += texture2D(tBloom, uv).rgb * .105;
  c += texture2D(tRays, uv).rgb * .62;
  vec3 line = texture2D(tStreak, uv).rgb; c += mix(line, vec3(dot(line, vec3(.34))) * vec3(.5, .85, 1.3), .45) * .3;
  vec2 q = (vUv - .5) * vec2(mix(1., uAspect, .55), 1.);
  c *= mix(1., smoothstep(1.02, .3, length(q)), .52 * uVignette);
  c *= uExposure * uTint;
  c = tone(c);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(c, vec3(l), uDesat);
  // 그늘은 푸르게, 밝은 곳은 따뜻하게
  c = mix(c, c * vec3(.9, 1.0, 1.13), (1. - smoothstep(0., .3, l)) * .6);
  c = mix(c, c * vec3(1.05, 1.0, .94), smoothstep(.35, .9, l) * .5);
  c = mix(12.92 * c, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (hash21(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .018;
  gl_FragColor = vec4(c, 1.);
}`,{tColor:{value:null},tBloom:{value:null},tRays:{value:null},tStreak:{value:null},uTime:{value:0},uAspect:{value:1},uExposure:{value:1},uRadial:{value:0},uRadialC:{value:this.fx.radialCenter},uSplit:{value:0},uVignette:{value:1},uDesat:{value:0},uWaves:{value:this.fx.waves},uTint:{value:this.fx.tint}}),this.quad.frustumCulled=!1}resize(e,t){let n=Math.max(2,Math.floor(e)),r=Math.max(2,Math.floor(t));for(let e of[this.main,this.lit,this.aoA,this.aoB,this.rays,this.raysB,this.streak,this.streakB,...this.down,...this.up])e?.depthTexture?.dispose(),e?.dispose();let i={type:T,format:ne,minFilter:h,magFilter:h,depthBuffer:!1},a=new Qi(n,r,C);a.minFilter=f,a.magFilter=f,this.main=new It(n,r,{...i,depthBuffer:!0,depthTexture:a,samples:4}),this.lit=new It(n,r,i);let o=Math.ceil(n/2),s=Math.ceil(r/2);this.aoA=new It(o,s,i),this.aoB=new It(o,s,i),this.rays=new It(Math.ceil(n/4),Math.ceil(r/4),i),this.raysB=new It(Math.ceil(n/4),Math.ceil(r/4),i),this.streak=new It(Math.ceil(n/8),Math.ceil(r/8),i),this.streakB=new It(Math.ceil(n/8),Math.ceil(r/8),i),this.down=[],this.up=[];for(let e=0;e<Zu;e++){let t=2**(e+1);this.down.push(new It(Math.max(2,Math.ceil(n/t)),Math.max(2,Math.ceil(r/t)),i)),e<5&&this.up.push(new It(Math.max(2,Math.ceil(n/t)),Math.max(2,Math.ceil(r/t)),i))}this.shared.uResolution.value.set(n,r),this.shared.uDepth.value=a}pass(e,t){this.quad.material=e,this.renderer.setRenderTarget(t),this.renderer.render(this.quad,this.ortho)}render(e,t,n,r){let{renderer:i,fx:a}=this,o=this.main.width,s=this.main.height;this.frame=(this.frame+1)%64,this.shared.uTime.value=r,this.shared.uNear.value=n.near,this.shared.uFar.value=n.far,i.setRenderTarget(this.main),i.autoClear=!0,i.render(e,n),i.autoClear=!1;let c=this.main.depthTexture,l=this.mAo.uniforms;l.tDepth.value=c,l.uInvProj.value.copy(n.projectionMatrixInverse),l.uPx.value.set(1/o,1/s),l.uScale.value=n.projectionMatrix.elements[5]*.5,l.uFrame.value=0,this.pass(this.mAo,this.aoA),this.mAoBlur.uniforms.tAo.value=this.aoA.texture,this.mAoBlur.uniforms.uDir.value.set(1/this.aoA.width,0),this.pass(this.mAoBlur,this.aoB),this.mAoBlur.uniforms.tAo.value=this.aoB.texture,this.mAoBlur.uniforms.uDir.value.set(0,1/this.aoA.height),this.pass(this.mAoBlur,this.aoA),this.mApply.uniforms.tColor.value=this.main.texture,this.mApply.uniforms.tAo.value=this.aoA.texture,this.pass(this.mApply,this.lit),i.setRenderTarget(this.lit),i.render(t,n);let u=this.lit.texture,d=o,f=s;for(let e=0;e<Zu;e++){let t=this.mDown.uniforms;t.tSrc.value=u,t.uPx.value.set(1/d,1/f),t.uFirst.value=+(e===0),this.pass(this.mDown,this.down[e]),u=this.down[e].texture,d=this.down[e].width,f=this.down[e].height}let p=this.down[5];for(let e=4;e>=0;e--){let t=this.mUp.uniforms;t.tSrc.value=p.texture,t.tBase.value=this.down[e].texture,t.uPx.value.set(1/p.width,1/p.height),t.uMix.value=.92,this.pass(this.mUp,this.up[e]),p=this.up[e]}let m=this.mStreak.uniforms;m.tSrc.value=this.down[2].texture,m.uStep.value=.0022,m.uFloor.value=3,this.pass(this.mStreak,this.streakB),m.tSrc.value=this.streakB.texture,m.uStep.value=.0125,m.uFloor.value=0,this.pass(this.mStreak,this.streak);let h=new R().copy(Hu).multiplyScalar(500).add(n.position),g=new R().copy(Hu).dot(n.getWorldDirection(new R));h.project(n);let _=this.mRays.uniforms;_.uSun.value.set(h.x*.5+.5,h.y*.5+.5),_.uOn.value=Math.min(Math.max((g-.1)*2,0),1),_.uAspect.value=o/s,_.tDepth.value=c,_.tColor.value=this.lit.texture,_.uPass.value=0,this.pass(this.mRays,this.raysB),_.tColor.value=this.raysB.texture,_.uPass.value=1,this.pass(this.mRays,this.rays);let v=this.mFinal.uniforms;v.tColor.value=this.lit.texture,v.tBloom.value=this.up[0].texture,v.tRays.value=this.rays.texture,v.tStreak.value=this.streak.texture,v.uTime.value=r,v.uAspect.value=o/s,v.uExposure.value=a.exposure,v.uRadial.value=a.radial,v.uSplit.value=a.split,v.uVignette.value=a.vignette,v.uDesat.value=a.desaturate,this.pass(this.mFinal,null),i.autoClear=!0}};function $u(e){return new qr({side:1,depthWrite:!1,depthTest:!e,uniforms:{uTime:{value:0}},vertexShader:`
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.);
  gl_Position = p.xyww;
}`,fragmentShader:`
varying vec3 vDir; uniform float uTime;
${Gu}
${Ku}
void main(){
  vec3 d = normalize(vDir);
  vec3 c = skyBase(d);
  float sun = max(dot(d, SUN_DIR), 0.);
  if (d.y > 0.) {
    // 낮게 깔린 폭풍 구름
    vec2 p = d.xz / (d.y + .13);
    float t = uTime * .004;
    vec2 w = vec2(fbm(p * .55 + t), fbm(p * .55 + 5.2 - t));
    float n = fbm(p * .85 + w * 1.7 + vec2(t * 2., 0.));
    float dens = smoothstep(.42, .74, n);
    float thick = smoothstep(.5, .86, n);
    // 해 쪽으로 조금 옮긴 자리의 밀도로 가장자리 빛을 어림한다
    vec2 toSun = normalize(SUN_DIR.xz) * .16;
    float n2 = fbm((p + toSun) * .85 + w * 1.7 + vec2(t * 2., 0.));
    float rim = clamp((n - n2) * 3.2 + .35, 0., 1.);
    float az = max(dot(normalize(d.xz), normalize(SUN_DIR.xz)), 0.);
    vec3 dark = mix(vec3(.05, .066, .09), vec3(.19, .105, .09), az * az);
    vec3 lit = mix(vec3(.17, .19, .235), vec3(1.7, .66, .24), pow(az, 2.4));
    vec3 cloud = mix(lit, dark, clamp(thick * .95 + (1. - rim) * .45, 0., 1.));
    cloud += vec3(2., .8, .28) * pow(sun, 14.) * (1. - thick) * .9;
    float fade = smoothstep(.0, .11, d.y);
    c = mix(c, cloud, dens * fade * .93);
  } else {
    c = mix(skyBase(vec3(d.x, .01, d.z)), vec3(.05, .05, .058), smoothstep(0., -.12, d.y));
  }
  ${e?`
  // 기체를 다듬는 조명판. 눈에 보이는 하늘에는 없고 반사에만 비친다.
  float cardA = smoothstep(.1, .0, abs(d.y - .42) - .1) * smoothstep(.75, .93, dot(normalize(d.xz), normalize(vec2(.9, -.45))));
  float cardB = smoothstep(.05, .0, abs(d.y - .62) - .07) * smoothstep(.7, .95, dot(normalize(d.xz), normalize(vec2(-.75, -.7))));
  c += vec3(.72, .84, 1.) * cardA * 2.2 + vec3(.85, .9, 1.) * cardB * 1.8;
  c += vec3(4.5, 1.9, .7) * smoothstep(.985, .998, sun);`:`
  float disc = smoothstep(.99915, .9995, sun);
  c += vec3(34., 15., 5.) * disc;`}
  gl_FragColor = vec4(c, 1.);
}`})}var ed=class{mesh;environment;constructor(e){this.mesh=new Ir(new yc(1,48,32),$u(!1)),this.mesh.frustumCulled=!1,this.mesh.renderOrder=-100;let t=new Li(e),n=new Ts,r=new Ir(new yc(10,64,32),$u(!0));r.frustumCulled=!1,n.add(r),this.environment=t.fromScene(n,0,.1,100).texture,r.geometry.dispose(),r.material.dispose(),t.dispose()}update(e){this.mesh.material.uniforms.uTime.value=e}},td=Math.PI/180,nd=1e-6;function rd(e){let[t,n,r]=e.rot??[0,0,0],i=new zt().setFromEuler(new Tn(t*td,n*td,r*td,`YXZ`)),a=e.at??[0,0,0];return new z().compose(new R(...a),i,new R(1,1,1))}function id(e){let t=Math.abs(e.y)>.92?new R(0,0,e.y>0?-1:1):new R(0,1,0),n=new R().crossVectors(t,e).normalize();return[n,new R().crossVectors(e,n)]}function ad(e,t,n){let r={pts:[],nb:[]},i=e.pts.length;for(let a=0;a<i;a++){let o=e.pts[a],s=e.pts[(a+1)%i],c=t.n.dot(o)-t.d,l=t.n.dot(s)-t.d,u=c<=nd,d=l<=nd;if(u&&(r.pts.push(o),r.nb.push(e.nb[a])),u!==d){let t=o.clone().lerp(s,c/(c-l));r.pts.push(t),r.nb.push(u?n:e.nb[a])}}return od(r)}function od(e){let t={pts:[],nb:[]},n=e.pts.length;for(let r=0;r<n;r++){let i=e.pts[r],a=e.pts[(r+1)%n];i.distanceToSquared(a)<1e-9||(t.pts.push(i),t.nb.push(e.nb[r]))}return t}function sd(e){return e.map((t,n)=>{let[r,i]=id(t.n),a=t.n.clone().multiplyScalar(t.d),o={pts:[a.clone().addScaledVector(r,-200).addScaledVector(i,-200),a.clone().addScaledVector(r,200).addScaledVector(i,-200),a.clone().addScaledVector(r,200).addScaledVector(i,200),a.clone().addScaledVector(r,-200).addScaledVector(i,200)],nb:[-1,-1,-1,-1]};for(let t=0;t<e.length&&o.pts.length>=3;t++)t!==n&&(o=ad(o,e[t],t));return o.pts.length>=3?o:{pts:[],nb:[]}})}function cd(e){let t=new R,n=0,r=e[0],i=new R,a=new R;for(let o=1;o+1<e.length;o++){i.subVectors(e[o],r),a.subVectors(e[o+1],r);let s=i.cross(a).length()/2;n+=s,t.addScaledVector(r,s/3).addScaledVector(e[o],s/3).addScaledVector(e[o+1],s/3)}return n>0?t.divideScalar(n):r.clone()}function ld(e,t,n){let r=new R().subVectors(n,t);return new R().subVectors(e,t).cross(r).length()/Math.max(r.length(),nd)}function ud(e,t,n){let r=e.length,i=e.map((i,a)=>{let o=e[(a+1)%r],s=new R().crossVectors(t,new R().subVectors(o,i)).normalize();return{n:s.clone().negate(),d:-s.dot(i)-n}}),a={pts:e.map(e=>e.clone()),nb:e.map((e,t)=>t)};for(let e=0;e<r;e++)if(a=ad(a,i[e],e),a.pts.length<3)return null;return a.pts}var J=class e{pos=[];nor=[];col=[];surf=[];face=[];seed=[];faces=0;pieces=0;get vertexCount(){return this.pos.length/3}mirrored(){let t=new e,n=this.vertexCount;for(let e=0;e<n;e+=3)for(let n of[e,e+2,e+1]){t.pos.push(-this.pos[n*3],this.pos[n*3+1],this.pos[n*3+2]),t.nor.push(-this.nor[n*3],this.nor[n*3+1],this.nor[n*3+2]),t.col.push(this.col[n*3],this.col[n*3+1],this.col[n*3+2]);for(let e=0;e<4;e++)t.surf.push(this.surf[n*4+e]);t.face.push(-this.face[n*3],this.face[n*3+1],this.face[n*3+2]),t.seed.push(-this.seed[n])}return t}append(e){for(let t of[`pos`,`nor`,`col`,`surf`,`face`,`seed`]){let n=e[t],r=this[t];for(let e=0;e<n.length;e++)r.push(n[e])}return this}toGeometry(){let e=new wr;return e.setAttribute(`position`,new pr(new Float32Array(this.pos),3)),e.setAttribute(`normal`,new pr(new Float32Array(this.nor),3)),e.setAttribute(`color`,new pr(new Float32Array(this.col),3)),e.setAttribute(`aSurf`,new pr(new Float32Array(this.surf),4)),e.setAttribute(`aFace`,new pr(new Float32Array(this.face),3)),e.setAttribute(`aSeed`,new pr(new Float32Array(this.seed),1)),e.computeBoundingSphere(),e}box(e){let[t,n,r]=e.size,[i,a]=e.top??[1,1],[o,s]=e.shift??[0,0],c=(e,c,l)=>c<0?new R(e*t/2,-n/2,l*r/2):new R(e*t*i/2+o,n/2,l*r*a/2+s),l=[];for(let e of[-1,1])for(let t of[-1,1])for(let n of[-1,1])l.push(c(e,t,n));let u=(e,t,n,r)=>{let i=new R().subVectors(t,e).cross(new R().subVectors(n,e)).normalize();return i.dot(r)<0&&i.negate(),{n:i,d:i.dot(e)}},d=[u(c(1,-1,-1),c(1,-1,1),c(1,1,1),new R(1,0,0)),u(c(-1,-1,-1),c(-1,-1,1),c(-1,1,1),new R(-1,0,0)),{n:new R(0,1,0),d:n/2},{n:new R(0,-1,0),d:n/2},u(c(-1,-1,1),c(1,-1,1),c(1,1,1),new R(0,0,1)),u(c(-1,-1,-1),c(1,-1,-1),c(1,1,-1),new R(0,0,-1))];for(let[t,n,r,i]of e.cut??[]){let e=new R(t,n,r).normalize(),a=Math.max(...l.map(t=>e.dot(t)));d.push({n:e,d:a*i})}return this.convex(d,e),this}convex(e,t){let n=rd(t),r=new F().getNormalMatrix(n),i=this.nextSeed(),a=t.bevel??.05,o=sd(e),s=e.slice(),c=[];for(let t=0;a>0&&t<e.length;t++){let n=o[t];for(let r=0;r<n.pts.length;r++){let i=n.nb[r];if(i<=t)continue;let o=e[t].n,l=e[i].n;if(o.dot(l)>.985)continue;let u=n.pts[r],d=n.pts[(r+1)%n.pts.length],f=new R().crossVectors(o,new R().subVectors(d,u)).normalize(),p=o.clone().add(l).normalize();s.push({n:p,d:p.dot(u.clone().addScaledVector(f,a))}),c.push([t,i])}}let l=a>0?sd(s):o,u=new Map;for(let n of t.faces??[]){let t=new R(...n.dir).normalize(),r=-1,i=.5;for(let n=0;n<e.length;n++){if(l[n].pts.length<3)continue;let a=e[n].n.dot(t);a>i&&(i=a,r=n)}r>=0&&u.set(r,[...u.get(r)??[],n])}for(let a=0;a<e.length;a++){let o=l[a];if(o.pts.length<3)continue;let s=u.get(a)?.[0];s?this.carved(o.pts,e[a].n,t.paint,s,n,r,i):this.flat(o.pts,e[a].n,t.paint,n,r,i)}for(let a=0;a<c.length;a++){let o=l[e.length+a];if(o.pts.length<3)continue;let s=o.pts.map(t=>{let n=new R;for(let r of e)Math.abs(r.n.dot(t)-r.d)<1e-4&&n.add(r.n);if(n.lengthSq()<1e-6)for(let t of c[a])n.add(e[t].n);return n.normalize()});this.fan(o.pts,s,t.paint,1,n,r,i)}}flat(e,t,n,r,i,a){this.fan(e,e.map(()=>t),n,0,r,i,a)}carved(e,t,n,r,i,a,o){let s=ud(e,t,r.inset);if(!s||s.length!==e.length){this.flat(e,t,n,i,a,o);return}let c=r.paint??n,l=t.clone().multiplyScalar(-r.depth),u=s.map(e=>e.clone().add(l)),d=0,f=1/0;for(let t=0;t<s.length;t++){let n=s[t].distanceToSquared(e[0]);n<f&&(f=n,d=t)}let p=(e,t)=>e[(t+d)%e.length],m=e.length;for(let l=0;l<m;l++){let d=e[l],f=e[(l+1)%m],h=p(s,l),g=p(s,l+1);this.quad(d,f,g,h,t,t,t,t,n,0,i,a,o,[0,0,r.inset,r.inset]);let _=p(u,l),v=p(u,l+1),y=new R().subVectors(g,h).cross(t).normalize();r.depth>0?(y.negate(),this.quad(h,g,v,_,y,y,y,y,c,.35,i,a,o,[0,0,0,0])):this.quad(h,g,v,_,y,y,t,t,c,1,i,a,o,[0,0,0,0])}r.slats?this.slats(u,t,r,c,i,a,o):r.then?this.carved(u,t,c,r.then,i,a,o):this.flat(u,t,c,i,a,o)}slats(e,t,n,r,i,a,o){let[s,c]=id(t),l=n.slatsVertical?s:c,u=Math.min(...e.map(e=>l.dot(e))),d=Math.max(...e.map(e=>l.dot(e))),f=n.slats??1,p=(d-u)/f,m=Math.abs(n.depth)*.85;for(let n=0;n<f;n++){let s=u+p*n,c=s+p*.9,d={pts:e.map(e=>e.clone()),nb:e.map((e,t)=>t)};if(d=ad(d,{n:l.clone().negate(),d:-s},-1),d.pts.length>=3&&(d=ad(d,{n:l,d:c},-1)),d.pts.length<3)continue;let f=d.pts.map(e=>e.clone().addScaledVector(t,m*(l.dot(e)-s)/(c-s))),h=t.clone().multiplyScalar(c-s).addScaledVector(l,-m).normalize();this.flat(f,h,r,i,a,o)}this.flat(e,t,{...r,color:526603,rough:.9,metal:.1},i,a,o)}extrude(e){let t=rd(e),n=new F().getNormalMatrix(t),r=this.nextSeed(),i=e.bevel??.04,a=e.outline.map(([e,t])=>new P(e,t));gc.area(a)<0&&(a=a.reverse());let o=a.length,s=t=>(typeof e.thick==`number`?e.thick:e.thick(t.x,t.y))/2,c=a.map((e,t)=>{let n=a[(t+1)%o];return new R(n.y-e.y,e.x-n.x,0).normalize()}),l=a.map((e,t)=>{let n=c[(t+o-1)%o],r=c[t],a=new P(n.x+r.x,n.y+r.y),s=a.length();if(s<1e-4)return e.clone();a.divideScalar(s);let l=Math.max(a.x*r.x+a.y*r.y,.35);return e.clone().addScaledVector(a,-i/l)}),u=gc.triangulateShape(l,[]),d=e.edgePaint??e.paint;for(let f of[1,-1]){let p=new R(0,0,f),m=l.map((e,t)=>new R(e.x,e.y,f*s(a[t])));for(let[i,a,o]of u){let s=(f>0?[i,a,o]:[i,o,a]).map(e=>m[e]),c=new R().subVectors(s[1],s[0]).cross(new R().subVectors(s[2],s[0]));c.lengthSq()<1e-12||(c.normalize(),c.dot(p)<0&&c.negate(),this.tri(s[0],s[1],s[2],c,c,c,e.paint,0,t,n,r,[.3,.3,.3]))}for(let e=0;e<o;e++){let l=(e+1)%o,u=e=>new R(a[e].x,a[e].y,f*Math.max(s(a[e])-i,0)),h=c[e];f>0?this.quad(u(e),u(l),m[l],m[e],h,h,p,p,d,1,t,n,r,[0,0,0,0]):this.quad(u(l),u(e),m[e],m[l],h,h,p,p,d,1,t,n,r,[0,0,0,0])}}for(let e=0;e<o;e++){let l=(e+1)%o,u=Math.max(s(a[e])-i,0),f=Math.max(s(a[l])-i,0);if(u+f<1e-4)continue;let p=new R(a[e].x,a[e].y,-u),m=new R(a[l].x,a[l].y,-f),h=new R(a[l].x,a[l].y,f),g=new R(a[e].x,a[e].y,u),_=c[e];this.quad(p,m,h,g,_,_,_,_,d,0,t,n,r,[0,0,0,0])}return this}lathe(e){let t=rd(e),n=new F().getNormalMatrix(t),r=this.nextSeed(),i=e.seg??24,a=Math.max(...e.profile.map(([e])=>e)),o=0;for(let s=0;s+1<e.profile.length;s++){let[c,l]=e.profile[s],[u,d]=e.profile[s+1],f=e.paints?.[s]??e.paint,p=Math.hypot(u-c,d-l);if(p<1e-6)continue;let m=(d-l)/p,h=-(u-c)/p,g=+(p<.09),[_,v]=[o,o+=p];for(let e=0;e<i;e++){let o=e/i*Math.PI*2,s=(e+1)/i*Math.PI*2,p=(e,t,n)=>new R(Math.sin(n)*e,t,Math.cos(n)*e),y=e=>new R(Math.sin(e)*m,h,Math.cos(e)*m),b=Math.abs(h)>.7&&a<3?void 0:[[o*a,_],[s*a,_],[s*a,v],[o*a,v]];this.quad(p(c,l,o),p(c,l,s),p(u,d,s),p(u,d,o),y(o),y(s),y(s),y(o),f,g,t,n,r,[.05,.05,.05,.05],b)}}return this}drum(e){let{radius:t,height:n}=e,r=e.bevel??.05,i=e.dish??0,a=[[0,-n/2+i],[t*.62,-n/2+i],[t*.72,-n/2],[t-r,-n/2],[t,-n/2+r],[t,n/2-r],[t-r,n/2],[t*.72,n/2],[t*.62,n/2-i],[0,n/2-i]],o=e.cap;return this.lathe({...e,profile:a,...o?{paints:{0:o,1:o,7:o,8:o}}:{}})}tube(e){let t=rd(e),n=new F().getNormalMatrix(t),r=this.nextSeed(),i=e.seg??10,a=e.steps??28,o=e.path.map(e=>new R(...e)),s=e=>{let t=e*(o.length-1),n=Math.min(Math.floor(t),o.length-2),r=t-n,i=o[n],a=o[n+1],s=o[n-1]??i.clone().multiplyScalar(2).sub(a),c=o[n+2]??a.clone().multiplyScalar(2).sub(i),l=(e,t,n,i)=>.5*(2*t+(n-e)*r+(2*e-5*t+4*n-i)*r*r+(3*t-e-3*n+i)*r*r*r);return new R(l(s.x,i.x,a.x,c.x),l(s.y,i.y,a.y,c.y),l(s.z,i.z,a.z,c.z))},c=Array.from({length:a+1},(e,t)=>s(t/a)),l=new R(1,0,0),u=0,d=c.map((t,n)=>{let r=new R().subVectors(c[Math.min(n+1,a)],c[Math.max(n-1,0)]).normalize();Math.abs(l.dot(r))>.95&&(l=new R(0,1,0)),l=l.clone().addScaledVector(r,-l.dot(r)).normalize();let o=new R().crossVectors(r,l);n>0&&(u+=t.distanceTo(c[n-1]));let s=e.rib?e.radius*(Math.floor(u/e.rib)%2==0?1:.82):e.radius;return Array.from({length:i},(e,n)=>{let r=n/i*Math.PI*2,a=l.clone().multiplyScalar(Math.cos(r)).addScaledVector(o,Math.sin(r));return{p:t.clone().addScaledVector(a,s),n:a}})}),f=c.map((e,t)=>t>0?e.distanceTo(c[t-1]):0);for(let e=1;e<f.length;e++)f[e]+=f[e-1];for(let o=0;o<a;o++)for(let a=0;a<i;a++){let s=d[o][a],c=d[o][(a+1)%i],l=d[o+1][(a+1)%i],u=d[o+1][a],[p,m]=[a/i*Math.PI*2*e.radius,(a+1)/i*Math.PI*2*e.radius];this.quad(s.p,c.p,l.p,u.p,s.n,c.n,l.n,u.n,e.paint,0,t,n,r,[.05,.05,.05,.05],[[p,f[o]],[m,f[o]],[m,f[o+1]],[p,f[o+1]]])}return this}nextSeed(){this.pieces++;let e=Math.sin(this.pieces*127.1+11.7)*43758.5453;return e-Math.floor(e)}fan(e,t,n,r,i,a,o){this.faces=(this.faces+1)%61;let s=this.faces*19.3,c=cd(e),l=t.reduce((e,t)=>e.add(t),new R).normalize(),[u,d]=id(l);for(let f=0;f<e.length;f++){let p=e[f],m=e[(f+1)%e.length],h=ld(c,p,m);this.vertex(c,l,n,r,i,a,o,u.dot(c)+s,d.dot(c),h),this.vertex(p,t[f],n,r,i,a,o,u.dot(p)+s,d.dot(p),0),this.vertex(m,t[(f+1)%e.length],n,r,i,a,o,u.dot(m)+s,d.dot(m),0)}}quad(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m){this.tri(e,t,n,i,a,o,c,l,u,d,f,[p[0],p[1],p[2]],m&&[m[0],m[1],m[2]]),this.tri(e,n,r,i,o,s,c,l,u,d,f,[p[0],p[2],p[3]],m&&[m[0],m[2],m[3]])}tri(e,t,n,r,i,a,o,s,c,l,u,d,f){let p=new R().subVectors(t,e).cross(new R().subVectors(n,e));if(p.lengthSq()<1e-14)return;let m=r.clone().add(i).add(a),[h,g]=id(m.normalize()),_=p.dot(m)<0,v=(e,t)=>f?.[t]??[h.dot(e),g.dot(e)],y=[[e,r,d[0],v(e,0)],[t,i,d[1],v(t,1)],[n,a,d[2],v(n,2)]];_&&y.push(y.splice(1,1)[0]);for(let[e,t,n,[r,i]]of y)this.vertex(e,t,o,s,c,l,u,r,i,n)}tmpP=new R;tmpN=new R;tmpC=new B;vertex(e,t,n,r,i,a,o,s,c,l){let u=this.tmpP.copy(e).applyMatrix4(i),d=this.tmpN.copy(t).applyMatrix3(a).normalize(),f=this.tmpC.set(n.color);this.pos.push(u.x,u.y,u.z),this.nor.push(d.x,d.y,d.z),this.col.push(f.r,f.g,f.b),this.surf.push(n.metal,n.rough,n.glow??0,r),this.face.push(s,c,l),this.seed.push(o)}},Y={concrete:{color:7829626,metal:0,rough:.82},concreteDark:{color:4671821,metal:0,rough:.85},steel:{color:5067353,metal:.65,rough:.5},steelDark:{color:2435117,metal:.6,rough:.58},pipe:{color:7171952,metal:.55,rough:.46},rust:{color:7027236,metal:.35,rough:.68},dish:{color:11119531,metal:.15,rough:.52},yellow:{color:11039766,metal:.2,rough:.55},red:{color:8135703,metal:.2,rough:.58},blue:{color:2178394,metal:.2,rough:.58},green:{color:2902592,metal:.2,rough:.58},black:{color:1052948,metal:.4,rough:.6},glass:{color:790808,metal:.6,rough:.14},lamp:{color:16765600,metal:0,rough:.4,glow:11},flood:{color:13625087,metal:0,rough:.4,glow:14},window:{color:16758118,metal:0,rough:.3,glow:2.2},windowCold:{color:10275839,metal:0,rough:.3,glow:1.6},beacon:{color:16723992,metal:0,rough:.4,glow:16}},dd=Math.PI/180,fd=class{s;x;z;yaw;cos;sin;constructor(e,t,n,r){this.s=e,this.x=t,this.z=n,this.yaw=r,this.cos=Math.cos(r*dd),this.sin=Math.sin(r*dd)}at([e,t,n]){return[this.x+e*this.cos+n*this.sin,t,this.z-e*this.sin+n*this.cos]}turn(e=[0,0,0]){return[e[0],e[1]+this.yaw,e[2]]}box(e,t,n,r={}){return this.s.box({bevel:.08,...r,size:e,paint:n,at:this.at(t),rot:this.turn(r.rot)}),this}drum(e,t,n,r,i,a=20){return this.s.drum({radius:e,height:t,at:this.at(n),rot:this.turn(i),seg:a,bevel:Math.min(e*.12,.25),paint:r}),this}pipe(e,t,n,r=12,i=0){return this.s.tube({path:t.map(e=>this.at(e)),radius:e,steps:r,seg:10,rib:i,paint:n}),this}beam(e,t,n,r,i=0){let a=new R(...this.at(e)),o=new R(...this.at(t)),s=o.clone().sub(a),c=s.length();s.divideScalar(c);let l=a.add(o).multiplyScalar(.5);return this.s.box({size:[n,c,n],at:[l.x,l.y,l.z],rot:[Math.acos(s.y)/dd,Math.atan2(s.x,s.z)/dd,0],bevel:i,paint:r}),this}rail(e,t,n=2.4){let r=Math.max(1,Math.round(Math.hypot(t[0]-e[0],t[1]-e[1],t[2]-e[2])/n)),i=(n,r)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n+r,e[2]+(t[2]-e[2])*n];for(let e=0;e<=r;e++)this.beam(i(e/r,0),i(e/r,1.1),.09,Y.yellow);return this.beam(i(0,1.1),i(1,1.1),.09,Y.yellow),this.beam(i(0,.55),i(1,.55),.06,Y.yellow),this}lattice(e,t,n,r,i,a,o){let s=(i,a)=>{let o=(n+(r-n)*a)/2;return[e[0]+(t[0]-e[0])*a+(i===0||i===3?-o:o),e[1]+(t[1]-e[1])*a,e[2]+(t[2]-e[2])*a+(i<2?-o:o)]};for(let e=0;e<4;e++){let t=(e+1)%4;this.beam(s(e,0),s(e,1),a,o);for(let n=0;n<i;n++){let[r,c]=[n/i,(n+1)/i];this.beam(s(n%2?e:t,r),s(n%2?t:e,c),a*.55,o),this.beam(s(e,c),s(t,c),a*.6,o)}}return this}};function pd(e,t,n,r,i,a,o=r*1.15){let s=new fd(e,t,n,i);s.box([r*1.2,o*.6,r*1.2],[0,o*.3,0],Y.concrete,{top:[.72,.72],bevel:.3,faces:[{dir:[0,0,1],inset:r*.12,depth:r*.05,paint:Y.concreteDark,slats:8}]}),s.drum(r*.36,o*.45,[0,o*.78,0],Y.steel,void 0,28);for(let e of[-1,1])s.box([r*.12,r*.7,r*.5],[e*r*.34,o*1.05,-r*.05],Y.steelDark,{top:[1,.5],bevel:.15});let c=new zt().setFromAxisAngle(new R(1,0,0),a*dd),l=(e,t,n)=>{let r=new R(e,t,n).applyQuaternion(c);return[r.x,r.y+o*1.12,r.z]},u=e=>r*.32*e*e+r*.18,d=Array.from({length:13},(e,t)=>[r*t/12,u(t/12)]),f={at:s.at(l(0,0,0)),rot:s.turn([a,0,0]),seg:60};e.lathe({...f,paint:Y.dish,profile:[...d].reverse()}),e.lathe({...f,paint:Y.steel,profile:[...d.map(([e,t])=>[e,t-.4]),[r,r*.5]]});let p=(e,t,n)=>l(Math.sin(e)*r*t,u(t)-n,Math.cos(e)*r*t);for(let e=0;e<20;e++){let t=e/20*Math.PI*2,n=(e+1)/20*Math.PI*2;s.beam(p(t,.16,r*.12),p(t,.97,.5),r*.012,Y.steel),s.beam(p(t,.16,r*.12),p(t,.55,.5),r*.01,Y.steel);for(let e of[.55,.97])s.beam(p(t,e,.6),p(n,e,.6),r*.01,Y.steel)}for(let e=0;e<4;e++){let t=e/4*Math.PI*2+.4;s.beam(p(t,.8,-.1),l(0,r*1.02,0),r*.011,Y.steel)}e.drum({radius:r*.085,height:r*.2,at:s.at(l(0,r*1.02,0)),rot:s.turn([a,0,0]),bevel:.1,seg:18,paint:Y.black}),s.box([.7,.7,.7],l(0,r*1.16,0),Y.beacon,{bevel:.05})}function md(e,t,n,r,i,a,o){let s=new fd(e,t,n,r),c=.62,l=e=>a*(1-.7*Math.min(e/c,1)),u=(e,t)=>{let n=l(t)/2;return[e===0||e===3?-n:n,i*t,e<2?-n:n]};for(let e=0;e<4;e++){let[t,,n]=u(e,0);s.box([a*.2,6,a*.2],[t,3,n],Y.concrete,{top:[.7,.7],bevel:.25}),s.beam(u(e,0),u(e,c),a*.06,Y.steel,.2)}let d=[.13,.26,.39,.51,c];d.forEach((e,t)=>{let n=t===0?.02:d[t-1];for(let t=0;t<4;t++){let r=(t+1)%4;s.beam(u(t,e),u(r,e),a*.035,Y.steel),s.beam(u(t,n),u(r,e),a*.02,Y.steelDark),s.beam(u(r,n),u(t,e),a*.02,Y.steelDark)}let r=l(e)+5;s.box([r,.9,r],[0,i*e,0],Y.steelDark,{bevel:.12});let c=r/2;for(let t of[-1,1])s.rail([-c,i*e+.45,t*c],[c,i*e+.45,t*c],3.4),s.rail([t*c,i*e+.45,-c],[t*c,i*e+.45,c],3.4);for(let t=0;t<4;t++){let t=3.5+o()*l(e)*.22,n=4+o()*i*.05,r=(o()-.5)*l(e)*.8,a=(o()-.5)*l(e)*.8;s.box([t,n,t*(.7+o()*.6)],[r,i*e+n/2,a],o()<.3?Y.rust:Y.steel,{bevel:.15,faces:[{dir:[0,0,-1],inset:.5,depth:.25,paint:Y.black,slats:6},{dir:[1,0,0],inset:.5,depth:.2,paint:Y.steelDark,slats:4}]}),o()<.6&&s.box([t*.6,.6,.2],[r,i*e+n*.75,a-t*.72],o()<.5?Y.window:Y.windowCold,{bevel:.03})}});let f=a*.17;s.box([f,i*c,f],[0,i*c/2,0],Y.concreteDark,{bevel:.4});for(let e=0;e<7;e++){let t=e/7*Math.PI*2,n=f*.86;s.pipe(.45+o()*.5,[[Math.sin(t)*n,0,Math.cos(t)*n],[Math.sin(t)*n,i*c*(.6+o()*.4),Math.cos(t)*n]],o()<.3?Y.rust:Y.pipe,2)}s.lattice([0,i*c,0],[0,i*.95,0],a*.24,a*.08,9,a*.018,Y.steel);for(let t of[.7,.8,.88]){let n=a*(.3-(t-.7)*.7);e.lathe({at:s.at([0,i*t,0]),rot:s.turn(),seg:24,paint:Y.steelDark,profile:[[n*.8,0],[n,0],[n,.7],[n*.8,.7]]});for(let e=0;e<10;e++){let r=e/10*Math.PI*2;s.box([1.3,i*.055,.6],[Math.sin(r)*n,i*(t+.02),Math.cos(r)*n],Y.dish,{rot:[0,r/dd,0],bevel:.1})}}for(let e=0;e<6;e++){let e=o()*360,t=.2+o()*.45,n=l(t)*.5+1.6,[r,a]=[Math.sin(e*dd)*n,Math.cos(e*dd)*n];s.drum(2.4+o()*2.4,1.4,[r,i*t+4,a],Y.dish,[84,e,0],24)}s.beam([0,i*.95,0],[0,i*1.08,0],.5,Y.steel),s.box([1.2,1.2,1.2],[0,i*1.085,0],Y.beacon,{bevel:.1});for(let e=0;e<4;e++)for(let t of[.26,.51]){let[n,r,i]=u(e,t);s.box([.8,.8,.8],[n*1.12,r+1.4,i*1.12],Y.beacon,{bevel:.08})}}function hd(e,t,n,r,i,a){let o=new fd(e,t,n,r);for(let e of[-1,1]){let t=e*i/2;for(let n of[-1,1]){o.lattice([t,3,n*11],[t-e*2,a,n*3.4],4.4,3,9,.6,Y.yellow),o.box([5.6,3,7.5],[t,1.5,n*11],Y.steelDark,{bevel:.2,faces:[{dir:[e,0,0],inset:.4,depth:.2,paint:Y.black,slats:3}]});for(let e of[-2.3,2.3])o.drum(1.1,1.2,[t,1.1,n*11+e],Y.steel,[0,0,90],18)}o.beam([t,a*.36,-8.5],[t,a*.36,8.5],1.4,Y.yellow),o.beam([t,a*.68,-5.8],[t,a*.68,5.8],1.2,Y.yellow)}for(let e of[-1,1]){let t=e*4,n=i/2+16;for(let e of[a,a+7])o.beam([-n,e,t],[n,e,t],1.1,Y.yellow,.08);for(let r=0;r<20;r++){let[i,s]=[-n+2*n*r/20,-n+2*n*(r+1)/20];o.beam([r%2?i:s,a,t],[r%2?s:i,a+7,t],.55,Y.yellow),o.beam([s,a,t],[s,a+7,t],.4,Y.yellow),e>0&&o.beam([s,a,-4],[s,a,4],.4,Y.steelDark)}o.rail([-n,a+7.5,t],[n,a+7.5,t],3.6)}let s=i*.17;o.box([13,4.2,11],[s,a+9.4,0],Y.steel,{bevel:.2,faces:[{dir:[0,0,-1],inset:.6,depth:.3,paint:Y.black,slats:5}]}),o.drum(1.9,9,[s-2,a+12.4,0],Y.rust,[90,0,0],24),o.box([5,4,5],[s-13,a-2.2,-2],Y.steelDark,{bevel:.2}),o.box([4.2,1.5,.2],[s-13,a-1.6,-4.55],Y.window,{bevel:.03});for(let[e,t]of[[-1.6,-1.4],[1.6,-1.4],[-1.6,1.4],[1.6,1.4]])o.beam([s+e,a*.62,t],[s+e,a+7.5,t],.2,Y.black);o.box([5.4,3.4,4.2],[s,a*.6,0],Y.yellow,{top:[.8,.8],bevel:.25,faces:[{dir:[0,0,-1],inset:.5,depth:.25,paint:Y.black}]}),e.lathe({at:o.at([s,a*.6-4.6,0]),rot:o.turn([90,90,0]),seg:20,paint:Y.steelDark,profile:[[1.5,-.5],[2.6,-.5],[2.6,.5],[1.5,.5],[1.5,-.5]]});for(let e of[-1,1])o.box([1.6,.8,.5],[e*i*.28,a-1,-4.4],Y.flood,{rot:[35,0,0],bevel:.05})}function gd(e,t,n,r,i,a,o){let s=new fd(e,t,n,r);s.box([i,a,5],[0,a/2,0],Y.concrete,{top:[1,.62],shift:[0,.7],bevel:.2});let c=Math.round(i/9);for(let e=0;e<=c;e++)s.box([1.5,a*.96,3],[-i/2+i*e/c,a*.48,-3],Y.concrete,{top:[.8,.3],shift:[0,1],bevel:.12});s.box([i+1,.9,5.2],[0,a+.4,.4],Y.concreteDark,{bevel:.12}),s.rail([-i/2,a+.85,-1.8],[i/2,a+.85,-1.8],2.8),[[1.1,.55],[2.5,.42],[3.5,.3]].forEach(([e,t],n)=>s.pipe(t,[[-i/2,e,-4.9],[i/2,e,-4.9]],n===1?Y.rust:Y.pipe,2));for(let e=0;e<c;e++){let t=-i/2+i*(e+.5)/c,n=o();n<.25?(s.box([1.3,2.3,.3],[t,5.6,-2.6],Y.steelDark,{bevel:.04}),s.box([.5,.18,.3],[t,7.1,-2.75],Y.lamp,{bevel:.03}),s.box([3.4,.2,2.2],[t,4.4,-3.6],Y.steel,{bevel:.03}),s.rail([t-1.7,4.5,-4.6],[t+1.7,4.5,-4.6],1.7),s.beam([t+1.7,4.4,-4],[t+6,0,-4],.3,Y.steel)):n<.55?s.box([4.6,3.2,1.6],[t,a*.62,-2.6],Y.steel,{bevel:.12,faces:[{dir:[0,0,-1],inset:.35,depth:.25,paint:Y.black,slats:6}]}):n<.75&&s.pipe(.5,[[t,.5,-4.4],[t,a*.55,-4],[t,a*.8,-2.6],[t,a+.4,-2.2]],Y.pipe,14),e%2==0&&s.box([1.8,.7,.5],[t,a-1,-2.3],Y.flood,{rot:[40,0,0],bevel:.05})}}function _d(e,t,n,r,i,a,o,s){let c=new fd(e,t,n,r);c.box([i,a,o],[0,a/2,0],s()<.5?Y.concrete:Y.concreteDark,{bevel:.25});let l=Math.max(2,Math.round(i/6));for(let e of[-1,1]){for(let t=0;t<=l;t++)c.box([1,a,1.2],[-i/2+i*t/l,a/2,e*o/2],Y.concrete,{bevel:.08});for(let t=0;t<l;t++){let n=-i/2+i*(t+.5)/l;if(s()<.4)c.box([i/l*.66,a*.36,.7],[n,a*.7,e*o/2],Y.steel,{bevel:.06,faces:[{dir:[0,0,e],inset:.2,depth:.2,paint:Y.black,slats:9}]});else for(let t=3;t<a-1;t+=3)s()<.7&&c.box([1.7,.8,.2],[n+(s()-.5),t,e*o/2+e*.05],s()<.26?Y.window:s()<.2?Y.windowCold:Y.glass,{bevel:.02})}c.pipe(.6,[[-i/2-3,a*.42,e*o/2+e*1.6],[i/2+3,a*.42,e*o/2+e*1.6]],Y.pipe,2),c.pipe(.35,[[-i/2-3,a*.5,e*o/2+e*1.5],[i/2+3,a*.5,e*o/2+e*1.5]],Y.rust,2)}c.box([i+.8,.7,o+.8],[0,a,0],Y.steelDark,{bevel:.1});for(let e of[-1,1])c.rail([-i/2,a+.35,e*o/2],[i/2,a+.35,e*o/2],2.8);for(let t=0;t<3;t++){let t=2+s()*2.4,n=5+s()*9,[r,l]=[(s()-.5)*i*.75,(s()-.5)*o*.5];c.drum(t,n,[r,a+n/2,l],s()<.3?Y.rust:Y.pipe,void 0,26);for(let i of[.25,.75])e.lathe({at:c.at([r,a+n*i,l]),seg:26,paint:Y.steelDark,profile:[[t,0],[t+.16,.05],[t+.16,.45],[t,.5]]});c.pipe(.4,[[r,a+n,l],[r+t,a+n+2,l],[r+t*2,a+n*.6,l],[r+t*2,a,l]],Y.pipe,16)}for(let e=0;e<4;e++)c.box([2.4+s()*4,2+s()*3,2.4+s()*3],[(s()-.5)*i*.85,a+1.6,(s()-.5)*o*.8],Y.steel,{bevel:.1,faces:[{dir:[0,0,-1],inset:.3,depth:.2,paint:Y.black,slats:5}]});let u=a*1.2+14+s()*22,d=(s()<.5?-1:1)*i*.38;e.lathe({at:c.at([d,a,0]),seg:22,paint:Y.concrete,paints:{2:Y.red,4:Y.red},profile:[[2.4,0],[1.9,u*.72],[1.95,u*.72],[1.9,u*.8],[1.9,u*.88],[1.85,u],[1.5,u],[1.5,u*.9]]}),c.box([.6,.6,.6],[d+2,a+u,0],Y.beacon,{bevel:.05})}function vd(e,t,n,r){let i={inset:.14,depth:.08,paint:r,slats:34,slatsVertical:!0};e.box({size:[2.44,2.6,12.2],at:[t[0],t[1]+1.3,t[2]],rot:[0,n,0],bevel:.06,paint:r,faces:[{...i,dir:[1,0,0]},{...i,dir:[-1,0,0]},{dir:[0,0,1],inset:.12,depth:.06,paint:r,slats:2,slatsVertical:!0}]})}function yd(e,t,n,r,i){let a=new fd(e,t,n,r);a.box([2.2,.3,7],[0,.8,0],Y.black,{bevel:.05}),a.box([2.3,2.3,4.9],[0,2.1,-1],Y.concrete,{bevel:.06}),a.box([2.2,1.9,1.7],[0,1.85,2.5],i,{top:[.92,.7],shift:[0,-.2]}),a.box([1.9,.7,.1],[0,2.25,3.12],Y.glass,{rot:[-16,0,0],bevel:.02});for(let e of[-1,1])for(let t of[-2.6,-1.4,2.4])a.drum(.5,.32,[e,.5,t],Y.black,[0,0,90],14);for(let e of[-.8,.8])a.box([.3,.18,.06],[e,1.2,3.36],Y.lamp,{bevel:0})}function bd(e,t,n){let r=new fd(e,t,n,Math.atan2(-t,-n)/dd);r.box([2.6,1,2.6],[0,.5,0],Y.concrete,{bevel:.1}),r.lattice([0,1,0],[0,24,0],1.5,.9,12,.16,Y.steel),r.box([5.4,.3,1.6],[0,24.1,0],Y.steelDark,{bevel:.05});for(let e=0;e<4;e++)for(let t of[24.9,26])r.box([1,.8,.3],[-1.95+e*1.3,t,.6],Y.flood,{rot:[-24,0,0],bevel:.04})}function xd(e,t,n,r,i,a){let o=new fd(e,t,n,r),s=(e,t,n=0)=>[Math.cos(e*dd)*t,a+Math.sin(e*dd)*t,n],c=2*Math.PI*i/64;for(let e=0;e<64;e++){let t=(e+.5)/64*360;if(t>34&&t<71||s(t,i)[1]<-30)continue;let n=[0,0,t];o.box([i*.085,c*.93,i*.12],s(t,i),Y.concreteDark,{rot:n,bevel:.8,faces:[{dir:[0,0,-1],inset:2.4,depth:1.6,paint:Y.steelDark,slats:5}]}),o.box([i*.03,c*.7,i*.15],s(t,i*.945),Y.steel,{rot:n,bevel:.4}),o.box([i*.05,c*.24,i*.16],s(t+180/64,i*1.02),Y.steel,{rot:[0,0,t+180/64],bevel:.5}),e%2==0&&o.box([1.6,c*.4,.8],s(t,i*.985,-i*.062),e%6==0?Y.beacon:Y.windowCold,{rot:n,bevel:.1})}for(let[e,t]of[[34,1],[71,-1]]){for(let n=0;n<7;n++){let r=i*(.965+n*.012);o.beam(s(e-t,r,n%3*8-8),s(e+t*(2.5+n%4*1.4),r-n*1.5,n%3*8-8),1.2,Y.steelDark)}for(let n=0;n<4;n++){let[r,a]=s(e+t*1.5,i*(.97+n*.02));o.pipe(.7,[[r,a,n*5-8],[r+t*3,a-24-n*9,n*5-8],[r-t*2,a-52-n*16,n*5-6]],Y.black,10)}}for(let e of[-1,1])for(let t of[-1,1])o.beam([e*i*.62,-4,t*i*.3],s(e>0?-28:208,i*1.02,t*8),i*.04,Y.concreteDark,1),o.beam([e*i*1.28,-4,t*i*.24],s(e>0?-10:190,i*1.03,t*8),i*.036,Y.concreteDark,1)}function Sd(e,t,n,r,i=.22){let a=Array.from({length:7},(e,i)=>{let a=i/6;return[t[0]+(n[0]-t[0])*a,t[1]+(n[1]-t[1])*a-r*4*a*(1-a),t[2]+(n[2]-t[2])*a]});e.tube({path:a,radius:i,steps:24,seg:5,paint:Y.black})}function Cd(e){let t=new Hn,n=cu(20261222),r=new J,i=new J;for(let e=0;e<6;e++){let t=e/6*Math.PI*2+.35;bd(r,Math.sin(t)*146,Math.cos(t)*146)}hd(r,12,172,-4,150,66);for(let e=32;e<=304;e+=15.5){if(e>146&&e<192)continue;let t=e*dd;gd(r,Math.sin(t)*164,Math.cos(t)*164,e,43,13+n()*7,n)}for(let e of[54,104]){let t=Math.round(e*.36);for(let n=0;n<t;n++){let i=n/t*Math.PI*2,a=new fd(r,Math.sin(i)*e,Math.cos(i)*e,i/dd);a.box([1.5,.22,1.5],[0,.08,0],Y.steelDark,{top:[.7,.7],bevel:.05}),a.box([.7,.14,.34],[0,.23,0],e>100?Y.beacon:Y.lamp,{bevel:.03})}}let a=[Y.red,Y.blue,Y.green,Y.yellow,Y.concreteDark],o=()=>a[Math.floor(n()*a.length)];for(let[e,t,i,a]of[[-134,62,12,3],[-142,30,84,2],[134,-52,-20,4],[146,12,95,2],[-106,-108,130,3],[-74,136,96,1],[96,116,40,3]]){let[s,c]=[Math.cos(i*dd),Math.sin(i*dd)];for(let l=0;l<a;l++)for(let u of[-1.4,1.4])(l<a-1||u<0)&&vd(r,[e+s*u,l*2.62,t-c*u],i+(n()-.5)*3,o())}for(let[e,t,n]of[[-100,112,150],[118,84,210],[-140,-22,80],[96,-112,20]])yd(r,e,t,n,o());for(let[e,t,r,a,o,s]of[[-206,92,64,66,30,34],[-214,-14,92,76,42,38],[-196,-88,72,50,26,30],[214,84,-70,70,36,36],[220,-34,-98,80,46,38],[-150,-158,45,72,36,36],[150,-164,-42,76,42,36],[0,-222,0,104,50,40]])_d(i,e,t,r,a,o,s,n);md(i,-176,236,14,214,56,n),md(i,208,236,-22,182,50,n),md(i,284,-84,40,206,54,n),md(i,-296,-122,10,230,58,n),md(i,92,-298,30,196,52,n),pd(i,-322,132,66,112,50),pd(i,318,116,58,250,46),pd(i,-98,-326,60,18,52),xd(i,-210,760,195,250,96);for(let e=0;e<4;e++){let t=e*3-4.5;Sd(i,[-170+t,128,228],[208+t,108,230],34),Sd(i,[-170,108+t,228],[-62+t,76,174],8),Sd(i,[204,90+t,230],[86+t,76,168],8),Sd(i,[208+t,108,230],[282,124+t,-80],32),Sd(i,[-178+t,128,234],[-294,136+t,-118],34),Sd(i,[282+t,124,-88],[94,118+t,-294],28),Sd(i,[-294+t,136,-124],[88,118+t,-296],38)}for(let[n,a]of[[r,!0],[i,!1]]){let r=new Ir(n.toGeometry(),e);r.receiveShadow=a,r.castShadow=a,t.add(r)}return t.add(wd(n)),t}function wd(e){let t=new qr({fog:!0,uniforms:Wr.merge([H.fog]),vertexShader:`
#include <common>
#include <fog_pars_vertex>
varying vec3 vP; varying vec3 vN; varying float vId; varying vec3 vScale;
void main(){
  vec3 transformed = position;
  vScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vP = position * vScale; vN = normalize(mat3(instanceMatrix) * normal); vId = float(gl_InstanceID);
  gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.);
  #include <fog_vertex>
}`,fragmentShader:`
#include <common>
${Gu}
#include <fog_pars_fragment>
varying vec3 vP; varying vec3 vN; varying float vId; varying vec3 vScale;
void main(){
  float side = abs(vN.y) > .5 ? 0. : 1.;
  vec2 uv = vec2(abs(vP.x) > abs(vP.z) * vScale.x / vScale.z ? vP.z : vP.x, vP.y);
  vec2 g = uv / vec2(3.1, 3.6); vec2 id = floor(g); vec2 f = fract(g);
  float aa = clamp(1. - fwidth(g.y) * .9, 0., 1.);
  float win = step(.2, f.x) * step(f.x, .78) * step(.34, f.y) * step(f.y, .66);
  // 층이나 기둥 단위로 불이 몰려 켜진다
  float busy = step(.62, hash21(vec2(floor(g.x / 6.), floor(g.y / 9.)) + vId * 3.1));
  float dim = hash21(id * 2.3 + vId);
  float on = step(.955 - busy * .34, hash21(id + vId * 13.7)) * side * (.25 + dim * dim);
  float rib = smoothstep(.42, .5, abs(fract(uv.x / 9.3) - .5)) + smoothstep(.46, .5, abs(fract(uv.y / 28.) - .5));
  float sun = max(dot(vN, SUN_DIR), 0.);
  vec3 c = vec3(.034, .038, .047) * (1. + rib * .5) * (.75 + .5 * vnoise(uv * .06 + vId)) + vec3(.6, .28, .12) * sun * .5;
  vec3 warm = mix(vec3(1., .62, .3), vec3(.6, .8, 1.), step(.7, hash21(id * 1.7 + vId)));
  c += warm * mix(on * .16, win * on, aa) * 1.1;
  gl_FragColor = vec4(c, 1.);
  #include <fog_fragment>
}`}),n=[],r=new zt,i=new R(0,1,0),a=(e,t,a,o,s,c,l)=>{n.push(new z().compose(new R(e,a+s/2,t),r.setFromAxisAngle(i,l),new R(o,s,c)))};for(let t=0;t<150;t++){let t=e()*Math.PI*2,n=420+e()**.8*900,r=Math.abs(Math.atan2(Math.sin(t+.27),Math.cos(t+.27)))<.62?.32:1,i=(50+e()**2*330)*r*(.6+.4*Math.sin(t*3+1.2)**2),o=34+e()*52,s=34+e()*52,c=e()*Math.PI,[l,u]=[Math.sin(t)*n,Math.cos(t)*n],d=2+Math.floor(e()*3),f=0;for(let t=0;t<d;t++){let n=1-t*.2-e()*.06,r=i*(t===0?1.4:1)/(d+.4);a(l,u,f,o*n,r,s*n,c),f+=r}e()<.5&&a(l,u,f,2.4,i*.22,2.4,c),e()<.6&&a(l+Math.cos(c)*o*.5,u-Math.sin(c)*o*.5,0,o*.3,i*(.5+e()*.3),s*.5,c)}let o=new Fs(new zr(1,1,1),t,n.length);return n.forEach((e,t)=>o.setMatrixAt(t,e)),o.frustumCulled=!1,o}var Td={least:42,step:16,most:90},Ed=class{canvas;renderer;scene=new Ts;fxScene=new Ts;camera=new Qr(42,1,.3,2600);pipeline;ground;sun=new qc(Uu,11);sky;stage;span=0;width=0;height=0;constructor(e){this.canvas=e,qu(),this.renderer=new Cs({canvas:e,antialias:!1,powerPreference:`high-performance`,stencil:!1,depth:!1}),this.renderer.outputColorSpace=Je,this.renderer.toneMapping=0,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=2,this.renderer.info.autoReset=!1,this.pipeline=new Qu(this.renderer),this.sky=new ed(this.renderer),this.scene.environment=this.sky.environment,this.scene.environmentIntensity=1.15,this.scene.fog=new ws(3359829,.0029),this.scene.add(this.sky.mesh),this.ground=new Yu,this.scene.add(this.ground.mesh);let t=Ju({marks:`site`,wear:.4,clearcoat:0,wet:.8});this.stage=t.uniforms,this.scene.add(Cd(t.material));let{sun:n}=this;n.castShadow=!0,n.shadow.mapSize.set(4096,4096),n.shadow.camera.near=1,n.shadow.camera.far=330,n.shadow.bias=-4e-4,n.shadow.normalBias=.05,n.shadow.radius=2.2,this.scene.add(n,n.target);let r=new qc(12769013,.7);r.position.set(6,7,-9),this.scene.add(r),this.focus(0,0)}focus(e,t,n=Td.least){if(n>this.span||n<this.span-Td.step*1.4){this.span=Math.min(Td.least+Math.ceil(Math.max(n-Td.least,0)/Td.step)*Td.step,Td.most);let e=this.sun.shadow.camera;e.left=-this.span,e.right=this.span,e.top=this.span*.81,e.bottom=-this.span*.81,e.updateProjectionMatrix()}let r=this.span*2/4096,i=Math.round(e/r)*r,a=Math.round(t/r)*r;this.sun.target.position.set(i,8,a),this.sun.position.copy(Hu).multiplyScalar(170).add(this.sun.target.position)}resize(){let{clientWidth:e,clientHeight:t}=this.canvas;if(e===0||t===0)return;let n=Math.min(window.devicePixelRatio,Math.sqrt(52e5/(e*t)));(e*n!==this.width||t*n!==this.height)&&(this.width=e*n,this.height=t*n,this.renderer.setPixelRatio(n),this.renderer.setSize(e,t,!1),this.pipeline.resize(this.width,this.height),this.camera.aspect=e/t,this.camera.updateProjectionMatrix())}aside(e){let{camera:t}=this,{aspect:n}=t;e>0?t.setViewOffset(1,1,-e/2,0,1,1):t.clearViewOffset(),t.aspect=n,t.updateProjectionMatrix()}render(e,t){this.resize(),this.sky.update(t),this.stage.uTime.value=t,this.ground.update(e,t),this.camera.updateMatrixWorld(),this.renderer.info.reset(),this.pipeline.shared.uMirrored.value=1,this.ground.reflect(this.renderer,[this.scene,this.fxScene],this.camera),this.pipeline.shared.uMirrored.value=0,this.pipeline.render(this.scene,this.fxScene,this.camera,t)}},Dd=[`blade`,`arms`,`shoulders`,`legs`,`back`],Od=[`dawn`,`mute`,`after`],kd=[`stock`,`tuned`,`custom`,`proto`],Ad={blade:{name:`칼`,main:`attack`,trait:`echo`},arms:{name:`팔`,main:`crush`,trait:`quake`},shoulders:{name:`어깨`,main:`armor`,trait:`stand`},legs:{name:`다리`,main:`hull`,trait:`ram`},back:{name:`등`,main:`output`,trait:`twice`}},jd={attack:{name:`공격`,what:`연격 피해`},crush:{name:`제압`,what:`균형을 깎는 힘`},armor:{name:`장갑`,what:`받는 피해를 줄임`},hull:{name:`내구`,what:`버티는 양`},output:{name:`출력`,what:`모아 베기 피해`}},Md={dawn:{name:`여명`,from:`적이 전리품으로 걸고 다니던 아군 부품`,lean:{},set:`mend`},mute:{name:`묵언`,from:`통신 차단 중장기의 장갑을 뜯어 고친 것`,lean:{armor:.03,boost:-.015},set:`steady`},after:{name:`잔광`,from:`먼저 쓰러진 고속형 3호기의 유품`,lean:{boost:.02,cool:-.02,hull:-.02},set:`wake`}},Nd={mute:{name:`묵언`,what:`통신 차단 중장기`,meet:1,lines:{dawn:25,mute:45,after:30}},after:{name:`잔광`,what:`다시 일어선 3호기`,meet:2,lines:{dawn:25,mute:18,after:57}}},Pd={stock:{name:`양산품`,power:1,bonuses:[0,0],weight:52,clean:22},tuned:{name:`개량품`,power:1.04,bonuses:[1,2],weight:33,clean:45},custom:{name:`특제품`,power:1.09,bonuses:[3,3],weight:12.5,clean:25},proto:{name:`시제품`,power:1.15,bonuses:[3,3],weight:2.5,clean:8}},Fd={attack:{name:`연격 피해`,range:[3,7]},crush:{name:`균형을 깎는 힘`,range:[3,7]},armor:{name:`장갑`,range:[3,7]},hull:{name:`내구`,range:[3,7]},output:{name:`모아 베기 피해`,range:[4,9]},charge:{name:`모으는 시간`,range:[-4,-9]},cool:{name:`회피 대기`,range:[-4,-9]},boost:{name:`분사 속도`,range:[2,6]},haste:{name:`칼 빠르기`,range:[2,4]},punish:{name:`무너진 적 피해`,range:[5,12]}},Id=Object.keys(Fd),Ld={charge:.6,cool:.72,boost:1.3,haste:1.2},Rd={echo:{name:`겹날`,what:`내리찍기가 한 박자 뒤 같은 자리를 한 번 더 벤다`},quake:{name:`여진`,what:`내리찍기의 울림이 적의 균형을 더 깎는다`},stand:{name:`버팀쇠`,what:`한 판에 한 번, 쓰러질 공격을 맞고도 잠시 더 버틴다`},ram:{name:`돌입`,what:`돌격 분사로 달려들어 벤 첫 칼의 피해가 크게 오른다`},twice:{name:`연속 점화`,what:`회피를 곧바로 한 번 더 쓴다`},mend:{name:`재기동`,what:`간파하면 내구가 돌아온다`},steady:{name:`부동`,what:`베는 동안에는 맞아도 동작이 끊기지 않는다`},wake:{name:`잔상`,what:`회피하고 처음 맞힌 베기의 피해가 오른다`}},zd={dawn:{blade:[`여명 장도`,`첫 신호`],arms:[`여명 완갑`,`맞잡은 손`],shoulders:[`여명 견갑`,`지평선`],legs:[`여명 각부`,`돌아오는 길`],back:[`여명 추진기`,`날 밝는 쪽`]},mute:{blade:[`묵언 절단기`,`마지막 교신`],arms:[`묵언 압쇄 팔`,`끊는 손`],shoulders:[`묵언 방벽`,`대답 없는 문`],legs:[`묵언 지지각`,`말뚝`],back:[`묵언 노심`,`잠긴 채널`]},after:{blade:[`잔광 세검`,`스치는 빛`],arms:[`잔광 경완`,`먼저 뻗은 손`],shoulders:[`잔광 정류판`,`바람 가르개`],legs:[`잔광 도약각`,`세 걸음 앞`],back:[`잔광 증속기`,`꼬리별`]}},Bd=1.06,Vd={hull:1.08,damage:1.15,guard:1.08},Hd={step:.05,most:2},Ud=[`shoulders`,`legs`,`back`,`arms`,`blade`],Wd={wait:.22,turn:5.2,accel:190,top:150},Gd={dawn:{name:`연사포`,what:`멀리서도 고르게 맞고 균형을 꾸준히 깎는다`,round:{kind:`slug`,speed:330,life:.62,damage:7,impact:1.5,girth:.5},every:.1,pellets:1,spread:.009,mag:36,reload:1.7},mute:{name:`산탄포`,what:`가까울수록 균형을 크게 깎는다`,round:{kind:`pellet`,speed:250,life:.3,damage:7.5,impact:2.2,girth:.4},every:.68,pellets:10,spread:.085,mag:7,reload:2.3},after:{name:`광선포`,what:`빠르고 아프지만 균형은 덜 깎는다`,round:{kind:`bolt`,speed:520,life:.45,damage:17,impact:2,girth:.6},every:.21,pellets:1,spread:.002,mag:14,reload:1.5}},Kd={dawn:{name:`추적 유도탄`,what:`여덟 발이 솟았다가 적에게 꽂힌다`,round:{kind:`missile`,speed:46,life:3.2,damage:15,impact:4.6,girth:.9,blast:3,home:Wd},count:8,gap:.055,cool:6},mute:{name:`대형 유도탄`,what:`느린 두 발. 맞으면 균형이 크게 깎인다`,round:{kind:`torpedo`,speed:30,life:4.4,damage:74,impact:26,girth:1.4,blast:7,home:{wait:.35,turn:3,accel:105,top:112}},count:2,gap:.24,cool:8},after:{name:`분산 유도탄`,what:`열여섯 발이 사방에서 한꺼번에 모인다`,round:{kind:`missile`,speed:62,life:2.6,damage:7.5,impact:2.3,girth:.8,blast:2.4,home:{wait:.14,turn:6.4,accel:240,top:175}},count:16,gap:.03,cool:5.6}},qd={dawn:{name:`유탄포`,what:`멈춰 서서 한 발. 땅에 맞아도 터진다`,round:{kind:`shell`,speed:215,life:1.4,damage:165,impact:44,girth:1,blast:8},aim:.26,brace:.62,cool:7,kick:30},mute:{name:`파성포`,what:`오래 버티고 쏘는 가장 무거운 한 발`,round:{kind:`shell`,speed:175,life:1.8,damage:270,impact:78,girth:1.4,blast:11},aim:.46,brace:.95,cool:10.5,kick:46},after:{name:`관통포`,what:`거의 멈추지 않고 쏘는 빛의 창`,round:{kind:`rail`,speed:900,life:.32,damage:180,impact:30,girth:.9},aim:.16,brace:.36,cool:6.4,kick:20}},Jd={dawn:{what:`땅과 하늘을 고르게 쓴다`,climb:1,drain:1,firm:1},mute:{what:`느리게 오르지만 좀처럼 균형을 잃지 않는다`,climb:.8,drain:1.12,firm:1.45},after:{what:`빠르게 솟고 오래 떠 있다. 충격에는 약하다`,climb:1.22,drain:.8,firm:.82}},Yd={dawn:{what:`베는 힘과 식는 시간이 고르다`,rest:1,crush:1},mute:{what:`균형을 크게 깎고 천천히 식는다`,rest:1.25,crush:1.3},after:{what:`빨리 식어 자주 벤다`,rest:.72,crush:.88}},Xd={arms:Gd,shoulders:Kd,back:qd};function Zd(e,t){let n=Xd[e]?.[t];return n?`<b>${n.name}</b>${n.what}`:(e===`legs`?Jd:Yd)[t].what}var Qd={gun:{line:`dawn`,power:1},pod:{line:`dawn`,power:1},cannon:{line:`dawn`,power:1},legs:`dawn`,edge:`dawn`},$d=class{gun=Gd.dawn;pod=Kd.dawn;cannon=qd.dawn;left=0;next=0;filling=0;queued=0;gap=0;podCool=0;cannonCool=0;fit(e){this.gun=Gd[e.gun.line],this.pod=Kd[e.pod.line],this.cannon=qd[e.cannon.line],this.reset()}reset(){this.left=this.gun.mag,this.next=this.filling=this.gap=this.podCool=this.cannonCool=0,this.queued=0}ready(e){return e===`gun`?this.filling>0?1-this.filling/this.gun.reload:1:e===`pod`?this.queued>0?0:1-this.podCool/this.pod.cool:1-this.cannonCool/this.cannon.cool}get reloading(){return this.filling>0}tick(e,t){this.next-=e,this.gap-=e,this.filling>0&&(this.filling-=e,this.filling<=0&&(this.filling=0,this.left=this.gun.mag,t(`gun`))),this.podCool>0&&this.queued===0&&(this.podCool=Math.max(0,this.podCool-e),this.podCool===0&&t(`pod`)),this.cannonCool>0&&(this.cannonCool=Math.max(0,this.cannonCool-e),this.cannonCool===0&&t(`cannon`))}pull(){return this.filling>0||this.next>0||this.left<=0?!1:(this.next=this.gun.every,--this.left===0&&(this.filling=this.gun.reload),!0)}loose(){return this.queued>0||this.podCool>0?!1:(this.queued=this.pod.count,this.podCool=this.pod.cool,this.gap=0,!0)}shed(){return this.queued===0||this.gap>0?null:(this.gap=this.pod.gap,this.queued--,this.pod.count-1-this.queued)}spendCannon(){return this.cannonCool>0?!1:(this.cannonCool=this.cannon.cool,!0)}},ef=[`mute`,`after`],tf={attack:1,crush:1,armor:1,hull:1,output:1,charge:1,cool:1,boost:1,haste:1,punish:1,traits:new Set,kit:Qd},nf={hull:1,damage:1,guard:1,tempo:1},rf=e=>zd[e.line][e.slot][+(e.grade===`proto`)],af=e=>({id:0,slot:e,line:`dawn`,grade:`stock`,level:0,bonuses:[]}),of=e=>Object.fromEntries(Dd.map(t=>[t,e(t)])),sf=e=>Bd**e.level*Pd[e.grade].power;function cf(e,t,n){let r=n()*e.reduce((e,n)=>e+t(n),0);for(let n of e)if(r-=t(n),r<0)return n;return e[e.length-1]}function lf(e,t,n,r,i,a){let o=cf(kd,e=>r?Pd[e].clean:Pd[e].weight,a),s=cf(Od,t=>Nd[e].lines[t],a),[c,l]=Pd[o].bonuses,u=c+Math.floor(a()*(l-c+1)),d=Id.filter(e=>e!==Ad[t].main),f=[];for(;f.length<u;){let[e]=d.splice(Math.floor(a()*d.length),1),[t,n]=Fd[e].range;f.push({stat:e,value:Math.round(t+(n-t)*a())})}return{id:i,slot:t,line:s,grade:o,level:n,bonuses:f}}var uf=(e,t)=>Dd.filter(n=>e[n].line===t&&e[n].level>0).length,df=e=>Od.find(t=>uf(e,t)>=3)??null;function ff(e){let t={...tf},n=new Set,r=Object.fromEntries(Id.map(e=>[e,0]));for(let i of Dd){let a=e[i];t[Ad[i].main]=sf(a);for(let{stat:e,value:t}of a.bonuses)r[e]+=t/100;for(let[e,t]of Object.entries(Md[a.line].lean))r[e]+=t;a.grade===`proto`&&n.add(Ad[i].trait)}let i=df(e);i&&n.add(Md[i].set);for(let e of Id){let n=Ld[e],i=t[e]*(1+r[e]);t[e]=n===void 0?i:n<1?Math.max(i,n):Math.min(i,n)}let a=t=>({line:e[t].line,power:sf(e[t])});return{...t,traits:n,kit:{gun:a(`arms`),pod:a(`shoulders`),cannon:a(`back`),legs:e.legs.line,edge:e.blade.line}}}function pf(e){let t=e-1;return{hull:nf.hull*Vd.hull**t,damage:nf.damage*Vd.damage**t,guard:nf.guard*Vd.guard**t,tempo:Math.min(nf.tempo+Hd.step*t,Hd.most)}}function mf(e){let t=e.bonuses.reduce((e,t)=>{let[n,r]=Fd[t.stat].range;return e+.02+.03*((t.value-n)/(r-n||1))},0);return sf(e)*(1+t+(e.grade===`proto`?.12:0))}function hf(e){if(e===null)return`"none"`;let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return`"${e.length}-${(t>>>0).toString(16)}"`}var gf=()=>({worn:{...of(af)},shelf:[],reached:1,danger:1,next:1,rival:`mute`}),_f=e=>ef.filter(t=>Nd[t].meet<=e.reached),vf=(e,t)=>e.shelf.filter(e=>e.slot===t).sort((e,t)=>mf(t)-mf(e)),yf=(e,t)=>{let n=e.worn[t];return[n,...vf(e,t),...n.id===0?[]:[af(t)]]};function bf(e,t,n){let r=n===0?af(t):e.shelf.find(e=>e.id===n&&e.slot===t);if(!r||e.worn[t].id===n)return e;let i=e.worn[t],a=e.shelf.filter(e=>e.id!==n);return i.id!==0&&a.push(i),{...e,worn:{...e.worn,[t]:r},shelf:a}}function xf(e,t){let n={...e,shelf:[...e.shelf,t],next:Math.max(e.next,t.id+1)},r=vf(n,t.slot).slice(13-(e.worn[t.slot].id===0?0:1));return[{...n,shelf:n.shelf.filter(e=>!r.includes(e))},r]}function Sf(e){if(e.danger<e.reached||e.danger>=99)return[e,null];let t=e.danger+1,n=_f({reached:t}),r=n[(n.indexOf(e.rival)+1)%n.length];return[{...e,reached:t,danger:t,rival:r},t]}var Cf=e=>typeof e==`object`&&!!e&&!Array.isArray(e),wf=(e,t)=>e.includes(t),Tf=(e,t,n)=>Number.isInteger(e)&&e>=t&&e<=n;function Ef(e){if(!Cf(e)||!wf(Id,e.stat))return null;let[t,n]=Fd[e.stat].range;return Tf(e.value,Math.min(t,n),Math.max(t,n))?{stat:e.stat,value:e.value}:null}function Df(e){if(!Cf(e)||!wf(Dd,e.slot)||!wf(Od,e.line)||!wf(kd,e.grade)||!Tf(e.id,1,2**53-1)||!Tf(e.level,1,99)||!Array.isArray(e.bonuses))return null;let t=e.bonuses.map(Ef);return t.length>Pd[e.grade].bonuses[1]||t.includes(null)?null:{id:e.id,slot:e.slot,line:e.line,grade:e.grade,level:e.level,bonuses:t}}function Of(e){if(!Cf(e)||!Cf(e.worn)||!Array.isArray(e.shelf))return null;let t=e.worn,n=new Set,r=e=>e!==null&&!n.has(e.id)&&n.add(e.id)!==void 0,i=of(e=>{let n=Df(t[e]);return n?.slot===e&&r(n)?n:af(e)}),a=e.shelf.map(Df).filter(r),o=Tf(e.reached,1,99)?e.reached:1;return{worn:{...i},shelf:a,reached:o,danger:Tf(e.danger,1,o)?e.danger:o,next:Math.max(Tf(e.next,1,2**53-1)?e.next:1,...[...n].map(e=>e+1)),rival:wf(_f({reached:o}),e.rival)?e.rival:`rival`in e?`mute`:_f({reached:o}).at(-1)}}function kf(e){let t;try{t=JSON.parse(e)}catch{return{stock:null,intact:!1}}let n=Of(t),r=Cf(t)&&!(`rival`in t)?{...t,rival:n?.rival}:t;return{stock:n,intact:n!==null&&JSON.stringify(n)===JSON.stringify(r)}}var Af=Object.keys(jd),jf=Id.filter(e=>!Af.includes(e)),Mf=e=>`${Math.round(e*100)}`,Nf=e=>`${e>0?`+`:`−`}${Math.abs(e)}`,Pf=(e,t)=>t>0==Fd[e].range[1]>0,Ff=(e,t,n=t>e)=>{let r=Math.round(t*100)-Math.round(e*100);return r===0?``:`<em class="${n?`up`:`down`}">${Nf(r)}</em>`},If=e=>`<b class="g-${e.grade}">${rf(e)}</b>`,Lf=(e,t)=>{let n=Ud.indexOf(e);return n===Ud.length-1?`${t}을 쓰러뜨리면 나옵니다.`:`${t}의 장갑을 ${[`첫`,`두`,`세`,`네`][n]} 번째로 뜯어내면 나옵니다.`};function Rf(e,t){let n=Af.flatMap(n=>[e[n],t[n]]),r=Math.min(...n)*.55,i=Math.max(...n),a=(e,t)=>{let n=(e*72-90)*Math.PI/180;return[Math.cos(n)*t,Math.sin(n)*t]},o=e=>Af.map((t,n)=>a(n,e(n)).map(e=>e.toFixed(1)).join()).join(` `),s=e=>o(t=>62*(e[Af[t]]-r)/(i-r)),c=Af.map((n,r)=>{let[i,o]=a(r,80),s=Math.round(t[n]*100)-Math.round(e[n]*100);return`<text x="${i.toFixed(1)}" y="${(o-3).toFixed(1)}">${jd[n].name}</text><text class="n ${s>0?`up`:s<0?`down`:``}" x="${i.toFixed(1)}" y="${(o+12).toFixed(1)}">${Mf(t[n])}</text>`}).join(``),l=Af.map((e,t)=>`M0 0L${a(t,62).map(e=>e.toFixed(1)).join(` `)}`).join(``);return`<svg class="star" viewBox="-108 -98 216 188" role="img" aria-label="${Af.map(e=>`${jd[e].name} ${Mf(t[e])}`).join(`, `)}"><polygon class="web" points="${o(()=>62)}"/><polygon class="web" points="${o(()=>31)}"/><path class="web" d="${l}"/><polygon class="now" points="${s(e)}"/>${t===e?``:`<polygon class="next" points="${s(t)}"/>`}${c}</svg>`}var zf=class{root=document.createElement(`div`);rack=document.createElement(`section`);frame=document.createElement(`aside`);foot=document.createElement(`footer`);tags=new Map;host=null;slot=null;order=[];trying=null;constructor(e){this.root.className=`bay`,this.root.setAttribute(`role`,`dialog`),this.root.setAttribute(`aria-label`,`격납고`),this.root.hidden=!0,this.rack.className=`rack`,this.frame.className=`frame`,this.foot.className=`sortie`;for(let e of Dd){let t=document.createElement(`button`);t.type=`button`,t.className=`tag`,t.tabIndex=-1,t.addEventListener(`click`,()=>this.show(e)),this.tags.set(e,t)}this.root.append(...this.tags.values(),this.rack,this.frame,this.foot),e.append(this.root),window.addEventListener(`keydown`,e=>this.key(e)),window.addEventListener(`mousedown`,e=>{this.host&&!e.target.closest(`button`)&&e.preventDefault()})}open(e){this.host=e,this.root.hidden=!1,this.show(null),this.aim(0)}close(){this.host=null,this.root.hidden=!0}follow(){let{host:e,root:t}=this;if(!e)return;let{clientWidth:n,clientHeight:r}=t;for(let[t,i]of this.tags){let a=this.slot?null:e.spot(t);i.classList.toggle(`on`,a!==null),a&&(i.style.transform=`translate(${(a.x*n).toFixed(1)}px, ${(a.y*r).toFixed(1)}px)`)}}key(e){let{host:t}=this;if(!(!t||e.ctrlKey||e.altKey||e.metaKey)){if(e.code===`ArrowDown`||e.code===`ArrowUp`)this.step(e.code===`ArrowDown`?1:-1);else if(e.code===`ArrowRight`||e.code===`ArrowLeft`)this.turn(e.code===`ArrowRight`?1:-1);else if(e.code===`KeyQ`||e.code===`KeyE`)this.aim(e.code===`KeyE`?1:-1);else if(e.code===`KeyF`)this.swap();else if(e.code===`Escape`)this.back();else return;e.preventDefault()}}back(){this.slot?this.show(null):this.host?.leave()}step(e){let t=[...this.rack.querySelectorAll(`.part`)];if(t.length===0)return;let n=t.indexOf(document.activeElement);t[n<0?0:(n+e+t.length)%t.length].focus()}turn(e){let t=[null,...Dd];this.show(t[(t.indexOf(this.slot)+e+t.length)%t.length])}swap(){let{host:e}=this;if(!e)return;let t=e.stock(),n=_f(t);this.pit(n[(n.indexOf(t.rival)+1)%n.length])}pit(e){let{host:t}=this;if(!t)return;let{danger:n,rival:r,worn:i}=t.stock();e!==r&&(t.aim(e,n),this.slot&&this.list(this.slot,(this.trying??i[this.slot]).id)),this.aim(0)}aim(e){let{host:t}=this;if(!t)return;let n=t.stock(),{danger:r,reached:i,rival:a}=n,o=Math.min(Math.max(r+e,1),i);o!==r&&t.aim(a,o);let s=pf(o),c=_f(n),l=ef.map(e=>{let{name:t,what:n,meet:r,lines:i}=Nd[e],o=Od.reduce((e,t)=>i[t]>i[e]?t:e),s=c.includes(e);return`<button type="button" class="rival" data-foe="${e}" aria-pressed="${e===a}"${s?``:` disabled`}><b>${s?t:`???`}</b>${(s?[n,`${Md[o].name} 부품이 많음`]:[`아직 만나지 못함`,`위험 ${r-1}을 이기면 나타남`]).map(e=>`<small>${e}</small>`).join(``)}</button>`}).join(``);this.foot.innerHTML=`<div class="match"><div class="rivals" role="group" aria-label="상대">${l}${c.length>1?`<kbd>F</kbd>`:``}</div><div class="danger"><button type="button" class="less" aria-label="위험 단계 낮추기"${o<=1?` disabled`:``}><kbd>Q</kbd>‹</button><p><b>위험 ${o}</b><span>내구 ${Mf(s.hull)}% · 공격 ${Mf(s.damage)}%</span></p><button type="button" class="more" aria-label="위험 단계 높이기"${o>=i?` disabled`:``}>›<kbd>E</kbd></button></div></div><button type="button" class="go">출격 <kbd>R</kbd></button>`;let u=(e,t)=>this.foot.querySelector(e).addEventListener(`click`,t);for(let e of ef)u(`[data-foe="${e}"]`,()=>this.pit(e));u(`.less`,()=>this.aim(-1)),u(`.more`,()=>this.aim(1)),u(`.go`,()=>this.host?.sortie())}show(e){let{host:t}=this;if(!t)return;let n=this.slot;if(this.slot=e,this.try(null),t.look(e),!e)return this.overview(n);let r=t.stock();this.order=yf(r,e).map(e=>e.id),this.list(e,r.worn[e].id)}overview(e){let t=this.host.stock();this.rack.innerHTML=`<header><button type="button" class="leave"><kbd>Esc</kbd>돌아가기</button><h2>격납고</h2></header>`,this.rack.querySelector(`.leave`).addEventListener(`click`,()=>this.back());let n=document.createElement(`div`);n.className=`parts`;for(let r of Dd){let i=t.worn[r],a=vf(t,r),o=a.some(e=>mf(e)>mf(i)),s=this.row(`<i>${Ad[r].name}</i>${If(i)}<span class="n">${Mf(sf(i))}</span><small>${o?`<em class="up">더 좋은 부품이 있음</em>`:a.length?`창고에 ${a.length}개`:``}</small>`,()=>this.show(r));n.append(s),r===e&&s.focus({preventScroll:!0});let c=this.tags.get(r);c.innerHTML=`<i></i><span>${Ad[r].name}</span>`,c.className=`tag g-${i.grade}${o?` rises`:``}`}this.rack.append(n),t.shelf.length===0&&Dd.every(e=>t.worn[e].id===0)&&this.rack.insertAdjacentHTML(`beforeend`,`<p class="empty">아직 뜯어 온 부품이 없습니다. 적의 장갑을 부수면 떨어지고, 지더라도 떨어진 것은 가져옵니다. 모아 베기로 뜯으면 좋은 것이 더 자주 나옵니다.</p>`)}list(e,t){let n=this.host.stock(),r=n.worn[e],{main:i}=Ad[e],a=this.rack.querySelector(`.parts`)?.scrollTop??0;this.rack.innerHTML=`<header><button type="button" class="leave"><kbd>Esc</kbd>온몸 보기</button><h2>${Ad[e].name}</h2><p>${jd[i].name} · ${jd[i].what}</p></header>`,this.rack.querySelector(`.leave`).addEventListener(`click`,()=>this.back());let o=document.createElement(`div`);o.className=`parts`;let s=yf(n,e).sort((e,t)=>this.order.indexOf(e.id)-this.order.indexOf(t.id)),c=null;for(let n of s){let i=n===r,a=n.bonuses.map(e=>`${Fd[e.stat].name} ${Nf(e.value)}%`),s=n.level===0?`처음부터 단 부품`:`${Md[n.line].name} ${Pd[n.grade].name} · 위험 ${n.level}`,l=this.row(`${If(n)}<span class="n">${Mf(sf(n))}${i?``:Ff(sf(r),sf(n))}</span><small>${i?`<strong>장착 중</strong> · `:``}${s}</small><small class="gear">${Zd(e,n.line)}</small>${n.grade===`proto`?`<small class="g-proto">${Rd[Ad[e].trait].name}: ${Rd[Ad[e].trait].what}</small>`:``}${a.length?`<small>${a.join(` · `)}</small>`:``}`,()=>this.put(n));l.classList.toggle(`on`,i),l.setAttribute(`aria-current`,String(i)),l.addEventListener(`focus`,()=>this.try(n)),l.addEventListener(`pointermove`,e=>{(e.movementX||e.movementY)&&document.activeElement!==l&&l.focus({preventScroll:!0})}),o.append(l),n.id===t&&(c=l)}this.rack.append(o),this.rack.insertAdjacentHTML(`beforeend`,vf(n,e).length?`<p class="hint">올리면 입어 보고, 누르면 답니다 <kbd>↑</kbd><kbd>↓</kbd> <kbd>Enter</kbd></p>`:`<p class="empty">창고에 이 자리의 부품이 없습니다. ${Lf(e,Nd[n.rival].name)}</p>`),o.scrollTop=a,c.focus()}row(e,t){let n=document.createElement(`button`);return n.type=`button`,n.className=`part`,n.innerHTML=e,n.addEventListener(`click`,t),n}put(e){let{host:t}=this;t&&t.stock().worn[e.slot].id!==e.id&&(this.trying=null,t.equip(e),this.list(e.slot,e.id))}try(e){let{host:t}=this;if(!t)return;let{worn:n}=t.stock(),r=e&&n[e.slot].id!==e.id?e:null;r?.id!==this.trying?.id&&t.wear(r?{...n,[r.slot]:r}:n),this.trying=r,this.measure()}measure(){let{worn:e}=this.host.stock(),t=this.trying?{...e,[this.trying.slot]:this.trying}:e,n=ff(e),r=this.trying?ff(t):n,i=jf.filter(e=>Math.round(r[e]*100)!==100||Math.round(n[e]*100)!==100).map(e=>`<li>${Fd[e].name}<span>${Mf(r[e])}%${Ff(n[e],r[e],Pf(e,r[e]-n[e]))}</span></li>`),a=[...new Set([...n.traits,...r.traits])].map(e=>`<li class="${n.traits.has(e)?r.traits.has(e)?``:`lose`:`gain`}"><b>${Rd[e].name}</b>${Rd[e].what}</li>`),o=Od.map(e=>[e,uf(t,e)]).filter(([,e])=>e>0&&e<3).map(([e,t])=>`<li class="dim"><b>${Md[e].name} ${t}/3</b>셋을 맞추면 ${Rd[Md[e].set].name}: ${Rd[Md[e].set].what}</li>`),s=this.trying??(this.slot&&e[this.slot].level>0?e[this.slot]:null);this.frame.innerHTML=`${Rf(n,r)}${i.length?`<ul class="rest">${i.join(``)}</ul>`:``}${a.length+o.length?`<ul class="traits">${a.join(``)}${o.join(``)}</ul>`:``}${s?`<p class="from">${Md[s.line].from}</p>`:``}`}},X={white:{color:12502475,metal:.05,rough:.42},bone:{color:8619916,metal:.15,rough:.46},navy:{color:2106930,metal:.45,rough:.34},orange:{color:16738835,metal:.05,rough:.34},gold:{color:15121770,metal:.95,rough:.2},frame:{color:3882822,metal:.88,rough:.36},dark:{color:1382171,metal:.7,rough:.44},steel:{color:10133931,metal:.98,rough:.24},eye:{color:11073535,metal:0,rough:.3,glow:18},sensor:{color:9433343,metal:0,rough:.3,glow:8},core:{color:8382975,metal:0,rough:.3,glow:5},line:{color:5889279,metal:0,rough:.3,glow:3.2}},Z={shell:{color:2829360,metal:.55,rough:.46},plate:{color:4012602,metal:.5,rough:.5},rust:{color:8002324,metal:.25,rough:.48},frame:{color:1842464,metal:.85,rough:.48},dark:{color:921361,metal:.6,rough:.6},steel:{color:7632765,metal:.95,rough:.36},brass:{color:9071157,metal:.9,rough:.4},eye:{color:16722450,metal:0,rough:.3,glow:16},heat:{color:16734748,metal:0,rough:.4,glow:6}},Q={indigo:{color:3424366,metal:.35,rough:.3},deep:{color:1514288,metal:.5,rough:.36},silver:{color:11121094,metal:.55,rough:.26},pale:{color:13949672,metal:.7,rough:.2},lemon:{color:15782972,metal:.05,rough:.34}},Bf={eye:{color:16734876,metal:0,rough:.3,glow:18},heart:{color:16727942,metal:0,rough:.3,glow:11},core:{color:16738984,metal:0,rough:.3,glow:5},line:{color:16731280,metal:0,rough:.3,glow:3.4}},Vf=[[X.white,Q.indigo],[X.bone,Q.deep],[X.navy,Q.deep],[X.orange,Q.lemon],[X.gold,Q.lemon],[Q.silver,{color:9278890,metal:.45,rough:.46}],[Q.pale,{color:11844299,metal:.45,rough:.4}],[X.eye,Bf.eye],[X.sensor,Bf.core],[X.core,Bf.core],[X.line,Bf.line]],Hf=[[X.navy,{color:4855078,metal:.55,rough:.28}],[X.orange,X.gold],[X.bone,{color:11570508,metal:.9,rough:.26}],[Z.rust,{color:11895855,metal:.92,rough:.24}],[Z.plate,{color:5722175,metal:.75,rough:.34}],[Q.indigo,{color:5975406,metal:.5,rough:.24}],[Q.lemon,X.gold]];function Uf(e,t){let n=new J;t(n),e.append(n).append(n.mirrored())}function Wf(e,t,n,r=.05,i=X.steel){for(let a of t)e.lathe({at:a,rot:n,seg:6,paint:i,profile:[[r,0],[r,.03],[r*.7,.045],[0,.045]]})}function Gf(e,t,n,r,i,a=X.frame,o=X.core){e.lathe({at:t,rot:n,seg:28,paint:a,paints:{0:o,1:X.dark,2:X.dark,3:X.steel,5:X.steel,7:X.dark},profile:[[0,-i*.25],[r*.45,-i*.25],[r*.7,-i*.62],[r*.93,-i],[r,-i],[r*.98,-i*.86],[r*.86,-i*.6],[r*.9,-i*.54],[r*.72,-i*.3],[r*.6,0],[r*.4,i*.08],[0,i*.08]]})}function Kf(e,t,n,r,i,a,o,s=[X.frame,X.dark,X.steel,X.frame,X.navy]){let c=o,l=()=>(c=c*16807%2147483647,c/2147483647),u=new Tn(n[0]*Math.PI/180,n[1]*Math.PI/180,n[2]*Math.PI/180,`YXZ`);for(let o=0;o<a;o++){let a=new R((l()-.5)*r,(l()-.5)*i,l()*.03).applyEuler(u),o=[t[0]+a.x,t[1]+a.y,t[2]+a.z],c=s[Math.floor(l()*s.length)],d=l();d<.6?e.box({size:[.08+l()*r*.32,.06+l()*i*.2,.08+l()*.12],at:o,rot:n,bevel:.015,paint:c}):d<.85?e.lathe({at:o,rot:[n[0]+90,n[1],n[2]],seg:12,paint:c,profile:[[.1,0],[.1,.09],[.075,.11],[.05,.11],[.05,.07],[0,.07]]}):e.box({size:[.03,i*(.3+l()*.4),.05],at:o,rot:n,bevel:.008,paint:X.steel})}}function qf(e,t,n,r,i=.05){e.box({size:[i*2.4,r+i*1.6,.05],at:t,rot:n,bevel:.012,paint:X.dark}),e.box({size:[i,r,.075],at:t,rot:n,bevel:.01,paint:X.line})}var Jf={hipHeight:9.63,waist:.7,chest:1.5,neck:[0,3.05,.12],shoulder:[2.62,2.3,0],pauldron:[2.6,2.6,0],upperArm:2.75,foreArm:2.95,hipHalf:1.08,hipDrop:.35,thigh:3.7,shin:4.5,pack:[0,1.75,-1.35],wing:[.95,.75,-.55],tail:[.85,-.5,-.6]},Yf=e=>[[1,0,1,e],[-1,0,1,e],[1,0,-1,e],[-1,0,-1,e]];function Xf(e,t,n,r,i=.12){e.lathe({at:t,rot:n,seg:14,paint:X.steel,paints:{0:X.dark,1:X.frame,2:X.dark},profile:[[0,0],[i,0],[i,r*.55],[i*.7,r*.57],[i*.55,r*.57],[i*.55,r*.96],[i*.9,r*.96],[i*.9,r],[0,r]]})}function Zf(){let e=new J;return e.lathe({at:[0,.05,-.05],seg:20,paint:X.dark,profile:[[.42,-.35],[.42,-.18],[.36,-.14],[.36,-.04],[.42,0],[.42,.12],[.36,.16],[.36,.3],[.44,.34],[.4,.5]]}),e.box({size:[1.12,1,1.42],at:[0,1.02,-.14],top:[.7,.66],shift:[0,-.06],cut:[[0,1,1.2,.84],[1,1,0,.87],[-1,1,0,.87],[0,.9,-1,.84],[1,0,-1,.84],[-1,0,-1,.84]],bevel:.045,paint:X.white}),e.box({size:[.3,.3,1.2],at:[0,1.56,-.18],top:[.62,.72],cut:[[0,1,1,.8],[0,1,-1,.78]],bevel:.03,paint:X.white,faces:[{dir:[0,1,0],inset:.05,depth:.03,paint:X.navy}]}),e.box({size:[.17,.13,.14],at:[0,1.57,.4],cut:[[0,1,1,.8]],bevel:.02,paint:X.sensor}),e.box({size:[1.02,.2,.62],at:[0,1.17,.42],rot:[14,0,0],top:[.94,.9],cut:[[1,0,1,.78],[-1,0,1,.78],[0,1,1,.86]],bevel:.03,paint:X.white}),e.box({size:[.88,.36,.5],at:[0,.92,.36],cut:[[1,0,1,.76],[-1,0,1,.76]],bevel:.02,paint:X.dark}),Uf(e,e=>{e.extrude({outline:[[.055,-.035],[.12,-.085],[.4,-.02],[.47,.1],[.36,.085]],thick:.07,bevel:.012,at:[0,.935,.645],rot:[0,24,0],paint:X.eye}),e.box({size:[.24,.82,.86],at:[.52,.64,.16],rot:[0,6,-4],top:[.95,.96],cut:[[0,-1,1,.74],[1,-1,0,.84],[0,-1,-1,.78],[1,0,1,.86]],bevel:.035,paint:X.white,faces:[{dir:[1,0,0],inset:.12,depth:.035,paint:X.bone,slats:4}]}),e.drum({radius:.27,height:.26,at:[.66,1,-.2],rot:[0,0,90],seg:20,paint:X.navy,cap:X.steel,dish:.05,bevel:.03}),e.drum({radius:.12,height:.34,at:[.67,1,-.2],rot:[0,0,90],seg:14,paint:X.orange,bevel:.03}),e.extrude({outline:[[.1,-.12],[.2,.12],[-.42,1.28],[-.5,1.26],[-.2,0]],thick:.07,bevel:.018,at:[.82,1.08,-.2],rot:[0,-90,6],paint:X.white,edgePaint:X.bone}),e.extrude({outline:[[.02,-.16],[.09,0],[.42,.3],[.98,1.18],[1.5,1.92],[.92,.62],[.52,.08],[.14,-.2]],thick:e=>.12-e*.055,bevel:.02,at:[0,1.34,.6],rot:[-24,38,0],paint:X.gold}),e.extrude({outline:[[.08,-.02],[.55,.12],[1.3,.62],[.72,.02],[.14,-.15]],thick:.08,bevel:.018,at:[0,1.27,.62],rot:[-10,38,0],paint:X.navy}),e.box({size:[.17,.03,.06],at:[.17,.58,.665],rot:[0,24,-14],bevel:.006,paint:X.dark}),e.box({size:[.13,.03,.06],at:[.16,.48,.645],rot:[0,24,-14],bevel:.006,paint:X.dark}),e.tube({path:[[.3,.55,-.62],[.36,.2,-.75],[.3,-.25,-.62]],radius:.07,rib:.05,steps:20,seg:8,paint:X.dark})}),e.box({size:[.5,.56,.52],at:[0,.55,.42],top:[1.3,1.02],cut:[[1,0,1,.72],[-1,0,1,.72],[0,-1,1,.84]],bevel:.03,paint:X.bone}),e.box({size:[.24,.26,.3],at:[0,.27,.6],top:[1.3,1.1],cut:[[0,-1,1,.72],[1,0,1,.8],[-1,0,1,.8]],bevel:.025,paint:X.navy}),e.box({size:[.2,.36,.2],at:[0,1.32,.66],rot:[-10,0,0],top:[.7,.8],cut:[[1,0,1,.78],[-1,0,1,.78],[0,-1,1,.8]],bevel:.022,paint:X.navy}),e.box({size:[.07,.16,.06],at:[0,1.33,.765],rot:[-10,0,0],bevel:.01,paint:X.sensor}),e.box({size:[.62,.5,.3],at:[0,.72,-.82],cut:[[0,-1,-1,.8]],bevel:.03,paint:X.navy,faces:[{dir:[0,0,-1],inset:.07,depth:.05,paint:X.dark,slats:4}]}),e}function Qf(){let e=new J;return e.box({size:[2.8,2.7,1.9],at:[0,1.55,-.15],cut:[[1,0,1,.82],[-1,0,1,.82],[1,-1,0,.76],[-1,-1,0,.76]],bevel:.06,paint:X.dark}),e.box({size:[.5,1.75,1],at:[0,1.18,1.06],top:[2.1,.92],cut:[[0,-1,1,.62],[1,0,1,.76],[-1,0,1,.76]],bevel:.05,paint:X.navy,faces:[{dir:[0,0,1],inset:.09,depth:.04,paint:X.navy}]}),e.box({size:[1.06,.7,.95],at:[0,2.36,.98],rot:[-26,0,0],top:[.66,.9],cut:[[1,0,1,.76],[-1,0,1,.76]],bevel:.045,paint:X.white}),e.drum({radius:.31,height:.3,at:[0,2.36,1.42],rot:[64,0,0],seg:6,paint:X.steel,bevel:.05,dish:.02}),e.drum({radius:.2,height:.37,at:[0,2.365,1.43],rot:[64,0,0],seg:6,paint:X.core,bevel:.03}),qf(e,[0,1.36,1.575],[0,0,0],.62,.045),Uf(e,e=>{e.box({size:[2.02,.95,1.95],at:[1.3,2.32,.62],rot:[0,13,-3],top:[.86,.5],shift:[-.06,-.42],cut:[[1,0,1,.76],[1,-1,0,.86],[-1,0,1,.9],[0,-1,1,.9]],bevel:.06,paint:X.white,faces:[{dir:[0,.9,.7],inset:.17,depth:.05,paint:X.white,then:{inset:.15,depth:-.05,paint:X.white}}]}),e.box({size:[1.5,.66,1.2],at:[1.18,1.52,.72],rot:[4,13,0],top:[1.12,1.06],cut:[[1,0,1,.8],[1,-1,0,.8],[0,-1,1,.82]],bevel:.045,paint:X.navy,faces:[{dir:[0,0,1],inset:.1,depth:.22,paint:X.steel,slats:4}]}),qf(e,[1.12,1.88,1.52],[4,13,88],1.2,.04),e.box({size:[.9,.78,.8],at:[.66,.78,.78],rot:[0,18,6],top:[1.35,1.1],cut:[[0,-1,1,.7],[1,0,1,.78],[1,-1,0,.84]],bevel:.045,paint:X.white,faces:[{dir:[0,0,1],inset:.11,depth:.035,paint:X.bone}]}),e.box({size:[.32,.86,1.6],at:[1,2.98,-.12],rot:[0,8,-26],top:[.8,.78],shift:[0,-.12],cut:[[0,1,1,.78],[0,1,-1,.86]],bevel:.045,paint:X.white,faces:[{dir:[1,0,0],inset:.16,depth:.04,paint:X.bone},{dir:[-1,0,0],inset:.13,depth:.04,paint:X.navy}]}),e.box({size:[.9,.4,1.3],at:[.62,2.84,.1],rot:[0,0,-12],cut:[[1,0,1,.84],[0,1,1,.8]],bevel:.04,paint:X.navy}),e.box({size:[.7,1.7,1.6],at:[1.3,.85,-.05],rot:[0,0,8],top:[1.3,1.14],cut:[[1,-1,0,.76],[1,0,1,.8],[1,0,-1,.8],[0,-1,1,.8]],bevel:.05,paint:X.navy,faces:[{dir:[1,0,0],inset:.14,depth:.12,paint:X.dark}]}),Kf(e,[1.66,.95,-.05],[0,90,8],1,1.1,16,77),e.drum({radius:.74,height:.8,at:[2,2.3,0],rot:[0,0,90],seg:28,paint:X.frame,cap:X.steel,dish:.08}),e.drum({radius:.82,height:.2,at:[1.78,2.3,0],rot:[0,0,90],seg:28,paint:X.steel,bevel:.05}),e.box({size:[.66,.42,1.5],at:[1.72,3.04,-.05],rot:[0,0,-12],cut:[[1,1,0,.8],[0,1,1,.84],[0,1,-1,.84]],bevel:.04,paint:X.frame}),e.tube({path:[[.95,.1,.75],[1.4,.15,.95],[1.72,.75,.82],[1.7,1.35,.6]],radius:.1,rib:.07,steps:34,seg:10,paint:X.frame}),e.tube({path:[[.8,.05,.85],[1.2,0,1.05],[1.55,.55,.98],[1.6,1.15,.75]],radius:.06,steps:26,seg:8,paint:X.orange})}),e.box({size:[2.8,2.1,.9],at:[0,1.95,-.98],top:[.86,.8],cut:[[1,0,-1,.82],[-1,0,-1,.82],[0,-1,-1,.8]],bevel:.06,paint:X.white}),e}function $f(){let e=new J,t=[[1,0,1,.8],[-1,0,1,.8],[1,0,-1,.8],[-1,0,-1,.8]];return e.box({size:[1.62,.42,1.36],at:[0,.2,0],cut:t,bevel:.05,paint:X.frame}),e.box({size:[1.42,.42,1.2],at:[0,.68,0],cut:t,bevel:.05,paint:X.dark}),e.box({size:[1.58,.42,1.34],at:[0,1.16,0],cut:t,bevel:.05,paint:X.frame}),e.box({size:[.7,.5,.4],at:[0,.36,.66],top:[1.2,1],cut:[[1,0,1,.76],[-1,0,1,.76],[0,-1,1,.8]],bevel:.035,paint:X.navy}),e.box({size:[.84,.5,.4],at:[0,.94,.7],top:[1.15,1],cut:[[1,0,1,.76],[-1,0,1,.76]],bevel:.035,paint:X.navy}),Uf(e,e=>{e.lathe({at:[.78,-.1,.42],rot:[4,0,-6],seg:14,paint:X.steel,paints:{0:X.dark,1:X.dark,2:X.dark},profile:[[.13,0],[.13,.75],[.09,.78],[.075,.78],[.075,1.6]]}),e.tube({path:[[.62,0,-.6],[.86,.55,-.72],[.7,1.4,-.66]],radius:.09,rib:.06,steps:26,seg:8,paint:X.dark})}),e}function ep(){let e=new J;return e.box({size:[1.7,1.15,1.6],at:[0,.05,0],top:[1.05,1.05],cut:[[1,-1,0,.78],[-1,-1,0,.78],[0,-1,-1,.82]],bevel:.05,paint:X.frame}),e.box({size:[.42,1.65,.8],at:[0,-.14,.84],top:[1.8,1],cut:[[0,-1,1,.6],[1,0,1,.74],[-1,0,1,.74]],bevel:.045,paint:X.white,faces:[{dir:[0,0,1],inset:.08,depth:.03,paint:X.navy}]}),qf(e,[0,.18,1.235],[0,0,0],.4,.04),e.box({size:[.9,.9,.6],at:[0,0,-.95],cut:[[0,-1,-1,.76],[1,0,-1,.8],[-1,0,-1,.8]],bevel:.04,paint:X.navy}),Uf(e,e=>{e.box({size:[.9,.34,1.95],at:[.84,.58,0],rot:[0,0,-5],cut:[[1,0,1,.8],[1,0,-1,.8],[0,1,1,.86]],bevel:.04,paint:X.navy}),e.drum({radius:.58,height:.66,at:[1,-.35,0],rot:[0,0,90],seg:24,paint:X.frame,cap:X.steel,dish:.06}),Kf(e,[.62,-.2,.86],[0,18,0],.6,.6,8,31)}),e}function tp(){let e=new J,t=[-10,12,0];return e.box({size:[.84,1.3,.24],at:[.1,-.7,.08],rot:t,bevel:.03,paint:X.dark}),e.box({size:[1.34,1.62,.32],at:[.13,-.72,.33],rot:t,top:[.94,1],cut:[[1,-1,0,.84],[-1,-1,0,.88],[1,0,1,.86],[-1,0,1,.86]],bevel:.05,paint:X.white,faces:[{dir:[0,0,1],inset:.17,depth:.05,paint:X.navy}]}),e.box({size:[.78,.62,.16],at:[.14,-.46,.52],rot:t,cut:[[1,-1,0,.8],[-1,1,0,.86]],bevel:.03,paint:X.white}),e.box({size:[.7,.3,.22],at:[.05,-1.42,.33],rot:t,cut:[[1,-1,0,.8],[-1,-1,0,.8]],bevel:.03,paint:X.frame}),e.lathe({at:[.1,.05,.16],rot:[0,0,90],seg:12,paint:X.frame,profile:[[0,-.42],[.12,-.42],[.12,.42],[0,.42]]}),e}function np(){let e=new J,t=[0,0,-8];e.box({size:[.4,.5,1],at:[.4,.18,-.05],rot:t,cut:[[1,1,0,.8],[0,1,1,.8],[0,1,-1,.8]],bevel:.035,paint:X.frame}),e.box({size:[.46,1.5,1.3],at:[.3,-.7,-.05],rot:t,bevel:.04,paint:X.dark}),e.box({size:[.66,1.75,1.95],at:[.68,-.6,-.08],rot:t,top:[.86,.84],cut:[[1,0,1,.82],[1,0,-1,.86],[0,-1,1,.78],[1,1,0,.88],[1,-1,0,.88]],bevel:.055,paint:X.white,faces:[{dir:[1,0,0],inset:.22,depth:.07,paint:X.navy}]}),e.box({size:[.24,.92,1],at:[.98,-.5,0],rot:t,cut:[[0,1,1,.82],[0,-1,-1,.82],[0,1,-1,.82],[0,-1,1,.82]],bevel:.03,paint:X.frame}),Gf(e,[1,-.5,0],[0,0,84],.36,.3),e.box({size:[.58,.72,.4],at:[.62,-.95,.78],rot:[-14,0,-8],cut:[[1,0,1,.84],[0,-1,1,.84]],bevel:.035,paint:X.frame,faces:[{dir:[0,0,1],inset:.08,depth:.14,paint:X.steel,slats:5}]});for(let t of[-.42,-1.16])Gf(e,[.6,t,-1],[76,0,4],.32,.46);return Xf(e,[.3,-1.4,.5],[4,0,-6],1.4,.09),e}function rp(){let e=new J;return e.box({size:[1.5,1.55,.4],at:[0,-.72,-.34],rot:[11,0,0],top:[1.1,1],cut:[[1,-1,0,.84],[-1,-1,0,.84],[1,0,-1,.86],[-1,0,-1,.86]],bevel:.05,paint:X.white,faces:[{dir:[0,0,-1],inset:.16,depth:.09,paint:X.dark}]}),Uf(e,e=>Gf(e,[.36,-.9,-.52],[50,0,0],.29,.46)),e}function ip(){let e=new J;return e.drum({radius:.62,height:.86,rot:[0,0,90],seg:24,paint:X.frame,cap:X.steel,dish:.07}),e.lathe({seg:18,paint:X.dark,profile:[[0,-2.6],[.4,-2.6],[.4,-2.2],[.46,-2.15],[.46,-.6],[.36,-.5],[.36,0],[0,0]]}),e.box({size:[1.08,1.5,1.18],at:[.04,-1.38,0],top:[1.08,1.08],cut:[[1,0,1,.82],[-1,0,1,.82],[1,0,-1,.82],[-1,0,-1,.82],[1,-1,0,.9]],bevel:.05,paint:X.white,faces:[{dir:[1,0,0],inset:.14,depth:.045,paint:X.bone,then:{inset:.12,depth:-.05,paint:X.white}},{dir:[0,0,1],inset:.12,depth:.03,paint:X.bone}]}),e.box({size:[.9,.22,.98],at:[.03,-2.2,0],cut:[[1,0,1,.82],[-1,0,1,.82],[1,0,-1,.82],[-1,0,-1,.82]],bevel:.03,paint:X.steel}),e}function ap(){let e=new J;e.drum({radius:.55,height:1.12,rot:[0,0,90],seg:24,paint:X.frame,cap:X.steel,dish:.09}),e.box({size:[.78,1,.86],at:[0,-.62,0],cut:[[1,0,1,.84],[-1,0,1,.84],[1,0,-1,.84],[-1,0,-1,.84]],bevel:.04,paint:X.dark}),Kf(e,[0,-.72,.43],[0,0,0],.55,.6,9,5),e.box({size:[1.3,1.95,1.42],at:[0,-1.78,0],top:[.72,.76],cut:[[1,0,1,.8],[-1,0,1,.8],[1,0,-1,.8],[-1,0,-1,.8]],bevel:.05,paint:X.navy,faces:[{dir:[-1,0,0],inset:.15,depth:.08,paint:X.dark,slats:7}]}),e.box({size:[1.12,1.9,.46],at:[.04,-1.72,.66],rot:[-6,0,0],top:[.72,1],cut:[[1,0,1,.76],[-1,0,1,.76],[0,-1,1,.86],[1,1,0,.88],[-1,1,0,.88]],bevel:.05,paint:X.white,faces:[{dir:[0,0,1],inset:.12,depth:.04,paint:X.white}]}),e.box({size:[1.12,1.9,.46],at:[.04,-1.72,-.66],rot:[6,0,0],top:[.72,1],cut:[[1,0,-1,.76],[-1,0,-1,.76],[0,-1,-1,.86],[1,1,0,.88],[-1,1,0,.88]],bevel:.05,paint:X.white,faces:[{dir:[0,0,-1],inset:.12,depth:.05,paint:X.navy}]}),e.box({size:[1.16,.2,1.26],at:[.02,-2.84,0],cut:[[1,0,1,.82],[-1,0,1,.82],[1,0,-1,.82],[-1,0,-1,.82]],bevel:.03,paint:X.steel});let t=[0,0,-4];return e.box({size:[.36,.7,.9],at:[.74,-.9,0],rot:t,bevel:.04,paint:X.frame}),e.box({size:[.36,.7,.9],at:[.78,-2.5,0],rot:t,bevel:.04,paint:X.frame}),e.box({size:[.3,4.7,1.72],at:[1.02,-1.72,.02],rot:t,top:[1,.84],cut:[[0,1,1,.88],[0,1,-1,.92],[0,-1,1,.84],[0,-1,-1,.92],[1,0,1,.9],[1,0,-1,.9]],bevel:.06,paint:X.white,faces:[{dir:[1,0,0],inset:.2,depth:.07,paint:X.navy}]}),e.box({size:[.24,2,1.24],at:[1.21,-.72,.02],rot:t,top:[1,.86],cut:[[0,-1,1,.82],[0,1,-1,.86],[1,0,1,.88],[1,0,-1,.88]],bevel:.05,paint:X.white,faces:[{dir:[1,0,0],inset:.16,depth:.04,paint:X.white}]}),e.box({size:[.2,1.15,.94],at:[1.28,-2.75,-.05],rot:t,cut:[[0,-1,1,.8]],bevel:.035,paint:X.frame,faces:[{dir:[1,0,0],inset:.1,depth:.09,paint:X.dark,slats:7}]}),e.box({size:[.14,3.5,.2],at:[1.2,-1.95,-.78],rot:t,bevel:.025,paint:X.steel}),e.box({size:[.24,.8,.86],at:[1.17,-4.15,.1],rot:t,top:[1,1.1],cut:[[0,-1,1,.7],[0,-1,-1,.9]],bevel:.045,paint:X.steel}),e.box({size:[.16,.16,1.1],at:[1.3,-1.86,.02],rot:t,bevel:.025,paint:X.orange}),Wf(e,[[1.28,.05,-.36],[1.28,.05,.36],[1.42,-1.5,.36]],[0,0,-94],.07),e}function op(){let e=new J;e.lathe({at:[0,0,0],seg:16,paint:X.dark,profile:[[0,-.3],[.3,-.3],[.34,-.2],[.34,.1],[.28,.2]]}),e.box({size:[.4,.72,.98],at:[.12,-.52,0],top:[1,.86],cut:[[1,0,1,.84],[1,0,-1,.84]],bevel:.04,paint:X.frame}),e.box({size:[.16,.62,.88],at:[.36,-.5,0],top:[.9,.84],cut:[[1,1,0,.84],[1,-1,0,.86],[0,-1,1,.84],[0,-1,-1,.84]],bevel:.03,paint:X.white});for(let t=0;t<4;t++){let n=.36-t*.24;e.box({size:[.24,.44,.2],at:[.2,-1.03,n],rot:[0,0,-6],cut:[[1,1,0,.86]],bevel:.03,paint:X.steel}),e.box({size:[.46,.22,.2],at:[-.04,-1.24,n],rot:[0,0,6],cut:[[1,-1,0,.8],[-1,-1,0,.8]],bevel:.03,paint:X.frame}),e.box({size:[.2,.38,.19],at:[-.32,-1.06,n],rot:[0,0,10],cut:[[-1,1,0,.8]],bevel:.03,paint:X.steel})}return e.box({size:[.24,.52,.26],at:[-.2,-.62,.42],rot:[18,0,30],bevel:.035,paint:X.frame}),e.box({size:[.2,.36,.22],at:[-.36,-.9,.36],rot:[8,0,8],cut:[[-1,-1,0,.8]],bevel:.03,paint:X.steel}),e}function sp(){let e=new J;e.box({size:[1.5,1.6,1.9],at:[.45,-.12,0],cut:[[1,1,0,.8],[1,-1,0,.84]],bevel:.05,paint:X.dark}),Kf(e,[.5,-.45,.96],[0,0,0],1.1,.8,14,19),Kf(e,[.5,-.45,-.96],[0,180,0],1.1,.8,14,23),e.box({size:[2.35,.95,3.15],at:[.82,.74,-.05],rot:[0,0,-7],top:[.76,.8],shift:[-.2,-.12],cut:[[1,1,0,.88],[0,1,1,.84],[0,1,-1,.9],[1,0,1,.8],[1,0,-1,.84]],bevel:.065,paint:X.white,faces:[{dir:[0,1,0],inset:.2,depth:.05,paint:X.bone}]}),e.box({size:[1.05,.34,1.5],at:[.5,1.26,-.25],rot:[0,0,-7],top:[.8,.78],cut:[[0,1,1,.82]],bevel:.04,paint:X.navy,faces:[{dir:[0,1,0],inset:.1,depth:.08,paint:X.dark,slats:6}]}),e.box({size:[.5,1.1,2.8],at:[1.72,.05,0],rot:[0,0,5],cut:[[0,-1,1,.86],[0,-1,-1,.86]],bevel:.05,paint:X.navy}),e.box({size:[.44,1.5,3.05],at:[2.06,-.22,0],rot:[0,0,9],top:[1,.92],cut:[[0,1,1,.86],[0,1,-1,.86],[0,-1,1,.9],[0,-1,-1,.9],[1,1,0,.92]],bevel:.06,paint:X.white,faces:[{dir:[1,0,0],inset:.17,depth:.045,paint:X.white}]}),e.box({size:[.34,1.35,2.3],at:[2.16,-1.42,.04],rot:[0,0,12],top:[1,1.14],cut:[[0,-1,1,.8],[0,-1,-1,.8]],bevel:.05,paint:X.bone,faces:[{dir:[1,0,0],inset:.2,depth:.05,paint:X.navy}]}),e.box({size:[.14,.15,2.05],at:[2.4,-1,.02],rot:[0,0,10],bevel:.025,paint:X.orange});for(let t of[.8,-.8])Xf(e,[1.72,-1.5,t],[0,0,-4],1.35,.1);for(let t of[1,-1]){e.box({size:[1.3,.78,.5],at:[.74,.28,t*1.3],rot:[0,0,-7],cut:[[1,0,t,.8],[0,-1,t,.8]],bevel:.045,paint:X.navy});for(let n of[.44,1.02])Gf(e,[n,.28,t*1.46],[t*-90,0,0],.24,.26)}e.box({size:[.5,.62,1.75],at:[1.84,.74,0],rot:[0,0,2],cut:[[1,1,0,.8],[0,1,1,.86],[0,1,-1,.86]],bevel:.045,paint:X.frame});for(let t of[.42,-.42])Gf(e,[2.02,.74,t],[0,0,94],.27,.26);return e.box({size:[.2,.95,2.3],at:[1.42,1.32,-1],rot:[-16,0,-10],top:[.8,.62],shift:[0,-.42],cut:[[0,1,-1,.86]],bevel:.045,paint:X.white,faces:[{dir:[1,0,0],inset:.14,depth:.03,paint:X.navy}]}),Wf(e,[[2.24,.28,1.18],[2.24,.28,-1.18]],[0,0,-81],.08),e}function cp(){let e=new J;return e.drum({radius:.62,height:.84,at:[.05,0,0],rot:[0,0,90],seg:24,paint:X.frame,cap:X.steel,dish:.06}),e.lathe({seg:18,paint:X.dark,profile:[[0,-3.7],[.46,-3.7],[.46,-3],[.54,-2.9],[.54,-.7],[.4,-.5],[.4,0],[0,0]]}),e.box({size:[1,2.3,1.15],at:[.06,-1.62,0],top:[1.36,1.38],cut:Yf(.8),bevel:.05,paint:X.navy,faces:[{dir:[0,0,-1],inset:.15,depth:.1,paint:X.steel,slats:8},{dir:[-1,0,0],inset:.15,depth:.05,paint:X.dark}]}),e.box({size:[1.14,2.2,.5],at:[.08,-1.42,.72],rot:[-5,3,0],top:[1.2,1],cut:[[1,0,1,.8],[-1,0,1,.8],[1,-1,0,.88],[-1,-1,0,.88],[0,1,1,.9]],bevel:.06,paint:X.white,faces:[{dir:[0,0,1],inset:.17,depth:.06,paint:X.bone,then:{inset:.12,depth:-.06,paint:X.white}}]}),e.box({size:[.44,2.05,1.42],at:[.8,-1.35,0],rot:[0,0,4],top:[1,1.1],cut:[[1,0,1,.84],[1,0,-1,.84],[0,-1,1,.86],[0,-1,-1,.86]],bevel:.055,paint:X.white,faces:[{dir:[1,0,0],inset:.18,depth:.07,paint:X.navy}]}),e.box({size:[.2,.5,.8],at:[1.02,-1,0],rot:[0,0,4],bevel:.03,paint:X.frame,faces:[{dir:[1,0,0],inset:.07,depth:.08,paint:X.dark,slats:4}]}),e.box({size:[.96,.22,1.1],at:[.04,-2.86,0],cut:Yf(.82),bevel:.03,paint:X.steel}),Xf(e,[.42,-3.5,.5],[6,0,4],1,.09),e}function lp(){let e=new J;return e.drum({radius:.68,height:1.24,rot:[0,0,90],seg:28,paint:X.frame,cap:X.steel,dish:.1}),e.drum({radius:.4,height:1.36,rot:[0,0,90],seg:20,paint:X.steel,bevel:.05,dish:.06}),e.lathe({seg:18,paint:X.dark,profile:[[0,-4.5],[.44,-4.5],[.44,-3.7],[.58,-3.5],[.58,-.4],[0,-.4]]}),e.box({size:[1.3,1.5,.72],at:[0,.28,.86],rot:[-9,0,0],top:[.72,.7],shift:[0,-.05],cut:[[1,0,1,.76],[-1,0,1,.76],[0,1,1,.86],[1,-1,0,.88],[-1,-1,0,.88]],bevel:.06,paint:X.white,faces:[{dir:[0,0,1],inset:.13,depth:.05,paint:X.navy}]}),e.box({size:[.5,.2,.2],at:[0,-.12,1.24],rot:[-9,0,0],bevel:.03,paint:X.orange}),e.box({size:[1.62,2.9,.78],at:[0,-2.15,.98],rot:[-4,0,0],top:[.8,.84],cut:[[1,0,1,.74],[-1,0,1,.74],[0,1,1,.9],[1,-1,0,.92],[-1,-1,0,.92]],bevel:.065,paint:X.white,faces:[{dir:[0,0,1],inset:.14,depth:.05,paint:X.bone}]}),e.box({size:[.62,1.7,.24],at:[0,-2.5,1.4],rot:[-4,0,0],top:[.8,1],cut:[[1,0,1,.8],[-1,0,1,.8]],bevel:.04,paint:X.navy}),qf(e,[0,-2.5,1.52],[-4,0,0],1,.045),e.box({size:[1.1,3.1,1.6],at:[0,-2.05,-.35],top:[.86,.7],shift:[0,.2],cut:[[0,1,-1,.82],[0,-1,-1,.86]],bevel:.05,paint:X.navy,faces:[{dir:[0,0,-1],inset:.16,depth:.16,paint:X.steel,slats:9}]}),Uf(e,e=>{e.box({size:[.62,3.2,2.5],at:[.88,-1.95,-.32],rot:[0,0,4],top:[.82,.68],shift:[0,.24],cut:[[1,0,1,.8],[1,0,-1,.84],[0,1,-1,.86],[0,-1,1,.86],[1,-1,0,.9]],bevel:.065,paint:X.white,faces:[{dir:[1,0,0],inset:.22,depth:.08,paint:X.navy}]}),e.box({size:[.26,1.1,1.25],at:[1.17,-1.35,-.25],rot:[0,0,4],cut:[[0,1,-1,.84],[0,-1,1,.84]],bevel:.04,paint:X.white}),e.box({size:[.24,.8,1.2],at:[1.22,-2.55,-.45],rot:[0,0,4],bevel:.03,paint:X.frame,faces:[{dir:[1,0,0],inset:.09,depth:.1,paint:X.dark,slats:5}]}),e.box({size:[.78,.9,.9],at:[.5,-2.95,-1],rot:[30,0,0],cut:[[1,0,-1,.84],[0,1,-1,.84]],bevel:.045,paint:X.frame}),Gf(e,[.46,-3.22,-1.18],[36,0,0],.42,.62)}),e.box({size:[1.95,.8,1.5],at:[0,-3.85,.3],rot:[8,0,0],top:[.82,.84],cut:[[1,0,1,.74],[-1,0,1,.74],[1,0,-1,.84],[-1,0,-1,.84],[0,1,1,.9]],bevel:.055,paint:X.white,faces:[{dir:[0,0,1],inset:.13,depth:.05,paint:X.navy}]}),e}function up(){let e=new J;return e.drum({radius:.5,height:1.1,rot:[0,0,90],seg:20,paint:X.frame,cap:X.steel,dish:.05}),e.box({size:[1.5,.8,1.7],at:[0,-.56,0],top:[.7,.76],bevel:.05,paint:X.navy}),e.box({size:[1.34,.86,1.75],at:[0,-.42,.98],rot:[9,0,0],top:[.62,.52],shift:[0,-.4],cut:[[1,0,1,.8],[-1,0,1,.8]],bevel:.06,paint:X.white,faces:[{dir:[0,.8,.6],inset:.13,depth:.045,paint:X.white,then:{inset:.12,depth:-.045,paint:X.bone}}]}),Uf(e,e=>{e.box({size:[.7,.62,1.9],at:[.47,-.74,1.72],rot:[0,7,0],top:[.76,.5],shift:[-.03,-.42],cut:[[1,0,1,.78],[-1,0,1,.84]],bevel:.05,paint:X.navy}),e.box({size:[.5,.36,.75],at:[.56,-.86,2.55],rot:[0,7,0],top:[.7,.4],shift:[0,-.16],cut:[[1,0,1,.8],[-1,0,1,.8]],bevel:.04,paint:X.steel}),e.box({size:[.3,.82,1.9],at:[.8,-.44,.08],rot:[0,0,13],top:[1,.72],cut:[[0,1,1,.86],[0,1,-1,.86]],bevel:.05,paint:X.white,faces:[{dir:[1,0,0],inset:.15,depth:.05,paint:X.navy}]})}),e.box({size:[1,.9,1],at:[0,-.56,-1],top:[.8,.7],shift:[0,.14],cut:[[1,0,-1,.78],[-1,0,-1,.78]],bevel:.05,paint:X.white}),e.box({size:[.6,.42,.95],at:[0,-.8,-1.6],rot:[-10,0,0],top:[.8,.66],shift:[0,.1],cut:[[1,0,-1,.82],[-1,0,-1,.82]],bevel:.04,paint:X.steel}),e.box({size:[1.5,.16,2.7],at:[0,-1,.1],cut:[[1,0,1,.88],[-1,0,1,.88],[1,0,-1,.88],[-1,0,-1,.88]],bevel:.03,paint:X.dark}),e}function dp(){let e=new J;return e.box({size:[2.1,2.2,1.1],at:[0,.12,-.5],top:[.86,.84],cut:[[1,0,-1,.82],[-1,0,-1,.82],[0,1,-1,.84],[0,-1,-1,.82]],bevel:.06,paint:X.navy}),e.box({size:[.7,2.5,.55],at:[0,.2,-1.02],top:[.8,.7],cut:[[1,0,-1,.76],[-1,0,-1,.76],[0,1,-1,.8],[0,-1,-1,.8]],bevel:.05,paint:X.white,faces:[{dir:[0,0,-1],inset:.1,depth:.05,paint:X.dark,slats:9}]}),Uf(e,e=>{e.drum({radius:.46,height:.8,at:[.95,.75,-.6],rot:[0,0,78],seg:20,paint:X.frame,cap:X.steel,dish:.06}),e.drum({radius:.38,height:.7,at:[.85,-.5,-.65],rot:[0,0,100],seg:20,paint:X.frame,cap:X.steel,dish:.06}),e.box({size:[.95,.9,1],at:[.72,-.86,-.78],rot:[26,0,0],cut:[[1,0,1,.8],[1,0,-1,.8],[-1,0,-1,.8],[1,1,0,.84]],bevel:.05,paint:X.white}),Gf(e,[.72,-1.24,-.98],[26,0,0],.7,1),Xf(e,[1.05,-.9,-.2],[8,0,6],1.4,.1),e.tube({path:[[.95,.9,-.1],[1.35,1.25,.15],[1.45,1.3,.75]],radius:.09,rib:.06,steps:26,seg:8,paint:X.dark})}),e}function fp(){let e=new J;e.box({size:[.6,1.1,.8],at:[.25,.35,0],cut:[[1,1,0,.84],[0,1,-1,.84],[0,1,1,.84]],bevel:.04,paint:X.frame}),e.drum({radius:.52,height:1.05,at:[.55,.3,0],rot:[0,0,90],seg:24,paint:X.frame,cap:X.steel,dish:.08}),e.box({size:[.62,4.6,.8],at:[.62,2.7,-.05],bevel:.04,paint:X.dark}),Kf(e,[.95,1.35,0],[0,90,0],.7,.8,8,41);let t=Yf(.84);e.box({size:[1.02,.5,1.5],at:[.62,1.05,-.08],cut:t,bevel:.045,paint:X.navy}),e.box({size:[1.1,1.85,1.62],at:[.62,2.28,-.08],top:[.94,.95],cut:[...t,[0,1,1,.92]],bevel:.06,paint:X.white,faces:[{dir:[1,0,0],inset:.18,depth:.06,paint:X.white},{dir:[-1,0,0],inset:.18,depth:.08,paint:X.navy},{dir:[0,0,1],inset:.14,depth:.08,paint:X.dark,slats:7}]}),e.box({size:[.9,.34,1.34],at:[.62,3.36,-.08],cut:t,bevel:.035,paint:X.frame}),e.box({size:[1,1.7,1.46],at:[.62,4.35,-.08],top:[.8,.74],shift:[0,-.1],cut:[...t,[0,1,1,.84]],bevel:.06,paint:X.white,faces:[{dir:[1,0,0],inset:.18,depth:.06,paint:X.navy},{dir:[-1,0,0],inset:.18,depth:.08,paint:X.navy}]}),e.box({size:[.62,.5,.9],at:[.62,5.36,-.18],top:[.8,.7],cut:[[0,1,1,.82]],bevel:.04,paint:X.frame}),e.box({size:[.16,.2,1.2],at:[1.12,3.02,-.08],bevel:.03,paint:X.orange});for(let[t,n]of[[2.2,.5],[4.1,.4]])e.box({size:[n*1.9,n*2.3,.5],at:[.62,t,-.86],cut:[[1,0,-1,.86],[-1,0,-1,.86]],bevel:.04,paint:X.frame}),Gf(e,[.62,t,-1],[80,0,0],n,n*1.35);e.box({size:[.14,5,.95],at:[1.26,4.3,-.3],rot:[0,0,-3],top:[.8,.5],shift:[0,-.34],cut:[[0,1,1,.9],[0,-1,1,.92]],bevel:.035,paint:X.white,faces:[{dir:[1,0,0],inset:.14,depth:.025,paint:X.navy}]}),e.box({size:[.17,.5,.56],at:[1.36,6.45,-.6],rot:[0,0,-3],top:[1,.86],bevel:.03,paint:X.orange});for(let t of[2.5,4.5])e.box({size:[.36,.3,.5],at:[1.12,t,-.2],bevel:.03,paint:X.frame});return Xf(e,[.24,.7,.52],[3,0,-3],1.5,.1),e}function pp(){let e=new J;e.box({size:[.5,.8,.7],at:[.2,-.25,0],cut:[[1,-1,0,.84]],bevel:.04,paint:X.frame}),e.drum({radius:.52,height:2.7,at:[.4,-1.9,0],seg:28,bevel:.16,paint:X.bone});for(let t of[-.95,-1.9,-2.85])e.lathe({at:[.4,t,0],seg:28,paint:X.frame,profile:[[.5,-.12],[.58,-.1],[.58,.1],[.5,.12]]});return e.box({size:[.3,2.3,.5],at:[.4,-1.85,.52],cut:[[1,0,1,.84],[-1,0,1,.84]],bevel:.035,paint:X.navy}),e.box({size:[.16,2,1],at:[.4,-2,-.95],top:[1,.6],shift:[0,.16],cut:[[0,-1,-1,.88]],bevel:.035,paint:X.white,faces:[{dir:[1,0,0],inset:.14,depth:.025,paint:X.navy}]}),Gf(e,[.4,-3.3,0],[0,0,0],.4,.62),e.tube({path:[[.2,-.4,.3],[.05,-.9,.62],[.3,-1.5,.6]],radius:.07,rib:.06,steps:22,seg:8,paint:X.dark}),e}var mp={tip:14.6,base:3.2,edge:.98,back:-.85,offGrip:-1.35},hp={offGrip:mp.offGrip,wing:[34,38],tail:[24,22]};function gp(){let e=new J,t=new J;e.lathe({seg:14,paint:X.dark,profile:[[0,-2.2],[.2,-2.2],[.2,1.7],[0,1.7]]});for(let t=0;t<17;t++)e.lathe({at:[0,-2+t*.22,0],seg:14,paint:X.frame,profile:[[.2,0],[.245,.03],[.245,.11],[.2,.14]]});e.box({size:[.5,.62,.66],at:[0,-2.45,0],top:[.9,.9],cut:[[1,-1,0,.8],[-1,-1,0,.8],[0,-1,1,.8],[0,-1,-1,.8]],bevel:.05,paint:X.orange}),e.box({size:[.86,1.3,1.7],at:[0,2.3,-.05],top:[.86,1.14],cut:[[0,-1,1,.78],[0,-1,-1,.78],[1,0,1,.84],[-1,0,1,.84],[1,0,-1,.84],[-1,0,-1,.84]],bevel:.06,paint:X.navy,faces:[{dir:[1,0,0],inset:.2,depth:.08,paint:X.dark,slats:5},{dir:[-1,0,0],inset:.2,depth:.08,paint:X.dark,slats:5}]}),e.box({size:[.6,.7,.9],at:[0,2.35,1.05],rot:[-18,0,0],top:[.8,.6],cut:[[0,1,1,.8]],bevel:.045,paint:X.white}),e.box({size:[.6,.9,.7],at:[0,2.2,-1.05],rot:[24,0,0],top:[.8,.7],cut:[[0,1,-1,.8]],bevel:.045,paint:X.white}),e.extrude({outline:[[-.82,2.9],[.5,2.9],[.56,3.6],[.56,13.1],[.5,14.05],[-.1,13.4],[-.72,12.3],[-.85,10.6],[-.85,4.2]],thick:e=>e>.4?.2:e<-.7?.22:.42,bevel:.06,rot:[0,-90,0],paint:X.steel,edgePaint:X.frame}),e.extrude({outline:[[-.6,3.1],[.16,3.1],[.28,3.9],[.2,8.2],[-.02,9],[-.5,9.4],[-.68,8.6],[-.68,3.9]],thick:.6,bevel:.07,rot:[0,-90,0],paint:X.white,edgePaint:X.bone}),e.extrude({outline:[[-.42,3.6],[-.02,3.6],[.02,6.9],[-.18,7.6],[-.46,7]],thick:.7,bevel:.04,rot:[0,-90,0],paint:X.navy}),e.extrude({outline:[[-.5,8],[.14,7.55],[.12,7.95],[-.52,8.45]],thick:.66,bevel:.03,rot:[0,-90,0],paint:X.orange});for(let t=0;t<4;t++)e.box({size:[.5,.42,.34],at:[0,9.9+t*.66,-.68+t*.015],cut:[[0,1,-1,.8],[0,-1,-1,.8]],bevel:.04,paint:X.frame});return t.extrude({outline:[[.52,3.3],[.72,3.42],[.98,4.1],[.98,13.3],[.78,14.6],[.44,14],[.54,13]],thick:e=>e>.7?.03:.16,bevel:.012,rot:[0,-90,0],paint:X.core}),{body:e,edge:t}}function _p(){let e=[[`arm`,ip()],[`fore`,ap()],[`hand`,op()],[`pauldron`,sp()],[`thigh`,cp()],[`shin`,lp()],[`foot`,up()],[`skirtF`,tp()],[`skirtS`,np()],[`wing`,fp()],[`tail`,pp()]],t={head:Zf().toGeometry(),chest:Qf().toGeometry(),waist:$f().toGeometry(),hips:ep().toGeometry(),pack:dp().toGeometry(),skirtB:rp().toGeometry()};for(let[n,r]of e)t[`${n}L`]=r.toGeometry(),t[`${n}R`]=r.mirrored().toGeometry();return t}var vp=[`L`,`R`];function yp(e){let t={root:{parent:null,at:[0,0,0]},hips:{parent:`root`,at:[0,e.hipHeight,0]},waist:{parent:`hips`,at:[0,e.waist,0]},chest:{parent:`waist`,at:[0,e.chest,0]},head:{parent:`chest`,at:e.neck},pack:{parent:`chest`,at:e.pack},skirtB:{parent:`hips`,at:[0,.1,-.85]}};for(let n of vp){let r=n===`L`?1:-1,i=e=>[e[0]*r,e[1],e[2]];t[`arm${n}`]={parent:`chest`,at:i(e.shoulder)},t[`pauldron${n}`]={parent:`chest`,at:i(e.pauldron)},t[`fore${n}`]={parent:`arm${n}`,at:[0,-e.upperArm,0]},t[`hand${n}`]={parent:`fore${n}`,at:[0,-e.foreArm,0]},t[`thigh${n}`]={parent:`hips`,at:i([e.hipHalf,-e.hipDrop,0])},t[`shin${n}`]={parent:`thigh${n}`,at:[0,-e.thigh,0]},t[`foot${n}`]={parent:`shin${n}`,at:[0,-e.shin,0]},t[`skirtF${n}`]={parent:`hips`,at:i([.72,.2,.8])},t[`skirtS${n}`]={parent:`hips`,at:i([1.25,.25,0])},t[`wing${n}`]={parent:`pack`,at:i(e.wing)},t[`tail${n}`]={parent:`pack`,at:i(e.tail)}}return t}var bp=class{proportions;group=new Hn;bones;rest;meshes=[];constructor(e,t,n){this.proportions=e;let r=yp(e),i={},a={};for(let[e,o]of Object.entries(r)){let r=new Hn;r.name=e,r.rotation.order=`YXZ`,r.position.set(...o.at),a[e]=r.position.clone(),i[e]=r;let s=t[e];if(s){let t=new Ir(s,n);t.name=`${e}-mesh`,t.castShadow=!0,t.receiveShadow=!0,r.add(t),this.meshes.push(t)}}this.bones=i,this.rest=a;for(let[e,t]of Object.entries(r))(t.parent?this.bones[t.parent]:this.group).add(this.bones[e])}mesh(e){return this.meshes.find(t=>t.parent===this.bones[e])}},xp={px:0,py:-.55,pz:0,hx:4,hy:-16,hz:0,wx:2,wy:-4,wz:0,cx:4,cy:-8,cz:0,nx:-3,ny:22,nz:0,gx:-3.55,gy:-4,gz:.1,az:-148,el:-21,ro:90,two:0,re:28,le:20,af:14,ao:17,at:10,ae:38,lx:1.75,ly:0,lz:1.35,lw:12,lp:0,rx:-1.85,ry:0,rz:-1.35,rw:-34,rp:0,wo:0,bo:0,air:0},Sp=Object.keys(xp),Cp=new Set([`px`,`py`,`pz`,`hx`,`hy`,`hz`,`wx`,`wy`,`wz`,`cx`,`cy`,`cz`]);function wp(e,t){for(let n of Sp)t[n]=e[n];return t}function Tp(e,t,n,r){for(let i of Sp)r[i]=G(e[i],t[i],n);return r}var Ep=class{name;lead;duration;frames=[];constructor(e,t,n=.05,r=xp){this.name=e,this.lead=n;let i=r;for(let e of t){let t={...i,...e.pose};this.frames.push({t:e.t,ease:e.ease??`inout`,pose:t}),i=t}this.duration=t[t.length-1].t}sample(e,t,n){return this.at(e,t,n,!1),this.at(Math.min(e+this.lead,this.duration),t,n,!0),n}at(e,t,n,r){let i=0;for(;i<this.frames.length-1&&e>this.frames[i].t;)i++;let a=this.frames[i],o=i>0?this.frames[i-1]:{t:0,pose:t},s=a.t-o.t,c=ou[a.ease](s>0?W((e-o.t)/s,0,1):1);for(let e of Sp)Cp.has(e)===r&&(n[e]=G(o.pose[e],a.pose[e],c))}},Dp=new R(1,0,0);function Op(e,t,n,r){let i=Math.cos(e*ru/2),a=Math.cos(t*ru/2),o=Math.cos(n*ru/2),s=Math.sin(e*ru/2),c=Math.sin(t*ru/2),l=Math.sin(n*ru/2);return r.set(s*a*o+i*c*l,i*c*o-s*a*l,i*a*l-s*c*o,i*a*o+s*c*l)}var kp=1.08,Ap=class{body;spec;weapon=new Hn;frames=new Map;springs={wingX:new su(70,7),wingZ:new su(70,7),hitX:new su(120,11),hitZ:new su(120,11),hitY:new su(110,11),drop:new su(150,14),shoulder:new su(160,12),recoil:new su(420,26),swayX:new su(85,9),swayZ:new su(85,9)};lastHips=new R;lastVel=new R;tmp={m:new z,q:new zt,a:new R,b:new R,c:new R,d:new R};q0=new zt;kick=0;warm=!1;sight={dir:new R(0,0,1),on:0};gaze=0;constructor(e,t){this.body=e,this.spec=t,e.group.add(this.weapon);for(let t of Object.keys(e.bones))this.frames.set(t,{p:new R,q:new zt})}reset(){for(let e of Object.values(this.springs))e.reset();this.kick=this.gaze=this.sight.on=0,this.sight.dir.set(0,0,1),this.warm=!1}jolt(e,t,n,r=0){this.springs.hitX.kick(e),this.springs.hitY.kick(t),this.springs.hitZ.kick(n),this.springs.drop.kick(-r),this.springs.shoulder.kick(Math.abs(e)+Math.abs(n))}recoil(e){this.springs.recoil.kick(e),this.springs.hitY.kick(e*.35),this.springs.hitX.kick(-e*.18)}point(e,t,n,r){let{on:i}=this.sight,a=this.sight.dir.clone().normalize();a.y+=this.kick*ru,a.normalize();let o=new R(1,0,0).applyQuaternion(e.q),s=e=>{let t=e.clone().negate(),n=o.clone().addScaledVector(t,-o.dot(t)).normalize();return this.tmp.m.makeBasis(n,t,new R().crossVectors(n,t)),new zt().setFromRotationMatrix(this.tmp.m)},c=a.clone().multiplyScalar(.62).add(new R(0,-.72,0).applyQuaternion(e.q)).addScaledVector(o,.3).normalize(),l=this.frame(`armL`),u=this.frame(`foreL`),d=this.frame(`handL`);l.q.slerp(s(c),i),l.p.copy(t),u.p.copy(new R(0,-n,0).applyQuaternion(l.q)).add(t),u.q.slerp(s(a),i),d.p.copy(new R(0,-r,0).applyQuaternion(u.q)).add(u.p),d.q.slerp(u.q,i)}joint(e){return this.frame(e)}frame(e){return this.frames.get(e)}fk(e,t,n,r){let i=this.frame(e),a=this.body.rest[e];if(t){let e=this.frame(t);i.q.copy(e.q).multiply(n),i.p.copy(a),r&&i.p.add(r),i.p.applyQuaternion(e.q).add(e.p)}else i.q.copy(n),i.p.copy(a),r&&i.p.add(r);return i}limb(e,t,n,r,i,a,o,s){let{a:c,b:l,c:u,d,m:f}=this.tmp,p=c.copy(r).sub(n),m=W(p.length(),Math.abs(a-o)+.05,a+o-.015);p.normalize();let h=W((a*a+m*m-o*o)/(2*a*m),-1,1),g=l.copy(i).addScaledVector(p,-i.dot(p));g.lengthSq()<1e-6&&g.set(0,0,1).addScaledVector(p,-p.z),g.normalize();let _=u.copy(n).addScaledVector(p,h*a).addScaledVector(g,Math.sqrt(1-h*h)*a),v=d.copy(n).addScaledVector(p,m),y=new R().crossVectors(g,p).multiplyScalar(s).normalize(),b=(e,t,n)=>{let r=new R().subVectors(t,n).normalize(),i=new R().crossVectors(y,r).normalize();f.makeBasis(y,r,i);let a=this.frame(e);a.q.setFromRotationMatrix(f),a.p.copy(t)};b(e,n,_),b(t,_,v)}apply(e,t,n){let{body:r,springs:i,q0:a}=this;this.kick=i.recoil.step(0,t);let o=r.proportions,s=new zt,c={x:i.hitX.step(0,t),y:i.hitY.step(0,t),z:i.hitZ.step(0,t),d:i.drop.step(0,t)};this.fk(`root`,null,a.identity());let l=new R(e.px,e.py+c.d,e.pz),u=this.fk(`hips`,`root`,Op(e.hx+c.x*.25,e.hy+c.y*.3,e.hz+c.z*.25,s),l);this.warm||this.lastHips.copy(u.p);let d=n.clone().addScaledVector(u.p.clone().sub(this.lastHips),t>0?1/t:0),f=this.warm&&t>0?d.clone().sub(this.lastVel).divideScalar(t):new R;this.lastHips.copy(u.p),this.lastVel.copy(d),this.warm=!0,i.swayX.kick(W(-f.z*t*.95,-80,80)),i.swayZ.kick(W(f.x*t*.95,-80,80));let p=W(i.swayX.step(0,t),-13,13),m=W(i.swayZ.step(0,t),-13,13);this.fk(`waist`,`hips`,Op(e.wx+c.x*.35+p*.5,e.wy+c.y*.35,e.wz+c.z*.35+m*.5,s));let h=this.fk(`chest`,`waist`,Op(e.cx+c.x*.4+p*.5,e.cy+c.y*.4,e.cz+c.z*.4+m*.5,s));this.fk(`head`,`chest`,Op(e.nx-this.gaze-c.x*.5-p*.7,e.ny-c.y*.3,e.nz-c.z*.4-m*.7,s)),this.fk(`pack`,`chest`,s.identity()),i.wingX.kick(W(f.z*.12+f.y*.1,-14,14)),i.wingZ.kick(W(f.x*.1,-10,10));let g=W(i.wingX.step(0,t),-22,22),_=W(i.wingZ.step(0,t),-16,16),v=e.wo,y=e.az*ru,b=e.el*ru,x=e.ro*ru,S=new R(Math.sin(y)*Math.cos(b),Math.sin(b),Math.cos(y)*Math.cos(b)),C=new R(Math.sin(y)*Math.sin(b),-Math.cos(b),Math.cos(y)*Math.sin(b)),w=new R(Math.cos(y),0,-Math.sin(y)),T=C.multiplyScalar(Math.cos(x)).addScaledVector(w,Math.sin(x)).normalize();S.applyQuaternion(h.q),T.applyQuaternion(h.q);let E=new R(e.gx,e.gy+1.6,e.gz).applyQuaternion(h.q).add(h.p);this.weapon.position.copy(E),this.tmp.m.makeBasis(new R().crossVectors(S,T),S,T),this.weapon.quaternion.setFromRotationMatrix(this.tmp.m);for(let t of vp)this.solveArm(t,e,h,E,S);this.sight.on>.01&&this.point(h,r.rest.armL.clone().applyQuaternion(h.q).add(h.p),o.upperArm,o.foreArm);for(let t of vp)this.solveLeg(t,e,u,o.thigh,o.shin);let D=i.shoulder.step(0,t)*.12;for(let e of vp){let t=e===`L`?1:-1,n=this.frame(`arm${e}`),r=h.q.clone().invert().multiply(n.q),i=new R(0,-1,0).applyQuaternion(r),a=W(Math.asin(W(i.x*t,-.4,1))/ru,-14,70),o=W(Math.atan2(i.z,Math.max(-i.y,.25))/ru,-50,78);this.fk(`pauldron${e}`,`chest`,Op(-o*.42+D,0,t*(a*.55+v*5+D),s));let c=this.frame(`thigh${e}`),l=new R(0,-1,0).applyQuaternion(u.q.clone().invert().multiply(c.q)),d=Math.atan2(l.z,-l.y)/ru,f=Math.atan2(l.x*t,-l.y)/ru;this.fk(`skirtF${e}`,`hips`,Op(-W(d+2,0,95)*.92-g*.2,0,t*W(f,0,40)*.4,s)),this.fk(`skirtS${e}`,`hips`,Op(-d*.3-g*.35,0,t*(W(f,0,60)*.9+3+v*9),s)),this.fk(`wing${e}`,`pack`,Op(-this.spec.wing[0]+v*14+g,0,-t*(this.spec.wing[1]+v*30)+_,s)),this.fk(`tail${e}`,`pack`,Op(this.spec.tail[0]+v*16-g*.7,0,t*(this.spec.tail[1]+v*26)+_*.7,s))}this.fk(`skirtB`,`hips`,Op(6-g*.4+v*10,0,0,s));for(let[e,t]of Object.entries(r.bones)){let n=this.frame(e),r=t.parent?.name,i=r?this.frame(r):null;if(!i){t.position.copy(n.p),t.quaternion.copy(n.q);continue}let a=i.q.clone().invert();t.quaternion.copy(a).multiply(n.q),t.position.copy(n.p).sub(i.p).applyQuaternion(a)}}solveArm(e,t,n,r,i){let{body:a}=this,o=a.proportions,s=e===`L`?1:-1,c=a.rest[`arm${e}`].clone().applyQuaternion(n.q).add(n.p),l=e===`R`?r:r.clone().addScaledVector(i,this.spec.offGrip),u=e===`R`?1:t.two,d=(e===`R`?t.re:t.le)*ru,f=new R(s*Math.sin(d),-Math.cos(d)*.85,-.55).applyQuaternion(n.q),p=this.frame(`hand${e}`),m=new R,h=new zt,g=l.clone().sub(c).normalize();for(let t=0;t<3;t++){let t=g.clone().addScaledVector(i,-g.dot(i));t.lengthSq()<1e-4&&t.set(0,-1,0).applyQuaternion(n.q).addScaledVector(i,i.y),t.normalize(),m=l.clone().addScaledVector(t,-.9),this.limb(`arm${e}`,`fore${e}`,c,m,f,o.upperArm,o.foreArm,-1),g.copy(l).sub(this.frame(`fore${e}`).p).normalize();let r=t.clone().negate();this.tmp.m.makeBasis(new R().crossVectors(r,i),r,i),h.setFromRotationMatrix(this.tmp.m)}if(u<1){let r=this.frame(`arm${e}`).q.clone(),i=this.frame(`fore${e}`).q.clone(),a=n.q.clone().multiply(Op(-t.af,s*-t.at,s*t.ao,new zt)),l=a.clone().multiply(new zt().setFromAxisAngle(Dp,-t.ae*ru)),d=a.slerp(r,u),f=l.clone().slerp(i,u),m=this.frame(`arm${e}`);m.q.copy(d),m.p.copy(c);let g=this.frame(`fore${e}`);g.p.copy(new R(0,-o.upperArm,0).applyQuaternion(d)).add(c),g.q.copy(f),p.p.copy(new R(0,-o.foreArm,0).applyQuaternion(f)).add(g.p),p.q.copy(f).slerp(h,u);return}let _=this.frame(`fore${e}`);p.p.copy(new R(0,-o.foreArm,0).applyQuaternion(_.q)).add(_.p),p.q.copy(h)}solveLeg(e,t,n,r,i){let{body:a}=this,o=e===`L`?1:-1,[s,c,l,u,d]=e===`L`?[t.lx,t.ly,t.lz,t.lw,t.lp]:[t.rx,t.ry,t.rz,t.rw,t.rp],f=a.rest[`thigh${e}`].clone().applyQuaternion(n.q).add(n.p),p=this.frame(`foot${e}`);Op(d,u,0,p.q);let m=d>0?2.3:-1.3,h=new R(0,kp,-m).applyQuaternion(p.q).add(new R(0,0,m).applyAxisAngle(new R(0,1,0),u*ru)),g=new R(s,c,l).add(h),_=new R(Math.sin(u*ru)*.9+o*.12,.05,Math.cos(u*ru));this.limb(`thigh${e}`,`shin${e}`,f,g,_,r,i,1);let v=this.frame(`shin${e}`);p.p.copy(new R(0,-i,0).applyQuaternion(v.q)).add(v.p)}},jp={...xp,py:-1.5,pz:.4,hx:26,hy:-14,wx:5,wy:-4,cx:4,cy:-6,nx:-24,ny:20,gx:-3.9,gy:-3.2,gz:-1,az:-158,el:-20,ro:90,two:0,af:-24,ao:30,at:0,ae:44,lx:1.6,ly:.12,lz:2.4,lw:8,lp:-4,rx:-1.7,ry:.5,rz:-3,rw:-14,rp:24,wo:1,bo:1,air:1},Mp={...jp,py:-.2,hx:30,nx:-28,gy:-3.5,el:-30,lx:1.35,ly:1.5,lz:-1.7,lp:46,rx:-1.4,ry:2.8,rz:-3.5,rp:60},Np={...xp,py:.1,hx:-5,wx:-3,cx:-3,nx:8,gx:-4,gy:-3.6,gz:-.4,az:-150,el:-40,af:-10,ao:32,at:0,ae:28,lx:1.3,ly:.4,lz:-.5,lw:6,lp:42,rx:-1.35,ry:1.4,rz:-1.7,rw:-12,rp:54,wo:.85,bo:1,air:1},Pp={...xp,py:-.2,hx:7,wx:3,cx:3,nx:-8,gx:-4.2,gy:-3.2,gz:.2,az:-138,el:-28,af:8,ao:44,at:0,ae:40,lx:1.6,ly:1.5,lz:1.3,lw:8,lp:16,rx:-1.7,ry:2.8,rz:-1.6,rw:-16,rp:40,wo:1,bo:.4,air:1},Fp={...Pp,py:-1.4,pz:-.6,hx:34,wx:10,cx:8,nx:-42,gx:-3.8,gy:-3.4,gz:-1.4,az:-164,el:-42,lx:1.6,ly:1.4,lz:.6,lp:30,rx:-1.7,ry:2.6,rz:-2.2,rp:50,wo:.3,bo:.5},Ip={...Pp,py:-.4,pz:.6,hx:56,wx:5,cx:5,nx:-50,gx:-3.8,gy:-3.6,gz:-1.6,az:-172,el:-62,af:-34,ao:28,at:0,ae:18,lx:1.2,ly:4.6,lz:-5.4,lw:4,lp:76,rx:-1.25,ry:5.4,rz:-5.9,rw:-6,rp:84,wo:1,bo:1},Lp={...xp,py:-2.5,pz:.2,hx:12,hy:6,wx:5,cx:4,cy:0,nx:-14,ny:0,gx:-4.4,gy:-3.6,gz:1,az:-112,el:-26,af:22,ao:40,at:0,ae:58,lx:2.5,ly:0,lz:2.7,lw:12,rx:-2.5,ry:0,rz:-3.1,rw:-40,wo:.5,bo:.2},Rp=new Ep(`kick`,[{t:.07,ease:`out`,pose:{...Pp,py:-.6,pz:-.4,hx:-6,hy:26,wx:-4,cx:-4,nx:2,ry:5.4,rz:1.8,rp:8,rx:-1.2,lz:-1.6,ly:.8,lp:40,bo:.8}},{t:.15,ease:`in`,pose:{hx:-26,hy:-16,wx:-10,cx:-8,nx:22,pz:.9,rx:-.6,ry:7.2,rz:6.6,rp:-62,rw:0,af:-30,ao:62,gx:-4.6,gz:-.8,bo:1}},{t:.26,ease:`out`,pose:{hx:-30,ry:7.4,rz:6.9}},{t:.62,ease:`inout`,pose:{...Pp}}],.02),zp=new Ep(`shaken`,[{t:.1,ease:`out`,pose:{py:-1.4,pz:-1.2,hx:-18,hy:-14,wx:-12,wy:-8,cx:-14,cy:-10,nx:20,ny:12,gx:-4.8,gy:-2.4,gz:-.6,az:-120,el:8,two:0,af:34,ao:72,ae:24,lx:2.1,lz:2.4,rx:-2.1,rz:-3,wo:.9,bo:0}},{t:.4,ease:`out`,pose:{py:-3.2,pz:-.2,hx:24,hy:-6,wx:14,wy:0,cx:18,cy:0,nx:12,ny:0,gx:-4.2,gy:-4.6,gz:.8,az:-104,el:-30,af:8,ao:18,ae:14,wo:.1}},{t:.95,ease:`inout`,pose:{py:-3.4,hx:27,cx:21,nx:16}},{t:1.35,pose:{...xp}}],.02),Bp={...xp,py:-2.2,pz:-.2,hx:-12,hy:-10,wx:9,wy:-6,cx:9,cy:-8,nx:-6,ny:20,gx:-4.1,gy:-3,gz:.6,az:-126,el:-24,ro:90,two:0,af:34,ao:44,at:0,ae:34,lx:2.3,ly:0,lz:1.5,lw:14,lp:-5,rx:-2.4,ry:0,rz:-1.9,rw:-34,rp:5,wo:.9,bo:.5,air:1},Vp={hx:12,wx:4,cx:3,nx:-12,py:-.75,gy:-3.6,el:-8,wo:.25},Hp=[{clip:new Ep(`rise`,[{t:.17,ease:`out`,pose:{py:-1.75,pz:-.35,hx:12,hy:-34,wx:6,wy:-16,cx:7,cy:-22,nx:-8,ny:58,gx:-3.5,gy:-3.3,gz:-1.5,az:-152,el:-20,ro:100,af:40,ao:34,ae:62,lx:2,lz:2.6,rx:-2.1,rz:-2.6,lw:6,rw:-46,wo:.35,air:.2}},{t:.285,ease:`in`,pose:{py:-.95,pz:.7,hx:8,hy:14,wx:2,wy:12,cx:-2,cy:16,nx:-4,ny:-26,gx:-1.5,gy:-2,gz:4.7,az:-4,el:2,ro:118,af:-16,ao:44,ae:40,lx:2.1,lz:-3,lp:26,lw:30,rx:-1.9,rz:3.2,ry:.2,rw:-8,wo:.7,bo:.8,air:1}},{t:.375,ease:`out`,pose:{py:-.45,pz:.8,hx:0,hy:30,wx:-4,wy:18,cx:-8,cy:22,nx:4,ny:-46,gx:1.7,gy:2.7,gz:3.6,az:98,el:50,ro:128,af:-34,ao:52,ae:30,lz:-3.3,ry:0,wo:.9,bo:.3}},{t:.41,pose:{lp:0,air:0}},{t:.62,ease:`out3`,pose:{py:-.6,hy:34,cy:25,gx:2,gy:3.1,gz:3,az:118,el:58,wo:.5,bo:0}},{t:1.05,pose:{...xp}}],.045),lunge:[.13,.36,7.5],hit:[.225,.36],chain:.42,power:1},{clip:new Ep(`sweep`,[{t:.2,ease:`out`,pose:{py:-1.5,pz:-.2,hx:8,hy:42,wx:4,wy:20,cx:4,cy:26,nx:-4,ny:-66,gx:2,gy:.4,gz:2.4,az:142,el:16,ro:-92,two:1,re:62,le:50,lx:2.2,lz:-2.8,rx:-2,rz:2.4,lw:44,rw:6,wo:.4,air:.2}},{t:.315,ease:`in`,pose:{py:-1.7,pz:.8,hx:12,hy:-8,wx:6,wy:-10,cx:6,cy:-12,nx:-10,ny:26,gx:-.4,gy:-1.4,gz:4.9,az:-2,el:-3,ro:-90,lx:2.1,lz:3.5,ly:.2,lw:0,rx:-2.2,rz:-2.8,rp:26,rw:-30,bo:.9,wo:.8,air:1}},{t:.4,ease:`out`,pose:{py:-1.6,pz:.7,hx:10,hy:-34,wx:4,wy:-20,cx:4,cy:-24,nx:-8,ny:62,gx:-3.7,gy:-1.6,gz:3,az:-112,el:-5,ro:-88,two:0,af:30,ao:60,at:0,ae:26,ly:0,rz:-3.3,wo:1,bo:.4}},{t:.43,pose:{rp:0,air:0}},{t:.68,ease:`out3`,pose:{hy:-40,cy:-28,az:-136,el:-10,gx:-4.1,gz:1.6,ao:66,wo:.6,bo:0}},{t:1.1,pose:{...xp}}],.045),lunge:[.16,.38,8],hit:[.255,.385],chain:.46,power:1.25},{clip:new Ep(`crash`,[{t:.16,ease:`out`,pose:{py:-2.3,hx:16,hy:-20,wx:8,wy:-8,cx:8,cy:-10,nx:-22,ny:34,gx:-2.4,gy:-.6,gz:2,az:-40,el:40,ro:-30,two:1,re:50,le:34,lz:1.8,rz:-1.8,wo:.7,bo:.5}},{t:.4,ease:`out`,pose:{py:4.6,pz:.6,hx:-10,hy:-8,wx:-10,wy:0,cx:-14,cy:0,nx:16,ny:6,gx:-.7,gy:4.7,gz:.4,az:0,el:142,ro:0,two:1,re:74,le:60,air:1,lx:1.4,ly:5.6,lz:1.6,lp:20,rx:-1.4,ry:3.4,rz:-2.4,rp:38,wo:1,bo:1}},{t:.5,ease:`linear`,pose:{py:4.9,hx:-12,cx:-17,gy:4.8,gz:.1,el:154,ly:6,ry:3.7}},{t:.605,ease:`in`,pose:{py:-1.4,pz:1,hx:22,hy:0,wx:13,cx:12,nx:-30,ny:0,gx:-.6,gy:-1.5,gz:4.6,az:0,el:9,ro:0,air:.9,lx:1.9,ly:0,lz:2.8,lp:0,rx:-1.8,ry:0,rz:-2.4,rp:8,bo:.2,wo:.4}},{t:.65,ease:`out`,pose:{py:-2.9,pz:1,hx:26,wx:15,cx:14,gy:-2.2,gz:4.2,el:5,air:0,rp:0,wo:.15,bo:0}},{t:1.02,ease:`out3`,pose:{py:-2.7,hx:24,el:4,wo:0}},{t:1.5,pose:{...xp}}],.035),lunge:[.2,.6,10],hit:[.55,.66],chain:.98,power:2.1}],Up={...xp,py:-2.6,pz:-.4,hx:24,hy:30,wx:10,wy:14,cx:8,cy:22,nx:-30,ny:-62,gx:1.4,gy:-2.7,gz:1.4,az:152,el:-4,ro:-90,two:.85,re:40,le:56,lx:1.9,lz:-2.6,rx:-1.8,rz:2.8,lw:38,rw:-4,wo:.55,bo:.35},Wp={clip:new Ep(`flash`,[{t:.05,ease:`out`,pose:{...Up,py:-2.9,hx:30,wo:1,bo:1,air:1,ry:.2,ly:.3,lp:22}},{t:.13,ease:`in`,pose:{py:-2.5,hx:30,hy:-4,wx:8,wy:-8,cx:4,cy:-10,nx:-28,ny:20,gx:-.8,gy:-1.6,gz:5,az:0,el:-2,ro:-90,two:0,af:-30,ao:40,ae:20}},{t:.2,ease:`out`,pose:{py:-2.7,hx:26,hy:-32,wx:6,wy:-20,cx:2,cy:-24,nx:-22,ny:60,gx:-4.2,gy:-1.4,gz:2.2,az:-118,el:-6,af:20,ao:76,ae:14,lx:2,lz:3.4,lp:0,ly:0,rx:-1.8,rz:-3.4,rp:26}},{t:.34,ease:`out`,pose:{air:0,rp:0,bo:.2}},{t:.85,ease:`out3`,pose:{az:-128,el:-9,py:-2.5,wo:.7,bo:0}},{t:1.35,pose:{...xp}}],.02),lunge:[.03,.2,34],hit:[.06,.2],chain:.95,power:3.4},Gp=new Ep(`reel`,[{t:.09,ease:`out`,pose:{py:-1.5,pz:-1.2,hx:-18,hy:14,wx:-12,wy:10,cx:-14,cy:12,nx:18,ny:-10,gx:-4.6,gy:-1.6,gz:-.6,az:-120,el:18,two:0,af:40,ao:70,ae:30,lx:2,lz:2.6,rx:-2,rz:-3,wo:.8,bo:.5}},{t:.34,ease:`out`,pose:{py:-2.4,pz:-.4,hx:22,hy:-10,wx:8,wy:-4,cx:8,cy:-6,nx:-24,ny:16,gx:-4,gy:-3.6,gz:.4,az:-140,el:-10,af:20,ao:40,ae:50,wo:.4,bo:.2}},{t:.7,pose:{...xp}}],.02),Kp=new Ep(`kneel`,[{t:.12,ease:`out`,pose:{py:-1.4,pz:-1.2,hx:-20,wx:-12,cx:-16,nx:20,gx:-4.6,gy:-1.6,gz:.4,az:-110,el:30,af:40,ao:70,ae:20,wo:.8}},{t:.8,ease:`in`,pose:{py:-4.9,pz:.3,hx:20,hy:-6,wx:12,wy:0,cx:14,cy:0,nx:-4,ny:0,gx:-1.6,gy:-2,gz:4.4,az:0,el:-72,ro:0,two:1,re:40,le:40,lx:1.7,lz:3,rx:-1.7,rz:-2.6,rp:34,wo:0}},{t:1,ease:`out`,pose:{py:-5.1,hx:24,cx:18,nx:14}},{t:2.4,ease:`inout`,pose:{nx:24,cx:22}}],.02),qp=[1.95,-6.4,.1],Jp=[2.05,-6.1,.1],Yp=[2.3,6.2,-.5],Xp={small:.42,deep:.4,big:1.16},Zp=e=>e<4?[e,1]:[4,Math.ceil(e/4)];function Qp(e,t){let[n,r]=Zp(e),i=t%n-(n-1)/2,a=Math.floor(t/n)-(r-1)/2;return[Yp[0]+i*(n<4?Xp.big:Xp.small),Yp[1],Yp[2]-a*Xp.deep]}var $p={axis:[-2.55,5.1,-.6],reach:6.6},em={axis:[-2.9,5.9,-1.6],reach:5.2},tm=({axis:e,reach:t})=>[e[0],e[1],e[2]+t],nm={...xp,py:.7,pz:0,hx:12,hy:-14,hz:0,wx:10,wy:-6,wz:0,cx:17,cy:-8,cz:5,nx:-6,ny:20,nz:19,gx:-3.3,gy:-4.5,gz:1.2,az:-44,el:-20,ro:40,two:0,re:12,le:10,af:10,ao:8,at:0,ae:10,lx:.95,ly:1.5,lz:-.5,lw:6,lp:38,rx:-1.05,ry:2.2,rz:-1.7,rw:-12,rp:52,wo:.35,bo:.4,air:1},rm={...nm,hx:4,wx:4,cx:8,nx:24,nz:26,af:4,ao:26,ae:6,gx:-4.2,gz:.4,az:-70,el:-52,lz:-.2,rz:-.9,wo:1,bo:.7},im={air:0,ly:0,ry:0,lp:0,rp:0},am={py:-1.6,pz:-.5,hx:14,hy:-46,wx:6,wy:-18,cx:8,cy:-26,cz:0,nx:-14,ny:78,nz:4,gx:-3.9,gy:-.6,gz:-1.4,az:-150,el:22,ro:96,two:0,re:60,af:46,ao:32,at:0,ae:66,lx:1.9,lz:2.6,lw:4,rx:-2,rz:-2.6,rw:-44,...im,wo:.8,bo:.3},om={py:-1.5,pz:.9,hx:12,hy:10,wx:6,wy:10,cx:4,cy:14,nx:-10,ny:-20,nz:0,gx:-1,gy:-1.5,gz:4.9,az:-4,el:0,ro:98,af:-12,ao:46,ae:36,lz:-2.8,lp:26,lw:26,rz:3.3,rw:-6,air:1,wo:1,bo:1},sm={hy:36,wy:18,cy:24,ny:-52,gx:2,gy:.1,gz:3.6,az:110,el:12,ro:100,af:-30,ao:54,ae:24,lz:-3.2,bo:.3},cm={py:-1.6,pz:-.3,hx:12,hy:46,wx:6,wy:20,cx:6,cy:28,cz:0,nx:-10,ny:-74,nz:-4,gx:2.2,gy:.8,gz:2,az:148,el:20,ro:-94,two:.9,re:60,le:50,lx:2.2,lz:-2.7,lw:42,rx:-2,rz:2.5,rw:4,...im,wo:.8,bo:.3},lm={py:-1.8,pz:.9,hx:14,hy:-8,wx:6,wy:-10,cx:6,cy:-12,nx:-12,ny:26,nz:0,gx:-.4,gy:-1.5,gz:5,az:-2,el:-2,ro:-90,two:.4,lx:2.1,lz:3.5,ly:.2,lw:0,rx:-2.2,rz:-2.9,rp:28,rw:-30,air:1,wo:1,bo:1},um={hy:-38,wy:-20,cy:-26,ny:66,gx:-3.8,gy:-1.6,gz:2.8,az:-118,el:-6,ro:-88,two:0,af:30,ao:64,at:0,ae:18,ly:0,rz:-3.4,bo:.3},dm=(e,t,n=.3)=>{let[r,i,a]=t===`R`?[am,om,sm]:[cm,lm,um];return[{t:e-n*.4,ease:`out`,pose:r},{t:e-.05,ease:`linear`,pose:{bo:1,wo:1}},{t:e+.03,ease:`in`,pose:i},{t:e+.11,ease:`out`,pose:a}]},fm={t:0,ease:`inout`,pose:{...nm}},pm=e=>({...fm,t:e}),mm={py:-3.9,pz:-.2,hx:26,hy:-8,wx:14,wy:0,cx:20,cy:0,cz:6,nx:12,ny:0,nz:22,gx:-2.4,gy:-2.6,gz:3.8,az:-10,el:-20,ro:0,two:0,af:8,ao:10,at:0,ae:8,lx:1.8,lz:2.8,lw:8,rx:-1.8,rz:-2.6,rw:-12,...im,rp:34,wo:0,bo:0},hm={kind:`crescent`,speed:118,life:1.5,damage:15,impact:34,girth:6.5,tall:1.1},gm={kind:`crescent`,speed:138,life:1.4,damage:19,impact:44,girth:1,tall:8},_m=[{bone:`chest`,at:[0,1.2,5.5]}],vm={crescent:{clip:new Ep(`after-crescent`,[...dm(.7,`R`,.9),...dm(1.22,`L`,.5),...dm(1.95,`R`,.7),pm(3)],.04,nm),blows:[],aim:[0,1.95],tell:.34,volleys:[{at:.72,round:hm,count:1,gap:0,from:_m,spread:0,lead:.35},{at:1.24,round:hm,count:1,gap:0,from:_m,spread:0,lead:.7},{at:1.97,round:gm,count:1,gap:0,from:_m,spread:0,lead:1}]},twin:{clip:new Ep(`after-twin`,[...dm(.74,`R`,.9),...dm(1.36,`L`,.5),{t:1.56,pose:{rp:0,air:0}},{t:2,ease:`out3`,pose:{hy:-44,az:-136,el:-14,wo:.3,bo:0}},pm(2.7)],.04,nm),blows:[{aim:[0,.62],turn:8,tell:.34,lunge:[.6,.8,24],stop:9.5,hit:[.7,.84],damage:15,shove:24},{aim:[.86,1.24],turn:10,tell:.96,lunge:[1.2,1.42,28],stop:9,hit:[1.32,1.46],damage:18,shove:36}]},wheel:{clip:new Ep(`after-wheel`,[...dm(.72,`L`,.9),...dm(1.32,`R`,.5),{t:1.72,ease:`out`,pose:{...im,py:1.6,pz:-.6,hx:-12,hy:-6,wx:-10,wy:0,cx:-14,cy:0,nx:18,ny:4,gx:-.7,gy:4.6,gz:.4,az:0,el:138,ro:0,two:1,re:74,le:60,lx:1.5,ly:1.4,lz:1.6,lp:20,rx:-1.5,ry:.6,rz:-2.2,rp:40,air:1,wo:1,bo:.5}},{t:2.2,ease:`linear`,pose:{py:2.2,hx:-15,cx:-18,el:148,gy:4.8,bo:1}},{t:2.34,ease:`in3`,pose:{py:-2.4,pz:1.2,hx:24,hy:0,wx:14,cx:13,nx:-32,ny:0,gx:-.6,gy:-1.6,gz:4.6,az:0,el:6,lx:1.9,ly:0,lz:3.2,lp:0,rx:-1.8,ry:0,rz:-2.6,rp:10,air:.6,bo:.4}},{t:2.4,ease:`out`,pose:{...im,py:-3,hx:28,el:3,wo:.2,bo:0}},{t:3.1,ease:`out3`,pose:{py:-2.8}},pm(3.8)],.04,nm),blows:[{aim:[0,.6],turn:8,tell:.32,lunge:[.58,.78,24],stop:9.5,hit:[.68,.82],damage:14,shove:22},{aim:[.84,1.2],turn:10,tell:.92,lunge:[1.16,1.38,28],stop:9.5,hit:[1.28,1.42],damage:14,shove:22},{aim:[1.44,2.14],turn:7,tell:1.9,lunge:[2.16,2.34,24],stop:10,hit:[2.26,2.36],damage:28,shove:42,slam:{at:2.34,radius:7}}]},lance:{clip:new Ep(`after-lance`,[{t:.42,ease:`out`,pose:{py:-2.6,pz:-1,hx:16,hy:-50,wx:4,wy:-18,cx:4,cy:-22,cz:0,nx:-16,ny:82,nz:6,gx:-4.3,gy:.5,gz:1.7,az:89,el:3,ro:0,two:0,re:74,af:8,ao:82,at:0,ae:8,lx:1.2,lz:3.3,lw:4,rx:-1.3,rz:-3.3,rw:-70,...im,wo:1,bo:.3}},{t:.8,ease:`linear`,pose:{py:-2.9,gx:-4.7,bo:1}},{t:.9,ease:`in`,pose:{py:-2,pz:1.2,hx:22,hy:8,wx:6,wy:8,cx:4,cy:12,nx:-26,ny:-22,nz:0,gx:-.7,gy:-.8,gz:5.3,az:-27,el:26,re:40,af:-44,ao:44,ae:16,lz:-3.6,lp:34,rz:3.8,rw:0,air:1}},{t:1.08,ease:`linear`,pose:{el:27}},{t:1.4,ease:`out`,pose:{...im,py:-2.4,lz:-3,bo:0,wo:.4}},{t:1.8,ease:`out3`,pose:{el:18,gy:-1.6}},pm(2.5)],.03,nm),blows:[{aim:[0,.76],turn:9,tell:.5,lunge:[.84,1.04,48],stop:11,hit:[.88,1.08],damage:24,shove:48}]},dive:{clip:new Ep(`after-dive`,[{t:.28,ease:`out`,pose:{...im,py:-3,hx:28,hy:-10,wx:8,cx:10,cz:0,nx:-24,nz:0,gx:-3.6,gy:-3,gz:-.4,az:-130,el:-8,ro:90,af:-30,ao:34,ae:40,lx:1.9,lz:1.6,rx:-1.9,rz:-1.8,wo:.2,bo:.4}},{t:.36,ease:`in`,pose:{bo:1,wo:1,air:.4}},{t:.8,ease:`out3`,pose:{py:13,hx:-8,hy:0,wx:-8,wy:0,cx:-12,cy:0,nx:34,ny:0,gx:-.7,gy:4.4,gz:1.4,az:0,el:110,ro:0,two:1,re:74,le:60,lx:1.3,ly:13.6,lz:-.6,lp:44,rx:-1.3,ry:15,rz:-2.4,rp:54,air:1}},{t:1.14,ease:`inout`,pose:{py:13.4,hx:26,wx:10,cx:12,nx:-6,gy:1.2,gz:4.4,el:-30,bo:.5}},{t:1.2,ease:`linear`,pose:{bo:1}},{t:1.32,ease:`in`,pose:{py:-2.2,pz:.4,hx:26,gx:-.6,gy:-1.2,gz:4.3,el:-12,lx:2.4,ly:0,lz:2.4,lp:0,rx:-2.2,ry:0,rz:-2.2,rp:12,bo:.6}},{t:1.4,ease:`out`,pose:{...im,py:-3.2,hx:30,wo:.3,bo:0}},{t:2.2,ease:`out3`,pose:{py:-3}},pm(2.9)],.02,nm),blows:[{aim:[0,1.08],turn:9,tell:.92,lunge:[.4,1.1,50],stop:6.5,hit:[1.28,1.36],damage:27,shove:40,slam:{at:1.31,radius:9}}]},riposte:{clip:new Ep(`after-riposte`,[...dm(.52,`R`,.9),{t:1.1,ease:`out3`,pose:{...im,hy:40,az:124,el:16,wo:.3,bo:0}},pm(1.75)],.04,nm),blows:[{aim:[0,.42],turn:12,tell:.12,lunge:[.38,.58,26],stop:9.5,hit:[.48,.62],damage:24,shove:26}]},storm:{clip:new Ep(`after-storm`,[{t:.45,ease:`out`,pose:{...nm,py:1.8,hx:-10,wx:-8,cx:-12,cz:0,nx:20,nz:0,af:10,ao:74,ae:20,gx:-4.6,gy:-1.4,gz:1,az:-80,el:-14,wo:1,bo:1}},...dm(1.1,`R`,.7),...dm(1.86,`L`,.6),...dm(2.62,`R`,.6),...dm(3.58,`L`,.9),{t:3.9,ease:`out`,pose:{...im,bo:0,wo:.6}},{t:4.4,ease:`inout`,pose:mm},{t:5.7,ease:`inout`,pose:{cx:24,nx:18}},pm(6.4)],.03,nm),blows:[{aim:[0,1],turn:12,tell:.72,lunge:[1.04,1.22,34],hit:[1.06,1.22],damage:15,shove:20,through:!0},{aim:[1.3,1.76],turn:16,tell:1.46,lunge:[1.8,1.98,34],hit:[1.82,1.98],damage:15,shove:20,through:!0},{aim:[2.06,2.52],turn:16,tell:2.22,lunge:[2.56,2.74,34],hit:[2.58,2.74],damage:15,shove:20,through:!0},{aim:[2.82,3.48],turn:16,tell:3.16,lunge:[3.52,3.7,34],hit:[3.54,3.7],damage:26,shove:44,through:!0}]}},ym=new Ep(`after-ignite`,[{t:.3,ease:`out`,pose:{...im,py:-3,hx:30,wx:16,cx:24,cz:0,nx:24,nz:0,gx:-2.6,gy:-2.8,gz:2.4,az:-20,el:-10,af:24,ao:6,ae:60,lx:1.7,lz:1.8,rx:-1.7,rz:-1.8,wo:0,bo:0}},{t:.62,ease:`in3`,pose:{air:1,py:2.6,hx:-14,wx:-12,cx:-20,nx:28,gx:-4.9,gy:-.6,gz:.2,az:-96,el:10,af:-10,ao:88,ae:14,lx:1,ly:3,lz:-.4,lp:40,rx:-1.1,ry:3.8,rz:-1.4,rp:54,wo:1.25,bo:1}},{t:1.25,ease:`out`,pose:{py:3.2,hx:-16,cx:-23}},pm(1.75)],.03,nm),bm=new Ep(`after-stagger`,[{t:.12,ease:`out`,pose:{...im,py:-1.2,pz:-1.8,hx:-22,hy:20,wx:-14,wy:12,cx:-20,cy:16,cz:-6,nx:26,ny:-20,nz:-18,gx:-4.8,gy:-.6,gz:-.8,az:-120,el:30,af:46,ao:84,ae:14,lx:1.8,lz:-.8,rx:-2,rz:-3.6,wo:1,bo:.2}},{t:.5,ease:`out`,pose:mm},{t:1.4,ease:`inout`,pose:{cx:25,nx:18}},pm(2)],.03,nm),xm=new Ep(`after-fall`,[{t:.14,ease:`out`,pose:{...im,py:-.8,pz:-1.6,hx:-26,wx:-18,cx:-26,nx:30,hy:8,nz:-20,gx:-5,gy:.2,gz:-.6,az:-110,el:44,af:30,ao:88,ae:10,lx:1.8,lz:1.6,rx:-1.9,rz:-2.4,wo:1.1,bo:.6}},{t:.85,ease:`in`,pose:{...mm,py:-4.8,nx:0,nz:10}},{t:1.05,ease:`out`,pose:{py:-5.1,cx:28,nx:22}},{t:2.2,ease:`inout`,pose:{py:-5.2,cx:32,nx:34,nz:24}}],.03,nm),Sm={hipHeight:8.63,waist:.55,chest:1.25,neck:[0,2.55,1.85],shoulder:[3.75,2.5,.15],pauldron:[3.55,2.9,.05],upperArm:2.9,foreArm:3.35,hipHalf:1.55,hipDrop:.35,thigh:3.3,shin:3.9,pack:[0,2,-1.9],wing:[1.5,1.3,-.7],tail:[1.6,-1.2,-.4]},Cm=[Z.frame,Z.dark,Z.steel,Z.frame,Z.brass];function wm(){let e=new J;return e.drum({radius:.75,height:.8,at:[0,-.1,-.3],seg:20,paint:Z.frame}),e.box({size:[1.7,1.15,2.1],at:[0,.75,.05],top:[.62,.66],shift:[0,-.16],cut:[[1,0,1,.74],[-1,0,1,.74],[1,0,-1,.8],[-1,0,-1,.8]],bevel:.07,paint:Z.shell}),e.box({size:[1.9,.34,1.3],at:[0,.72,.66],rot:[10,0,0],top:[.8,.8],cut:[[1,0,1,.76],[-1,0,1,.76]],bevel:.05,paint:Z.rust}),e.box({size:[1.5,.34,.5],at:[0,.42,.72],bevel:.03,paint:Z.dark}),e.box({size:[1.06,.075,.1],at:[0,.45,.965],bevel:.02,paint:Z.heat}),e.drum({radius:.2,height:.24,at:[.2,.45,.93],rot:[90,0,0],seg:20,paint:Z.steel,bevel:.03}),e.drum({radius:.135,height:.3,at:[.2,.45,.94],rot:[90,0,0],seg:20,paint:Z.eye,bevel:.03}),e.box({size:[1.15,.78,1],at:[0,-.06,.6],top:[1.2,1.1],cut:[[1,0,1,.76],[-1,0,1,.76],[0,-1,1,.78]],bevel:.05,paint:Z.plate,faces:[{dir:[0,0,1],inset:.1,depth:.12,paint:Z.dark,slats:4,slatsVertical:!0}]}),e.extrude({outline:[[-.95,.1],[.5,0],[.7,.25],[-.2,.75],[-1.15,1.35],[-.85,.6]],thick:.16,bevel:.045,at:[0,.98,.1],rot:[0,-90,0],paint:Z.rust,edgePaint:Z.frame}),Uf(e,e=>{e.box({size:[.3,.7,1],at:[.88,.32,.1],cut:[[1,0,1,.78],[1,1,0,.84]],bevel:.04,paint:Z.shell}),e.tube({path:[[.5,-.2,.9],[.9,-.4,.7],[1,-.7,.1]],radius:.11,rib:.08,steps:22,seg:10,paint:Z.frame})}),e}function Tm(){let e=new J;return e.box({size:[5,3.7,3.5],at:[0,1.75,-.1],top:[.94,.82],cut:[[1,0,1,.8],[-1,0,1,.8],[1,-1,0,.78],[-1,-1,0,.78],[0,-1,1,.84]],bevel:.1,paint:Z.frame}),e.box({size:[1.5,1.5,.9],at:[0,1.15,1.55],rot:[-4,0,0],top:[1.15,1],cut:[[0,-1,1,.8],[1,0,1,.82],[-1,0,1,.82]],bevel:.05,paint:Z.plate,faces:[{dir:[0,0,1],inset:.17,depth:.26,paint:Z.heat,slats:5}]}),e.box({size:[1.1,.8,.8],at:[0,.1,1.35],rot:[12,0,0],top:[1.3,1.1],cut:[[0,-1,1,.7],[1,-1,0,.8],[-1,-1,0,.8]],bevel:.05,paint:Z.rust}),Uf(e,e=>{e.box({size:[2.35,2.1,1.3],at:[1.72,1.75,1.5],rot:[-8,17,-4],top:[.92,.62],shift:[0,-.18],cut:[[1,0,1,.8],[1,-1,0,.8],[0,-1,1,.84],[-1,-1,0,.88]],bevel:.09,paint:Z.shell,faces:[{dir:[0,0,1],inset:.2,depth:.06,paint:Z.shell}]}),e.box({size:[1.75,1,.5],at:[1.62,1.2,2.12],rot:[-8,17,-4],cut:[[1,-1,0,.8],[0,-1,1,.8],[1,0,1,.84]],bevel:.06,paint:Z.plate}),Wf(e,[[1,1.52,2.55],[1.65,1.48,2.36],[2.25,1.44,2.17]],[82,17,0],.09),e.box({size:[1.5,.46,2.2],at:[1.45,3.45,.5],rot:[0,0,-8],cut:[[1,0,1,.8],[0,1,1,.8]],bevel:.06,paint:Z.rust}),e.box({size:[1,1.7,2.2],at:[2.15,.45,-.1],rot:[0,0,14],top:[1.2,1.15],cut:[[1,-1,0,.76],[1,0,1,.8],[1,0,-1,.8]],bevel:.07,paint:Z.plate,faces:[{dir:[1,0,0],inset:.2,depth:.12,paint:Z.dark,slats:5}]}),Kf(e,[1.35,.15,1.5],[6,12,0],1,.8,12,91,Cm),e.drum({radius:1,height:1.1,at:[3,2.5,.15],rot:[0,0,90],seg:28,paint:Z.frame,cap:Z.steel,dish:.1}),e.tube({path:[[.8,-.2,1.3],[1.5,-.5,1.5],[2.3,.1,1.5],[2.7,1.3,1.2]],radius:.16,rib:.11,steps:40,seg:12,paint:Z.frame}),e.tube({path:[[.5,-.3,1.4],[1.3,-.75,1.6],[2.2,-.3,1.7],[2.8,.9,1.35]],radius:.09,steps:34,seg:10,paint:Z.brass})}),e.box({size:[4.2,2.3,2.3],at:[0,2.9,-1.2],rot:[-14,0,0],top:[.7,.62],shift:[0,.1],cut:[[1,1,0,.84],[-1,1,0,.84],[0,1,-1,.82]],bevel:.1,paint:Z.shell,faces:[{dir:[0,1,0],inset:.25,depth:.1,paint:Z.dark,slats:6}]}),e}function Em(){let e=new J;e.drum({radius:1.2,height:1.5,at:[0,.4,0],seg:28,paint:Z.dark});for(let t=0;t<4;t++)e.lathe({at:[0,-.2+t*.36,0],seg:28,paint:Z.frame,profile:[[1.2,0],[1.42,.05],[1.42,.2],[1.2,.26]]});return Uf(e,e=>e.lathe({at:[1.15,-.5,.85],rot:[-6,0,-8],seg:14,paint:Z.steel,paints:{0:Z.frame,1:Z.frame,2:Z.frame},profile:[[.24,0],[.24,.8],[.18,.85],[.13,.85],[.13,1.9]]})),e}function Dm(){let e=new J;return e.box({size:[2.7,1.5,2.3],at:[0,0,0],top:[1.1,1.05],cut:[[1,-1,0,.76],[-1,-1,0,.76]],bevel:.08,paint:Z.frame}),e.box({size:[1.1,2.1,.9],at:[0,-.35,1.15],rot:[-5,0,0],top:[1.5,1],cut:[[0,-1,1,.74],[1,0,1,.8],[-1,0,1,.8]],bevel:.07,paint:Z.shell,faces:[{dir:[0,0,1],inset:.17,depth:.05,paint:Z.rust}]}),Uf(e,e=>{e.drum({radius:.82,height:.9,at:[1.45,-.35,0],rot:[0,0,90],seg:24,paint:Z.frame,cap:Z.steel,dish:.08}),e.box({size:[1.5,.5,2.5],at:[1.2,.68,0],rot:[0,0,-6],cut:[[1,0,1,.8],[1,0,-1,.8]],bevel:.06,paint:Z.plate})}),e}function Om(){let e=new J;return e.box({size:[1.75,2.3,.42],at:[.45,-.95,.5],rot:[-13,12,0],top:[.86,1],cut:[[1,-1,0,.8],[-1,-1,0,.86],[0,-1,1,.92]],bevel:.08,paint:Z.shell,faces:[{dir:[0,0,1],inset:.2,depth:.06,paint:Z.plate}]}),e.box({size:[1.4,.5,.3],at:[.45,-.4,.74],rot:[-13,12,0],cut:[[0,1,1,.82],[0,-1,1,.82]],bevel:.05,paint:Z.rust}),Wf(e,[[0,-1.5,.95],[.85,-1.5,.76]],[77,12,0],.09),e}function km(){let e=new J;return e.box({size:[.6,3,2.7],at:[1.15,-1.15,0],rot:[0,0,13],top:[.9,.74],cut:[[1,-1,0,.88],[0,-1,1,.82],[0,-1,-1,.82],[1,1,0,.84]],bevel:.09,paint:Z.shell,faces:[{dir:[1,0,0],inset:.28,depth:.08,paint:Z.plate}]}),e.box({size:[.36,.7,2.2],at:[1.42,-.45,0],rot:[0,0,13],cut:[[1,1,0,.84],[1,-1,0,.84]],bevel:.05,paint:Z.rust}),e.drum({radius:.4,height:1.2,at:[.6,0,0],rot:[0,0,90],seg:16,paint:Z.frame}),Gf(e,[.9,-1.9,-1.2],[48,0,6],.42,.6,Z.frame,Z.heat),e}function Am(){let e=new J;return e.box({size:[2.7,2.4,.5],at:[0,-.95,-.35],rot:[12,0,0],top:[.86,1],cut:[[1,-1,0,.82],[-1,-1,0,.82]],bevel:.08,paint:Z.shell,faces:[{dir:[0,0,-1],inset:.24,depth:.12,paint:Z.dark,slats:6}]}),e}function jm(){let e=new J;e.drum({radius:.85,height:1.3,rot:[0,0,90],seg:24,paint:Z.frame,cap:Z.steel,dish:.08}),e.box({size:[1.3,2.1,1.4],at:[0,-1.35,0],cut:[[1,0,1,.8],[-1,0,1,.8],[1,0,-1,.8],[-1,0,-1,.8]],bevel:.07,paint:Z.dark}),e.box({size:[1.6,1.3,.6],at:[0,-1.3,.65],rot:[-3,0,0],cut:[[1,0,1,.8],[-1,0,1,.8],[0,-1,1,.84]],bevel:.07,paint:Z.plate}),Kf(e,[0,-1.4,-.72],[0,180,0],1,1.4,14,13,Cm);for(let t of[.55,-.55])e.lathe({at:[t,-2.8,-.55],rot:[-2,0,0],seg:12,paint:Z.steel,paints:{0:Z.frame,1:Z.frame,2:Z.frame},profile:[[.18,0],[.18,1],[.13,1.05],[.1,1.05],[.1,2.1]]});return e}function Mm(){let e=new J;return e.drum({radius:.82,height:1.6,rot:[0,0,90],seg:26,paint:Z.frame,cap:Z.steel,dish:.12}),e.box({size:[2.15,2.6,2.3],at:[.05,-1.75,0],top:[.7,.72],cut:[[1,0,1,.8],[-1,0,1,.8],[1,0,-1,.8],[-1,0,-1,.8],[0,-1,1,.9],[0,-1,-1,.9]],bevel:.1,paint:Z.shell,faces:[{dir:[0,0,1],inset:.24,depth:.07,paint:Z.plate},{dir:[0,0,-1],inset:.24,depth:.14,paint:Z.dark,slats:6}]}),e.box({size:[.6,2.9,1.75],at:[1.12,-1.55,0],rot:[0,0,6],top:[.8,.7],cut:[[1,1,0,.8],[1,-1,0,.86],[0,-1,1,.8],[0,-1,-1,.8]],bevel:.09,paint:Z.rust,faces:[{dir:[1,0,0],inset:.22,depth:.07,paint:Z.shell}]}),e.box({size:[2.2,.42,2.35],at:[.05,-2.95,0],cut:[[1,0,1,.82],[-1,0,1,.82],[1,0,-1,.82],[-1,0,-1,.82]],bevel:.05,paint:Z.steel}),Wf(e,[[-.5,-.95,.97],[.55,-.95,.97],[-.65,-2.4,1.2],[.75,-2.4,1.2]],[83,0,0],.1),e.lathe({at:[0,.6,-.95],rot:[-14,0,0],seg:16,paint:Z.frame,paints:{3:Z.brass,4:Z.steel},profile:[[0,-1.6],[.34,-1.6],[.34,.4],[.24,.46],[.24,.9],[0,.9]]}),e}function Nm(){let e=new J;e.drum({radius:.42,height:.5,at:[0,-.12,0],seg:16,paint:Z.frame}),e.box({size:[.8,1,1.4],at:[.4,-.72,0],cut:[[1,0,1,.8],[1,0,-1,.8],[1,-1,0,.84]],bevel:.06,paint:Z.plate});for(let t=0;t<4;t++){let n=.54-t*.36;e.box({size:[.86,.34,.31],at:[.05,-1.24,n],rot:[0,0,8],bevel:.05,paint:Z.frame}),e.box({size:[.34,.74,.31],at:[-.42,-.94,n],rot:[0,0,-8],bevel:.05,paint:Z.shell}),e.box({size:[.4,.3,.29],at:[-.2,-.55,n],bevel:.04,paint:Z.frame})}return e.box({size:[.7,.36,.4],at:[-.1,-.5,.82],rot:[0,0,-18],bevel:.05,paint:Z.shell}),e}function Pm(){let e=new J;e.box({size:[2.3,2,2.7],at:[.7,-.1,0],cut:[[1,1,0,.82],[1,-1,0,.84]],bevel:.08,paint:Z.dark}),Kf(e,[.8,-.5,1.36],[0,0,0],1.7,1,14,53,Cm),e.box({size:[3.6,1.7,4.3],at:[1.05,1,0],rot:[0,0,-13],top:[.72,.74],shift:[-.3,0],cut:[[1,1,0,.84],[1,0,1,.8],[1,0,-1,.8],[0,1,1,.86],[0,1,-1,.86]],bevel:.13,paint:Z.shell,faces:[{dir:[0,1,0],inset:.32,depth:.08,paint:Z.shell,then:{inset:.3,depth:-.12,paint:Z.plate}}]}),e.box({size:[.7,2.6,4],at:[2.55,-.3,0],rot:[0,0,9],top:[1,1.02],cut:[[0,-1,1,.8],[0,-1,-1,.8],[1,1,0,.84],[1,-1,0,.88]],bevel:.1,paint:Z.shell,faces:[{dir:[1,0,0],inset:.36,depth:.1,paint:Z.rust}]}),e.box({size:[.4,.5,3.2],at:[2.98,-.25,0],rot:[0,0,9],cut:[[1,1,0,.8],[1,-1,0,.8]],bevel:.06,paint:Z.steel});for(let t of[-1.35,0,1.35])e.lathe({at:[2.35,1.35,t],rot:[0,0,-40],seg:10,paint:Z.steel,paints:{0:Z.frame,1:Z.frame},profile:[[.4,-.1],[.4,.2],[.3,.28],[.02,1.5]]});return Wf(e,[[2.93,.75,1.55],[2.93,.75,-1.55],[2.76,-1.15,1.1],[2.76,-1.15,-1.1]],[0,0,-81],.13),e}function Fm(){let e=new J;return e.drum({radius:.88,height:1.2,at:[.05,0,0],rot:[0,0,90],seg:24,paint:Z.frame,cap:Z.steel,dish:.08}),e.box({size:[1.7,3,1.9],at:[.05,-1.6,0],top:[1.12,1.1],cut:[[1,0,1,.8],[-1,0,1,.8],[1,0,-1,.8],[-1,0,-1,.8]],bevel:.08,paint:Z.dark}),e.box({size:[1.8,2,.7],at:[.08,-1.4,.9],rot:[-4,3,0],top:[1.04,1],cut:[[1,0,1,.78],[-1,0,1,.78],[0,-1,1,.84]],bevel:.09,paint:Z.plate,faces:[{dir:[0,0,1],inset:.2,depth:.05,paint:Z.shell}]}),e.box({size:[.6,2.1,1.6],at:[.95,-1.4,0],cut:[[1,1,0,.82],[1,-1,0,.82],[1,0,1,.84],[1,0,-1,.84]],bevel:.08,paint:Z.shell}),Kf(e,[0,-1.6,-.97],[0,180,0],1.3,2,16,29,Cm),e}function Im(){let e=new J;return e.drum({radius:.95,height:1.75,rot:[0,0,90],seg:28,paint:Z.frame,cap:Z.steel,dish:.12}),e.box({size:[1.7,1.7,.9],at:[0,.2,.98],rot:[-6,0,0],top:[.72,.72],cut:[[1,0,1,.76],[-1,0,1,.76],[0,-1,1,.8],[0,1,1,.86]],bevel:.09,paint:Z.rust,faces:[{dir:[0,0,1],inset:.2,depth:.05,paint:Z.shell}]}),e.box({size:[2.75,3.1,3],at:[0,-2.15,-.05],top:[.62,.62],shift:[0,.1],cut:[[1,0,1,.8],[-1,0,1,.8],[1,0,-1,.8],[-1,0,-1,.8]],bevel:.11,paint:Z.shell,faces:[{dir:[0,0,1],inset:.32,depth:.08,paint:Z.plate},{dir:[0,0,-1],inset:.34,depth:.22,paint:Z.steel,slats:7}]}),e.box({size:[1,2.1,.6],at:[0,-2.05,1.28],rot:[-13,0,0],top:[.7,1],cut:[[1,0,1,.76],[-1,0,1,.76],[0,-1,1,.84]],bevel:.08,paint:Z.plate}),e.box({size:[2.9,.4,3.15],at:[0,-3.55,-.05],cut:[[1,0,1,.82],[-1,0,1,.82],[1,0,-1,.82],[-1,0,-1,.82]],bevel:.06,paint:Z.steel}),Uf(e,e=>{e.lathe({at:[1.35,-2.9,-.5],rot:[0,0,9],seg:12,paint:Z.steel,paints:{0:Z.frame,1:Z.frame,2:Z.frame},profile:[[.24,0],[.24,1.1],[.17,1.15],[.13,1.15],[.13,2.4]]}),Gf(e,[.62,-3,-1.35],[36,0,0],.44,.6,Z.frame,Z.heat)}),e}function Lm(){let e=new J;e.drum({radius:.7,height:1.5,rot:[0,0,90],seg:20,paint:Z.frame,cap:Z.steel,dish:.06}),e.box({size:[2.3,.95,2.4],at:[0,-.55,-.1],top:[.74,.74],bevel:.08,paint:Z.frame});for(let[t,n,r]of[[-.82,-13,2.3],[0,0,2.6],[.82,13,2.3]])e.box({size:[.78,.86,r],at:[t,-.64,1.35],rot:[0,n,0],top:[.74,.5],shift:[0,-.5],cut:[[1,0,1,.84],[-1,0,1,.84]],bevel:.08,paint:Z.shell}),e.box({size:[.6,.4,.6],at:[t*1.24,-.88,1.35+r*.5],rot:[0,n,0],top:[.7,.4],shift:[0,-.12],bevel:.05,paint:Z.steel});return e.box({size:[1.5,.95,1.2],at:[0,-.6,-1.45],top:[.7,.6],shift:[0,.2],cut:[[1,0,-1,.8],[-1,0,-1,.8]],bevel:.08,paint:Z.shell}),e}function Rm(){let e=new J;return e.box({size:[3.4,3,1.5],at:[0,0,-.55],top:[.86,.8],cut:[[1,0,-1,.8],[-1,0,-1,.8],[0,-1,-1,.8]],bevel:.1,paint:Z.plate,faces:[{dir:[0,0,-1],inset:.3,depth:.16,paint:Z.dark,slats:7}]}),Uf(e,e=>{e.drum({radius:.62,height:2.6,at:[1.15,-.2,-1.35],seg:24,paint:Z.shell,cap:Z.steel,bevel:.1}),e.lathe({at:[1.15,-.6,-1.35],seg:24,paint:Z.rust,profile:[[.63,0],[.68,.04],[.68,.5],[.63,.54]]}),Gf(e,[1,-1.7,-1.1],[22,0,0],.6,.85,Z.frame,Z.heat)}),e}function zm(){let e=new J;for(let[t,n,r]of[[.1,.35,3.6],[.35,-.5,4.5]])e.lathe({at:[t,0,n],seg:18,paint:Z.frame,paints:{1:Z.shell,5:Z.steel,6:Z.steel,7:Z.dark,8:Z.heat},profile:[[.42,-.6],[.42,.7],[.36,.8],[.36,r*.6],[.44,r*.62],[.44,r],[.4,r+.06],[.33,r+.06],[.33,r-.7],[0,r-.7]]}),e.box({size:[.95,.24,.95],at:[t,r*.34,n],bevel:.05,paint:Z.rust});return e.box({size:[1,1,1.7],at:[.2,0,-.05],bevel:.07,paint:Z.plate}),e}var Bm={tip:11.6,base:6.6,radius:1.9,offGrip:-2.4},Vm={offGrip:Bm.offGrip,wing:[18,9],tail:[20,10]};function Hm(){let e=new J;e.lathe({seg:16,paint:Z.frame,profile:[[0,-4.6],[.26,-4.6],[.26,8.4],[0,8.4]]});for(let[t,n]of[[-.9,9],[-3.3,8]])for(let r=0;r<n;r++)e.lathe({at:[0,t+r*.21,0],seg:16,paint:Z.dark,profile:[[.26,0],[.31,.03],[.31,.12],[.26,.15]]});e.lathe({at:[0,-4.9,0],seg:6,paint:Z.steel,profile:[[0,-.6],[.2,-.5],[.42,0],[.42,.5],[.26,.6]]}),e.box({size:[.9,2.2,.95],at:[0,6.4,0],top:[1.5,1.4],cut:[[1,0,1,.82],[-1,0,1,.82],[1,0,-1,.82],[-1,0,-1,.82]],bevel:.07,paint:Z.plate}),e.box({size:[2.7,3.7,3.4],at:[0,9.2,.1],cut:[[1,1,0,.84],[-1,1,0,.84],[1,-1,0,.84],[-1,-1,0,.84],[0,1,-1,.82],[0,-1,-1,.82]],bevel:.13,paint:Z.shell,faces:[{dir:[1,0,0],inset:.45,depth:.12,paint:Z.rust},{dir:[-1,0,0],inset:.45,depth:.12,paint:Z.rust},{dir:[0,1,0],inset:.35,depth:.2,paint:Z.dark,slats:5}]}),e.box({size:[2.95,3.9,.8],at:[0,9.2,1.95],cut:[[1,1,0,.86],[-1,1,0,.86],[1,-1,0,.86],[-1,-1,0,.86],[0,1,1,.92],[0,-1,1,.92]],bevel:.1,paint:Z.steel,faces:[{dir:[0,0,1],inset:.3,depth:.14,paint:Z.heat,slats:5}]});for(let t of[-.8,.8])for(let n of[8.1,10.3])e.lathe({at:[t,n,2.3],rot:[90,0,0],seg:8,paint:Z.steel,profile:[[.34,0],[.34,.15],[.02,.85]]});for(let t of[8.3,10.1])Gf(e,[0,t,-1.6],[90,0,0],.62,.8,Z.frame,Z.heat);return e.tube({path:[[.3,4.6,.2],[.9,5.6,.3],[1.2,7,.2],[1.1,7.8,0]],radius:.12,rib:.1,steps:30,seg:10,paint:Z.brass}),e}function Um(){let e=[[`arm`,jm()],[`fore`,Mm()],[`hand`,Nm()],[`pauldron`,Pm()],[`thigh`,Fm()],[`shin`,Im()],[`foot`,Lm()],[`skirtF`,Om()],[`skirtS`,km()],[`wing`,zm()]],t={head:wm().toGeometry(),chest:Tm().toGeometry(),waist:Em().toGeometry(),hips:Dm().toGeometry(),pack:Rm().toGeometry(),skirtB:Am().toGeometry()};for(let[n,r]of e)t[`${n}L`]=r.toGeometry(),t[`${n}R`]=r.mirrored().toGeometry();return t}var Wm={...xp,py:-.95,pz:0,hx:10,hy:-12,hz:0,wx:9,wy:-4,wz:0,cx:11,cy:-6,cz:0,nx:-22,ny:20,nz:0,gx:-4.7,gy:-4.1,gz:1.7,az:-58,el:58,ro:20,two:0,re:40,le:40,af:10,ao:26,at:14,ae:40,lx:2.7,ly:0,lz:1.5,lw:16,lp:0,rx:-2.8,ry:0,rz:-1.4,rw:-30,rp:0,wo:0,bo:0,air:0},Gm={py:-1.15,hx:15,wx:10,nx:-26},Km={...Wm,py:.5,hx:4,wx:0,cx:2,nx:10,air:1,lx:2.4,lz:1.2,lp:18,rx:-2.4,rz:-1.6,rp:26,ly:1.2,ry:.4,gx:-2.2,gy:3.2,gz:.6,az:0,el:120,ro:0,two:1,bo:1},qm=Wm,Jm=[{bone:`wingL`,at:[.9,3.6,.2],out:[.55,1,-.1]},{bone:`wingR`,at:[-.9,3.6,.2],out:[-.55,1,-.1]}],Ym={kind:`missile`,speed:40,life:5.4,damage:3.2,impact:7,girth:.7,blast:2.6,home:{wait:.42,turn:2.2,accel:62,top:78}},Xm=new Ep(`foe-ignite`,[{t:.35,ease:`out`,pose:{py:-2.6,pz:-.4,hx:26,hy:0,wx:16,wy:0,cx:18,cy:0,nx:6,ny:0,gx:-3.8,gy:-3.6,gz:2.4,az:-40,el:-8,af:24,ao:22,ae:70,lz:1.8,rz:-2}},{t:.62,ease:`in`,pose:{py:-.6,pz:-.4,hx:-14,wx:-12,cx:-20,nx:26,gx:-5.8,gy:-.6,gz:.4,az:-92,el:34,af:30,ao:92,ae:30,wo:1,bo:1}},{t:1.35,ease:`linear`,pose:{hx:-16,cx:-22,nx:30}},{t:1.9,ease:`inout`,pose:{...qm,wo:.7,bo:.6}}],.04,Wm),Zm={...Wm,py:.5,hx:18,wx:10,cx:10,nx:-32,lx:2.2,ly:1,lz:-.2,lp:26,rx:-2.3,ry:1.7,rz:-1.8,rp:38,wo:.7,bo:.6,air:1},Qm={slam:{clip:new Ep(`foe-slam`,[{t:.32,ease:`out`,pose:{py:-1.9,hx:18,hy:-20,wx:12,wy:-8,cx:14,cy:-10,nx:-34,ny:36,gx:-2.8,gy:-1.6,gz:3.2,az:-30,el:44,two:1,lz:2.4,rz:-2}},{t:.86,ease:`inout`,pose:{py:-.2,pz:-.8,hx:-10,hy:-6,wx:-10,wy:0,cx:-14,cy:0,nx:12,ny:6,gx:-.8,gy:4.5,gz:0,az:0,el:126,ro:0,two:1,re:80,le:70,wo:.4}},{t:1.02,ease:`out`,pose:{py:-.1,hx:-12,cx:-17,el:134,gy:4.7,bo:1}},{t:1.15,ease:`in3`,pose:{py:-2.6,pz:1.6,hx:26,hy:0,wx:18,cx:16,nx:-40,ny:0,gx:-.5,gy:-1.6,gz:4.6,az:0,el:-17,ro:0,lz:4.6,rz:-2.6,air:.4,bo:.6,wo:0}},{t:1.24,ease:`out`,pose:{py:-3,hx:28,air:0,bo:0}},{t:1.85,ease:`linear`,pose:{py:-2.9}},{t:2.7,pose:{...qm}}],.06,Wm),blows:[{aim:[0,.9],tell:.68,lunge:[.95,1.15,5],hit:[1.06,1.16],damage:31,shove:34,slam:{at:1.14,radius:9.5}}]},sweep:{clip:new Ep(`foe-sweep`,[{t:.62,ease:`inout`,pose:{py:-1.9,pz:-.4,hx:12,hy:-48,wx:8,wy:-18,cx:8,cy:-26,nx:-20,ny:78,gx:-4.4,gy:-1.6,gz:-1,az:-128,el:12,ro:90,two:0,af:50,ao:30,ae:60,lz:3,rz:-3,wo:.3}},{t:.8,ease:`out`,pose:{hy:-54,cy:-30,az:-138,bo:1}},{t:.93,ease:`in`,pose:{py:-2.1,pz:.8,hx:16,hy:6,wx:10,wy:8,cx:10,cy:14,nx:-26,ny:-14,gx:-1,gy:-1.8,gz:4.9,az:-6,el:-4,ro:90,af:-20,ao:50,ae:40,lz:-1.4,rz:3.6,air:.3}},{t:1.05,ease:`out`,pose:{py:-2,hx:14,hy:40,wx:8,wy:18,cx:8,cy:26,ny:-66,gx:2.6,gy:-1.2,gz:3.6,az:108,el:4,ro:90,bo:.2,air:0}},{t:1.5,ease:`out3`,pose:{hy:46,cy:30,az:124,el:8,bo:0,wo:0}},{t:2.3,pose:{...qm}}],.06,Wm),blows:[{aim:[0,.78],tell:.5,lunge:[.78,1,7],hit:[.86,1.03],damage:25,shove:42}]},rush:{clip:new Ep(`foe-rush`,[{t:.55,ease:`inout`,pose:{py:-2.5,pz:-1,hx:34,hy:-36,wx:14,wy:-14,cx:12,cy:-18,nx:-48,ny:58,gx:-4.6,gy:-3.4,gz:-1.6,az:-140,el:10,af:64,ao:36,at:-30,ae:96,lz:3.2,rz:-3.4,wo:.5,bo:.3}},{t:.7,ease:`out`,pose:{py:-2.7,hx:38,bo:1,wo:1}},{t:.8,ease:`in`,pose:{py:-1.8,pz:1.8,hx:42,hy:-50,air:.8,lz:2.6,ly:.3,rz:-3.8,rp:30,ry:.3}},{t:1.3,ease:`linear`,pose:{hx:40}},{t:1.5,ease:`out`,pose:{py:-2.4,pz:-.6,hx:8,hy:-30,cx:4,nx:-18,air:0,ly:0,ry:0,rp:0,bo:0,wo:.2,lz:3.8,rz:-2.4}},{t:2.3,pose:{...qm}}],.04,Wm),blows:[{aim:[0,.72],tell:.42,lunge:[.74,1.32,34],far:72,hit:[.78,1.34],damage:20,shove:50,body:!0}]},swarm:{clip:new Ep(`foe-swarm`,[{t:.5,ease:`inout`,pose:{py:-2.5,pz:-.5,hx:22,hy:0,wx:13,wy:0,cx:16,cy:0,nx:-36,ny:0,gx:-5,gy:-3.4,gz:1,az:-96,el:6,af:26,ao:54,ae:48,lz:2.4,rz:-2.6,wo:1}},{t:1.4,ease:`linear`,pose:{py:-2.7,hx:24}},{t:2.05,pose:{...qm}}],.05,Wm),blows:[],aim:[0,1.4],tell:.3,volleys:[{at:.55,round:Ym,count:14,gap:.055,from:Jm,spread:.3,lead:0}]},leap:{clip:new Ep(`foe-leap`,[{t:.46,ease:`inout`,pose:{py:-3.6,pz:-.4,hx:34,hy:-10,wx:14,wy:-4,cx:14,cy:-4,nx:-46,ny:14,gx:-3.6,gy:-2.4,gz:1.8,az:-70,el:30,two:1,re:60,le:50,lz:2.6,rz:-2.6,wo:.6,bo:.3}},{t:.6,ease:`out`,pose:{py:-.2,pz:.6,hx:16,wx:4,cx:0,nx:-26,gx:-1.6,gy:1.6,gz:2.4,az:-10,el:96,ly:.6,lz:-1.4,lp:40,ry:1.2,rz:-3,rp:56,air:1,wo:1,bo:1}},{t:1.2,ease:`inout`,pose:{hx:-12,wx:-10,cx:-16,nx:14,gx:-.8,gy:4.6,gz:0,az:0,el:138,ro:0,ly:3.4,lz:1,lp:18,ry:2.4,rz:-2.2,rp:36}},{t:1.56,ease:`linear`,pose:{hx:-14,cx:-19,el:146}},{t:1.7,ease:`in`,pose:{py:-2.8,pz:1.4,hx:28,wx:18,cx:16,nx:-40,gx:-.5,gy:-1.7,gz:4.6,el:-17,ly:0,lz:4,lp:0,ry:0,rz:-2.8,rp:0,bo:.4,wo:0}},{t:1.78,ease:`out`,pose:{py:-3.4,hx:31,air:0,bo:0}},{t:2.4,ease:`linear`,pose:{py:-3.2}},{t:3.2,pose:{...qm}}],.05,Wm),blows:[{aim:[0,1.5],turn:6,tell:1.28,lunge:[.6,1.62,60],stop:6.5,far:110,hit:[1.6,1.74],damage:34,shove:46,slam:{at:1.7,radius:13},jump:{from:.56,to:1.7,high:27}}],pulses:[{at:1.72,speed:62,most:72,damage:14}]},hush:{clip:new Ep(`foe-hush`,[{t:.62,ease:`inout`,pose:{py:-.4,pz:-.4,hx:-12,hy:0,wx:-10,wy:0,cx:-16,cy:0,nx:14,ny:0,gx:-.7,gy:4.2,gz:1.6,az:0,el:96,ro:0,two:1,re:80,le:76,wo:.8,bo:.4}},{t:.84,ease:`in`,pose:{py:-3.4,pz:.6,hx:20,wx:12,cx:14,nx:-30,gx:-.5,gy:.4,gz:4.4,el:-84,lz:2.6,rz:-2.6}},{t:2.3,ease:`linear`,pose:{py:-3.6,hx:22,nx:-34,wo:1}},{t:3.1,pose:{...qm}}],.05,Wm),blows:[{aim:[0,.6],tell:.5,lunge:[.6,.8,0],hit:[.76,.86],damage:26,shove:44,slam:{at:.84,radius:10}}],pulses:[{at:.88,speed:48,most:110,damage:15},{at:1.4,speed:48,most:110,damage:15},{at:2.05,speed:60,most:110,damage:15}]}},$m=new Ep(`foe-stagger`,[{t:.12,ease:`out`,pose:{py:-1.5,pz:-1.6,hx:-20,hy:16,wx:-14,wy:12,cx:-18,cy:14,nx:22,ny:-20,gx:-5.4,gy:-1.2,gz:-1.4,az:-120,el:26,af:30,ao:78,ae:24,lz:-.6,rz:-3.8,wo:.5}},{t:.5,ease:`out`,pose:{py:-2.6,pz:-.8,hx:14,hy:10,wx:12,wy:6,cx:16,cy:6,nx:14,ny:-8,gx:-5,gy:-4.4,gz:.6,az:-96,el:-14,af:16,ao:34,ae:20,wo:.1}},{t:1.15,ease:`inout`,pose:{py:-2.8,hx:20,wx:14,cx:20,nx:20}},{t:1.75,pose:{...qm}}],.03,Wm),eh=new Ep(`foe-fall`,[{t:.14,ease:`out`,pose:{py:-1.4,pz:-1.4,hx:-24,wx:-16,cx:-22,nx:24,hy:8,gx:-5.6,gy:-.4,gz:-1,az:-110,el:40,af:30,ao:84,ae:16,wo:.8}},{t:.75,ease:`in`,pose:{py:-4.6,pz:.2,hx:6,wx:8,cx:10,nx:10,hy:4,gx:-5,gy:-4.6,gz:1,az:-80,el:-16,af:4,ao:20,ae:12,lz:2.6,rz:-3.2,rp:30,wo:.1}},{t:.95,ease:`out`,pose:{py:-5,hx:20,wx:16,cx:22,nx:30}},{t:2.2,ease:`inout`,pose:{py:-5.2,hx:24,wx:19,cx:27,nx:38}}],.03,Wm);function th(e,t){let n=t()*e.reduce((e,[,t])=>e+t,0);for(let[t,r]of e)if(n-=r,n<0)return t;return e[e.length-1][0]}var nh={hull:7600,guard:[190,45,340],stand:Wm,attacks:Qm,stagger:$m,fall:eh,entry:{pose:Km,from:90,quakes:!0},roam:{how:`march`,pose:Gm,walk:11,ride:34},wild:{how:`glide`,pose:Zm,keep:30,speed:24,soars:!1},arms:[{volley:{at:.4,round:{kind:`slug`,speed:205,life:.8,damage:1.3,impact:3.4,girth:.4},count:24,gap:.06,from:[{bone:`foreL`,at:Jp}],spread:.02,lead:.72},cool:[2.4,4],range:[20,140]},{volley:{at:.75,round:{kind:`shell`,speed:150,life:1.6,damage:19,impact:52,girth:1,blast:7},count:1,gap:0,from:[{bone:`chest`,at:tm(em)}],spread:0,lead:.8},cool:[4.5,7],range:[20,170],raged:!0}],ignite:{below:.5,clip:Xm},rest:[.35,1.1],brake:7,gait:1.75,weapon:{base:3,tip:Bm.tip,reach:Bm.radius*.8,head:(Bm.base+Bm.tip)/2},plates:[{below:.78,bones:[`pauldronL`]},{below:.56,bones:[`skirtFR`,`skirtSL`]},{below:.36,bones:[`pauldronR`,`wingL`]},{below:.18,bones:[`foreL`,`handL`,`skirtFL`,`skirtB`,`wingR`]}],choose({distance:e,above:t,facing:n,lost:r,last:i,raged:a,since:o,random:s,armed:c}){if(!(n||r))return null;let l=c(`swarm`);if(a&&o>=4&&e<95)return`hush`;if(t>9)return e<100&&(i!==`leap`||s()<.35)?`leap`:i===`swarm`||!l?null:`swarm`;if(e>62)return l?i===`swarm`?null:`swarm`:i===`leap`?null:`leap`;if(e>19)return th([[`rush`,4],[`swarm`,2.4],[`leap`,a?3.4:2]].filter(([e])=>e!==i&&(l||e!==`swarm`)),s);if(e>=15)return null;if(r)return`sweep`;let u=s()<.5?`slam`:`sweep`;return u!==i||s()>=.6?u:u===`slam`?`sweep`:`slam`}},rh=[[`twin`,3],[`wheel`,3],[`dive`,2.5],[`lance`,2.5]],ih=[[`lance`,3.4],[`dive`,2.4],[`crescent`,3],[`twin`,2]],ah=[[`lance`,3],[`twin`,3],[`crescent`,2.6]],oh={mute:nh,after:{hull:6900,guard:[165,40,300],stand:nm,attacks:vm,stagger:bm,fall:xm,entry:{pose:rm,from:62,quakes:!1},roam:{how:`glide`,pose:nm,keep:34,speed:27,soars:!0},arms:[{volley:{at:.25,round:{kind:`bolt`,speed:250,life:.7,damage:4,impact:9,girth:.5},count:3,gap:.11,from:[{bone:`foreL`,at:qp}],spread:.008,lead:.8},cool:[1.5,2.7],range:[14,150]},{volley:{at:.3,round:{kind:`missile`,speed:48,life:4.4,damage:5,impact:10,girth:.7,blast:2.4,home:{wait:.3,turn:2.1,accel:75,top:84}},count:6,gap:.07,from:Array.from({length:6},(e,t)=>({bone:`chest`,at:Qp(16,t*2+1),out:[.35,1,-.2]})),spread:.3,lead:0},cool:[6,9.5],range:[28,160]}],rest:[.45,1],brake:15,gait:1,weapon:{base:mp.base,tip:mp.tip,reach:.7,head:mp.tip*.75},plates:[{below:.8,bones:[`pauldronR`]},{below:.6,bones:[`skirtSL`,`skirtSR`,`skirtFR`]},{below:.4,bones:[`wingL`,`tailL`]},{below:.2,bones:[`foreL`,`handL`,`pauldronL`,`tailR`]}],slip:{range:21,speed:72,seconds:.26,cool:3.4,then:`riposte`},ignite:{below:.5,clip:ym},choose({distance:e,above:t,facing:n,last:r,raged:i,since:a,random:o}){return n?i&&a>=3&&e<60?`storm`:e>58?r===`crescent`?null:`crescent`:th((t>9?ah:e>24?ih:rh).filter(([e])=>e!==r),o):null}}},sh=1.75,ch=1.1,lh=9,uh=e=>e===`hero`?`foe`:`hero`;function dh(e,t,n,r,i,a){let o=t.x-e.x,s=t.z-e.z,c=n.at.x-e.x,l=n.at.z-e.z,u=t.y-e.y,d=(o*c+s*l)/(o*o+s*s||1);if(u!==0){let t=(n.at.y+n.lo-i-e.y)/u,r=(n.at.y+n.hi+i-e.y)/u;d=W(d,Math.min(t,r),Math.max(t,r))}d=W(d,0,1),a.lerpVectors(e,t,d);let f=Math.hypot(a.x-n.at.x,a.z-n.at.z)-n.girth-r,p=a.y-n.at.y,m=Math.max(n.lo-p,p-n.hi)-i;return Math.max(f,m)}var fh=class{live=[];rings=[];spot=new R;want=new R;clear(){this.live.length=0,this.rings.length=0}launch(e,t,n,r,i=1,a=1,o=t.speed){let s={from:e,spec:t,at:n.clone(),was:n.clone(),v:r.clone().normalize().multiplyScalar(o),power:i,force:a,age:0,lost:!1,gone:!1};return this.live.push(s),s}ring(e,t,n,r,i,a){this.rings.push({at:e.clone().setY(0),r:3,speed:t,most:n,high:r,damage:i,impact:a,passed:!1})}nearest(e,t,n){let r=null;for(let i of this.live){if(i.from===e||i.lost||!n(i.spec.kind))continue;this.want.copy(t.at).setY(t.at.y+lh).sub(i.at);let a=this.want.length(),o=(i.v.dot(this.want)-t.v.dot(this.want))/(a||1);if(o<=8)continue;let s=Math.max(a-t.girth-i.spec.girth,0)/o;(!r||s<r.left)&&(r={kind:i.spec.kind,left:s})}return r}step(e,t,n){let r=this.live.length;for(let i=0;i<r;i++)this.move(this.live[i],e,t,n);this.live.some(e=>e.gone)&&this.keep(e=>!e.gone);for(let t of this.rings)t.r+=t.speed*e;for(let e=this.rings.length-1;e>=0;e--)this.rings[e].r>this.rings[e].most&&this.rings.splice(e,1)}recall(e){this.keep(t=>t.from!==e)}keep(e){let t=this.live.filter(e);this.live.length=0,this.live.push(...t)}move(e,t,n,r){let{spec:i}=e,a=uh(e.from),o=n[a];if(e.age+=t,e.was.copy(e.at),i.home&&o&&!e.lost&&e.age>i.home.wait&&this.steer(e,i.home,o,t),i.drop&&(e.v.y-=i.drop*t),e.at.addScaledVector(e.v,t),o&&dh(e.was,e.at,o,i.girth,i.tall??i.girth,this.spot)<=0){e.gone=!0,r.hit(e,a,this.spot.clone(),1);return}let s=e.at.y<=0;if(!s&&e.age<i.life||(e.gone=!0,s&&(e.at.y=0),!s&&!i.blast)||(r.burst(e,e.at.clone()),!i.blast||!o))return;let c=dh(e.at,e.at,o,0,0,this.spot);c<i.blast&&r.hit(e,a,e.at.clone(),1-.65*Math.max(c,0)/i.blast)}steer(e,t,n,r){let{want:i}=this,a=e.v.length();i.copy(n.at).setY(n.at.y+lh).sub(e.at);let o=i.length();i.divideScalar(o||1);let s=e.v.divideScalar(a||1),c=Math.acos(W(s.dot(i),-1,1));c>sh&&o<46&&e.age>t.wait+.5&&(e.lost=!0);let l=t.turn*r;c>l?(i.addScaledVector(s,-s.dot(i)),i.lengthSq()<1e-8&&i.set(0,1,0),i.normalize(),s.multiplyScalar(Math.cos(l)).addScaledVector(i,Math.sin(l)).normalize()):s.copy(i),e.v.multiplyScalar(Math.min(t.top,a+t.accel*(1-iu(c/ch))*r))}},ph={dash:15,rise:21,assault:17,spool:5,chase:9,ground:78,air:15,wait:.4,dry:1.35},mh={leap:30,least:.17,ascend:31,lift:125,glide:11,sink:25,gravity:68,ceiling:58},hh=class{left=100;wait=0;reset(){this.left=100,this.wait=0}get dry(){return this.left<=0}spend(e){return!this.dry&&(this.left=Math.max(0,this.left-e),this.wait=Math.max(this.wait,this.dry?ph.dry:ph.wait),!0)}rest(e,t){this.wait-=e,this.wait>0||(this.left=Math.min(100,this.left+(t?ph.ground:ph.air)*e))}},gh={mx:0,mz:0,dash:!1,assault:!1,rise:!1,slash:!1,charge:!1,fire:!1,pod:!1,cannon:!1,mend:!1},_h=1/120,vh=40,yh=44,bh=17,xh=16,Sh=24,Ch=2.1,wh={slow:.3,seconds:.075},Th=.7,Eh=.13,Dh=.6,Oh={crash:1.5,flash:2.3},kh=2.3,Ah=3.6,jh=7.7,Mh=7.2,Nh=14,Ph=.3,Fh=.24,Ih=.6,Lh=.28,Rh=.42,zh=.15,Bh=.6,Vh=58,Hh=12,Uh={spool:.2,speed:88,turn:4.4,hold:.2,kick:8.6},Wh={reach:64,speed:108,seconds:.56},Gh=1.35,Kh=.5,qh=1.55,Jh={wait:2.2,rate:.1},Yh={most:100,wait:1.8,rate:26,open:1.35},Xh={count:3,share:.4},Zh=100,Qh=.34,$h=.1,eg={echo:.45,echoDelay:.24,quake:1.7,ram:1.6,wake:1.35,wakeFor:1.2,mend:.12,standFor:1.5},tg={rise:[58,14],sweep:[72,18],crash:[130,40],flash:[250,75]},ng=new Set([`free`,`dash`,`spool`,`assault`,`chase`,`kick`]),rg=new Set([`chase`,`attack`,`coil`]),ig=1.2,ag=class{heroActor;rival;emit;random;time=0;hero;foe;freeze=0;slow=1;locked=!1;skidding=!1;slowLeft=0;energy=new hh;rack=new $d;rounds=new fh;marks={hero:cg(2,15.5),foe:cg(1.5,16)};report={hit:(e,t,n,r)=>t===`foe`?this.pierce(e,n,r):this.pelt(e,n,r),burst:(e,t)=>this.emit({type:`burst`,kind:e.spec.kind,at:t,blast:e.spec.blast??0})};salvos=[];sideCool=[];pulseAt=0;jumpFrom=0;jumpHigh=0;lungeFar=0;podAt=-9;cannonAt=-9;assaultHeld=0;rushed=!1;leapLeft=0;rising=!1;firing=!1;riseAt=-9;fireAt=-9;aimLeft=0;shotIn=1/0;surging=!1;next=0;startled=!1;strainWait=0;shaken=!1;guardWait=0;lungeY=0;heroT=0;foeT=0;attack=null;strike=`rise`;lunge=0;landed=!1;swung=!1;slashAt=-9;dashAt=-9;chargeAt=-9;holding=!1;clock=0;dashCool=0;counter=0;late=[];tune=tf;threat=nf;spare=!1;stood=!1;ramming=!1;wakeUntil=-9;standUntil=-9;foeAttack=null;blowAt=0;foeSurged=!1;foeHit=!1;foeSlam=!1;foeTold=!1;foeSwung=!1;foeCool=1;slipCool=0;since=0;roamSide=1;roamLeft=0;slipDir=new R;foeLost=0;plates=0;lastMove=null;prevBase=new R;prevTip=new R;base=new R;tip=new R;dashDir=new R(0,0,1);dashFrom=new R;slide=new R;foeSlide=new R;constructor(e,t,n,r=Math.random){this.heroActor=e,this.rival=t,this.emit=n,this.random=r,this.hero={hp:Zh,max:Zh,mode:`free`,charge:0,ready:!1,combo:0,hits:0,strain:0,heat:0,kits:Xh.count},this.foe={hp:1,max:1,mode:`away`,poise:1,guard:1,move:null,raged:!1,reads:!1},e.onFoot=e=>this.emit({type:`step`,who:`hero`,...e}),this.face(t),this.reset()}get kind(){return this.rival.kind}get foeActor(){return this.rival.actor}get spec(){return oh[this.rival.kind]}face(e){this.rival=e,e.actor.onFoot=e=>this.emit({type:`step`,who:`foe`,...e}),e.actor.gait=this.spec.gait}fit(e,t){this.tune=e,this.threat=t,this.rack.fit(e.kit)}has(e){return this.tune.traits.has(e)}reset(){this.hero.max=Math.round(Zh*this.tune.hull),this.foe.max=Math.round(this.spec.hull*this.threat.hull);let e=this.spec.guard[0]*this.threat.guard;Object.assign(this.hero,{hp:this.hero.max,mode:`free`,charge:0,ready:!1,combo:0,hits:0,strain:0,heat:0,kits:Xh.count}),Object.assign(this.foe,{hp:this.foe.max,mode:`away`,poise:e,guard:e,move:null,raged:!1,reads:!1}),this.heroActor.stop(),this.foeActor.stop(),Object.assign(this.heroActor.target,xp),Object.assign(this.heroActor.pose,xp),Object.assign(this.foeActor.target,this.spec.entry.pose),Object.assign(this.foeActor.pose,this.spec.entry.pose),this.heroActor.place(0,-30,0),this.foeActor.place(0,32,Math.PI),this.heroActor.rig.reset(),this.foeActor.rig.reset(),this.energy.reset(),this.rack.reset(),this.rounds.clear(),this.salvos.length=0,this.sideCool=this.spec.arms.map(e=>this.between(e.cool)),this.rushed=!1,this.pulseAt=this.assaultHeld=this.leapLeft=this.aimLeft=this.strainWait=this.guardWait=0,this.podAt=this.cannonAt=this.riseAt=this.fireAt=-9,this.shotIn=1/0,this.rising=this.firing=this.surging=this.startled=this.shaken=!1,this.foeActor.position.y=400,this.freeze=0,this.slow=1,this.slowLeft=0,this.attack=null,this.late.length=0,this.stood=this.ramming=!1,this.spare=this.has(`twice`),this.wakeUntil=this.standUntil=-9,this.foeAttack=null,this.plates=0,this.locked=!1,this.counter=0,this.dashCool=0,this.slashAt=this.dashAt=this.chargeAt=-9,this.holding=!1,this.skidding=!1,this.lastMove=null,this.foeLost=this.slipCool=this.since=this.roamLeft=0,this.slide.set(0,0,0),this.foeSlide.set(0,0,0)}engage(){this.foe.mode=`drop`,this.foeT=0,this.foeActor.position.y=this.spec.entry.from,this.locked=!0,this.emit({type:`engage`})}get distance(){let e=this.heroActor.position,t=this.foeActor.position;return Math.hypot(e.x-t.x,e.z-t.z)}get range(){return Math.hypot(this.distance,this.heroActor.position.y-this.foeLift)}get foeLift(){let e=this.foeActor;return e.position.y+(e.pose.py>2?e.pose.py:0)}get alarm(){return this.rounds.nearest(`hero`,this.marks.hero,e=>e!==`slug`&&e!==`pellet`)?.left??1/0}get inbound(){return this.rounds.nearest(`hero`,this.marks.hero,e=>e!==`slug`&&e!==`pellet`&&e!==`bolt`)}get aiming(){return this.shotIn<1/0}get unsettled(){return this.late.length>0||this.rack.queued>0||this.rounds.live.some(e=>e.from===`hero`)}settle(){this.late.length=0,this.rack.queued=0,this.rounds.recall(`hero`)}get heroShaken(){return this.shaken&&this.hero.mode===`reel`}readiness(e){if(e!==`blade`)return this.rack.ready(e);let{heat:t}=this.hero;return t<=0||this.foe.mode===`stagger`?1:1-Math.min(t/(Oh.flash*Yd[this.tune.kit.edge].rest),1)}between([e,t]){return e+this.random()*(t-e)}get foeAlive(){return this.foe.mode!==`away`&&this.foe.mode!==`fall`&&this.foe.mode!==`gone`}get engaged(){return this.locked&&this.foeAlive&&this.foe.mode!==`drop`}get foeInReach(){return this.foeAlive&&this.foe.mode!==`drop`&&this.foe.mode!==`slip`}get counterLeft(){return this.counter}get flashing(){return this.hero.mode===`attack`&&this.strike===`flash`}get heroCuts(){return og(this.heroT,this.attack?.hit)}get answered(){let{mode:e,move:t}=this.foe;return e===`slip`||e===`attack`&&t===this.spec.slip?.then}get foeCuts(){return og(this.foeT,this.blow?.hit)}get blow(){return this.foeAttack?.blows[this.blowAt]}get foePiercing(){return this.foeAttack?.blows.some(e=>e.through)===!0&&this.foeT<this.foeAttack.blows.at(-1).hit[1]+.5}get incoming(){let{blow:e}=this;if(!e||this.foe.mode!==`attack`||this.foeHit||this.foeT>e.hit[1])return null;let t=e.hit[0];if(e.body){let[n,r,i]=e.lunge,a=Math.max(this.foeT,n);t=Math.max(t,a+Math.max(this.distance-jh,0)/(i/(r-n)))}return{nth:this.blowAt,left:t-this.foeT}}get foeOpen(){let e=this.foeAttack?.blows.at(-1);return this.foe.mode===`attack`&&e!==void 0&&this.foeT>e.hit[0]+Qh}get heroAttackTime(){return this.hero.mode===`attack`?this.heroT:-1}play(e,t,n){let r=this.advance(e,t),i=Math.ceil(r/_h-1e-6),a=0;for(let e=0;e<i&&(this.step(t,r/i),a+=r/i,!n(r/i));e++);return a}advance(e,t){this.clock+=e,t.slash&&(this.slashAt=this.clock),t.dash&&(this.dashAt=this.clock),t.pod&&(this.podAt=this.clock),t.cannon&&!this.aiming&&(this.cannonAt=this.clock),t.rise&&!this.rising&&(this.riseAt=this.clock),t.fire&&!this.firing&&(this.fireAt=this.clock),this.rising=t.rise,this.firing=t.fire,t.mend&&this.repair(),this.assaultHeld=t.assault?this.assaultHeld+e:0,this.rushed&&=t.assault,t.charge&&!this.holding&&(this.chargeAt=this.clock),this.holding=t.charge,this.slowLeft>0&&(this.slowLeft-=e,this.slowLeft<=0&&(this.slow=1));let n=e;if(this.freeze>0){let e=Math.min(this.freeze,n);this.freeze-=e,n-=e}return n*this.slow}letGo(){this.slashAt=this.dashAt=this.chargeAt=this.podAt=this.cannonAt=this.riseAt=this.fireAt=-9,this.holding=this.rising=this.firing=!1,this.assaultHeld=0,this.rushed=!1,this.hero.mode===`coil`&&this.go(`free`)}stop(e){this.freeze=Math.max(this.freeze,e)}slowdown(e,t){this.slow=e,this.slowLeft=t}step(e,t){this.time+=t,this.heroActor.weaponPoint(mp.base,this.prevBase),this.heroActor.weaponPoint(mp.tip,this.prevTip),this.moveHero(t,e),this.moveFoe(t),this.separate(),this.sight(t,e),this.heroActor.update(t),this.foeActor.update(t),this.heroActor.weaponPoint(mp.base,this.base),this.heroActor.weaponPoint(mp.tip,this.tip),this.shoot(t,e),this.shootBack(t),this.fly(t),this.heroBlade(),this.foeMaul(),this.lateCuts()}toFoe(){let e=this.heroActor.position,t=this.foeActor.position;return Math.atan2(t.x-e.x,t.z-e.z)}wants(e){return this.clock-e<Lh}moveHero(e,t){let{hero:n,heroActor:r,energy:i}=this;r.pace=n.mode===`attack`&&this.strike!==`flash`?this.tune.haste:1,this.heroT+=e*r.pace,this.dashCool-=e,this.counter=Math.max(0,this.counter-e),n.heat=Math.max(0,n.heat-e),this.strainWait-=e,this.strainWait<=0&&(n.strain=Math.max(0,n.strain-Yh.rate*e)),i.rest(e,!r.flying);let a=new R(t.mx,0,t.mz);a.lengthSq()>1&&a.normalize();let o=a.lengthSq()>.02;this.slide.multiplyScalar(Math.exp(-5.5*e));let s=n.mode!==`dash`&&n.mode!==`attack`&&n.mode!==`reel`&&n.mode!==`down`||n.mode===`attack`&&(this.strike===`flash`?this.heroT>=Bh:this.landed||this.heroT<.1||this.answered);this.dashCool<=0&&(this.spare=this.has(`twice`));let c=this.spare&&(s||n.mode===`dash`&&this.heroT>=zh);switch(this.wants(this.dashAt)&&(this.dashCool<=0?s:c)&&(this.dashAt=-9,this.slashAt<this.clock&&(this.slashAt=-9),this.chargeAt<this.clock&&(this.chargeAt=-9),this.spend(ph.dash)?(this.dashCool>0&&(this.spare=!1,this.emit({type:`trait`,trait:`twice`})),this.wakeUntil=this.time+eg.wakeFor,this.dashDir.copy(o?a:new R(Math.sin(r.yaw),0,Math.cos(r.yaw))).normalize(),this.dashCool=Rh*this.tune.cool,this.dashFrom.copy(r.position),this.go(`dash`),this.emit({type:`dash`,dir:this.dashDir.clone()})):this.emit({type:`dry`})),this.wield(e,t),n.mode){case`free`:{if(t.assault&&!this.rushed&&this.assaultHeld>=Uh.hold&&this.spend(ph.spool)){this.rushed=!0,this.go(`spool`),this.emit({type:`spool`});break}let n=Math.hypot(r.velocity.x,r.velocity.z),i=!r.flying&&!o&&n>(this.skidding?9:Sh);i&&!this.skidding&&this.emit({type:`skid`,speed:n}),this.skidding=i,this.steer(a,(r.flying?yh:vh)*this.tune.boost,o?r.flying?4:5:r.flying?2.4:i?4.6:8,e);let s=this.locked&&this.foeAlive?this.toFoe():o?Math.atan2(a.x,a.z):r.yaw;this.turn(r,s,o?6:7,e),this.climb(e,t.rise,o),this.lean(o,t.rise),r.settle=r.flying?9:i?15:9;break}case`dash`:{let n=this.heroT/Ph,i=G(98,44,Math.min(n,1)**.6),a=this.lifting(e,t.rise);a&&!r.flying?this.hop():r.velocity.y=a?this.ascent*Ih:0,a&&this.burn(ph.rise*Jd[this.tune.kit.legs].drain*Ih,e),r.velocity.x=this.dashDir.x*i,r.velocity.z=this.dashDir.z*i,this.locked&&this.foeAlive&&this.turn(r,this.toFoe(),12,e),this.lean(!0,!1),r.settle=22,n>=1&&this.go(`free`);break}case`spool`:if(this.steer(a,16,7,e),r.velocity.y=G(r.velocity.y,r.position.y<1?9:3,K(9,e)),this.foeAlive&&this.turn(r,this.toFoe(),12,e),Object.assign(r.target,Fp),r.settle=20,this.heroT<Uh.spool)break;this.go(`assault`),this.toward(this.dashDir),this.locked&&this.foeAlive||this.dashDir.set(Math.sin(r.yaw),0,Math.cos(r.yaw)),this.emit({type:`assault`,dir:this.dashDir.clone()});break;case`assault`:this.rush(e,t,a);break;case`chase`:if(this.gripping){this.wind();break}this.toward(this.dashDir),r.velocity.copy(this.dashDir).multiplyScalar(Wh.speed),this.turn(r,this.toFoe(),20,e),Object.assign(r.target,Ip,{hx:40,nx:-36,gx:-3.6,gy:-2.2,gz:-1.6,az:-154,el:-26}),r.settle=24,(this.distance<13.2&&Math.abs(this.foeLift-r.position.y)<4||this.heroT>Wh.seconds||!this.foeAlive)&&this.begin(this.next);break;case`kick`:this.brake(r,5,e),r.velocity.y=G(r.velocity.y,0,K(5,e)),this.foeAlive&&this.turn(r,this.toFoe(),12,e),this.heroT>Rp.duration-.16&&this.go(`free`);break;case`coil`:this.steer(a,r.flying?14:6,7,e),r.velocity.y=r.flying?G(r.velocity.y,-3,K(6,e)):0,this.foeAlive&&this.turn(r,this.toFoe(),9,e),Object.assign(r.target,Up),r.flying&&Object.assign(r.target,{lz:-2.4,ly:1.2,lp:30,rz:.8,ry:2.4,rp:24}),r.settle=13;break;case`brace`:{let{cannon:t}=this.rack;this.steer(a,0,7,e),r.velocity.y=r.flying?G(r.velocity.y,0,K(9,e)):0,this.foeAlive&&this.turn(r,this.toFoe(),14,e),Object.assign(r.target,Lp),r.flying&&Object.assign(r.target,{py:-.4,hx:2,lx:1.7,ly:1.4,lz:1.8,lp:10,rx:-1.8,ry:2.4,rz:-2.4,rp:40,wo:1,bo:.8,air:1}),r.settle=18,this.heroT>=t.brace&&this.go(`free`);break}case`attack`:this.runAttack(e,a,o);break;case`reel`:r.velocity.set(this.slide.x,this.sinking(e),this.slide.z),this.heroT>(this.shaken?zp:Gp).duration-.18&&(this.shaken=!1,this.go(`free`));break;case`down`:this.brake(r,6,e),r.velocity.y=this.sinking(e)}this.level(e),this.lift(r,e,`hero`),this.drift(r,e)}wield(e,t){let{hero:n}=this,r=n.mode===`free`||n.mode===`assault`||n.mode===`spool`||n.mode===`dash`&&this.heroT>.16||n.mode===`kick`&&this.heroT>.2;if(this.counter>0&&this.wants(this.chargeAt)&&(r||n.mode===`dash`))return this.begin(`flash`);if(r&&this.wants(this.slashAt)){if(this.edged)return this.draw(0);this.slashAt=-9,this.emit({type:`click`,mount:`blade`})}if(!((r||rg.has(n.mode))&&this.wants(this.cannonAt)&&(this.cannonAt=-9,this.engaged&&this.rack.ready(`cannon`)===1?(r&&this.go(`brace`),this.shotIn=this.rack.cannon.aim,this.emit({type:`brace`})):this.emit({type:`click`,mount:`cannon`}),r))){if(n.mode===`free`&&t.charge&&this.edged)this.wind(),n.charge=+(this.counter>0);else if(n.mode===`coil`){if(n.charge=Math.min(1,n.charge+e/(Th*this.tune.charge)),n.charge>=1&&!n.ready&&(n.ready=!0,this.emit({type:`charged`})),t.charge)return;n.ready?this.begin(`flash`):this.draw(0)}}}wind(){this.go(`coil`),this.hero.charge=0,this.hero.ready=!1,this.emit({type:`charging`})}get gripping(){let e=this.clock-this.chargeAt;return this.holding&&e>=Eh&&e<Dh}repair(){let{hero:e}=this;e.kits<=0||e.hp>=e.max||e.mode===`down`||(e.kits--,e.hp=Math.min(e.max,e.hp+e.max*Xh.share),this.emit({type:`mend`}))}climb(e,t,n){let r=this.heroActor,i=r.velocity;if(!this.lifting(e,t)){if(!r.flying)i.y=0;else{let t=-(n?mh.glide:mh.sink);i.y=i.y>t?Math.max(t,i.y-mh.gravity*e):Math.min(t,i.y+mh.lift*e)}return}r.flying||this.hop(),this.burn(ph.rise*Jd[this.tune.kit.legs].drain,e);let a=this.ascent;i.y=i.y<a?Math.min(a,i.y+mh.lift*e):Math.max(a,i.y-mh.lift*e)}lifting(e,t){return this.wants(this.riseAt)&&!this.energy.dry&&(this.riseAt=-9,this.leapLeft=mh.least),this.leapLeft-=e,(t||this.leapLeft>0)&&!this.energy.dry}hop(){this.heroActor.velocity.y=mh.leap*Jd[this.tune.kit.legs].climb,this.emit({type:`leap`,who:`hero`})}get ascent(){return mh.ascend*Jd[this.tune.kit.legs].climb*(1-iu((this.heroActor.position.y-mh.ceiling+10)/10))}sinking(e){let t=this.heroActor;return t.flying?Math.max(-46,t.velocity.y-mh.gravity*e):0}burn(e,t){this.spend(e*t)}spend(e){return this.energy.spend(e)?(this.energy.dry&&this.emit({type:`dry`}),!0):!1}rush(e,t,n){let r=this.heroActor,i=this.locked&&this.foeAlive,a=i?this.toward(new R):new R(n.x,t.rise?.5:0,n.z);a.lengthSq()<.02&&a.copy(this.dashDir).setY(0);let o=n.x*a.x+n.z*a.z;if(i){let e=n.x*Math.cos(this.toFoe())-n.z*Math.sin(this.toFoe());a.x+=Math.cos(this.toFoe())*e*.62,a.z-=Math.sin(this.toFoe())*e*.62,t.rise&&(a.y+=.4)}this.dashDir.lerp(a.normalize(),K(Uh.turn,e)).normalize();let s=Uh.speed*this.tune.boost;r.velocity.copy(this.dashDir).multiplyScalar(G(s*.62,s,Math.min(this.heroT/.16,1))),r.position.y<2.2&&(r.velocity.y=Math.max(r.velocity.y,(2.2-r.position.y)*8)),i?this.turn(r,this.toFoe(),14,e):this.turn(r,Math.atan2(this.dashDir.x,this.dashDir.z),10,e),this.burn(ph.assault,e),Object.assign(r.target,Ip);let c=(r.velocity.x*Math.cos(r.yaw)-r.velocity.z*Math.sin(r.yaw))/s;if(r.target.hz=-c*30,r.settle=15,this.foeInReach&&this.distance<Uh.kick&&Math.abs(r.position.y-this.foeLift)<10)return this.boot();(!t.assault||this.energy.dry||o<-.5)&&this.go(`free`)}boot(){let e=this.heroActor,t=this.dashDir.clone(),n=this.foeActor.heart(new R).addScaledVector(t,-3.6*.8);this.go(`kick`),e.play(Rp),e.velocity.set(-t.x*20,9,-t.z*20),this.emit({type:`kick`,at:n,dir:t}),this.stop(.11),this.slowdown(wh.slow,.11+wh.seconds);let r=t.clone().setY(0).normalize();this.foeSlide.addScaledVector(r,24),this.foeActor.rig.jolt(-300,0,0,7),this.wound({damage:62*this.tune.attack,impact:24*this.tune.crush,at:n,dir:t,push:r,clean:!1})}lift(e,t,n){let r=e.position;if(r.y+=e.velocity.y*t,r.y>.05||e.velocity.y>0){e.flying=!0;return}if(r.y=0,!e.flying)return;e.flying=!1;let i=-e.velocity.y;e.velocity.y=0,i<=4||(e.rig.jolt(i*3.2,0,0,i*.42),this.emit({type:`touch`,who:n,speed:i}))}level(e){let t=this.heroActor,n=this.locked&&this.foeAlive?Math.atan2(this.foeLift-t.position.y,Math.max(this.distance,8)):0,{mode:r}=this.hero,i=r===`attack`||r===`chase`||r===`assault`||r===`coil`?.85:.4,a=t.flying?-W(n,-.8,.8)*i:0;t.pitch=G(t.pitch,a,K(9,e)),t.rig.gaze=G(t.rig.gaze,W(n+t.pitch,-.6,.7)/ru,K(8,e))}go(e){this.hero.mode=e,this.heroT=0,this.skidding=!1,this.attack=null,e!==`coil`&&(this.hero.charge=0,this.hero.ready=!1),e!==`attack`&&e!==`reel`&&e!==`kick`&&e!==`down`&&this.heroActor.stop(),e!==`chase`&&e!==`attack`&&(this.surging=this.ramming=!1),(e===`dash`||e===`reel`||e===`down`)&&(this.shotIn=1/0)}draw(e){this.slashAt=-9,this.surging=this.hero.mode===`assault`;let t=Hp[e].lunge[2]*2.4+Mh;if(!(this.foeInReach&&this.range<Wh.reach&&(this.distance>t||Math.abs(this.foeLift-this.heroActor.position.y)>5))||!this.spend(ph.chase))return this.begin(e);this.next=e,this.go(`chase`),this.emit({type:`chase`,dir:this.toward(new R)})}toward(e){let t=this.heroActor.position,n=this.foeActor.position;return e.set(n.x-t.x,this.foeLift-t.y,n.z-t.z).normalize()}begin(e){let t=e===`flash`?Wp:Hp[e];this.ramming=this.has(`ram`)&&this.surging,this.startled=e===`flash`,this.startled&&this.startle(),this.go(`attack`),this.attack=t,this.strike=t.clip.name,this.hero.combo=e===`flash`?0:e,this.landed=!1,this.swung=!1;let[n,r,i]=t.lunge,a=this.foeAlive?this.distance-Mh-.6:i;this.lunge=e===`flash`?W(this.distance+13,i,Vh)/(r-n):W(a,0,i*2.4)/(r-n);let o=this.foeAlive?this.foeLift-this.heroActor.position.y:0;this.lungeY=e===`flash`&&this.distance<Vh?W(o,-mh.ceiling,Hh)/(r-n):0,(this.strike===`crash`||this.strike===`flash`)&&(this.hero.heat=t.chain+Oh[this.strike]*Yd[this.tune.kit.edge].rest),this.heroActor.play(t.clip),e===`flash`&&(this.counter=0,this.chargeAt=-9,this.emit({type:`release`}))}runAttack(e,t,n){let r=this.attack,i=this.heroActor,a=this.heroT,[o,s]=r.lunge;if(!this.startled&&this.gripping)return this.wind();!this.startled&&(a>=Eh||!this.holding)&&(this.startled=!0,this.startle()),a<o+.04&&this.foeAlive?this.turn(i,this.toFoe(),20,e):a<o&&n&&this.turn(i,Math.atan2(t.x,t.z),14,e);let c=0;if(a>=o&&a<s&&(c=this.lunge*i.pace,this.strike!==`flash`&&this.foeAlive&&this.distance<7.5&&(c=0)),c>0?i.velocity.set(Math.sin(i.yaw)*c,i.velocity.y,Math.cos(i.yaw)*c):this.brake(i,xh,e),this.strike===`flash`?i.velocity.y=c>0?this.lungeY:0:i.velocity.y=this.foeInReach&&a<r.hit[1]?W((this.foeLift-i.position.y)*11,-78,60):0,!this.swung&&a>=r.hit[0]-(this.strike===`flash`?.03:$h)&&(this.swung=!0,this.emit({type:`swing`,who:`hero`,move:this.strike}),this.strike===`flash`&&this.foeInReach&&this.flashReaches&&this.passThrough()),a>=r.chain){let e=this.strike===`flash`?0:(this.hero.combo+1)%Hp.length;if(this.wants(this.slashAt)&&(e>0||this.edged))return this.draw(e);(n||a>=r.clip.duration)&&this.go(`free`)}}get flashReaches(){let e=this.foeLift-this.heroActor.position.y,t=this.lungeY*Math.max(this.attack.lunge[1]-this.heroT,0);return this.distance<50&&Math.abs(e-t)<12}get edged(){return this.hero.heat<=0||this.foe.mode===`stagger`}brake(e,t,n){let r=Math.exp(-t*n);e.velocity.x*=r,e.velocity.z*=r}passThrough(){let e=this.foeActor.heart(new R),t=new R(Math.sin(this.heroActor.yaw),0,Math.cos(this.heroActor.yaw));this.late.push({at:this.time+.44,move:`flash`,scale:this.surge(),dir:t,normal:new R(t.z*.16,1,-t.x*.16).normalize()});let n=this.heroActor.position.clone().addScaledVector(t,this.lunge*(this.attack.lunge[1]-this.heroT+1/xh)),r=n.y+this.lungeY*(this.attack.lunge[1]-this.heroT);n.setY(0).clampLength(0,100).setY(Math.max(r,0)),this.emit({type:`graze`,at:e.clone(),dir:t.clone(),end:n})}lateCuts(){if(!this.late.some(e=>this.time>=e.at))return;let e=this.late.filter(e=>this.time>=e.at);this.late=this.late.filter(e=>this.time<e.at);for(let t of e){if(!this.foeAlive)return;t.move===`crash`&&this.emit({type:`trait`,trait:`echo`}),this.damageFoe(t.move,this.foeActor.heart(new R),t.dir,t.normal,t.scale)}}steer(e,t,n,r){let i=this.heroActor.velocity,a=K(n,r),o=this.toFoe(),s=this.locked&&this.foeAlive?Ch*this.distance:1/0,c=(e,t)=>{let n=e*Math.cos(o)-t*Math.sin(o);return n-W(n,-s,s)},l=e.x*t,u=e.z*t,d=c(l,u);i.x=G(i.x,l-Math.cos(o)*d+this.slide.x,a),i.z=G(i.z,u+Math.sin(o)*d+this.slide.z,a);let f=c(i.x-this.slide.x,i.z-this.slide.z)*K(16,r);i.x-=Math.cos(o)*f,i.z+=Math.sin(o)*f}turn(e,t,n,r){e.yaw=au(e.yaw+au(t-e.yaw)*K(n,r))}lean(e,t){let n=this.heroActor,r=Math.hypot(n.velocity.x,n.velocity.z),i=!n.flying&&e&&r>bh,a=n.flying?t&&r<30?Np:e?Mp:Pp:i?jp:this.skidding?Bp:xp;if(Object.assign(n.target,a),r<1.5)return;let o=Math.cos(n.yaw),s=Math.sin(n.yaw),c=(n.velocity.x*s+n.velocity.z*o)/r,l=(n.velocity.x*o-n.velocity.z*s)/r,u=n.target;if(n.flying){let e=Math.min(r/yh,1.2);u.hx=G(a.hx*.3,a.hx,c*.5+.5)-(c<0?14*e:0),u.hz=-l*24*e,u.wz=-l*7*e,u.nz=l*18*e,u.lx-=l*1.9*e,u.rx-=l*1.9*e,c<0&&(u.lz-=c*3.2*e,u.rz-=c*3.2*e,u.lp*=.5,u.rp*=.6),t&&(u.bo=1);return}if(i){u.hx=G(6,jp.hx,c*.5+.5)-(c<0?16:0),u.hz=-l*20,u.wz=-l*7,u.nz=l*16,u.lx+=l*1.4,u.rx+=l*1.4,u.lz*=c*.5+.5,u.rz*=c*.5+.5;return}if(this.skidding){u.hx=G(18,-15,c*.5+.5),u.hz=l*17,u.wz=l*6,u.nz=-l*12,u.lx+=l*1.3,u.rx+=l*1.3,u.lz+=c*1.5,u.rz+=c*.9;return}let d=Math.min(r/14,1);for(let e of Object.keys(Vp))u[e]=G(xp[e],Vp[e],d*Math.max(c,.25));u.hx=G(xp.hx,15*c,d),u.hz=-l*9*d,u.nz=l*7*d}sight(e,t){let{rig:n}=this.heroActor,r=this.locked&&this.foeAlive&&ng.has(this.hero.mode);this.aimLeft=r&&(t.fire||this.wants(this.fireAt))?.5:this.aimLeft-e;let i=r&&this.aimLeft>0;if(n.sight.on=G(n.sight.on,+!!i,K(i?28:9,e)),n.sight.on<.01)return;let a=this.foeActor.heart(new R).sub(this.heroActor.heart(new R));n.sight.dir.copy(this.heroActor.inward(a))}lead(e,t){let n=this.foeActor.heart(new R),r=n.distanceTo(e)/t;return n.addScaledVector(this.foeActor.velocity,r).addScaledVector(this.foeSlide,r).sub(e).normalize()}shoot(e,t){let{rack:n,heroActor:r,hero:i}=this;n.tick(e,e=>this.emit({type:`loaded`,mount:e}));let a=this.engaged;this.wants(this.podAt)&&i.mode!==`down`&&i.mode!==`reel`&&(this.podAt=-9,a&&n.loose()||this.emit({type:`click`,mount:`pod`}));let o=this.wants(this.fireAt);if((t.fire||o)&&a&&ng.has(i.mode)&&(n.reloading?(o&&this.emit({type:`click`,mount:`gun`}),this.fireAt=-9):r.rig.sight.on>.35&&n.pull()&&(this.fireAt=-9,this.fireGun())),!a)this.shotIn=1/0;else{for(let e=n.shed();e!==null;e=n.shed())this.loosen(e);this.shotIn-=e,this.shotIn>0||(this.shotIn=1/0,n.spendCannon(),this.fireCannon())}}fireGun(){let{gun:e}=this.rack,{power:t}=this.tune.kit.gun,n=this.heroActor,r=n.spot(`foreL`,qp,new R),i=this.lead(r,e.round.speed),a=this.tune.crush*(this.hero.mode===`assault`?Gh:1);for(let n=0;n<e.pellets;n++)this.rounds.launch(`hero`,e.round,r,this.scatter(i,e.spread),t,a);n.rig.recoil(e.pellets>1?210:e.round.kind===`bolt`?95:62),this.emit({type:`shot`,who:`hero`,kind:e.round.kind,at:r,dir:i,nth:this.rack.left,mount:`gun`})}loosen(e){let{pod:t}=this.rack,n=this.heroActor,r=n.spot(`chest`,Qp(t.count,e),new R),i=t.count>1?e/(t.count-1)*2-1:0,a=n.outward(new R(.25+i*.6,1,-.1-Math.abs(i)*.25)).normalize();this.rounds.launch(`hero`,t.round,r,this.scatter(a,.08),this.tune.kit.pod.power,this.tune.crush),this.emit({type:`shot`,who:`hero`,kind:t.round.kind,at:r,dir:a,nth:e,mount:`pod`})}fireCannon(){let{cannon:e}=this.rack,t=this.heroActor,n=t.spot(`chest`,$p.axis,new R),r=this.lead(n,e.round.speed);n.addScaledVector(r,$p.reach),this.rounds.launch(`hero`,e.round,n,r,this.tune.kit.cannon.power,this.tune.crush),rg.has(this.hero.mode)||(this.slide.set(-r.x,0,-r.z).normalize().multiplyScalar(e.kick),t.velocity.x+=this.slide.x,t.velocity.z+=this.slide.z),t.rig.jolt(-170,-120,40,2),this.emit({type:`shot`,who:`hero`,kind:e.round.kind,at:n,dir:r,nth:0,mount:`cannon`})}scatter(e,t){let n=()=>(this.random()+this.random()-1)*t*1.4;return new R(e.x+n(),e.y+n(),e.z+n()).normalize()}fly(e){let{hero:t,foe:n}=this.marks,r=this.heroActor;t.at.copy(r.position),t.v.copy(r.velocity),t.girth=kh,n.at.copy(this.foeActor.position).setY(this.foeLift),n.v.copy(this.foeActor.velocity),n.girth=Ah;let i=this.hero.mode===`down`||this.hero.mode===`dash`&&this.heroT<Fh||this.flashing&&this.heroT<Bh;this.rounds.step(e,{hero:i?null:t,foe:this.foeAlive&&this.foe.mode!==`drop`?n:null},this.report);for(let e of this.rounds.rings){if(e.passed)continue;let t=Math.hypot(r.position.x-e.at.x,r.position.z-e.at.z);if(e.r>t+3)e.passed=!0;else if(!i&&Math.abs(e.r-t)<2.4&&r.position.y<e.high){e.passed=!0;let t=new R(r.position.x-e.at.x,0,r.position.z-e.at.z).normalize(),n=r.position.clone().setY(r.position.y+3);this.emit({type:`scour`,at:n,dir:t,damage:e.damage}),this.rattle(e.damage,e.impact,n,t)}}}pierce(e,t,n){if(!this.foeAlive)return;let{spec:r}=e,i=e.v.clone().normalize(),a=i.clone().setY(0).normalize(),o=r.damage>100,s=W(r.damage*1.5,9,260)*n,c=this.random()-.5;this.foeActor.rig.jolt(-s,c*s,c*s*.6,o?6:0),this.foeSlide.addScaledVector(a,W(r.damage*.1,0,20)*n),o&&this.stop(.07);let l=r.damage*e.power*n;this.emit({type:`bite`,who:`foe`,kind:r.kind,at:t,dir:i,damage:l,blast:r.blast??0}),this.wound({damage:l,impact:r.impact*e.force*n,at:t,dir:i,push:a,clean:!1})}drift(e,t){e.position.x+=e.velocity.x*t,e.position.z+=e.velocity.z*t;let n=Math.hypot(e.position.x,e.position.z);n>100&&(e.position.x*=100/n,e.position.z*=100/n)}separate(){if(this.foe.mode===`away`||this.foe.mode===`gone`||this.flashing||Math.abs(this.heroActor.position.y-this.foeLift)>Nh||this.blow?.through)return;let e=this.heroActor.position,t=this.foeActor.position,n=Math.max(this.distance,.01),r=this.foe.mode===`fall`?9.4:this.hero.mode===`dash`?4:6.8;if(n>=r)return;let i=(r-n)/n;e.x+=(e.x-t.x)*i,e.z+=(e.z-t.z)*i}heroBlade(){let e=this.attack;if(!e||this.strike===`flash`)return;let[t,n]=e.hit;if(this.heroT<t||this.heroT>n+_h||(this.strike===`crash`&&this.tip.y<.8&&this.prevTip.y>=.8&&this.emit({type:`plow`,at:new R(this.tip.x,0,this.tip.z),power:e.power*(this.has(`quake`)?eg.quake:1)}),this.landed||!this.foeInReach))return;let r=this.foeActor.position,i=this.foeLift,a=sg(this.base,this.tip,r.x,r.z,i+1,i+18);if(a.gap>4.2)return;this.landed=!0;let o=this.tip.clone().sub(this.prevTip).normalize(),s=new R(this.heroActor.position.x-r.x,0,this.heroActor.position.z-r.z).normalize(),c=new R(r.x,W(a.point.y,i+4,i+14),r.z).addScaledVector(s,Ah*.75),l=this.tip.clone().sub(this.base).normalize(),u=new R().crossVectors(l,o).normalize();this.damageFoe(this.strike,c,o,u,this.surge()),this.strike===`crash`&&this.has(`echo`)&&this.foeAlive&&this.late.push({at:this.time+eg.echoDelay,move:`crash`,scale:eg.echo,dir:o.clone(),normal:new R(-u.x,u.y,-u.z)})}surge(){let e=1;return this.surging&&(this.surging=!1,e*=Gh),this.ramming&&(this.ramming=!1,e*=eg.ram,this.emit({type:`trait`,trait:`ram`})),this.has(`wake`)&&this.time<this.wakeUntil&&(this.wakeUntil=-9,e*=eg.wake,this.emit({type:`trait`,trait:`wake`})),e}damageFoe(e,t,n,r,i){let{foe:a,foeActor:o,tune:s}=this,c=e===`crash`||e===`flash`,l=tg[e][1]*i*s.crush*Yd[s.kit.edge].crush*(e===`crash`&&i>=1&&this.has(`quake`)?eg.quake:1);this.hero.hits++;let u=new R(o.position.x-this.heroActor.position.x,0,o.position.z-this.heroActor.position.z).normalize();e===`flash`&&u.copy(n),this.foeSlide.addScaledVector(u,c?26:9);let d=n.x*Math.cos(o.yaw)-n.z*Math.sin(o.yaw),f=c?1.9:1;o.rig.jolt((-150-n.y*90)*f*(e===`crash`?-1.2:1),d*260*f,-d*190*f,c?9:2);let p={rise:.065,sweep:.08,crash:.135,flash:.2}[e];this.stop(p),this.slowLeft<p+wh.seconds&&this.slowdown(wh.slow,p+wh.seconds),this.emit({type:`hit`,move:e,at:t,dir:n,normal:r,power:tg[e][0]/100,heavy:c});let m=e===`flash`,h=a.mode===`attack`;this.wound({damage:tg[e][0]*i*(m?s.output:s.attack),impact:m||!a.reads?l:0,at:t,dir:n,push:u,clean:m}),m&&h&&a.mode===`attack`&&this.topple()}wound({damage:e,impact:t,at:n,dir:r,push:i,clean:a}){let{foe:o,foeActor:s}=this,c=o.mode===`stagger`;o.hp=Math.max(0,o.hp-e*(c?qh*this.tune.punish:1)),!c&&o.mode!==`ignite`&&t>0&&(o.poise-=t,this.guardWait=Jh.wait);let{plates:l}=this.spec;for(;this.plates<l.length&&o.hp/o.max<l[this.plates].below;){let e=r.clone().addScaledVector(i,.7).normalize();this.emit({type:`break`,bones:l[this.plates].bones,dir:e}),this.emit({type:`spoil`,order:this.plates,clean:a,at:n.clone(),dir:e.clone()}),this.plates++}o.hp<=0?(o.mode=`fall`,this.foeT=0,this.foeAttack=null,o.move=null,this.salvos.length=0,s.play(this.spec.fall),this.slowdown(.22,.9),this.emit({type:`fall`,who:`foe`}),this.emit({type:`spoil`,order:l.length,clean:a,at:n.clone(),dir:i.clone()})):o.poise<=0&&!c&&o.mode!==`ignite`&&this.topple()}topple(){let{foe:e}=this,[,t,n]=this.spec.guard;e.guard=Math.min(e.guard+t*this.threat.guard,n*this.threat.guard),e.poise=e.guard,e.mode=`stagger`,e.reads=!1,this.foeT=0,this.foeAttack=null,e.move=null,this.salvos.length=0,this.foeActor.play(this.spec.stagger),this.emit({type:`stagger`})}get roam(){return this.foe.raged&&this.spec.wild||this.spec.roam}get stance(){let{roam:e}=this;return e.how===`glide`?e.pose:this.spec.stand}torn(e){return this.spec.plates.slice(0,this.plates).some(t=>t.bones.includes(e))}armed(e){let{blows:t,volleys:n,pulses:r}=this.spec.attacks[e];return t.length>0||r!==void 0||!n||n.some(e=>e.from.some(e=>!this.torn(e.bone)))}moveFoe(e){let{foe:t,foeActor:n}=this;this.foeT+=e,this.slipCool-=e,this.guardWait-=e,this.guardWait<=0&&t.mode!==`stagger`&&(t.poise=Math.min(t.guard,t.poise+t.guard*Jh.rate*e)),this.foeSlide.multiplyScalar(Math.exp(-5*e));let r=this.heroActor.position,i=Math.atan2(r.x-n.position.x,r.z-n.position.z);switch(t.mode){case`away`:case`gone`:return;case`drop`:{let{quakes:r}=this.spec.entry,i=r?130:Math.max(n.position.y*2.3,7);if(n.velocity.set(0,-i,0),n.flying=!0,n.position.y=Math.max(0,n.position.y-i*e),n.position.y>0)return;n.velocity.set(0,0,0),n.flying=!1,r&&(n.pose.air=0,n.rig.jolt(260,0,0,34),this.stop(.09)),Object.assign(n.target,this.stance),t.mode=`stalk`,this.foeT=0,this.foeCool=1.5,this.emit({type:`land`,at:n.position.clone(),quakes:r});return}case`stalk`:this.stalk(e,i),this.soar(e,26);break;case`slip`:{let{seconds:t,speed:r,then:a}=this.spec.slip;n.velocity.x=this.slipDir.x*r*(1-.6*Math.min(this.foeT/t,1)),n.velocity.z=this.slipDir.z*r*(1-.6*Math.min(this.foeT/t,1)),this.turn(n,i,14,e),this.hover(1),this.soar(e,40),this.foeT>=t&&this.assail(a);break}case`ignite`:this.brake(n,6,e),this.soar(e,0),this.foeT>this.spec.ignite.clip.duration-.25&&this.calm(.2);break;case`attack`:this.press(e,i);break;case`stagger`:this.brake(n,6,e),this.drop(e,40),this.foeT>this.spec.stagger.duration-.2&&this.calm(.25);break;case`fall`:if(this.brake(n,6,e),this.drop(e,70),this.foeT>2.1){t.mode=`gone`,this.locked=!1,this.slowdown(.3,.7),this.stop(.12),this.emit({type:`explode`,at:n.heart(new R)});return}}n.position.addScaledVector(this.foeSlide,e),this.lift(n,e,`foe`),this.drift(n,e)}drop(e,t){let n=this.foeActor;n.velocity.y=n.flying?Math.max(-44,n.velocity.y-t*e):0}soar(e,t){let n=this.foeActor,{roam:r}=this;if(t===0){n.velocity.y=0;return}if(r.how!==`glide`||!r.soars)return this.drop(e,70);let i=this.heroActor.position.y,a=this.hero.mode===`down`||i<5?0:Math.min(i-1.5,46);n.velocity.y=G(n.velocity.y,W((a-n.position.y)*6,-t*1.2,t),K(12,e)),!n.flying&&n.velocity.y<.5&&(n.velocity.y=0)}press(e,t){let{foe:n,foeActor:r}=this,i=this.foeAttack,a=this.foeT;this.blow&&a>this.blow.hit[1]+_h*2&&this.blowAt<i.blows.length-1&&(this.blowAt++,this.foeHit=this.foeSlam=this.foeTold=this.foeSwung=this.foeSurged=!1);let{blow:o}=this,s=o?.aim??i.aim;s&&a>=s[0]&&a<s[1]&&this.turn(r,t,o?.turn??5,e);let c=o?.tell??i.tell??1/0;!this.foeTold&&a>=c&&(this.foeTold=!0,this.emit({type:`tell`,move:n.move}));let l=i.pulses?.[this.pulseAt];l&&a>=l.at&&(this.pulseAt++,this.rounds.ring(r.position,l.speed,l.most,5.5,l.damage*this.threat.damage,30),this.emit({type:`ring`,at:r.position.clone()}));let u=0;if(o){!this.foeSwung&&a>=o.hit[0]-$h&&(this.foeSwung=!0,this.emit({type:`swing`,who:`foe`,move:n.move}));let[t,i,s]=o.lunge,c=a>=t&&a<i&&!(this.foeHit&&o.body);c&&!this.foeSurged&&(this.foeSurged=!0,this.lungeFar=W(this.distance+(o.stop===void 0?12:-o.stop),s,Math.max(o.far??0,s)),this.emit({type:`surge`,dir:new R(Math.sin(r.yaw),0,Math.cos(r.yaw)),speed:this.lungeFar/(i-t)}));let l=this.lungeFar/(i-t);u=c?o.stop===void 0?l:W((this.distance-o.stop)/Math.max(i-a,e),0,l):0,o.jump?this.bound(o.jump,a,e):this.soar(e,64)}else this.soar(e,40);u>0?(r.velocity.x=Math.sin(r.yaw)*u,r.velocity.z=Math.cos(r.yaw)*u):this.brake(r,this.spec.brake,e),a>=i.clip.duration-.25&&this.calm(this.between(this.spec.rest)/this.threat.tempo)}bound(e,t,n){let r=this.foeActor;if(t<e.from){this.jumpFrom=r.position.y,this.jumpHigh=Math.max(e.high,Math.min(this.heroActor.position.y+7,52)),r.velocity.y=0;return}if(t>=e.to){r.velocity.y=r.flying?-60:0;return}let i=(t-e.from)/(e.to-e.from),a=i<.72?G(this.jumpFrom,this.jumpHigh,1-(1-i/.72)**2.4):this.jumpHigh*(1-((i-.72)/.28)**1.7);r.velocity.y=(a-r.position.y)/Math.max(n,1e-4)}stalk(e,t){let n=this.foeActor,{roam:r}=this,i=this.distance,a=this.hero.mode===`down`;if(r.how===`march`){let o=i<13,s=!a&&i>42;n.settle=5,Object.assign(n.target,this.spec.stand,o?{}:r.pose,s?{hx:24,nx:-34,lz:1.8,rz:-2.6,wo:.8,bo:.9,air:1,ly:.2,ry:.4}:{}),this.turn(n,t,2.6,e);let c=a?i<19?-8:0:this.foeT<.6||o?0:s?r.ride:r.walk,l=K(s?2.4:4,e);n.velocity.x=G(n.velocity.x,Math.sin(n.yaw)*c,l),n.velocity.z=G(n.velocity.z,Math.cos(n.yaw)*c,l)}else{this.roamLeft-=e,this.roamLeft<=0&&(this.roamLeft=1.2+this.random()*1.6,this.roamSide=this.random()<.5?-1:1),this.turn(n,t,6,e);let o=W((i-(a?24:r.keep))*1.6,-14,46),s=a?0:this.roamSide*r.speed,c=Math.sin(t),l=Math.cos(t),u=K(3.2,e);n.velocity.x=G(n.velocity.x,c*o+l*s,u),n.velocity.z=G(n.velocity.z,l*o-c*s,u),this.hover(.35)}this.foeCool-=e;let o=Math.abs(au(t-n.yaw))<.5;if(a||this.rouse(e,o),this.foeLost=this.foeCool<=0&&!o?this.foeLost+e:0,this.foeCool>0||a)return;let s=this.spec.choose({distance:i,above:this.heroActor.position.y,facing:o,lost:this.foeLost>.7,last:this.lastMove,raged:this.foe.raged,since:this.since,random:this.random,armed:e=>this.armed(e)});s&&this.assail(s)}rouse(e,t){this.spec.arms.forEach((n,r)=>{this.sideCool[r]-=e*this.threat.tempo;let[i,a]=n.range;this.sideCool[r]>0||!t||n.raged&&!this.foe.raged||this.range<i||this.range>a||n.volley.from.every(e=>this.torn(e.bone))||(this.sideCool[r]=this.between(n.cool)+n.volley.count*n.volley.gap,this.salvos.push({volley:n.volley,t:0,nth:0,side:!0,told:!1}))})}hover(e){let t=this.foeActor,n=Math.cos(t.yaw),r=Math.sin(t.yaw),i=W((t.velocity.x*n-t.velocity.z*r)/40,-1,1),a=W((t.velocity.x*r+t.velocity.z*n)/40,-1,1);Object.assign(t.target,this.stance);let o=t.target;t.settle=e>.5?16:6,o.bo=this.foe.raged?Math.max(e,.8):e,o.wo=this.foe.raged?1:o.wo,o.py+=Math.sin(this.time*2.1)*.35;let s=this.spec.entry.quakes?.6:1;o.hx+=a*26*s,o.hz=-i*34*s,o.nz+=i*14*s,o.lx+=i*-1.6,o.rx+=i*-1.6,o.lz-=a*1.6,o.rz-=a*1.6}startle(){let{slip:e}=this.spec,{foe:t,foeActor:n}=this;if(!e||t.mode!==`stalk`||this.slipCool>0||this.counter>0||this.range>e.range)return;this.slipCool=e.cool/this.threat.tempo;let r=this.toFoe(),i=this.random()<.5?-1:1;this.slipDir.set(Math.cos(r)*i+Math.sin(r)*.25,0,-Math.sin(r)*i+Math.cos(r)*.25).normalize(),t.mode=`slip`,this.foeT=0,n.stop(),this.emit({type:`slip`,dir:this.slipDir.clone(),again:t.reads}),t.reads=!0}calm(e){let{foe:t,foeActor:n}=this,{ignite:r}=this.spec;t.move=null,this.foeAttack=null,this.foeT=0,this.foeCool=e,n.stop(),Object.assign(n.target,this.stance),t.mode=`stalk`,!r||t.raged||t.hp/t.max>=r.below||(t.raged=!0,t.mode=`ignite`,this.since=99,n.play(r.clip),this.emit({type:`ignite`}))}assail(e){this.lastMove=e,this.since=e===`storm`||e===`hush`?0:this.since+1,this.foeLost=0,this.foe.mode=`attack`,this.foe.move=e,this.foeAttack=this.spec.attacks[e],this.foeT=0,this.blowAt=this.pulseAt=0,this.foeHit=this.foeSlam=this.foeTold=this.foeSwung=this.foeSurged=!1,this.salvos=this.salvos.filter(e=>!e.side||e.volley.from[0].bone!==`foreL`);for(let e of this.foeAttack.volleys??[])this.salvos.push({volley:e,t:0,nth:0,side:!1,told:!1});this.foeActor.play(this.foeAttack.clip)}shootBack(e){let{rig:t}=this.foeActor,n=!1;for(let t of this.salvos){let{volley:r}=t;for(t.t+=e,n||=r.from[0].bone===`foreL`&&!this.torn(`foreL`);t.nth<r.count&&t.t>=r.at+t.nth*r.gap;t.nth++)this.volley(r,t.nth)&&r.round.home&&!t.told&&(t.told=!0,this.emit({type:`locked`}))}this.salvos.some(e=>e.nth>=e.volley.count)&&(this.salvos=this.salvos.filter(e=>e.nth<e.volley.count)),t.sight.on=G(t.sight.on,+!!n,K(n?12:7,e)),t.sight.on>.01&&t.sight.dir.copy(this.foeActor.inward(this.heroActor.heart(new R).sub(this.foeActor.heart(new R))))}volley(e,t){let n=e.from[t%e.from.length];if(this.torn(n.bone))return!1;let r=this.foeActor,i=this.heroActor,a=r.spot(n.bone,n.at,new R),o=n.out?r.outward(new R(...n.out)).normalize():i.heart(new R).addScaledVector(i.velocity,this.range/e.round.speed*e.lead).sub(a).normalize();return e.round.kind===`crescent`&&i.position.y<3&&r.position.y<3&&o.setY(0).normalize(),this.rounds.launch(`foe`,e.round,a,this.scatter(o,e.spread),this.threat.damage),n.bone===`foreL`&&r.rig.recoil(40),this.emit({type:`shot`,who:`foe`,kind:e.round.kind,at:a,dir:o,nth:t}),!0}pelt(e,t,n){let{spec:r}=e,i=e.v.clone().normalize();this.emit({type:`bite`,who:`hero`,kind:r.kind,at:t,dir:i,damage:r.damage*e.power*n,blast:r.blast??0}),this.rattle(r.damage*e.power*n,r.impact*n,t,i.setY(0).normalize())}bleed(e){let{hero:t}=this,n=this.time<this.standUntil,r=e>=t.hp&&(n||!this.stood&&this.has(`stand`));return t.hp=r?1:Math.max(0,t.hp-e),r&&!n&&(this.stood=!0,this.standUntil=this.time+eg.standFor,this.emit({type:`trait`,trait:`stand`})),r}rattle(e,t,n,r){let{hero:i,heroActor:a}=this;if(i.mode===`down`)return;let o=this.heroShaken;this.bleed(e/this.tune.armor*(o?Yh.open:1));let s=W(t*3.4,8,190);if(a.rig.jolt(-s,(this.random()-.5)*s,0,t>30?4:0),i.hp<=0)return this.collapse(r,22);!o&&this.burden(t)&&(this.slide.copy(r).multiplyScalar(16),this.overload(),this.stop(.08),this.emit({type:`hurt`,at:n,dir:r,damage:e,blow:!1}))}burden(e){let{hero:t}=this;return this.strainWait=Yh.wait,t.strain=Math.min(Yh.most,t.strain+e/Jd[this.tune.kit.legs].firm*(t.mode===`assault`?Kh:1)),t.strain>=Yh.most&&!(t.mode===`attack`&&this.has(`steady`))}overload(){this.hero.strain=0,this.shaken=!0,this.go(`reel`),this.heroActor.play(zp),this.emit({type:`overload`})}collapse(e,t){this.slide.copy(e).multiplyScalar(t),this.go(`down`),this.rack.queued=0,this.heroActor.velocity.copy(this.slide),this.heroActor.play(Kp),this.slowdown(.3,.9),this.emit({type:`fall`,who:`hero`})}foeMaul(){let{blow:e,foeActor:t}=this;if(!e)return;let{weapon:n}=this.spec,r=this.foeT,i=t.weaponPoint(n.head,new R),a=e.slam&&!this.foeSlam&&r>=e.slam.at&&t.position.y<4?e.slam:null;if(a&&(this.foeSlam=!0,this.stop(.05),this.emit({type:`slam`,at:new R(i.x,0,i.z),radius:a.radius})),this.foeHit)return;let o=r>=e.hit[0]&&r<=e.hit[1],s=r=>a&&r.y<6&&Math.hypot(r.x-i.x,r.z-i.z)<a.radius?!0:o?(e.body||e.through)&&Math.hypot(r.x-t.position.x,r.z-t.position.z)<jh&&Math.abs(r.y-t.position.y)<Nh?!0:!e.body&&sg(t.weaponPoint(n.base,new R),t.weaponPoint(n.tip,new R),r.x,r.z,r.y,r.y+17).gap<kh+n.reach:!1;this.hero.mode===`dash`&&this.heroT<Fh?(s(this.dashFrom)||s(this.heroActor.position))&&this.evade():(this.hero.mode!==`reel`||this.shaken)&&s(this.heroActor.position)&&this.strikeHero(e)}evade(){this.foeHit=!0,this.counter=2.2,this.foe.reads=!1,this.slowdown(.28,.75),this.emit({type:`evade`}),!this.has(`mend`)||this.hero.hp>=this.hero.max||(this.hero.hp=Math.min(this.hero.max,this.hero.hp+Math.round(this.hero.max*eg.mend)),this.emit({type:`trait`,trait:`mend`}))}strikeHero(e){let{hero:t}=this;if(t.mode===`down`||(this.foeHit=!0,this.flashing&&this.heroT<Bh))return;let n=this.heroActor.position,r=this.foeActor.position,i=new R(n.x-r.x,0,n.z-r.z).normalize(),a=this.heroShaken,o=Math.max(1,Math.round(e.damage*this.threat.damage/this.tune.armor*(a?Yh.open:1))),s=this.bleed(o),c=s||t.hp>0&&t.mode===`attack`&&this.has(`steady`);if(c||this.slide.copy(i).multiplyScalar(e.shove),this.stop(.12),this.heroActor.rig.jolt(-260,160,120,6),this.emit({type:`hurt`,at:this.heroActor.heart(new R).addScaledVector(i,-1.6),dir:i,damage:o,blow:!0}),c&&!s&&this.emit({type:`trait`,trait:`steady`}),t.hp<=0)return this.collapse(i,e.shove);let l=!a&&this.burden(e.damage*ig);if(!c){if(l)return this.overload();this.shaken=!1,this.go(`reel`),this.heroActor.play(Gp)}}};function og(e,t){return t!==void 0&&e>t[0]-.05&&e<t[1]+.07}function sg(e,t,n,r,i,a){let o=new R,s=1/0,c=new R;for(let l=0;l<=12;l++){c.lerpVectors(e,t,l/12);let u=Math.max(i-c.y,0,c.y-a),d=Math.hypot(c.x-n,c.z-r)+u;d<s&&(s=d,o.copy(c))}return{point:o,gap:s}}function cg(e,t){return{at:new R,v:new R,girth:0,lo:e,hi:t}}var lg=window.matchMedia(`(prefers-reduced-motion: reduce)`),ug=()=>lg.matches,dg=new R(0,1,0),fg=134,pg=.62,mg=class{camera;yaw=0;pitch=.05;freeYaw=0;at=new R(0,7,-40);look=new R(0,10,0);pushX=new su(210,19);pushY=new su(210,19);roll=new su(170,17);zoom=new su(150,17);bank=0;aside=0;reach=0;cross=0;shot=null;shotT=0;lag=1;crossing=!1;steer=0;constructor(e){this.camera=e}push(e,t,n){ug()||(this.pushX.kick(e),this.pushY.kick(t),this.roll.kick(n))}punch(e){ug()||this.zoom.kick(e)}play(e){this.shot=e,this.shotT=0}cancel(){this.shot=null}yield(){let e=this.shot;!e?.yields||this.shotT<e.in||this.shotT>=e.in+e.hold||(this.shot={...e,hold:this.shotT-e.in,out:Math.min(e.out,.35)})}snap(e){this.yaw=e,this.freeYaw=this.steer=0,this.pitch=.05,this.bank=this.reach=this.aside=this.cross=0,this.crossing=!1;for(let e of[this.pushX,this.pushY,this.roll,this.zoom])e.reset()}update(e,t,n,r,i,a,o){this.pitch=W(this.pitch+a,-.16,.7),this.reach+=(o-this.reach)*K(o>this.reach?6:2.6,e);let s=46+this.reach*8,c=new R,l=new R;if(r){let a=Math.atan2(r.x-t.x,r.z-t.z),o=Math.hypot(r.x-t.x,r.z-t.z);this.freeYaw=W(this.freeYaw-i,-1.2,1.2)*Math.exp(-.35*e);let s=n.x*-Math.cos(a)+n.z*Math.sin(a);this.aside+=(W(s/40,0,1.2)*pg-this.aside)*K(5,e),this.cross+=(+!!this.crossing-this.cross)*K(4,e);let u=a+this.freeYaw+this.aside+.42+.56*iu(1-(o-8)/24),d=a+(au(this.yaw-a)<0?-1.4:1.4),f=this.crossing?d:u;this.yaw=au(this.yaw+au(f-this.yaw)*K(this.crossing?3.5:o<9?6:8,e)),this.steer=this.crossing?this.yaw:a;let p=G(37+W(o,8,40)*.26+this.reach*2.5,54,this.cross),m=W(t.y-r.y,-40,50);c.set(t.x-Math.sin(this.yaw)*p,t.y+4.4+m*(m>0?.42:.2)+Math.sin(this.pitch)*p,t.z-Math.cos(this.yaw)*p);let h=5*(1-this.cross);c.x-=Math.cos(this.yaw)*h,c.z+=Math.sin(this.yaw)*h;let g=G(.5,.3,this.cross);l.set(G(t.x,r.x,g),10.6+G(t.y,r.y,r.y>60?.2:.44-W(m/40,0,1)*.12),G(t.z,r.z,g))}else this.freeYaw=au(this.freeYaw-i),this.yaw=this.steer=this.freeYaw,c.set(t.x-Math.sin(this.yaw)*34,t.y+6.5+Math.sin(this.pitch)*34,t.z-Math.cos(this.yaw)*34),l.set(t.x,t.y+10.5,t.z);c.y=Math.max(c.y,1.6);let u=Math.hypot(c.x,c.z);u>fg&&c.set(c.x*fg/u,c.y,c.z*fg/u),this.at.lerp(c,K(7.5*this.lag,e)),this.look.lerp(l,K(9*this.lag,e));let d=this.camera,f=this.at.clone(),p=this.look.clone();if(this.shot){let t=this.shot;this.shotT+=e;let n=this.shotT,r=n<t.in?iu(n/Math.max(t.in,.001)):n<t.in+t.hold?1:1-iu((n-t.in-t.hold)/Math.max(t.out,.001)),i=(typeof t.at==`function`?t.at():t.at).clone();t.drift&&i.addScaledVector(t.drift,n),f.lerp(i,r),p.lerp(typeof t.look==`function`?t.look():t.look,r),s=G(s,t.fov,r),n>t.in+t.hold+t.out&&(this.shot=null)}d.position.copy(f),d.up.copy(dg),d.lookAt(p);let m=f.distanceTo(p)*.03;d.translateX(this.pushX.step(0,e)*m),d.translateY(this.pushY.step(0,e)*m),d.position.y=Math.max(d.position.y,.8);let h=n.x*-Math.cos(this.yaw)+n.z*Math.sin(this.yaw);this.bank+=(W(h/42,-1.3,1.3)*2.8-this.bank)*K(4,e),d.rotateZ((this.roll.step(0,e)-(this.shot||ug()?0:this.bank))*.0175),d.fov=W(s+this.zoom.step(0,e),18,80),d.updateProjectionMatrix()}},hg={Space:`rise`,ShiftLeft:`dash`,ShiftRight:`dash`,KeyJ:`fire`,KeyK:`blade`,KeyQ:`pod`,KeyE:`cannon`,KeyR:`mend`},gg={0:`fire`,2:`blade`},_g=class{target;keys=new Set;taps=new Set;buttons=new Set;lookX=0;lookY=0;restart=!1;captured=!1;onRelease=()=>{};constructor(e,t){this.target=e,window.addEventListener(`keydown`,e=>{if(e.repeat)return;this.keys.add(e.code);let t=hg[e.code];t&&this.taps.add(t),e.code===`Space`&&!(e.target instanceof HTMLButtonElement)&&e.preventDefault(),e.code===`KeyR`&&(this.restart=!0),e.code===`Escape`&&this.letGo()}),window.addEventListener(`keyup`,e=>this.keys.delete(e.code)),window.addEventListener(`blur`,()=>this.letGo()),e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`mousedown`,e=>{if(!t())return;this.captured||this.capture(),this.buttons.add(e.button);let n=gg[e.button];n&&this.taps.add(n)}),window.addEventListener(`mouseup`,e=>this.buttons.delete(e.button)),window.addEventListener(`mousemove`,e=>{(this.captured||e.buttons!==0)&&(this.lookX+=e.movementX*.0024,this.lookY+=e.movementY*.0019)}),document.addEventListener(`pointerlockchange`,()=>{let e=this.captured;this.captured=document.pointerLockElement===this.target,e&&!this.captured&&this.letGo()})}letGo(){this.release(),this.onRelease()}async capture(){try{await this.target.requestPointerLock()}catch{this.captured=!1}}release(){this.keys.clear(),this.drop()}drop(){for(let e of Object.keys(hg))this.keys.delete(e);this.buttons.clear(),this.taps.clear()}read(e){let t=this.keys,n=(t.has(`KeyD`)||t.has(`ArrowRight`)?1:0)-(t.has(`KeyA`)||t.has(`ArrowLeft`)?1:0),r=(t.has(`KeyW`)||t.has(`ArrowUp`)?1:0)-(t.has(`KeyS`)||t.has(`ArrowDown`)?1:0),i=Math.hypot(n,r)||1,a=Math.sin(e),o=Math.cos(e),s={mx:(a*r-o*n)/i,mz:(o*r+a*n)/i,dash:this.taps.has(`dash`),assault:t.has(`ShiftLeft`)||t.has(`ShiftRight`),rise:this.taps.has(`rise`)||t.has(`Space`),slash:this.taps.has(`blade`),charge:this.taps.has(`blade`)||this.buttons.has(2)||t.has(`KeyK`),fire:this.taps.has(`fire`)||this.buttons.has(0)||t.has(`KeyJ`),pod:this.taps.has(`pod`),cannon:this.taps.has(`cannon`),mend:this.taps.has(`mend`)};return this.taps.clear(),s}takeLook(){let e=[this.lookX,this.lookY];return this.lookX=0,this.lookY=0,e}},vg=1e-6,yg=.07,bg=32;function xg(e){let t=!1,n=!1;return(r,i)=>{let a=e(r,i),o=a.charge||a.slash,s=a.assault||a.dash,c={...a,charge:o,assault:s,slash:a.slash||o&&!t,dash:a.dash||s&&!n};return t=o,n=s,c}}function Sg(e){let t=e.heroActor.position,n=e.foeActor.position,r=Math.max(e.distance,.01);return{x:(n.x-t.x)/r,z:(n.z-t.z)/r,d:r}}function Cg(){let e=.1;return t=>(e-=t,e>vg?!1:(e=Math.max(e+.1,0),!0))}function wg(e){let t=1,n=0;return(r,i,a=bg)=>{n-=i,n<=0&&(n=.8+e()*1.4,t=e()<.5?-1:1);let o=Sg(r),s=W((o.d-a)/10,-1,1),c=t*Math.max(.45,1-Math.abs(s));return{mx:o.x*s+o.z*c,mz:o.z*s-o.x*c}}}function Tg(e,t,{guns:n,blade:r}={guns:!0,blade:!0}){let i=Cg(),a=wg(e),o=``,s=-1,c=0,l=0,u=0,d=0;return xg((f,p)=>{let m=i(p)&&r,h=Sg(f);if(f.foe.mode===`drop`||!f.foeAlive)return gh;d-=p,f.foe.mode!==o&&(o=f.foe.mode,s=-1);let g=f.incoming;g&&g.nth!==s&&(s=g.nth,c=(e()-.5)*2*t,l=Math.max(.05,p));let _=f.hero.kits>0&&f.hero.hp<f.hero.max*.45,v=n?{fire:!0,pod:f.readiness(`pod`)===1}:{};if(g&&l>vg&&g.left+c<=yg)return l-=p,{...gh,dash:!0,mx:h.z,mz:-h.x};let y=f.heroActor.position;if(f.rounds.rings.some(e=>{let t=(Math.hypot(y.x-e.at.x,y.z-e.at.z)-e.r)/e.speed;return!e.passed&&t>-.06&&t<.42})&&y.y<9)return{...gh,...a(f,p),...v,rise:!0,mend:_};if(f.alarm+c<.16&&d<=0)return d=.3,c=(e()-.5)*2*t,{...gh,...a(f,p),...v,dash:!0};if(f.counterLeft>0&&r&&u<=vg&&f.hero.mode===`free`&&(u=8/60),u>vg)return u-=p,{...gh,charge:u>vg};let b=f.foe.mode===`stagger`||f.foeOpen;if(r&&b&&f.readiness(`blade`)===1)return{...gh,mx:h.x,mz:h.z,slash:m,mend:_};if(g)return{...gh,...a(f,p),...v,mend:_};if(!n)return{...gh,mx:h.x,mz:h.z,slash:m&&f.readiness(`blade`)===1,mend:_};let x=f.readiness(`cannon`)===1&&h.d>18&&f.alarm>.8;return{...gh,...a(f,p),...v,cannon:x,slash:m&&h.d<26&&f.readiness(`blade`)===1,mend:_}})}var Eg=(e,t,n)=>{let r=document.createElement(`button`);return r.type=`button`,r.className=e,r.innerHTML=t,r.addEventListener(`click`,n),r},Dg=150,Og=class{ballot;note;root=document.createElement(`div`);main=document.createElement(`section`);host=null;cue=Wl[0];heard=``;turn=0;sparring=!1;trouble=``;shapes=new Map;constructor(e,t,n){this.ballot=t,this.note=n,this.root.className=`room`,this.root.setAttribute(`role`,`dialog`),this.root.setAttribute(`aria-label`,`소리 고르기`),this.root.hidden=!0,e.append(this.root),window.addEventListener(`keydown`,e=>this.key(e))}open(e){this.host=e,this.sparring=!1,this.root.hidden=!1,this.cue=Wl.find(e=>!this.ballot.now[e.id])??Wl[0],this.root.replaceChildren(this.list(),this.main),this.draw()}close(){let{host:e}=this;e&&(this.host=null,this.turn++,this.root.hidden=!0,this.root.replaceChildren(),e.synth?.settle(),this.sparring&&e.spar?.(!1),e.leave())}key(e){if(!this.host||e.ctrlKey||e.altKey||e.metaKey)return;let t=/^(?:Digit|Numpad)([0-4])$/.exec(e.code)?.[1];if(!(t&&e.repeat)){if(t===`0`)this.pick(Hl);else if(t){let e=this.cue.takes[t-1];if(!e)return;this.listen(e.id)}else if(e.code===`ArrowDown`||e.code===`ArrowUp`)this.move(e.code===`ArrowDown`?1:-1);else if(e.code===`KeyF`)this.spar();else if(e.code===`Escape`)this.close();else if(e.key===`Enter`&&this.heard&&(!(e.target instanceof HTMLButtonElement)||e.target.classList.contains(`hear`)))e.repeat||this.pick(this.heard);else return;e.preventDefault()}}move(e){this.show(Wl[(Wl.indexOf(this.cue)+e+Wl.length)%Wl.length])}show(e){this.cue=e,this.host?.synth?.settle(),this.draw(),this.host?.synth&&this.whenReady(this.host.synth.standing(e))}async whenReady(e){let t=++this.turn,n=await e;n&&t===this.turn&&this.listen(n.id)}listen(e){let{host:t,cue:n}=this;if(!t?.synth)return;let r=n.takes.find(t=>t.id===e);if(!t.synth.playable(r))this.heard=``,this.root.querySelector(`.take.heard`)?.classList.remove(`heard`,`playing`),this.whenReady(t.synth.ready(r).then(e=>e?r:void 0));else{this.turn++,this.heard=e,t.synth.audition(n,r);for(let t of this.root.querySelectorAll(`.take`)){let n=t.dataset.take===e;t.classList.toggle(`heard`,n),t.classList.remove(`playing`),n&&(t.offsetWidth,t.classList.add(`playing`),t.querySelector(`.hear`).focus())}}}pick(e){let{host:t,cue:n,ballot:r}=this;if(!t)return;this.turn++;let i=e===`none`&&r.now[n.id]===`none`?void 0:e,a=r.now[n.id]===i?null:r.choose(n.id,i);e===`none`?t.synth?.settle():t.synth?.chosen(n.id),this.say(``),this.mark(),a?.catch(e=>{console.warn(e),t.synth?.chosen(n.id),this.say(`${n.name}: 고른 소리를 저장하지 못했습니다. ${e instanceof Error?e.message:``}`),this.mark(),this.host||this.note(this.trouble)})}spar(){this.host?.spar&&(this.sparring=!this.sparring,this.host.spar(this.sparring),this.mark())}say(e){this.trouble=e,this.host&&(this.root.querySelector(`.say`).textContent=e)}list(){let e=document.createElement(`aside`),t=document.createElement(`p`);t.className=`count`;let n=document.createElement(`nav`);n.setAttribute(`aria-label`,`소리 목록`);for(let e of Ul){let t=document.createElement(`h3`);t.textContent=e.name,n.append(t);for(let t of e.cues){let e=Eg(`cue`,t.name,()=>this.show(t));e.dataset.cue=t.id,n.append(e)}}return e.append(t,n,Eg(`leave`,`<kbd>Esc</kbd>돌아가기`,()=>this.close())),e}draw(){let{root:e,main:t,cue:n,host:r}=this;if(!r)return;this.turn++,this.heard=``,t.innerHTML=`<header><h2>${n.name}</h2><p>${n.when}</p></header>`;for(let[e,i]of n.takes.entries()){let a=document.createElement(`div`);a.className=`take`,a.dataset.take=i.id;let o=r.synth?.playable(i)??!1,s=Eg(`hear`,`<kbd>${e+1}</kbd><b>${i.name}</b><div class="wave" style="--long:${n.kind===`bed`?n.seconds:kg(n)}s"><canvas></canvas><i></i></div><span>${i.note}</span>`,()=>this.listen(i.id));s.setAttribute(`aria-label`,`${i.name} 듣기. ${i.note}`);let c=Eg(`pick`,`이걸로`,()=>this.pick(i.id));if(s.disabled=!o,a.append(s,c),t.append(a),r.synth&&!o){let e=s.querySelector(`span`);e.textContent=`녹음을 읽고 있습니다`,c.disabled=!0;let t=r.synth.absent(i)?`이 컴퓨터에 없어 다른 안이 대신 납니다. 만드는 법은 README에 있습니다`:`녹음 파일을 읽지 못했습니다. 게임을 다시 불러와 주세요`;r.synth.ready(i).then(n=>{e.textContent=n?i.note:t,s.disabled=c.disabled=!n})}this.sketch(n,i.id,s.querySelector(`canvas`))}let i=document.createElement(`footer`);i.append(Eg(`none`,`<kbd>0</kbd>다 별로예요`,()=>this.pick(Hl))),r.spar&&i.append(Eg(`spar`,``,()=>this.spar())),t.append(i);let a=document.createElement(`p`);a.className=`say`,a.setAttribute(`role`,`status`),a.textContent=this.trouble||(r.synth?``:`소리 장치를 켤 수 없어 들려드리지 못합니다. 스피커를 연결한 뒤 다시 열어 주세요.`),t.append(a);let o=document.createElement(`small`);o.innerHTML=`<kbd>1</kbd>~<kbd>${n.takes.length}</kbd> 듣기 <kbd>Enter</kbd> 고르기 <kbd>↑</kbd><kbd>↓</kbd> 다른 소리`,t.append(o),this.mark(),e.querySelector(`.cue.on`)?.scrollIntoView({block:`nearest`})}mark(){let{root:e,host:t,cue:n}=this;if(!t)return;let r=this.ballot.now;for(let t of e.querySelectorAll(`.cue`)){let e=t.dataset.cue;t.classList.toggle(`on`,e===n.id),t.toggleAttribute(`aria-current`,e===n.id),t.classList.toggle(`done`,r[e]!==void 0&&r[e]!==`none`),t.classList.toggle(`bad`,r[e]===Hl)}for(let t of e.querySelectorAll(`.take`)){let e=r[n.id]===t.dataset.take;t.classList.toggle(`on`,e);let i=t.querySelector(`.pick`);i.textContent=e?`골랐음`:`이걸로`,i.setAttribute(`aria-pressed`,String(e))}let i=e.querySelector(`.none`);i.classList.toggle(`on`,r[n.id]===Hl),i.setAttribute(`aria-pressed`,String(r[n.id]===Hl));let a=e.querySelector(`.spar`);a&&(a.innerHTML=`<kbd>F</kbd>${this.sparring?`싸움 끄기`:`싸움 보며 듣기`}`,a.setAttribute(`aria-pressed`,String(this.sparring))),e.querySelector(`.count`).textContent=`${Wl.length}개 중 ${Wl.filter(e=>r[e.id]).length}개 정함`}async sketch(e,t,n){let r=this.host?.synth;if(!r)return;let i=`${e.id}/${t}`,a=this.shapes.get(i);if(!a){let n=e.takes.find(e=>e.id===t);a=r.ready(n).then(()=>Tu(e,n,r.desk.materials,e.kind===`bed`?e.seconds:kg(e))).then(e=>Ag(e.getChannelData(0))),this.shapes.set(i,a)}try{let e=await a;if(!n.isConnected)return;let t=n.getContext(`2d`);n.width=600,n.height=64,t.fillStyle=`#fff`;let r=Math.max(...e,1e-6);for(let[n,i]of e.entries()){let e=Math.max(2,Math.sqrt(i/r)*60);t.fillRect(n*4,32-e/2,2.4,e)}}catch(e){this.shapes.delete(i),console.warn(`파형을 그리지 못했다`,e)}}},kg=e=>e.id===`explode`?5:e.id===`slam`?2.4:1.6;function Ag(e){let t=new Float32Array(Dg),n=e.length/Dg;for(let r=0;r<Dg;r++)for(let i=Math.floor(r*n);i<(r+1)*n;i++)t[r]=Math.max(t[r],Math.abs(e[i]));return t}var jg=`
uniform sampler2D uDepth; uniform vec2 uResolution; uniform float uNear, uFar, uMirrored;
float softFade(float viewZ, float range){
  if (uMirrored > .5) return 1.;
  float z = texture2D(uDepth, gl_FragCoord.xy / uResolution).x * 2. - 1.;
  float scene = 2. * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
  return clamp((scene - viewZ) / range, 0., 1.);
}`;function Mg(e,t,n){return new qr({vertexShader:e,fragmentShader:t,uniforms:n,side:2,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:205})}var Ng=class{capacity;mesh;data=[];attrs=[];head=0;constructor(e,t,n,r){this.capacity=e;let i=new Jc;i.setAttribute(`position`,new pr(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),i.setIndex([0,1,2,0,2,3]);for(let n of t){let t=new Float32Array(e*4),r=new Ds(t,4);this.data.push(t),this.attrs.push(r),i.setAttribute(n,r)}i.instanceCount=e,this.mesh=new Ir(i,n),this.mesh.frustumCulled=!1,this.mesh.renderOrder=r}push(...e){e.forEach((e,t)=>this.data[t].set(e,this.head*4)),this.head=(this.head+1)%this.capacity;for(let e of this.attrs)e.needsUpdate=!0}clear(){for(let e of this.data)e.fill(0);for(let e of this.attrs)e.needsUpdate=!0}},Pg=1300,Fg=44,Ig=220;function Lg(e,t,n,r){let i=new Jc;i.setAttribute(`position`,new pr(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),i.setIndex([0,1,2,0,2,3]);for(let a of[{name:t,fill:n},...r?[r]:[]]){let t=new Float32Array(e*4);for(let n=0;n<e;n++)t.set(a.fill(n),n*4);i.setAttribute(a.name,new Ds(t,4))}return i.instanceCount=e,i}var Rg=class{group=new Hn;uNow={value:0};uDrag={value:new R};last=new R;warm=!1;constructor(e){let t=cu(77),n=new Ir(Lg(Pg,`aSeed`,()=>[t(),t(),t(),t()]),Mg(`
attribute vec4 aSeed; uniform float uNow; uniform vec3 uDrag; uniform vec2 uResolution;
varying vec2 vP; varying vec4 vC; varying float vZ;
${Ku}
const vec3 BOX = vec3(96., 44., 96.);
void main(){
  float kind = fract(aSeed.w * 7.31);
  vec3 wind = vec3(3.4, .25, -1.6) * (.5 + aSeed.w);
  vec3 ahead = -vec3(viewMatrix[0][2], 0., viewMatrix[2][2]) * 30.;
  vec3 mid = vec3(cameraPosition.x, 20., cameraPosition.z) + ahead;
  vec3 p = aSeed.xyz * BOX + wind * uNow;
  p += vec3(sin(uNow * .7 + aSeed.w * 40.), sin(uNow * .9 + aSeed.x * 50.) * .6, cos(uNow * .6 + aSeed.y * 40.)) * 1.3;
  p = mid + mod(p - mid + BOX * .5, BOX) - BOX * .5;
  vec3 tail = p + uDrag - wind * .02;
  vec4 a = projectionMatrix * viewMatrix * vec4(p, 1.), b = projectionMatrix * viewMatrix * vec4(tail, 1.);
  if (a.w < 1.5 || b.w < 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float asp = uResolution.x / uResolution.y;
  vec2 d = (b.xy / b.w - a.xy / a.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  float ember = step(.93, kind), flake = step(.78, kind) * (1. - ember);
  float size = mix(.022, .05, aSeed.w) + flake * .045 + ember * .012;
  float px = 1.2 / uResolution.y, w = size * projectionMatrix[1][1] / a.w, seen = min(w / px, 1.); w = max(w, px);
  vec4 c = position.y > 0. ? b : a; vec2 o = vec2(-d.y, d.x) * position.x * w + d * position.y * w; c.xy += o / vec2(asp, 1.) * c.w;
  vec3 dir = normalize(p - cameraPosition);
  float glint = .5 + .5 * sin(uNow * (2. + aSeed.x * 5.) + aSeed.y * 40.);
  vec3 dust = fogTint(dir) * (1.1 + glint * .9) + vec3(1.5, .7, .3) * pow(max(dot(dir, SUN_DIR), 0.), 10.);
  float fade = seen * smoothstep(4., 18., a.w) * smoothstep(75., 45., a.w) * smoothstep(.1, 1.5, p.y) / (1. + len * 26.);
  vec3 hot = vec3(9., 2.6, .5) * (.35 + .65 * glint);
  vC = flake > .5 ? vec4(fogTint(dir) * .25 * fade, fade * .75) : vec4((ember > .5 ? hot : dust * .8) * fade, 0.);
  vP = position.xy; vZ = c.w; gl_Position = c;
}`,`
varying vec2 vP; varying vec4 vC; varying float vZ; ${jg}
void main(){ float x = 1. - abs(vP.x), y = 1. - vP.y * vP.y; float k = x * x * y * y * 1.5 * softFade(vZ, .6); gl_FragColor = vC * k; }`,{...e,uNow:this.uNow,uDrag:this.uDrag})),r=new Ir(Lg(Fg,`aAt`,e=>{let n=e/Fg*Math.PI*2+t()*.4,r=74+t()**1.4*330;return[Math.sin(n)*r,3+t()*9+r*.03,Math.cos(n)*r,t()]},{name:`aSize`,fill:()=>[38+t()*62,8+t()*15,.16+t()*.2,t()<.5?-1:1]}),Mg(`
attribute vec4 aAt, aSize; uniform float uNow;
varying vec2 vP; varying float vZ, vSeed, vA; varying vec3 vWorld;
void main(){
  float r = length(aAt.xz), turn = uNow * .0035 * aSize.w * 120. / r;
  vec3 at = vec3(aAt.x * cos(turn) - aAt.z * sin(turn), aAt.y, aAt.x * sin(turn) + aAt.z * cos(turn));
  float s = 1. + r * .0035;
  vec4 v = viewMatrix * vec4(at, 1.); v.xy += position.xy * aSize.xy * s;
  vP = position.xy; vZ = -v.z; vSeed = aAt.w; vA = aSize.z; vWorld = at; gl_Position = projectionMatrix * v;
}`,`
varying vec2 vP; varying float vZ, vSeed, vA; varying vec3 vWorld; uniform float uNow; ${jg} ${Gu} ${Ku}
void main(){
  float r = length(vP); if (r > 1.) discard;
  vec2 q = vP * vec2(2.6, 1.1) + vSeed * 57. + vec2(uNow * .03, 0.);
  float n = vnoise(q) * .55 + vnoise(q * 2.3 + 3.1) * .3 + vnoise(q * 5.1 + 9.) * .15;
  float a = smoothstep(1., .1, r + (n - .5) * .7) * (.35 + n) * vA * softFade(vZ, 26.) * smoothstep(20., 60., vZ);
  gl_FragColor = vec4(fogTint(normalize(vWorld - cameraPosition)) * 1.12 * a, a);
}`,{...e,uNow:this.uNow}));r.renderOrder=1,n.renderOrder=5;for(let e of[r,n])e.frustumCulled=!1,this.group.add(e)}update(e,t,n){this.uNow.value+=t;let r=n.position.clone().sub(this.last);this.last.copy(n.position);let i=e>0?r.length()/e:0;this.warm&&i>.01&&i<Ig?this.uDrag.value.lerp(r.multiplyScalar(1/(e*40)),.5):this.uDrag.value.set(0,0,0),this.warm=!0}},zg=6,Bg=class{meshes=[];onLand=()=>{};list=[];constructor(e){let t=new pi(2,2);for(let n=0;n<zg;n++){let n={value:new R},r={value:0},i={value:1},a={value:new R},o=new Ir(t,Mg(`
uniform vec3 uAt; uniform float uPower, uHigh; varying vec2 vP; varying float vZ;
void main(){
  vec3 side = normalize(cross(vec3(0., 1., 0.), cameraPosition - uAt));
  vec3 p = uAt + side * position.x * 2.6 + vec3(0., (position.y * .5 + .5) * uHigh * uPower, 0.);
  vec4 v = viewMatrix * vec4(p, 1.); vP = vec2(position.x, position.y * .5 + .5); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,`
uniform vec3 uColor; uniform float uPower, uTime; varying vec2 vP; varying float vZ; ${jg} ${Gu}
void main(){
  float x = abs(vP.x); float up = vP.y;
  float core = exp(-x * x * 420.) * 1.5 + exp(-x * 9.) * .42 + exp(-x * x * 5.) * .1;
  float n = vnoise(vec2(vP.x * 9., up * 7. - uTime * 1.6));
  float foot = exp(-up * 16.) * exp(-x * x * 3.) * .8;
  float body = core * (.7 + n * .6) * pow(1. - up, 1.7) + foot;
  gl_FragColor = vec4(uColor * body * smoothstep(1., .7, x) * uPower * softFade(vZ, 1.2), 0.);
}`,{...e,uAt:n,uPower:r,uHigh:i,uColor:a}));o.frustumCulled=!1,o.renderOrder=6,o.visible=!1,this.meshes.push(o),this.list.push({mesh:o,at:n,power:r,high:i,color:a,wreck:null,grade:`stock`,landed:!1})}}add(e,t,n){let r=this.list.find(e=>!e.wreck);r&&(Object.assign(r,{wreck:e,grade:t,landed:!1}),r.power.value=0,r.high.value=9+kd.indexOf(t)*8,r.color.value.set(...n))}clear(){for(let e of this.list)e.wreck=null,e.mesh.visible=!1}update(e){for(let t of this.list){let n=t.wreck;if(!n)continue;let r=n.object.position;!t.landed&&r.y<n.radius+.6&&n.v.y>-4&&(t.landed=!0,this.onLand(r,t.grade)),t.landed&&(t.power.value=W(t.power.value+(1.02-t.power.value)*K(4,e),0,1)),t.at.value.set(r.x,.05,r.z),t.mesh.visible=t.power.value>.01}}},Vg={dust:0,fire:1,flash:2,ring:3},Hg=class{mesh;ring;uNow={value:0};constructor(e,t=1800){let n=Mg(`
attribute vec4 aA, aB, aC, aD; uniform float uNow;
varying vec2 vP; varying vec4 vC; varying float vAge, vZ, vKind, vSeed; varying vec3 vSun;
const vec3 SUN = vec3(${Hu.x.toFixed(4)}, ${Hu.y.toFixed(4)}, ${Hu.z.toFixed(4)});
void main(){
  float t = uNow - aA.w; vAge = t / max(aB.w, 1e-4); vKind = aD.w; vSeed = aD.z;
  if (aB.w <= 0. || vAge < 0. || vAge > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float grow = vKind > 2.5 ? 1. - pow(1. - vAge, 3.) : (vKind > 1.5 ? 1. - pow(1. - vAge, 4.) : 1. - pow(1. - vAge, 2.4));
  float s = mix(aD.x, aD.y, grow);
  vec3 p = aA.xyz + aB.xyz * (1. - exp(-2.4 * t)) / 2.4;
  float a = vSeed * 6.283 + (vSeed - .5) * t * .9; if (vKind > 1.5) a = vSeed * 6.283;
  vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy;
  vec4 v;
  if (vKind > 2.5) v = viewMatrix * vec4(p + vec3(position.x, 0., position.y) * s, 1.);
  else { v = viewMatrix * vec4(p, 1.); v.xy += q * s; }
  vSun = normalize(mat3(viewMatrix) * SUN); vSun.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * vSun.xy;
  vP = position.xy; vC = aC; vZ = -v.z; gl_Position = projectionMatrix * v;
}`,`
varying vec2 vP; varying vec4 vC; varying float vAge, vZ, vKind, vSeed; varying vec3 vSun; ${jg} ${Gu}
void main(){
  float r = length(vP); if (r > 1.) discard; float age = clamp(vAge, 0., 1.);
  if (vKind > 2.5) {
    float edge = exp(-pow((r - .86) / .085, 2.)) + smoothstep(.2, .86, r) * step(r, .86) * .16;
    float n = fbm(vec2(atan(vP.y, vP.x) * 5., r * 5. - age * 3.) + vSeed * 20.);
    gl_FragColor = vec4(vC.rgb * edge * (.35 + n * 1.3) * pow(1. - age, 1.6), 0.); return;
  }
  if (vKind > 1.5) {
    float core = exp(-r * r * 16.) * 2.4 + exp(-r * 5.) * .55; float a = atan(vP.y, vP.x);
    float ray = pow(abs(cos(a * 2.)), 60.) * exp(-r * 3.2) + pow(abs(cos(a * 3. + vSeed * 9.)), 90.) * exp(-r * 4.5) * .8;
    gl_FragColor = vec4(vC.rgb * (core + ray * 1.8) * pow(1. - age, 2.2) * smoothstep(1., .6, r) * softFade(vZ, 1.5), 0.); return;
  }
  vec2 q = vP * 1.5 + vSeed * 37.; float warp = fbm(q * 1.3 + age * .7); float n = fbm(q * 1.9 + warp * 1.6 - vec2(0., age * .8));
  float body = smoothstep(1., .15, r + (n - .5) * 1.1);
  float gone = smoothstep(age * .75 - .1, age * .75 + .42, n * .9 + .1);
  float d = body * gone * softFade(vZ, 2.6) * smoothstep(1.5, 6., vZ);
  vec3 nrm = normalize(vec3(vP + (n - .5) * .9, sqrt(max(1. - r * r, .02))));
  float lit = clamp(dot(nrm, vSun) * .6 + .4, 0., 1.);
  float through = pow(clamp(-vSun.z * .5 + .5, 0., 1.), 3.) * (1. - body * .6);
  vec3 smoke = vC.rgb * (vec3(.17, .2, .26) + vec3(1.35, .72, .36) * (lit * lit * .85 + through * .9));
  if (vKind > .5) {
    float heat = clamp(n * 1.5 + .35 - age * 1.75 - r * .35, 0., 1.);
    vec3 fire = mix(vec3(1.6, .16, .02), mix(vec3(9., 2.6, .4), vec3(17., 10., 5.), smoothstep(.5, 1., heat)), smoothstep(.08, .6, heat)) * smoothstep(0., .25, heat);
    float a = d * vC.a * smoothstep(1., .5, age); gl_FragColor = vec4(smoke * .32 * a + fire * d * vC.a, a * .92); return;
  }
  float a = d * vC.a * smoothstep(1., .35, age) * smoothstep(0., .06, age);
  gl_FragColor = vec4(smoke * a, a);
}`,{...e,uNow:this.uNow});this.ring=new Ng(t,[`aA`,`aB`,`aC`,`aD`],n,4),this.mesh=this.ring.mesh}update(e){this.uNow.value=e}clear(){this.ring.clear()}puff(e){let t=e.velocity??[0,0,0];this.ring.push([e.at.x,e.at.y,e.at.z,this.uNow.value],[t[0],t[1],t[2],e.life],[...e.color,e.alpha??1],[e.size[0],e.size[1],Math.random(),Vg[e.kind]])}},Ug=class{shared;color;meshes=[];jets=[];cone=new Ls(1,1,1,20,24,!0).translate(0,-.5,0);card=new pi(2,2);constructor(e,t){this.shared=e,this.color=t}add(e,t,n,r,i,a,o=!1){let s=o?-1:1,c=new zt().setFromEuler(new Tn(r[0]*Math.PI/180,s*r[1]*Math.PI/180,s*r[2]*Math.PI/180,`YXZ`)),l=new z().compose(new R(n[0]*s,n[1],n[2]),c,new R(1,1,1)),u={value:0},d={...this.shared,uColor:{value:this.color},uPower:u,uRadius:{value:i},uLength:{value:a}},f=Mg(`
uniform float uPower, uRadius, uLength, uTime; varying float vT, vZ; varying vec3 vN, vV;
void main(){
  vT = -position.y; float w = uRadius * mix(1.05, .06, pow(vT, .8)) * (1. + .3 * sin(vT * 3.1416) * uPower);
  vec3 p = vec3(position.x * w, position.y * uLength * uPower * (1. + .07 * sin(uTime * 71. + uRadius * 90.)) - uRadius * .55, position.z * w);
  vec4 v = modelViewMatrix * vec4(p, 1.); vN = normalize(normalMatrix * vec3(position.x, 0., position.z)); vV = normalize(-v.xyz); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,`
uniform vec3 uColor; uniform float uPower, uTime; varying float vT, vZ; varying vec3 vN, vV; ${jg} ${Gu}
void main(){
  // 가장자리로 갈수록 옅어져 뿔이 아니라 기체처럼 보인다
  float face = pow(abs(dot(normalize(vN), normalize(vV))), 3.4);
  float n = vnoise(vec2(vT * 9. - uTime * 34., vN.x * 3.));
  float dia = .55 + .45 * cos(vT * 34. - .6); dia = mix(dia, 1., smoothstep(.1, .7, vT));
  float body = pow(max(1. - vT, 0.), 2.1) * (.5 + n * .8);
  vec3 c = mix(uColor, vec3(2.4, 2.6, 2.8), smoothstep(.3, 0., vT) * .6) * body * face * dia;
  gl_FragColor = vec4(c * 5.5 * smoothstep(0., .25, uPower) * softFade(vZ, .5), 0.);
}`,d),p=Mg(`
uniform float uPower, uRadius; varying vec2 vP; varying float vZ;
void main(){
  vec4 v = modelViewMatrix * vec4(0., -uRadius * 1.1, 0., 1.); v.xy += position.xy * uRadius * (3.2 + 4.2 * uPower);
  vP = position.xy; vZ = -v.z - uRadius; gl_Position = projectionMatrix * v;
}`,`
uniform vec3 uColor; uniform float uPower, uTime; varying vec2 vP; varying float vZ; ${jg}
void main(){
  float r = length(vP); if (r > 1.) discard;
  float k = exp(-r * r * 34.) * 3.4 + exp(-r * 6.5) * .5 * smoothstep(1., .5, r);
  gl_FragColor = vec4(mix(uColor, vec3(2.2), exp(-r * r * 40.) * .6) * k * uPower * (.93 + .07 * sin(uTime * 83.)) * softFade(vZ, 1.2), 0.);
}`,d),m=[new Ir(this.cone,f),new Ir(this.card,p)];for(let e of m)e.matrixAutoUpdate=!1,e.frustumCulled=!1,e.renderOrder=7,this.meshes.push(e);this.jets.push({bone:t,local:l,meshes:m,power:u,channel:e})}update(e,t){for(let n of this.jets){let r=t[n.channel];n.power.value+=(r-n.power.value)*K(r>n.power.value?42:15,e);let i=n.power.value>.02&&n.bone.visible;for(let e of n.meshes)e.visible=i,i&&(e.matrix.multiplyMatrices(n.bone.matrixWorld,n.local),e.matrixWorldNeedsUpdate=!0)}}},Wg=class{mesh;ring;uNow={value:0};constructor(e,t=6e3){let n=Mg(`
attribute vec4 aA, aB, aC, aD; uniform float uNow; uniform vec2 uResolution;
varying vec2 vP; varying vec4 vC; varying float vAge, vZ;
vec3 fly(float t){
  float k = aD.y, g = aD.x, hit = aD.w;
  float u = min(t, hit); float e = exp(-k * u);
  vec3 v = aB.xyz; vec3 p = aA.xyz + v * (1. - e) / k; p.y -= g * (u / k - (1. - e) / (k * k));
  if (t > hit) {
    float s = t - hit; vec3 w = v * e; w.y -= g / k * (1. - e);
    float up = -w.y * .34; p.xz += w.xz * .5 * (1. - exp(-2.5 * s)) / 2.5;
    p.y = .06 + max(up * s - g * .5 * s * s, 0.);
  }
  return p;
}
void main(){
  float t = uNow - aA.w; vAge = t / max(aB.w, 1e-4);
  if (aB.w <= 0. || vAge < 0. || vAge > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec4 a = projectionMatrix * viewMatrix * vec4(fly(t), 1.);
  vec4 b = projectionMatrix * viewMatrix * vec4(fly(max(t - aD.z, 0.)), 1.);
  float asp = uResolution.x / uResolution.y;
  vec2 d = (a.xy / a.w - b.xy / b.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  float px = 1.3 / uResolution.y; float w = aC.w * projectionMatrix[1][1] / a.w * (1. - vAge * .6);
  vC.a = min(w / px, 1.); w = max(w, px);
  vec4 c = position.y > 0. ? a : b; vec2 n = vec2(-d.y, d.x);
  vec2 o = n * position.x * w + d * position.y * w; c.xy += o / vec2(asp, 1.) * c.w;
  vP = position.xy; vC.rgb = aC.rgb; vZ = c.w; gl_Position = c;
}`,`
varying vec2 vP; varying vec4 vC; varying float vAge, vZ; ${jg}
void main(){
  float side = 1. - abs(vP.x); float along = smoothstep(-1., .7, vP.y) * smoothstep(1., .85, vP.y);
  float heat = 1. - vAge; vec3 c = mix(vC.rgb * vec3(1., .42, .2), vC.rgb, heat * heat);
  c = mix(c, vec3(max(c.r, max(c.g, c.b))), smoothstep(.75, 1., heat) * .6);
  gl_FragColor = vec4(c * side * side * along * heat * vC.a * softFade(vZ, .35), 0.);
}`,{...e,uNow:this.uNow});this.ring=new Ng(t,[`aA`,`aB`,`aC`,`aD`],n,6),this.mesh=this.ring.mesh}update(e){this.uNow.value=e}clear(){this.ring.clear()}burst(e){let t=e.gravity??22,n=e.drag??1.1,r=e.dir.clone().normalize(),i=new R,a=(e,t=1)=>e[0]+(e[1]-e[0])*Math.random()**t;for(let o=0;o<e.count;o++){i.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(e.spread*Math.random()**.6),i.add(r).normalize().multiplyScalar(a(e.speed,1.8));let o=a(e.life,1.5),s=.5+Math.random()*.9;this.ring.push([e.at.x+(Math.random()-.5)*.4,e.at.y+(Math.random()-.5)*.4,e.at.z+(Math.random()-.5)*.4,this.uNow.value],[i.x,i.y,i.z,o],[e.color[0]*s,e.color[1]*s,e.color[2]*s,a(e.size,2)],[t,n,e.stretch??.035,Gg(e.at.y,i.y,t,n,o)])}}};function Gg(e,t,n,r,i){let a=i=>{let a=Math.exp(-r*i);return e+t*(1-a)/r-n*(i/r-(1-a)/(r*r))};if(a(i)>.06)return 1e3;let o=0,s=i;for(let e=0;e<14;e++){let e=(o+s)/2;a(e)>.06?o=e:s=e}return s}var Kg={slug:{long:.036,wide:.17,glow:.8,heat:1},pellet:{long:.026,wide:.12,glow:.5,heat:.9},bolt:{long:.034,wide:.3,glow:1.7,heat:1.25},missile:{long:.02,wide:.24,glow:1.5,heat:1.1},torpedo:{long:.034,wide:.5,glow:2.8,heat:1.2},shell:{long:.034,wide:.46,glow:2.6,heat:1.3},rail:{long:.05,wide:.55,glow:3.4,heat:1.9},crescent:null},qg=360,Jg=56,Yg=8,Xg=56,Zg=30,Qg=.034,$g=1.05,e_=3,t_=class{meshes;solid;beams;arcs;smoke;walls=[];plumes=Array.from({length:Xg},()=>({of:null,color:[1,1,1],wide:1,points:[]}));uNow={value:0};tmp={m:new z,q:new zt,d:new R,s:new R,p:new R};constructor(e,t,n,r,i){this.beams=this.quads(qg,7,Mg(`
attribute vec4 aA, aB, aC; uniform vec2 uResolution; varying vec2 vP; varying vec3 vC; varying float vK, vZ;
void main(){
  vec4 a = projectionMatrix * viewMatrix * vec4(aA.xyz, 1.); vec4 b = projectionMatrix * viewMatrix * vec4(aB.xyz, 1.);
  // 카메라 뒤로 넘어간 꼬리는 앞에서 자른다
  if (a.w < .2 && b.w < .2) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (b.w < .2) b = mix(a, b, (a.w - .2) / (a.w - b.w)); if (a.w < .2) a = mix(b, a, (b.w - .2) / (b.w - a.w));
  float asp = uResolution.x / uResolution.y; vec2 d = (a.xy / a.w - b.xy / b.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  float px = 1.5 / uResolution.y; vec4 c = position.y > 0. ? a : b; float w = aA.w * projectionMatrix[1][1] / c.w; float thin = min(w / px, 1.); w = max(w, px);
  c.xy += (vec2(-d.y, d.x) * position.x + d * position.y) * w / vec2(asp, 1.) * c.w;
  vP = position.xy; vK = aB.w; vC = aC.rgb * thin; vZ = c.w; gl_Position = c;
}`,`
varying vec2 vP; varying vec3 vC; varying float vK, vZ; ${jg}
void main(){
  vec3 c;
  if (vK > .5) { float r = length(vP); if (r > 1.) discard; c = vC * (exp(-r * r * 26.) * 1.6 + exp(-r * 5.5) * .5) * smoothstep(1., .55, r) + vec3(2.6) * exp(-r * r * 90.); }
  else { float x = abs(vP.x); float along = smoothstep(-1., .8, vP.y) * smoothstep(1., .9, vP.y); c = (vC * exp(-x * x * 5.) + vec3(6.) * exp(-x * x * 26.) * smoothstep(.1, .9, vP.y)) * along; }
  gl_FragColor = vec4(c * softFade(vZ, .5) * smoothstep(1.2, 5., vZ), 0.);
}`,{...e})),this.arcs=this.crescents(e),this.smoke=this.ribbons(e),this.meshes=[this.smoke.mesh,this.beams.mesh,this.arcs.mesh],this.pulses(e);let a=new J;a.lathe({seg:12,paint:n,paints:{0:i,1:i,5:r,6:r},profile:[[0,-1],[.17,-1],[.2,-.9],[.2,.3],[.23,.32],[.23,.4],[.2,.44],[.12,.82],[0,1]]});for(let e=0;e<4;e++)a.box({size:[.04,.5,.36],at:[Math.sin(e*Math.PI/2)*.3,-.72,Math.cos(e*Math.PI/2)*.3],rot:[0,e*90,0],top:[1,.4],shift:[0,-.1],bevel:.01,paint:i});this.solid=new Fs(a.toGeometry(),t,Jg),this.solid.castShadow=!0,this.solid.frustumCulled=!1,this.solid.count=0}quads(e,t,n){let r=new Jc;return r.setAttribute(`position`,new pr(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),r.setIndex([0,1,2,0,2,3]),this.instanced(r,e,t,n)}instanced(e,t,n,r){let[i,a,o]=[`aA`,`aB`,`aC`].map(n=>{let r=new Float32Array(t*4);return e.setAttribute(n,new Ds(r,4).setUsage(et)),r});e.instanceCount=0;let s=new Ir(e,r);return s.frustumCulled=!1,s.renderOrder=n,{mesh:s,geometry:e,a:i,b:a,c:o}}crescents(e){let t=new Jc,n=[],r=[];for(let e=0;e<=40;e++){for(let t of[0,1])n.push(e/40*2-1,t,0);e<40&&r.push(e*2,e*2+1,e*2+2,e*2+2,e*2+1,e*2+3)}return t.setAttribute(`position`,new pr(new Float32Array(n),3)),t.setIndex(r),this.instanced(t,Yg,6,Mg(`
attribute vec4 aA, aB, aC; varying vec2 vP; varying vec4 vC; varying float vZ;
void main(){
  vec3 f = normalize(aB.xyz); vec3 side = normalize(cross(vec3(0., 1., 0.), f)); vec3 up = cross(f, side); vec3 across = aB.w > .5 ? up : side;
  float u = position.x; float bow = cos(u * 1.5); float deep = mix(.95, .06, abs(u)) * aA.w * .5;
  vec3 p = aA.xyz + across * sin(u * 1.5) * aA.w + f * ((bow - 1.) * aA.w * .72 - (1. - position.y) * deep);
  vP = vec2(u, position.y); vC = aC; vec4 v = viewMatrix * vec4(p, 1.); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,`
uniform float uTime; varying vec2 vP; varying vec4 vC; varying float vZ; ${jg} ${Gu}
void main(){
  float v = clamp(vP.y, 0., 1.); float tip = smoothstep(1., .55, abs(vP.x));
  float n = vnoise(vec2(vP.x * 22., v * 3. - uTime * 9.));
  vec3 c = vC.rgb * (pow(v, 2.6) * (.6 + n * 1.1) + smoothstep(.72, .97, v) * 1.6) + vec3(5., 4.4, 4.8) * smoothstep(.88, .985, v) * smoothstep(1., .985, v);
  gl_FragColor = vec4(c * tip * smoothstep(0., .1, vC.a) * softFade(vZ, .8), pow(v, 2.) * tip * .25);
}`,{...e}))}ribbons(e){let t=new wr,n=(e,n)=>{let r=new Float32Array(3360*n);return t.setAttribute(e,new pr(r,n).setUsage(et)),r},[r,i,a,o]=[n(`position`,3),n(`aSide`,3),n(`aInfo`,4),n(`aTint`,3)],s=[];for(let e=0;e<Xg;e++)for(let t=0;t<29;t++){let n=(e*Zg+t)*2;s.push(n,n+1,n+2,n+2,n+1,n+3)}t.setIndex(s),t.setDrawRange(0,0);let c=new Ir(t,Mg(`
attribute vec3 aSide, aTint; attribute vec4 aInfo; uniform float uNow; varying vec3 vT; varying vec4 vI; varying float vZ;
void main(){
  float age = clamp((uNow - aInfo.x) / ${$g.toFixed(2)}, 0., 1.); vec3 to = cameraPosition - position;
  vec3 s = normalize(cross(aSide, to)); float w = aInfo.z * (.28 + 1.9 * sqrt(age));
  vec3 p = position + s * aInfo.y * w + vec3(0., age * 1.3, 0.) + vec3(sin(aInfo.w * .21 + uNow), cos(aInfo.w * .17), sin(aInfo.w * .13)) * age * .8;
  vT = aTint; vI = vec4(age, aInfo.y, aInfo.z, aInfo.w); vec4 v = viewMatrix * vec4(p, 1.); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,`
varying vec3 vT; varying vec4 vI; varying float vZ; ${jg} ${Gu}
void main(){
  float age = clamp(vI.x, 0., 1.); float x = clamp(abs(vI.y), 0., 1.);
  float n = vnoise(vec2(vI.w * .55, vI.y * 1.6 + 3.)) * .6 + vnoise(vec2(vI.w * 1.7, vI.y * 3.)) * .4;
  float body = smoothstep(1., .1, x + (n - .5) * .9) * (1. - age) * (1. - age); float a = body * .62 * softFade(vZ, 1.4) * smoothstep(3., 12., vZ);
  vec3 smoke = vec3(.36, .37, .4) + vec3(.42, .24, .13) * (vI.y * .5 + .5);
  gl_FragColor = vec4(smoke * a + vT * exp(-age * 16.) * exp(-x * x * 3.) * .8, a);
}`,{...e,uNow:this.uNow}));return c.frustumCulled=!1,c.renderOrder=4,{mesh:c,geometry:t,pos:r,side:i,info:a,tint:o}}pulses(e){let t=new Ls(1,1,1,160,1,!0).translate(0,.5,0);for(let n=0;n<e_;n++){let n={value:new R},r={value:new R(1,1,0)},i={value:new R},a=new Ir(t,Mg(`
uniform vec3 uAt, uSize; varying vec3 vP; varying float vZ;
void main(){ vec3 p = uAt + vec3(position.x * (uSize.x - position.y * 1.6), position.y * uSize.y, position.z * (uSize.x - position.y * 1.6)); vP = vec3(position.xz * uSize.x, position.y); vec4 v = viewMatrix * vec4(p, 1.); vZ = -v.z; gl_Position = projectionMatrix * v; }`,`
uniform vec3 uColor, uSize; uniform float uTime; varying vec3 vP; varying float vZ; ${jg} ${Gu}
void main(){
  float y = clamp(vP.z, 0., 1.); float a = atan(vP.y, vP.x) * 24.;
  float n = vnoise(vec2(a * 2., y * 3. - uTime * 7.)) * .6 + vnoise(vec2(a * 6., y * 8. - uTime * 15.)) * .4;
  float flame = smoothstep(y * .95, y * .95 + .32, n * 1.05 + .14 * (1. - y)); float foot = exp(-y * 9.);
  // 높이를 알아볼 수 있게 윗선을 한 줄 긋는다
  float lip = smoothstep(.9, .97, y) * smoothstep(1., .97, y) * .5;
  gl_FragColor = vec4(uColor * (flame * (1. - y * .8) * .17 + foot * .34 + lip * .3) * uSize.z * softFade(vZ, .6), 0.);
}`,{...e,uAt:n,uSize:r,uColor:i}));a.frustumCulled=!1,a.renderOrder=5,a.visible=!1,this.meshes.push(a),this.walls.push({mesh:a,at:n,size:r,color:i})}}clear(){for(let e of this.plumes)e.of=null,e.points.length=0;this.solid.count=this.beams.geometry.instanceCount=this.arcs.geometry.instanceCount=0,this.smoke.geometry.setDrawRange(0,0);for(let e of this.walls)e.mesh.visible=!1}trace(e,t,n){for(let r of t.live){if(r.spec.kind!==`missile`&&r.spec.kind!==`torpedo`)continue;let t=this.plumes.find(e=>e.of===r);if(!t){if(t=this.plumes.find(e=>!e.of&&e.points.length===0),!t)continue;Object.assign(t,{of:r,color:n(r),wide:r.spec.kind===`torpedo`?1.15:.52}),t.points.push({p:r.was.clone(),t:e})}let i=t.points.at(-1);t.points.length>1&&e-t.points.at(-2).t<Qg?(i.p.copy(r.at),i.t=e):t.points.push({p:r.at.clone(),t:e}),t.points.length>Zg&&t.points.shift()}for(let t of this.plumes){for(t.of?.gone&&(t.of=null);t.points.length>0&&e-t.points[0].t>$g;)t.points.shift();t.points.length<2&&!t.of&&(t.points.length=0)}}update(e,t,n,r){this.uNow.value=e,this.shine(t,n),this.puff(),this.walls.forEach((e,n)=>{let i=t.rings[n];e.mesh.visible=i!==void 0,i&&(e.at.value.copy(i.at).setY(.05),e.size.value.set(i.r,i.high,Math.min(1,(i.most-i.r)/14)),e.color.value.set(...r))})}shine(e,t){let{beams:n,arcs:r,solid:i,tmp:{m:a,q:o,d:s,s:c,p:l}}=this,u=0,d=0,f=0,p=(e,t,r,i,a,o)=>{u>=qg||(n.a.set([t.x,t.y,t.z,r],u*4),n.b.set([e.x,e.y,e.z,+!!i],u*4),n.c.set([a[0]*o,a[1]*o,a[2]*o,0],u*4),u++)};for(let n of e.live){let e=t(n),u=Kg[n.spec.kind];if(!u){if(d>=Yg)continue;let{girth:t,tall:i=t}=n.spec;r.a.set([n.at.x,n.at.y,n.at.z,Math.max(t,i)],d*4),r.b.set([n.v.x,n.v.y,n.v.z,+(i>t)],d*4),r.c.set([...e,n.age],d*4),d++;continue}let m=n.v.length();s.copy(n.v).divideScalar(m||1);let h=n.spec.kind===`missile`||n.spec.kind===`torpedo`,g=n.spec.kind===`torpedo`?1.7:n.spec.kind===`shell`?1.1:.72;l.copy(n.at),(h||n.spec.kind===`shell`)&&(f<Jg&&i.setMatrixAt(f++,a.compose(n.at,o.setFromUnitVectors(c.set(0,1,0),s),c.set(g,g,g))),h&&l.addScaledVector(s,-g)),p(c.copy(l).addScaledVector(s,-m*Math.min(u.long,n.age+.004)-u.wide),l,u.wide,!1,e,u.heat),p(l,l,u.glow,!0,e,u.heat*.6)}n.geometry.instanceCount=u,r.geometry.instanceCount=d,i.count=f,i.instanceMatrix.needsUpdate=!0;for(let e of[u>0?n.geometry:null,d>0?r.geometry:null])if(e)for(let t of[`aA`,`aB`,`aC`])e.attributes[t].needsUpdate=!0}puff(){let{pos:e,side:t,info:n,tint:r,geometry:i}=this.smoke,{d:a}=this.tmp,o=0;for(let i of this.plumes){let{points:s}=i;if(s.length<2)continue;let c=0;for(let l=0;l<Zg;l++){let u=s[Math.min(l,s.length-1)],d=s[Math.max(Math.min(l,s.length-1)-1,0)],f=s[Math.min(l+1,s.length-1)];a.subVectors(f.p,d.p),l>0&&l<s.length&&(c+=u.p.distanceTo(d.p));for(let s=0;s<2;s++){let d=(o*Zg+l)*2+s;u.p.toArray(e,d*3),a.toArray(t,d*3),n[d*4]=u.t,n[d*4+1]=s*2-1,n[d*4+2]=i.wide,n[d*4+3]=c,r.set(i.color,d*3)}}o++}if(i.setDrawRange(0,o*29*6),o>0)for(let e of[`position`,`aSide`,`aInfo`,`aTint`])i.attributes[e].needsUpdate=!0}warm(e){this.beams.geometry.instanceCount=this.arcs.geometry.instanceCount=this.solid.count=+!!e,this.solid.setMatrixAt(0,new z().makeScale(0,0,0)),this.smoke.geometry.setDrawRange(0,e?6:0);for(let t of this.walls)t.mesh.visible=e}},n_=96,r_=4,i_=1/150,a_=384,o_=class{life;mesh;samples=[];pos=new Float32Array(a_*2*3);info=new Float32Array(a_*2*4);geometry=new wr;uNow={value:0};constructor(e,t,n){this.life=n;let{geometry:r}=this;r.setAttribute(`position`,new pr(this.pos,3)),r.setAttribute(`aInfo`,new pr(this.info,4));let i=[];for(let e=0;e<383;e++)i.push(e*2,e*2+1,e*2+2,e*2+2,e*2+1,e*2+3);r.setIndex(i),r.setDrawRange(0,0);let a=Mg(`
attribute vec4 aInfo; varying vec4 vI; varying float vZ;
void main(){ vI = aInfo; vec4 v = viewMatrix * vec4(position, 1.); vZ = -v.z; gl_Position = projectionMatrix * v; }`,`
uniform vec3 uColor; uniform float uNow, uLife; varying vec4 vI; varying float vZ; ${jg} ${Gu}
void main(){
  // 반사 화면은 가장자리 값을 삼각형 밖까지 늘려 읽어서, 가두지 않으면 음수의 거듭제곱이 된다
  float age = clamp((uNow - vI.x) / uLife, 0., 1.); float v = clamp(vI.y, 0., 1.); float keep = vI.z;
  float streak = vnoise(vec2(v * 46., vI.w * .35)) * .65 + vnoise(vec2(v * 130., vI.w * .6)) * .35;
  // 뒤로 갈수록 안쪽부터 갉아먹혀 칼끝의 선만 남는다
  float inner = smoothstep(age * .96, age * .96 + .28, v + (streak - .5) * .3);
  float sheet = pow(v, 1.7) * (.25 + streak * .95) * pow(1. - age, 2.4);
  float rim = smoothstep(.93, .985, v) * smoothstep(1., .992, v) * pow(1. - age, 1.3) * 2.4;
  float front = exp(-age * 15.) * (.35 + v);
  vec3 c = uColor * (sheet * .7 + front * 1.3) + mix(uColor, vec3(3.6), .5) * rim;
  float a = sheet * .35;
  float k = inner * keep * softFade(vZ, .8);
  gl_FragColor = vec4(c * k, a * k);
}`,{...e,uColor:{value:t},uNow:this.uNow,uLife:{value:n}});this.mesh=new Ir(r,a),this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}add(e,t,n,r){let i=this.samples;i.length>1&&e-i[i.length-2].t<i_&&i.pop();let a=i[i.length-1],o=a?e-a.t:0,s=a&&o>0?a.b.distanceTo(n)/o:0,c=r?Math.min(Math.max((s-55)/130,0),1):0;i.push({a:t.clone(),b:n.clone(),t:e,k:r&&a?Math.max(c,a.k*Math.exp(-18*o)):c}),i.length>n_&&i.shift()}clear(){this.samples.length=0,this.geometry.setDrawRange(0,0)}update(e){for(this.uNow.value=e;this.samples.length>0&&e-this.samples[0].t>this.life;)this.samples.shift();let t=this.samples;if(t.length<3){this.geometry.setDrawRange(0,0);return}let n=0,r=0,i=new R,a=(e,n,a,o,s)=>{let c=t[Math.max(e-1,0)][a],l=t[e][a],u=t[Math.min(e+1,t.length-1)][a],d=t[Math.min(e+2,t.length-1)][a],f=n*n,p=f*n;i.set(0,0,0).addScaledVector(c,-.5*p+f-.5*n).addScaledVector(l,1.5*p-2.5*f+1).addScaledVector(u,-1.5*p+2*f+.5*n).addScaledVector(d,.5*p-.5*f),i.toArray(this.pos,s*3);let m=t[Math.min(e+1,t.length-1)];this.info.set([t[e].t+(m.t-t[e].t)*n,o,t[e].k+(m.k-t[e].k)*n,r],s*4)};for(let e=0;e<t.length-1;e++){for(let t=0;t<r_;t++)a(e,t/r_,`a`,0,n*2),a(e,t/r_,`b`,1,n*2+1),n++;r+=t[e].b.distanceTo(t[e+1].b)}this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.aInfo.needsUpdate=!0,this.geometry.setDrawRange(0,Math.max(0,(n-1)*6))}},s_=new R(0,1,0),c_=new R(1,0,0),l_=9,u_=class{body;rig;position=new R;velocity=new R;yaw=0;pitch=0;flying=!1;pose={...xp};target={...xp};settle=9;gait=1;pace=1;onFoot=()=>{};clip=null;clipTime=0;from={...xp};solved={...xp};feet;lastSide=`R`;bob=0;lift=0;dangle=0;turn=new zt;back=new zt;constructor(e,t){this.body=e,this.rig=t;let n=()=>({x:0,y:0,z:0,yaw:0,pitch:0,stepping:!1,t:0,duration:.3,height:1,fx:0,fz:0,fyaw:0});this.feet={L:n(),R:n()}}place(e,t,n){this.position.set(e,0,t),this.pitch=this.lift=this.dangle=this.bob=0,this.flying=!1,this.velocity.set(0,0,0),this.yaw=n,this.aim();for(let e of vp)this.plant(e)}play(e,t=0){wp(this.pose,this.from),this.clip=e,this.clipTime=t}stop(){this.clip=null}weaponPoint(e,t){let n=this.rig.weapon;return this.place3(t.set(0,e,0).applyQuaternion(n.quaternion).add(n.position))}heart(e){let t=this.rig.joint(`chest`);return this.place3(e.set(0,1.4,0).applyQuaternion(t.q).add(t.p))}spot(e,t,n){let r=this.rig.joint(e);return this.place3(n.set(...t).applyQuaternion(r.q).add(r.p))}inward(e){return e.applyQuaternion(this.back.copy(this.turn).invert())}outward(e){return e.applyQuaternion(this.turn)}place3(e){return e.y-=l_,e.applyQuaternion(this.turn).add(this.position),e.y+=l_,e}aim(){this.turn.setFromAxisAngle(s_,this.yaw).multiply(this.back.setFromAxisAngle(c_,this.pitch*this.lift))}toWorld(e,t){let n=Math.cos(this.yaw),r=Math.sin(this.yaw);return[this.position.x+e*n+t*r,this.position.z-e*r+t*n]}toLocal(e,t){let n=Math.cos(this.yaw),r=Math.sin(this.yaw),i=e-this.position.x,a=t-this.position.z;return[i*n-a*r,i*r+a*n]}want(e){let t=this.pose,[n,r,i,a,o]=e===`L`?[t.lx,t.ly,t.lz,t.lw,t.lp]:[t.rx,t.ry,t.rz,t.rw,t.rp],[s,c]=this.toWorld(n,i);return{x:s,z:c,yaw:this.yaw+a*ru,y:r,pitch:o}}plant(e){let t=this.want(e);Object.assign(this.feet[e],{x:t.x,z:t.z,y:t.y,yaw:t.yaw,pitch:t.pitch,stepping:!1})}update(e){this.clip?(this.clipTime+=e*this.pace,this.clip.sample(Math.min(this.clipTime,this.clip.duration),this.from,this.pose)):Tp(this.pose,this.target,K(this.settle,e),this.pose),this.lift=G(this.lift,+!!this.flying,K(this.flying?11:16,e)),this.dangle=G(this.dangle,this.flying&&this.clip?1:0,K(9,e)),this.aim(),this.walk(e);let t=wp(this.pose,this.solved),n=Math.max(this.pose.air,this.lift);for(let e of vp){let r=this.feet[e],[i,a]=this.toLocal(r.x,r.z),o=au(r.yaw-this.yaw)/ru;e===`L`?(t.lx=G(i,t.lx,n),t.lz=G(a,t.lz,n),t.ly=G(r.y,t.ly,n),t.lw=G(o,t.lw,n),t.lp=G(r.pitch,t.lp,n)):(t.rx=G(i,t.rx,n),t.rz=G(a,t.rz,n),t.ry=G(r.y,t.ry,n),t.rw=G(o,t.rw,n),t.rp=G(r.pitch,t.rp,n))}let r=this.dangle;t.lx*=1-.25*r,t.lz=G(t.lz,t.lz*.5-1,r),t.ly=G(t.ly,Math.max(t.ly,0)+.7,r),t.lp=G(t.lp,26,r),t.rx*=1-.25*r,t.rz=G(t.rz,t.rz*.5-2.6,r),t.ry=G(t.ry,Math.max(t.ry,0)+1.7,r),t.rp=G(t.rp,38,r),this.bob=G(this.bob,0,K(9,e));let i=W(Math.hypot(t.lx-t.rx,t.lz-t.rz)-4,0,6);t.py+=(this.bob-i*.16)*(1-n),t.px+=(t.lx+t.rx)/2*.35*(1-n),this.body.group.quaternion.copy(this.turn),this.place3(this.body.group.position.set(0,0,0));let a=Math.cos(this.yaw),o=Math.sin(this.yaw),s=this.velocity;this.rig.apply(t,e,new R(s.x*a-s.z*o,s.y,s.x*o+s.z*a))}walk(e){if(this.flying||this.pose.air>.5){for(let e of vp)this.plant(e);return}let t=Math.hypot(this.velocity.x,this.velocity.z),n={};for(let t of vp){let r=this.feet[t],i=this.want(t);if(n[t]=Math.hypot(i.x-r.x,i.z-r.z)+Math.abs(au(i.yaw-r.yaw))*1.6,!r.stepping)continue;r.t+=e/r.duration;let a=iu(Math.min(r.t,1)),o=r.duration*(1-Math.min(r.t,1))+.12,s=i.x+this.velocity.x*o,c=i.z+this.velocity.z*o;if(r.x=G(r.fx,s,a),r.z=G(r.fz,c,a),r.yaw=r.fyaw+au(i.yaw-r.fyaw)*a,r.y=Math.sin(Math.min(r.t,1)*Math.PI)**.8*r.height+i.y,r.pitch=Math.sin(Math.min(r.t,1)*Math.PI*2)*(r.t<.5?22:14)*Math.min(r.height,1),r.t>=1){let e=Math.hypot(r.x-r.fx,r.z-r.fz);Object.assign(r,{stepping:!1,y:i.y,pitch:0}),this.lastSide=t,this.bob=-Math.min(.16+e*.07,.65),this.onFoot({side:t,x:r.x,z:r.z,stride:e})}}let r=(t>2?1.6:.7)*this.gait,i=this.lastSide===`L`?[`R`,`L`]:[`L`,`R`];for(let e of i){let i=this.feet[e],a=this.feet[e===`L`?`R`:`L`];if(i.stepping||n[e]<r)continue;let o=n[e]>4.5;if(!a.stepping||o&&a.t>.55){Object.assign(i,{stepping:!0,t:0,fx:i.x,fz:i.z,fyaw:i.yaw,duration:W(.36-t*.006-(o?.1:0),.15,.36)*this.gait,height:W(.45+n[e]*.22,.4,1.7)});break}}}};function d_(e,t){let n=e.clone(),r=n.getAttribute(`color`),i=n.getAttribute(`aSurf`),a=(e,t)=>Math.abs(e-t)<1e-4,o=t.map(([e,t])=>({from:new B(e.color),to:new B(t.color),paint:t}));for(let e=0;e<r.count;e++){let t=o.find(t=>a(r.getX(e),t.from.r)&&a(r.getY(e),t.from.g)&&a(r.getZ(e),t.from.b));t&&(r.setXYZ(e,t.to.r,t.to.g,t.to.b),i.setX(e,t.paint.metal),i.setY(e,t.paint.rough),i.setZ(e,t.paint.glow??0))}return n}var f_=e=>[[1,0,1,e],[-1,0,1,e],[1,0,-1,e],[-1,0,-1,e]],p_=[90,0,0],m_=[180,0,0];function h_(){let[e,t,n]=qp,r=new J;for(let t of[-.7,-2.6])r.box({size:[.75,.62,.8],at:[e-.5,t,n],bevel:.05,paint:X.frame});r.box({size:[.98,3.3,1.3],at:[e,-1.75,n],top:[.86,.8],cut:[...f_(.82),[0,1,-1,.86],[0,1,1,.86]],bevel:.06,paint:X.white,faces:[{dir:[1,0,0],inset:.18,depth:.06,paint:X.navy},{dir:[0,0,1],inset:.14,depth:.08,paint:X.dark,slats:9}]}),r.box({size:[.2,1.5,.66],at:[e+.5,-1.3,n],cut:[[1,1,0,.86],[1,-1,0,.86]],bevel:.04,paint:X.bone}),r.box({size:[.22,.2,1.36],at:[e+.42,-2.9,n],bevel:.03,paint:X.orange}),r.drum({radius:.74,height:.82,at:[e,-1.15,n-1.05],rot:[0,0,90],seg:24,paint:X.navy,cap:X.steel,dish:.08}),r.box({size:[.6,.9,.7],at:[e,-1.2,n-.7],bevel:.04,paint:X.frame}),r.lathe({at:[e,-3.3,n],rot:m_,seg:26,paint:X.frame,paints:{1:X.steel,3:X.dark,5:X.steel},profile:[[.62,0],[.62,.24],[.54,.3],[.54,.86],[.6,.9],[.6,1.04],[.36,1.06],[.36,.7]]}),qf(r,[e+.51,-2.35,n],[0,90,0],.7,.045);let i=new J,a=t+3.3;for(let e=0;e<6;e++){let t=e/6*Math.PI*2;i.lathe({at:[Math.sin(t)*.27,0,Math.cos(t)*.27],rot:m_,seg:10,paint:X.steel,paints:{2:X.dark,3:X.dark,4:X.dark},profile:[[.105,.2],[.105,-a-.04],[.11,-a],[.065,-a],[.065,-a-.35],[0,-a-.35]]})}i.lathe({at:[0,0,0],rot:m_,seg:8,paint:X.dark,profile:[[.12,.2],[.12,-a-.4],[0,-a-.35]]});for(let[e,n]of[[-1.5,.44],[t+3.3+.32,.46]])i.lathe({at:[0,e,0],rot:m_,seg:24,paint:X.navy,paints:{1:X.steel},profile:[[.1,-.1],[n,-.1],[n,.1],[.1,.1]]});return{still:r,moving:i}}function g_(){let[e,t,n]=qp,r=new J;for(let t of[-.7,-2.7])r.box({size:[.8,.8,1.1],at:[e-.45,t,n],bevel:.06,paint:Z.frame});r.box({size:[1.25,3.5,1.9],at:[e+.05,-1.6,n],top:[.8,.84],cut:[...f_(.82),[0,1,-1,.82],[0,1,1,.86]],bevel:.09,paint:Z.shell,faces:[{dir:[1,0,0],inset:.24,depth:.08,paint:Z.plate},{dir:[0,0,1],inset:.2,depth:.12,paint:Z.dark,slats:6}]}),r.box({size:[.3,2,1.2],at:[e+.66,-1.55,n],cut:[[1,1,0,.84],[1,-1,0,.84]],bevel:.07,paint:Z.rust}),r.box({size:[1.4,.5,2.05],at:[e+.05,-3.35,n],cut:f_(.84),bevel:.07,paint:Z.steel}),r.box({size:[.7,1.1,1.3],at:[e,-1.7,n-1.35],rot:[12,0,0],cut:[[0,1,-1,.86],[0,-1,-1,.86]],bevel:.06,paint:Z.plate,faces:[{dir:[1,0,0],inset:.14,depth:.05,paint:Z.brass}]}),Wf(r,[[e+.72,-.6,n-.6],[e+.72,-.6,n+.6],[e+.72,-2.7,n-.6],[e+.72,-2.7,n+.6]],[0,0,-90],.09,Z.steel);let i=new J,a=t+3.3;for(let e of[-.44,.44])i.lathe({at:[0,0,e],rot:m_,seg:22,paint:Z.steel,paints:{0:Z.frame,2:Z.brass,5:Z.frame,7:Z.dark,8:Z.dark,9:Z.dark},profile:[[.42,-.4],[.42,1.1],[.47,1.14],[.47,1.4],[.4,1.44],[.4,-a-.5],[.48,-a-.46],[.48,-a],[.33,-a],[.33,-a-1.2],[0,-a-1.2]]});return i.box({size:[.5,1.7,1.5],at:[.18,-1.15,0],cut:[[1,1,0,.8],[1,-1,0,.8]],bevel:.06,paint:Z.rust,faces:[{dir:[1,0,0],inset:.16,depth:.08,paint:Z.dark,slats:6}]}),{still:r,moving:i}}function __(){let[e,t,n]=qp,r=new J;for(let t of[-.6,-2.4])r.box({size:[.7,.5,.56],at:[e-.5,t,n],bevel:.04,paint:X.frame});r.box({size:[.66,3.6,1.24],at:[e,-1.35,n],top:[.7,.42],shift:[0,-.3],cut:[...f_(.78),[0,-1,1,.9]],bevel:.05,paint:Q.indigo,faces:[{dir:[1,0,0],inset:.16,depth:.05,paint:Q.deep}]}),r.box({size:[.5,2,.42],at:[e,-2,n+.72],rot:[-5,0,0],top:[.6,.7],cut:[[0,1,1,.74],[0,-1,1,.84]],bevel:.04,paint:Q.silver}),r.drum({radius:.34,height:.9,at:[e,-2.55,n-.7],rot:[0,0,90],seg:20,paint:X.frame,cap:X.core,dish:.05}),qf(r,[e+.34,-1.6,n+.05],[0,90,0],1.5,.045),r.box({size:[.12,.55,.14],at:[e+.32,.05,n-.2],bevel:.02,paint:Q.lemon});let i=new J,a=-(t+3);for(let e of[-1,1])i.box({size:[.36,a,.3],at:[0,-a/2,e*.33],top:[1.2,1.3],cut:[[0,-1,e,.94],[1,0,e,.8],[-1,0,e,.8]],bevel:.035,paint:Q.silver,faces:[{dir:[0,0,e],inset:.08,depth:.03,paint:Q.deep}]}),i.box({size:[.16,a*.86,.06],at:[0,-a*.5,e*.165],bevel:.01,paint:X.line});for(let e of[.25,.55])i.box({size:[.5,.2,.95],at:[0,-a*e,0],cut:f_(.84),bevel:.03,paint:X.frame});return{still:r,moving:i}}function v_(){let[e,t,n]=Jp,r=new J;for(let t of[-.7,-2.6])r.box({size:[1,.8,1.2],at:[e-.55,t,n],bevel:.07,paint:Z.frame});r.box({size:[1.3,3.8,1.8],at:[e+.05,-1.4,n],top:[.8,.8],cut:[...f_(.8),[0,1,1,.84]],bevel:.09,paint:Z.shell,faces:[{dir:[1,0,0],inset:.24,depth:.1,paint:Z.dark,slats:8}]}),r.box({size:[1.5,.36,2],at:[e+.05,-3.35,n],cut:f_(.82),bevel:.06,paint:Z.rust}),r.tube({path:[[e+.1,-.2,n-.9],[e+.2,.8,n-1.7],[e-.8,1.3,n-2],[e-1.7,.7,n-1.2]],radius:.24,rib:.16,steps:34,seg:12,paint:Z.brass}),Kf(r,[e+.05,-2.2,n-.92],[0,180,0],.9,1.4,12,61,[Z.frame,Z.dark,Z.steel]);let i=new J,a=t+3.2;for(let e of[-.42,.42])i.lathe({at:[0,0,e],rot:m_,seg:16,paint:Z.steel,paints:{0:Z.frame,1:Z.frame,6:Z.dark,7:Z.dark},profile:[[.34,-.3],[.34,1.2],[.22,1.24],[.22,-a-.4],[.3,-a-.36],[.3,-a],[.15,-a],[.15,-a-.6],[0,-a-.6]]});return{still:r,moving:i}}var y_={dawn:{count:8,shell:X.white,trim:X.navy,inner:X.dark,nose:X.orange,accent:X.orange,frame:X.frame,high:1.75,bore:.17},mute:{count:2,shell:Z.shell,trim:Z.rust,inner:Z.dark,nose:Z.brass,accent:Z.steel,frame:Z.frame,high:2.5,bore:.47},after:{count:16,shell:Q.indigo,trim:Q.silver,inner:Q.deep,nose:X.line,accent:Q.lemon,frame:X.frame,high:1.5,bore:.15}};function b_(e){let[t,n]=Zp(e.count);return t<4?[t*1.16+.2,1.35]:[t*.42+.36,n*.4+.42]}var x_=e=>[Yp[0],Yp[1]+.02,Yp[2]-b_(e)[1]/2];function S_(e){let{shell:t,trim:n,inner:r,nose:i,accent:a,frame:o,high:s,bore:c,count:l}=e,[u,d]=b_(e),[f,p,m]=Yp,h=new J,g=p-s;h.box({size:[.7,g-3,.9],at:[1.85,(g+3)/2,m+.1],rot:[0,0,-14],top:[.8,.8],cut:f_(.84),bevel:.05,paint:o}),h.drum({radius:.42,height:1.3,at:[f-.1,g-.02,m],rot:[0,0,90],seg:20,paint:o,cap:X.steel,dish:.06}),h.box({size:[u,s,d],at:[f,g+s/2,m],cut:[...f_(.88),[1,-1,0,.86],[0,-1,1,.86],[0,-1,-1,.86]],bevel:.06,paint:t,faces:[{dir:[1,0,0],inset:.16,depth:.06,paint:n},{dir:[0,0,1],inset:.16,depth:.05,paint:t},{dir:[0,0,-1],inset:.16,depth:.12,paint:r,slats:5},{dir:[0,1,0],inset:.1,depth:.16,paint:r}]}),h.box({size:[u+.08,.16,d+.08],at:[f,g+s*.3,m],cut:f_(.88),bevel:.03,paint:a});for(let e=0;e<l;e++){let[t,,n]=Qp(l,e);h.lathe({at:[t,p-.2,n],seg:l>4?12:22,paint:o,paints:{3:r},profile:[[c+.03,0],[c+.03,.17],[c,.17],[c,0]]}),h.lathe({at:[t,p-.2,n],seg:l>4?10:20,paint:i,profile:[[c*.82,-.05],[c*.8,.02],[c*.5,.1],[0,.15]]})}let _=new J;return _.box({size:[u-.06,.16,d-.02],at:[0,.1,d/2],cut:[[1,1,0,.94],[-1,1,0,.94],[0,1,1,.9]],bevel:.035,paint:t,faces:[{dir:[0,1,0],inset:.14,depth:.03,paint:n}]}),_.drum({radius:.12,height:u*.7,at:[0,.04,0],rot:[0,0,90],seg:12,paint:o}),{still:h,moving:_}}function C_({axis:[e,t,n]},r,i,a,o){let s=new J,c=Math.atan2(r[0]-e,t-r[1])*180/Math.PI,l=Math.hypot(r[0]-e,t-r[1]);return s.box({size:[i,l,i*1.3],at:[(r[0]+e)/2,(r[1]+t)/2,(r[2]+n)/2],rot:[0,0,c],top:[.82,.8],cut:f_(.84),bevel:.06,paint:a}),s.drum({radius:i*.72,height:i*1.5,at:[e+i*.35,t-i*.35,n],rot:[0,0,90],seg:24,paint:o,cap:X.steel,dish:.08}),s}function w_(){let e=new J;e.box({size:[1.25,1.35,2.7],at:[0,.1,-.7],top:[.8,.9],cut:[[1,0,-1,.84],[-1,0,-1,.84],[0,1,-1,.82],[0,-1,-1,.84]],bevel:.06,paint:X.white,faces:[{dir:[-1,0,0],inset:.18,depth:.06,paint:X.navy},{dir:[0,1,0],inset:.14,depth:.07,paint:X.dark,slats:7}]}),e.drum({radius:.86,height:1.15,at:[0,0,1.15],rot:p_,seg:8,paint:X.navy,cap:X.steel,bevel:.09,dish:.05});for(let t=0;t<6;t++)e.drum({radius:.17,height:1.24,at:[Math.sin(t/6*Math.PI*2)*.58,Math.cos(t/6*Math.PI*2)*.58,1.15],rot:p_,seg:12,paint:X.steel,bevel:.03});e.box({size:[1.32,.22,.24],at:[0,.5,.35],bevel:.03,paint:X.orange}),e.box({size:[.4,.42,1.1],at:[.5,.85,-.1],cut:[[0,1,1,.8]],bevel:.04,paint:X.frame}),e.drum({radius:.15,height:.1,at:[.5,.88,.48],rot:p_,seg:16,paint:X.sensor,bevel:.02});let t=$p.reach,n=new J;n.lathe({at:[0,0,0],rot:p_,seg:26,paint:X.frame,paints:{1:X.steel,3:X.white,5:X.steel,7:X.steel,9:X.navy,11:X.dark,12:X.dark,13:X.dark},profile:[[.5,1.6],[.62,1.7],[.62,1.95],[.52,2],[.52,3.5],[.46,3.55],[.46,3.8],[.38,3.84],[.38,t-1.1],[.6,t-1.05],[.6,t-.05],[.56,t],[.36,t],[.36,t-1.4],[0,t-1.4]]});for(let e of[t-.8,t-.42])n.box({size:[1.3,.36,.16],at:[0,0,e],bevel:.02,paint:X.dark});return{pedestal:C_($p,[-1.75,3.1,-.3],.72,X.frame,X.frame),breech:e,barrel:n}}function T_(){let e=new J;e.box({size:[1.75,1.8,3.2],at:[0,.15,-.7],top:[.8,.9],cut:[[1,0,-1,.82],[-1,0,-1,.82],[0,1,-1,.8],[0,-1,-1,.82],[0,1,1,.86]],bevel:.09,paint:Z.shell,faces:[{dir:[-1,0,0],inset:.24,depth:.08,paint:Z.plate},{dir:[0,1,0],inset:.2,depth:.12,paint:Z.dark,slats:6}]}),e.box({size:[1.9,1.1,1],at:[0,0,-2.5],cut:[[0,1,-1,.8],[0,-1,-1,.8],[1,0,-1,.84],[-1,0,-1,.84]],bevel:.09,paint:Z.steel}),e.box({size:[1.9,.5,1.6],at:[0,.75,.3],cut:[[0,1,1,.76]],bevel:.07,paint:Z.rust});for(let t of[-.74,.74])e.lathe({at:[t,-.6,-.4],rot:p_,seg:14,paint:Z.steel,paints:{0:Z.frame,1:Z.frame},profile:[[.24,-1.2],[.24,1.4],[.15,1.45],[.15,3.2],[0,3.2]]});let t=$p.reach,n=new J;n.lathe({at:[0,0,0],rot:p_,seg:28,paint:Z.shell,paints:{1:Z.steel,3:Z.frame,5:Z.brass,7:Z.frame,9:Z.steel,11:Z.dark,12:Z.dark,13:Z.dark},profile:[[.7,.9],[.86,1],[.86,1.5],[.74,1.55],[.74,3.3],[.82,3.36],[.82,3.6],[.66,3.66],[.66,t-1.2],[.92,t-1.1],[.92,t-.06],[.86,t],[.56,t],[.56,t-1.8],[0,t-1.8]]});for(let e=0;e<4;e++)n.box({size:[2,.34,.2],at:[0,0,t-.6],rot:[0,0,e*45],bevel:.03,paint:Z.dark});return{pedestal:C_($p,[-1.75,3.1,-.3],.95,Z.frame,Z.frame),breech:e,barrel:n}}function E_(){let e=new J;e.box({size:[.95,1,3],at:[0,.08,-.9],top:[.7,.72],shift:[0,-.3],cut:[[1,0,-1,.8],[-1,0,-1,.8],[0,1,-1,.82]],bevel:.05,paint:Q.indigo,faces:[{dir:[-1,0,0],inset:.16,depth:.05,paint:Q.deep}]});for(let t of[-.2,.5,1.2])e.drum({radius:.56,height:.42,at:[0,0,t],rot:p_,seg:24,paint:X.frame,cap:Q.silver,bevel:.05});for(let t of[.15,.85])e.drum({radius:.47,height:.26,at:[0,0,t],rot:p_,seg:24,paint:X.core,bevel:.02});e.box({size:[.24,.7,2.2],at:[0,.8,-1.3],top:[.8,.5],shift:[0,-.4],cut:[[0,1,-1,.84]],bevel:.03,paint:Q.silver});let t=$p.reach,n=new J;for(let e of[-1,1])n.box({size:[.62,.34,t-1.2],at:[0,e*.36,(t+1.2)/2],cut:[[1,e,0,.8],[-1,e,0,.8],[0,e,1,.94]],bevel:.04,paint:Q.silver,faces:[{dir:[0,e,0],inset:.12,depth:.04,paint:Q.deep}]}),n.box({size:[.2,.06,t-1.6],at:[0,e*.17,(t+1.1)/2],bevel:.012,paint:X.line});for(let e of[2.3,3.7,5.1])n.box({size:[.8,1.16,.26],at:[0,0,e],cut:[[1,1,0,.8],[-1,1,0,.8],[1,-1,0,.8],[-1,-1,0,.8]],bevel:.04,paint:e===3.7?Q.lemon:X.frame});return{pedestal:C_($p,[-1.75,3.1,-.3],.6,X.frame,X.frame),breech:e,barrel:n}}function D_(){let{reach:e}=em,t=new J;t.box({size:[2,2,3],at:[0,.1,-.4],top:[.8,.86],cut:[[1,0,-1,.82],[-1,0,-1,.82],[0,1,-1,.8],[0,1,1,.86]],bevel:.1,paint:Z.shell,faces:[{dir:[-1,0,0],inset:.26,depth:.1,paint:Z.rust},{dir:[0,1,0],inset:.24,depth:.14,paint:Z.dark,slats:5}]});let n=new J;return n.lathe({at:[0,0,0],rot:p_,seg:26,paint:Z.frame,paints:{1:Z.steel,3:Z.shell,5:Z.brass,9:Z.dark,10:Z.heat},profile:[[.8,.9],[.98,1],[.98,1.4],[.84,1.46],[.84,e-1.3],[1.04,e-1.2],[1.04,e-.06],[.98,e],[.68,e],[.68,e-1.2],[0,e-1.2]]}),{pedestal:C_(em,[-2,3.9,-1],1.15,Z.frame,Z.frame),breech:t,barrel:n}}var O_=new zt().setFromUnitVectors(new R(0,0,1),new R(-.2,.84,-.5).normalize()),k_=2.3,A_=-1.9,j_=new R(0,0,1),M_=new Map;function N_(e,t,...n){let r=M_.get(e);return r||(r=t().map(e=>n.reduce((e,t)=>d_(e,t),e.toGeometry())),M_.set(e,r)),r}var P_=e=>[e.still,e.moving],F_={dawn:h_,mute:g_,after:__},I_={dawn:w_,mute:T_,after:E_},L_=e=>[e.pedestal,e.breech,e.barrel],R_={dawn:-3.3,mute:-3.3,after:-3},z_=class{body;gun;pod;cannon;recoil={gun:0,pod:0,cannon:0};spin=0;whirl=0;lid=0;podOpen=0;deploy=0;rotary=!1;aim=new zt;want=new zt;dir=new R;constructor(e,t,n=null){this.body=e;let r=(n,r=!1)=>{let i=()=>{let e=new Ir(void 0,t);return e.castShadow=!0,e.receiveShadow=!0,e},a=new Hn,o=i(),s=new Hn,c=i(),l=r?i():null;return a.add(o,s),l&&s.add(l),s.add(c),e.bones[n].add(a),{root:a,still:o,pivot:s,frame:l,slider:c}};if(this.gun=r(`foreL`),this.pod=n===`mute`?null:r(`chest`),this.cannon=r(`chest`,!0),n===`mute`)this.fill(this.gun,N_(`foe-burster`,()=>P_(v_())),[Jp[0],-3.2,Jp[2]]),this.fill(this.cannon,N_(`foe-mortar`,()=>L_(D_())),em.axis);else if(n===`after`)this.fill(this.gun,N_(`foe-beam`,()=>P_(__()),Vf),[qp[0],R_.after,qp[2]]),this.fill(this.pod,N_(`foe-pod`,()=>P_(S_(y_.after)),Vf),x_(y_.after)),this.cannon.root.visible=!1;else for(let e of[`gun`,`pod`,`cannon`])this.fit(e,`dawn`,!1)}fill(e,t,n){e.still.geometry=t[0],e.frame&&(e.frame.geometry=t[1]),e.slider.geometry=t[e.frame?2:1],e.pivot.position.set(...n)}fit(e,t,n){let r=`${e}-${t}`,i=n?[Hf]:[],a=e=>N_(n?`${r}-proto`:r,e,...i);e===`gun`?(this.fill(this.gun,a(()=>P_(F_[t]())),[qp[0],R_[t],qp[2]]),this.rotary=t===`dawn`,this.whirl=this.spin=0):e===`pod`?this.fill(this.pod,a(()=>P_(S_(y_[t]))),x_(y_[t])):this.fill(this.cannon,a(()=>L_(I_[t]())),$p.axis)}on(e){return e===`foreL`?[this.gun.still,this.gun.slider]:[]}get meshes(){return[this.gun,this.pod,this.cannon].flatMap(e=>e&&e.root.visible?[e.still,...e.frame?[e.frame]:[],e.slider]:[])}reset(){this.recoil.gun=this.recoil.pod=this.recoil.cannon=0,this.whirl=this.lid=this.podOpen=this.deploy=0,this.aim.copy(O_);for(let e of this.meshes)e.visible=!0;this.update(0,null)}kick(e){this.recoil[e]=1,e===`gun`&&(this.whirl=26),e===`pod`&&(this.podOpen=.6)}update(e,t){let{gun:n,pod:r,cannon:i,recoil:a}=this;if(a.gun*=Math.exp(-(this.rotary?26:11)*e),a.cannon*=Math.exp(-5.5*e),this.whirl*=Math.exp(-2.6*e),this.spin=(this.spin+this.whirl*e)%(Math.PI*2),n.pivot.rotation.y=this.rotary?this.spin:0,n.slider.position.y=a.gun*(this.rotary?.22:.85),this.podOpen-=e,this.lid+=(+(this.podOpen>0)-this.lid)*K(this.podOpen>0?40:6,e),r&&(r.pivot.rotation.x=this.lid*A_),this.deploy=W(this.deploy+(t?e/.13:-e/.45),0,1),t){let n=this.body.bones.chest.getWorldQuaternion(this.want).invert();this.dir.copy(t).applyQuaternion(n),this.want.setFromUnitVectors(j_,this.dir.normalize()),this.aim.slerp(this.want,K(24,e))}else this.aim.slerp(O_,K(7,e));i.pivot.quaternion.copy(this.aim),i.slider.position.z=-a.cannon*1.25-(1-iu(this.deploy))*k_}},B_=[{from:`thighL`,a:[.3,-2.1,-.66],to:`shinL`,b:[.3,-.95,-.92],radius:.16,sleeve:1.15},{from:`thighL`,a:[-.28,-2.1,-.66],to:`shinL`,b:[-.28,-.95,-.92],radius:.16,sleeve:1.15},{from:`shinL`,a:[.5,-3.55,.72],to:`footL`,b:[.46,-.3,1.25],radius:.13,sleeve:.7},{from:`shinL`,a:[-.5,-3.55,.72],to:`footL`,b:[-.46,-.3,1.25],radius:.13,sleeve:.7},{from:`hips`,a:[.62,.3,-.72],to:`chest`,b:[.8,-.35,-.8],radius:.15,sleeve:.85}];function V_(e){let t=e=>e.replace(/L$/,`R`);return e.flatMap(e=>[e,{...e,from:t(e.from),to:t(e.to),a:[-e.a[0],e.a[1],e.a[2]],b:[-e.b[0],e.b[1],e.b[2]]}])}var H_=new R(0,1,0),U_=class{rig;specs;group=new Hn;sleeves;rods;tmp={m:new z,q:new zt,a:new R,b:new R,d:new R,s:new R};constructor(e,t,n,r,i,a){this.rig=e,this.specs=t;let o=new J;o.lathe({at:[0,0,0],seg:18,paint:r,paints:{0:i,5:a,6:a,7:i},profile:[[0,-.05],[.8,-.05],[1,.02],[1,.62],[1.14,.64],[1.14,.78],[1,.8],[1,.97],[.62,1],[0,1]]});let s=new J;s.lathe({at:[0,0,0],seg:16,paint:i,paints:{0:r,1:r,2:r},profile:[[0,-.04],[.95,-.04],[.95,.1],[.56,.13],[.56,1],[0,1]]}),[this.sleeves,this.rods]=[o,s].map(e=>{let r=new Fs(e.toGeometry(),n,t.length);return r.castShadow=!0,r.receiveShadow=!0,r.frustumCulled=!1,this.group.add(r),r})}update(){let{m:e,q:t,a:n,b:r,d:i,s:a}=this.tmp;this.specs.forEach((o,s)=>{let c=this.rig.joint(o.from),l=this.rig.joint(o.to);n.set(...o.a).applyQuaternion(c.q).add(c.p),r.set(...o.b).applyQuaternion(l.q).add(l.p),i.subVectors(r,n);let u=Math.max(i.length(),.01);i.divideScalar(u);let d=Math.min(o.sleeve,u*.94);this.sleeves.setMatrixAt(s,e.compose(n,t.setFromUnitVectors(H_,i),a.set(o.radius,d,o.radius))),this.rods.setMatrixAt(s,e.compose(r,t.setFromUnitVectors(H_,i.negate()),a.set(o.radius,u-d*.5,o.radius)))}),this.sleeves.instanceMatrix.needsUpdate=!0,this.rods.instanceMatrix.needsUpdate=!0}},W_=e=>[[1,0,1,e],[-1,0,1,e],[1,0,-1,e],[-1,0,-1,e]];function G_(e,t,n,r,i=.12,a=Q.silver){e.extrude({outline:t,thick:i,bevel:.03,at:n,rot:[r[0],r[1]-90,r[2]],paint:a,edgePaint:Q.pale})}function K_(){let e=new J;e.box({size:[1.35,1.4,1.7],at:[.42,-.1,0],cut:[[1,1,0,.8],[1,-1,0,.84]],bevel:.05,paint:X.dark}),Kf(e,[.5,-.4,.86],[0,0,0],1,.7,12,83),Kf(e,[.5,-.4,-.86],[0,180,0],1,.7,12,89),e.box({size:[1.9,.62,3.2],at:[.72,.78,-.15],rot:[-5,0,-9],top:[.62,.72],shift:[-.12,-.3],cut:[[1,0,1,.7],[-1,0,1,.76],[0,1,1,.78],[1,1,0,.88],[1,0,-1,.84]],bevel:.05,paint:Q.indigo,faces:[{dir:[0,1,0],inset:.16,depth:.04,paint:Q.deep}]}),e.box({size:[.5,.2,2.5],at:[.7,1.16,-.35],rot:[-5,0,-9],top:[.7,.8],cut:[[0,1,1,.8]],bevel:.035,paint:Q.silver}),G_(e,[[1.5,.35],[.9,.62],[-1.5,.75],[-2.5,1.05],[-1.9,.2],[-.4,-.35],[1,-.2]],[1.62,.12,0],[0,0,-5],.2,Q.indigo),G_(e,[[1.35,.3],[.7,.5],[-1.6,.45],[-3,.7],[-2.2,-.15],[-.5,-.55],[.9,-.35]],[1.86,-.5,0],[0,0,4],.17,Q.silver),G_(e,[[1.05,.3],[.5,.42],[-1.4,.3],[-3.3,.35],[-2.2,-.42],[-.6,-.8],[.6,-.5]],[1.98,-1.12,0],[0,0,11],.15,Q.silver),qf(e,[1.98,-.52,-.5],[83,0,0],1.7,.045),e.box({size:[.12,.12,1.3],at:[2.06,-1.16,-.5],rot:[0,0,11],bevel:.02,paint:Q.lemon});for(let t of[1,-1]){e.box({size:[1.15,.6,.5],at:[.74,.28,t*1.24],rot:[0,0,-7],cut:[[1,0,t,.78],[0,-1,t,.8],[0,1,t,.84]],bevel:.045,paint:Q.deep});for(let n of[.44,1.02])Gf(e,[n,.28,t*1.46],[t*-90,0,0],.22,.26)}e.box({size:[.46,.5,1.5],at:[1.78,.74,0],rot:[0,0,2],cut:[[1,1,0,.8],[0,1,1,.82],[0,1,-1,.86]],bevel:.04,paint:X.frame});for(let t of[.42,-.42])Gf(e,[2.02,.74,t],[0,0,94],.25,.3);return e}function q_(){let e=new J;return e.drum({radius:.5,height:1.02,rot:[0,0,90],seg:24,paint:X.frame,cap:X.steel,dish:.08}),e.box({size:[.7,1,.78],at:[0,-.62,0],cut:W_(.84),bevel:.04,paint:X.dark}),Kf(e,[0,-.72,.39],[0,0,0],.5,.6,8,97),e.box({size:[1.04,2,1.16],at:[0,-1.8,0],top:[.74,.8],cut:W_(.78),bevel:.045,paint:Q.deep,faces:[{dir:[-1,0,0],inset:.13,depth:.07,paint:X.dark,slats:8}]}),e.box({size:[.84,2.1,.34],at:[.02,-1.72,.55],rot:[-5,0,0],top:[.6,1],cut:[[1,0,1,.74],[-1,0,1,.74],[1,1,0,.84],[-1,1,0,.84]],bevel:.045,paint:Q.silver}),e.box({size:[.98,.18,1.1],at:[0,-2.84,0],cut:W_(.82),bevel:.03,paint:X.steel}),G_(e,[[.5,-2.9],[.78,-1.6],[.5,.2],[-.35,1.7],[-1.5,3.3],[-1.25,1.2],[-.72,-.6],[-.5,-2.7]],[.72,0,0],[0,0,-4],.24,Q.indigo),G_(e,[[.42,-3.6],[.56,-2.2],[.3,-.4],[-.45,.9],[-.62,.7],[-.36,-1.2],[-.2,-3.3]],[.95,0,.02],[0,0,-4],.16,Q.silver),e.box({size:[.4,.5,.7],at:[.62,-.9,0],rot:[0,0,-4],bevel:.04,paint:X.frame}),e.box({size:[.4,.5,.6],at:[.7,-2.4,0],rot:[0,0,-4],bevel:.04,paint:X.frame}),qf(e,[1,-1.7,.1],[0,90,-4],1.5,.045),e.box({size:[.1,.62,.12],at:[.9,1.5,-.62],rot:[34,0,-4],bevel:.02,paint:Q.lemon}),Wf(e,[[1.06,-.75,0],[1.12,-2.6,.1]],[0,0,-94],.06),e}function J_(){let e=new J;return e.drum({radius:.62,height:1.14,rot:[0,0,90],seg:28,paint:X.frame,cap:X.steel,dish:.09}),e.drum({radius:.36,height:1.26,rot:[0,0,90],seg:20,paint:X.steel,bevel:.05,dish:.05}),e.lathe({seg:18,paint:X.dark,profile:[[0,-4.5],[.4,-4.5],[.4,-3.7],[.52,-3.5],[.52,-.4],[0,-.4]]}),e.box({size:[.92,2.2,.62],at:[0,.55,.84],rot:[-12,0,0],top:[.34,.5],shift:[0,-.02],cut:[[1,0,1,.74],[-1,0,1,.74],[1,-1,0,.84],[-1,-1,0,.84]],bevel:.05,paint:Q.silver}),e.box({size:[.34,.9,.2],at:[0,.2,1.16],rot:[-12,0,0],top:[.6,1],bevel:.03,paint:Q.deep}),e.box({size:[1.16,3.2,.8],at:[0,-2.2,.86],rot:[-3,0,0],top:[.8,.9],cut:[[1,0,1,.68],[-1,0,1,.68],[1,-1,0,.9],[-1,-1,0,.9]],bevel:.055,paint:Q.indigo}),e.box({size:[.3,2.7,.3],at:[0,-2.2,1.24],rot:[-3,0,0],top:[.7,1],cut:[[1,0,1,.76],[-1,0,1,.76]],bevel:.035,paint:Q.silver}),e.box({size:[.96,3,1.4],at:[0,-2.05,-.3],top:[.84,.7],shift:[0,.2],cut:[[0,1,-1,.82],[0,-1,-1,.86]],bevel:.045,paint:Q.deep,faces:[{dir:[0,0,-1],inset:.14,depth:.15,paint:X.steel,slats:11}]}),Uf(e,e=>{e.box({size:[.4,2.7,1.9],at:[.74,-1.9,-.2],rot:[0,0,3],top:[.8,.66],shift:[0,.2],cut:[[1,0,1,.78],[1,0,-1,.82],[0,1,-1,.86],[1,-1,0,.9]],bevel:.05,paint:Q.indigo,faces:[{dir:[1,0,0],inset:.18,depth:.05,paint:Q.deep}]}),G_(e,[[.6,-.5],[.5,.5],[-1.2,1.7],[-2.6,2.6],[-1.9,1],[-.9,-.5]],[1.02,-1.6,-.3],[0,-7,3],.13,Q.silver),G_(e,[[.6,-.4],[.4,.5],[-1,1.1],[-2.1,1.5],[-1.5,.4],[-.7,-.6]],[1,-2.75,-.3],[0,-11,3],.11,Q.silver),e.box({size:[.09,.09,1.1],at:[1.13,-1.18,-.75],rot:[38,0,3],bevel:.02,paint:Q.lemon}),e.box({size:[.72,.95,.9],at:[.48,-2.95,-1],rot:[30,0,0],cut:[[1,0,-1,.84],[0,1,-1,.84]],bevel:.045,paint:X.frame}),Gf(e,[.46,-3.22,-1.18],[36,0,0],.42,.78)}),qf(e,[0,-2.3,1.4],[-3,0,0],1.5,.04),e.box({size:[1.56,.62,1.3],at:[0,-3.88,.3],rot:[8,0,0],top:[.76,.84],cut:[[1,0,1,.72],[-1,0,1,.72],[1,0,-1,.84],[-1,0,-1,.84]],bevel:.05,paint:Q.silver}),e}function Y_(){let e=new J;e.box({size:[.55,1.1,.74],at:[.25,.35,0],cut:[[1,1,0,.84],[0,1,-1,.84],[0,1,1,.84]],bevel:.04,paint:X.frame}),e.drum({radius:.48,height:1,at:[.55,.3,0],rot:[0,0,90],seg:24,paint:X.frame,cap:X.steel,dish:.08}),e.box({size:[.5,4.5,.66],at:[.62,2.7,-.1],bevel:.04,paint:X.dark}),Kf(e,[.89,1.3,-.05],[0,90,0],.56,.8,8,101),e.box({size:[.78,3.9,1.1],at:[.62,3.1,-.02],top:[.6,.5],shift:[0,-.2],cut:W_(.76),bevel:.05,paint:Q.indigo,faces:[{dir:[0,0,1],inset:.12,depth:.07,paint:X.dark,slats:14}]}),G_(e,[[.55,1.2],[.62,3.4],[.2,6.2],[-.75,8.6],[-.55,5.4],[-.5,2.6],[-.2,1.1]],[1.06,0,-.05],[0,0,-4],.15,Q.silver),G_(e,[[.3,1],[.28,3],[-.4,5.2],[-1.8,7.3],[-1.2,4.4],[-.8,2.2],[-.4,.9]],[1.24,0,-.35],[0,0,-8],.12,Q.indigo),G_(e,[[.1,.8],[0,2.4],[-.9,4],[-2.5,5.4],[-1.7,3.2],[-1,1.5],[-.5,.7]],[1.4,0,-.5],[0,0,-12],.11,Q.silver),qf(e,[1.3,4.4,.08],[4,0,-4],2.6,.04),e.box({size:[.17,.9,.14],at:[1.54,7.6,-.52],rot:[18,0,-4],bevel:.03,paint:Q.lemon});for(let[t,n]of[[2.2,.5],[4.1,.4]])e.box({size:[n*1.6,n*2.4,.5],at:[.62,t,-.84],cut:[[1,0,-1,.82],[-1,0,-1,.82]],bevel:.04,paint:X.frame}),Gf(e,[.62,t,-1],[80,0,0],n,n*1.6);return e}function X_(){let e=new J;e.lathe({seg:14,paint:X.dark,profile:[[0,-2.3],[.18,-2.3],[.18,1.9],[0,1.9]]});for(let t=0;t<12;t++)e.box({size:[.42,.2,.46],at:[0,-1.95+t*.32,0],rot:[0,t%2?45:0,0],cut:W_(.8),bevel:.03,paint:t%2?Q.deep:X.frame});e.box({size:[.38,.7,.52],at:[0,-2.5,0],top:[.8,.9],cut:[[0,-1,1,.78],[0,-1,-1,.78]],bevel:.05,paint:Q.lemon}),e.extrude({outline:[[-1.9,1.5],[-.5,1.85],[.6,1.85],[1.5,2.6],[.55,2.7],[-.6,2.7]],thick:e=>Math.abs(e)>1.2?.1:.5,bevel:.05,rot:[0,-90,0],paint:Q.indigo,edgePaint:Q.silver}),e.box({size:[.6,1.1,.8],at:[0,2.9,-.1],top:[.7,.8],cut:W_(.8),bevel:.05,paint:Q.deep,faces:[{dir:[1,0,0],inset:.12,depth:.06,paint:X.dark,slats:5},{dir:[-1,0,0],inset:.12,depth:.06,paint:X.dark,slats:5}]}),e.extrude({outline:[[-.42,3.2],[.36,3.2],[.5,6.4],[.5,9.8],[.34,13],[-.3,14.3],[-.24,12.4],[-.08,9.6],[-.12,6.4]],thick:e=>e>.25?.14:.3,bevel:.05,rot:[0,-90,0],paint:X.steel,edgePaint:Q.pale}),e.extrude({outline:[[-.3,3.3],[.16,3.3],[.24,5.6],[.1,7.6],[-.08,7],[-.12,5]],thick:.42,bevel:.05,rot:[0,-90,0],paint:Q.indigo,edgePaint:Q.silver});for(let t=0;t<5;t++)e.box({size:[.36,.2,.18],at:[0,8.3+t*.62,.16-t*.02],bevel:.025,paint:Q.deep});return e.extrude({outline:[[.34,3.5],[.52,3.8],[.7,6.4],[.7,9.8],[.52,13.2],[-.34,14.6],[.26,13],[.42,9.8],[.42,6.4]],thick:e=>e>.5?.03:.13,bevel:.01,rot:[0,-90,0],paint:X.core}),e}var Z_=[Z.frame,Z.dark,Z.steel,Z.frame,Z.brass],Q_=e=>[[1,0,1,e],[-1,0,1,e],[1,0,-1,e],[-1,0,-1,e]];function $_(e,t,n,r,i){e.lathe({at:t,rot:n,seg:16,paint:Z.steel,paints:{0:Z.dark,1:Z.frame,2:Z.frame,3:Z.brass},profile:[[0,0],[i,0],[i,r*.55],[i*1.12,r*.56],[i*1.12,r*.63],[i*.62,r*.65],[i*.62,r],[0,r]]})}function ev(){let e=new J;e.box({size:[1.6,1.7,2.1],at:[.45,-.12,0],cut:[[1,1,0,.8],[1,-1,0,.84]],bevel:.05,paint:X.dark}),Kf(e,[.55,-.5,1.06],[0,0,0],1.2,.9,14,61,Z_),Kf(e,[.55,-.5,-1.06],[0,180,0],1.2,.9,14,67,Z_),e.box({size:[2.95,1.15,3.7],at:[.95,.95,0],rot:[0,0,-11],top:[.74,.76],shift:[-.24,0],cut:[[1,1,0,.85],[1,0,1,.8],[1,0,-1,.8],[0,1,1,.86],[0,1,-1,.86]],bevel:.1,paint:Z.shell,faces:[{dir:[0,1,0],inset:.28,depth:.07,paint:Z.shell,then:{inset:.24,depth:-.1,paint:Z.plate}}]});for(let t of[-1,1])e.box({size:[2.2,.16,.2],at:[.85,1.58,t],rot:[0,0,-11],bevel:.04,paint:Z.steel});e.box({size:[.62,3.3,3.5],at:[2.24,-.72,0],rot:[0,0,8],top:[1,.94],cut:[[0,-1,1,.78],[0,-1,-1,.78],[1,1,0,.86],[1,-1,0,.9],[0,1,1,.9],[0,1,-1,.9]],bevel:.09,paint:Z.shell,faces:[{dir:[1,0,0],inset:.32,depth:.09,paint:Z.rust}]}),e.box({size:[.34,.42,2.9],at:[2.62,-.75,0],rot:[0,0,8],cut:[[1,1,0,.8],[1,-1,0,.8]],bevel:.055,paint:Z.steel}),e.box({size:[.3,.9,1.5],at:[2.5,-1.75,0],rot:[0,0,8],cut:[[1,-1,0,.8],[0,-1,1,.8],[0,-1,-1,.8]],bevel:.05,paint:Z.plate,faces:[{dir:[1,0,0],inset:.12,depth:.1,paint:Z.dark,slats:5}]});for(let t of[-1.2,0,1.2])e.lathe({at:[2,1.25,t],rot:[0,0,-42],seg:10,paint:Z.steel,paints:{0:Z.frame,1:Z.frame},profile:[[.34,-.1],[.34,.2],[.25,.27],[.02,1.15]]});for(let t of[1,-1]){e.box({size:[1.4,.8,.5],at:[.74,.28,t*1.3],rot:[0,0,-7],cut:[[1,0,t,.8],[0,-1,t,.8]],bevel:.05,paint:Z.plate});for(let n of[.44,1.02])Gf(e,[n,.28,t*1.46],[t*-90,0,0],.24,.26)}e.box({size:[.6,.66,1.8],at:[1.8,.74,0],bevel:.05,paint:Z.frame});for(let t of[.42,-.42])Gf(e,[2.02,.74,t],[0,0,94],.27,.66);return Wf(e,[[2.62,.25,1.3],[2.62,.25,-1.3],[2.42,-1.5,1.2],[2.42,-1.5,-1.2]],[0,0,-82],.11,Z.steel),e}function tv(){let e=new J;e.drum({radius:.62,height:1.3,rot:[0,0,90],seg:26,paint:X.frame,cap:X.steel,dish:.1}),e.box({size:[.9,1,1],at:[0,-.62,0],cut:Q_(.84),bevel:.05,paint:X.dark}),Kf(e,[0,-.72,.5],[0,0,0],.65,.6,9,15,Z_),e.box({size:[1.75,2.15,1.95],at:[.02,-1.82,0],top:[.68,.7],cut:[...Q_(.8),[0,-1,1,.9],[0,-1,-1,.9]],bevel:.08,paint:Z.shell,faces:[{dir:[0,0,1],inset:.2,depth:.07,paint:Z.plate},{dir:[0,0,-1],inset:.2,depth:.12,paint:Z.dark,slats:6},{dir:[-1,0,0],inset:.2,depth:.07,paint:Z.plate}]}),e.box({size:[1.86,.34,2.02],at:[.02,-2.78,0],cut:Q_(.82),bevel:.05,paint:Z.steel});let t=[0,0,-3];e.box({size:[.7,3.3,1.75],at:[1.12,-1.45,0],rot:t,top:[.86,.8],cut:[[1,1,0,.82],[1,-1,0,.88],[0,-1,1,.82],[0,-1,-1,.82],[1,0,1,.86],[1,0,-1,.86]],bevel:.085,paint:Z.rust,faces:[{dir:[1,0,0],inset:.2,depth:.08,paint:Z.shell}]});for(let n of[.42,-.42])e.lathe({at:[1.5,-4.35,n],rot:t,seg:16,paint:Z.steel,paints:{0:Z.steel,3:Z.brass,4:Z.frame,5:Z.frame},profile:[[.02,-.75],[.27,-.1],[.27,1.5],[.33,1.52],[.33,1.72],[.36,1.76],[.36,3.6],[.2,3.72],[0,3.72]]});return e.box({size:[.5,.42,1.5],at:[1.42,-2.7,0],rot:t,cut:[[1,1,0,.8],[1,-1,0,.8]],bevel:.05,paint:Z.plate}),e.box({size:[.5,.42,1.5],at:[1.36,-1.1,0],rot:t,cut:[[1,1,0,.8],[1,-1,0,.8]],bevel:.05,paint:Z.plate}),qf(e,[1.66,-1.9,0],[0,90,-3],1,.05),$_(e,[.1,-1,-.95],[-16,0,0],2.3,.3),Wf(e,[[-.45,-1.15,.82],[.5,-1.15,.82],[-.55,-2.35,1],[.6,-2.35,1]],[83,0,0],.09,Z.steel),e}function nv(){let e=new J;return e.drum({radius:.74,height:1.45,rot:[0,0,90],seg:28,paint:X.frame,cap:X.steel,dish:.1}),e.lathe({seg:18,paint:X.dark,profile:[[0,-4.5],[.48,-4.5],[.48,-3.7],[.6,-3.5],[.6,-.4],[0,-.4]]}),e.box({size:[1.5,1.7,.86],at:[0,.24,.92],rot:[-8,0,0],top:[.74,.72],cut:[[1,0,1,.76],[-1,0,1,.76],[0,-1,1,.8],[0,1,1,.86]],bevel:.08,paint:Z.rust,faces:[{dir:[0,0,1],inset:.18,depth:.05,paint:Z.shell}]}),e.lathe({at:[0,.2,1.3],rot:[82,0,0],seg:8,paint:Z.steel,profile:[[.3,-.1],[.3,.12],[.02,.72]]}),e.box({size:[2.5,3.1,2.7],at:[0,-2.3,-.02],top:[.6,.62],shift:[0,.12],cut:Q_(.8),bevel:.1,paint:Z.shell,faces:[{dir:[0,0,1],inset:.28,depth:.08,paint:Z.plate},{dir:[1,0,0],inset:.32,depth:.09,paint:Z.plate},{dir:[-1,0,0],inset:.32,depth:.09,paint:Z.plate}]}),e.box({size:[.9,2.2,.5],at:[0,-2.2,1.24],rot:[-11,0,0],top:[.72,1],cut:[[1,0,1,.76],[-1,0,1,.76],[0,-1,1,.84]],bevel:.07,paint:Z.plate}),qf(e,[0,-2.2,1.5],[-11,0,0],1.1,.05),e.box({size:[2.66,.36,2.86],at:[0,-3.72,-.02],cut:Q_(.82),bevel:.055,paint:Z.steel}),Uf(e,e=>{e.box({size:[.5,1.5,1.3],at:[1.18,-1.5,-.1],rot:[0,0,10],cut:[[1,1,0,.8],[1,-1,0,.84],[1,0,1,.84],[1,0,-1,.84]],bevel:.07,paint:Z.rust}),e.lathe({at:[1.5,-4.15,-.1],rot:[0,0,6],seg:12,paint:Z.steel,paints:{2:Z.brass,3:Z.frame,4:Z.frame},profile:[[.02,-.35],[.2,.2],[.2,1.3],[.28,1.34],[.28,2.7],[.1,2.8],[0,2.8]]}),e.box({size:[.82,.95,.9],at:[.5,-2.95,-1.02],rot:[30,0,0],cut:[[1,0,-1,.84],[0,1,-1,.84]],bevel:.05,paint:Z.frame}),Gf(e,[.46,-3.22,-1.18],[36,0,0],.42,.62,Z.frame),Wf(e,[[.85,-3.2,1.22],[.62,-1.3,.92]],[80,0,0],.1,Z.steel)}),e}function rv(){let e=new J;e.box({size:[.7,1.1,.9],at:[.25,.35,0],cut:[[1,1,0,.84],[0,1,-1,.84],[0,1,1,.84]],bevel:.05,paint:Z.frame}),e.drum({radius:.56,height:1.15,at:[.55,.3,0],rot:[0,0,90],seg:24,paint:Z.frame,cap:Z.steel,dish:.08}),e.lathe({at:[.66,.9,.05],seg:28,paint:Z.shell,paints:{0:Z.frame,2:Z.steel,4:Z.steel,6:Z.steel,7:Z.frame},profile:[[0,0],[.6,0],[.86,.3],[.86,1.9],[.94,1.95],[.94,2.2],[.86,2.25],[.86,3.5],[.62,3.85],[0,3.85]]});for(let t of[1.55,4])e.box({size:[2.02,.34,1.6],at:[.66,t,.02],cut:Q_(.8),bevel:.05,paint:Z.frame});e.box({size:[.42,3.4,1.5],at:[1.5,2.75,-.05],rot:[0,0,-2],top:[1,.8],cut:[[1,1,0,.84],[1,-1,0,.84],[0,1,1,.84],[0,-1,1,.84],[0,1,-1,.84],[0,-1,-1,.84]],bevel:.07,paint:Z.rust,faces:[{dir:[1,0,0],inset:.2,depth:.12,paint:Z.dark,slats:9}]}),qf(e,[.66,2.75,.95],[0,0,0],1.7,.06);for(let[t,n]of[[2.2,.5],[4.1,.4]])e.box({size:[n*2.2,n*2.4,.6],at:[.62,t,-.84],cut:[[1,0,-1,.86],[-1,0,-1,.86]],bevel:.05,paint:Z.plate}),Gf(e,[.62,t,-1],[80,0,0],n,n*1.35,Z.frame);for(let[t,n,r]of[[.38,.32,1.7],[.95,-.22,2.3]])e.lathe({at:[t,4.5,n],rot:[-7,0,0],seg:16,paint:Z.frame,paints:{1:Z.shell,4:Z.steel,5:Z.steel,6:Z.dark,7:Z.dark},profile:[[.34,-.3],[.34,.4],[.28,.48],[.28,r*.66],[.36,r*.7],[.36,r],[.28,r],[.28,r-.6],[0,r-.6]]});return e.tube({path:[[.1,.8,.6],[-.15,1.8,.85],[0,3,.9],[.25,3.9,.7]],radius:.11,rib:.08,steps:34,seg:10,paint:Z.brass}),e}function iv(){let e=new J;e.lathe({seg:14,paint:Z.dark,profile:[[0,-2.3],[.22,-2.3],[.22,1.7],[0,1.7]]});for(let t=0;t<17;t++)e.lathe({at:[0,-2+t*.22,0],seg:14,paint:Z.frame,profile:[[.22,0],[.27,.03],[.27,.11],[.22,.14]]});e.lathe({at:[0,-2.5,0],seg:6,paint:Z.steel,profile:[[0,-.5],[.2,-.42],[.4,0],[.4,.35],[.24,.45]]}),e.box({size:[1,1.5,1.9],at:[0,2.3,-.1],top:[.9,1.2],cut:[[0,-1,1,.78],[0,-1,-1,.78],...Q_(.84)],bevel:.08,paint:Z.plate,faces:[{dir:[1,0,0],inset:.22,depth:.1,paint:Z.dark,slats:5},{dir:[-1,0,0],inset:.22,depth:.1,paint:Z.dark,slats:5}]}),e.extrude({outline:[[-1.25,2.9],[.55,2.9],[.62,3.6],[.62,13.6],[.3,14.35],[-.95,14.35],[-1.55,13.5],[-1.55,9.2],[-1.2,8.6],[-1.2,4]],thick:e=>e>.4?.26:e<-1?.34:.58,bevel:.08,rot:[0,-90,0],paint:Z.shell,edgePaint:Z.steel}),e.extrude({outline:[[-.95,3.2],[.1,3.2],[.22,4.2],[.14,7.6],[-.2,8.3],[-.95,8]],thick:.78,bevel:.08,rot:[0,-90,0],paint:Z.rust,edgePaint:Z.frame}),e.extrude({outline:[[-1.3,9.7],[-.15,9.7],[-.15,13.2],[-.95,13.7],[-1.3,13.2]],thick:.7,bevel:.07,rot:[0,-90,0],paint:Z.plate,edgePaint:Z.frame});for(let t=0;t<4;t++)e.box({size:[.76,.3,.7],at:[0,10.25+t*.78,-.72],bevel:.04,paint:Z.dark});for(let t of[1,-1])Wf(e,[[t*.38,4.2,-.6],[t*.38,7.2,-.6]],[0,0,t*-90],.12,Z.steel);e.extrude({outline:[[.5,3.6],[.78,3.9],[.78,13.3],[.5,13.7]],thick:.12,bevel:.02,rot:[0,-90,0],paint:X.core});for(let t=0;t<13;t++)e.extrude({outline:[[.45,3.75+t*.75],[.86,3.95+t*.75],[1.12,4.42+t*.75],[.45,4.3+t*.75]],thick:e=>e>.8?.05:.24,bevel:.02,rot:[0,-90,0],paint:Z.steel});return e}var av={arms:[`foreL`,`foreR`],shoulders:[`pauldronL`,`pauldronR`],legs:[`shinL`,`shinR`],back:[`wingL`,`wingR`]},ov={arms:`gun`,shoulders:`pod`,back:`cannon`},sv={mute:{blade:iv,arms:tv,shoulders:ev,legs:nv,back:rv},after:{blade:X_,arms:q_,shoulders:K_,legs:J_,back:Y_}},cv=class{body;blade;armory;made=new Map;constructor(e,t,n){this.body=e,this.blade=t,this.armory=n;for(let e of[`blade`,`arms`,`shoulders`,`legs`,`back`])this.made.set(`${e}-dawn`,this.meshes(e).map(e=>e.geometry))}meshes(e){return e===`blade`?[this.blade]:av[e].map(e=>this.body.mesh(e))}movers(e){let t=ov[e],n=t&&this.armory[t];return[...this.meshes(e).map((e,t)=>[e,t===0?1:-1]),...n?[[n.root,t===`cannon`?-1:1]]:[]]}shape(e,t,n){let r=`${e}-${t}${n?`-proto`:``}`,i=this.made.get(r);if(!i){if(n)i=this.shape(e,t,!1).map(e=>d_(e,Hf));else{let n=sv[t][e]();i=e===`blade`?[n.toGeometry()]:[n.toGeometry(),n.mirrored().toGeometry()]}this.made.set(r,i)}return i}wear(e){let t=[];for(let[n,r]of Object.entries(e)){let e=this.shape(n,r.line,r.grade===`proto`),i=this.meshes(n);if(i[0].geometry===e[0])continue;i.forEach((t,n)=>{t.geometry=e[n]});let a=ov[n];a&&this.armory.fit(a,r.line,r.grade===`proto`),t.push(n)}return t}};function lv(e,t){for(let n of[!1,!0]){let r=n?`R`:`L`,i=n?`right`:`left`;e.add(`main`,t.pack,[.72,-1.24,-.98],[26,0,0],.62,8.5,n),e.add(`main`,t[`wing${r}`],[.62,2.2,-1],[80,0,0],.45,6.5,n),e.add(`main`,t[`wing${r}`],[.62,4.1,-1],[80,0,0],.36,5.2,n),e.add(`main`,t[`shin${r}`],[.46,-3.22,-1.18],[36,0,0],.37,3.6,n),e.add(`main`,t[`shin${r}`],[-.46,-3.22,-1.18],[36,0,0],.37,3.6,n),e.add(i,t[`skirtS${r}`],[1,-.5,0],[0,0,84],.32,4.6,n);for(let a of[.42,-.42])e.add(i,t[`pauldron${r}`],[2.02,.74,a],[0,0,94],.24,4.2,n);for(let i of[.44,1.02])e.add(`front`,t[`pauldron${r}`],[i,.28,1.46],[-90,0,0],.21,3.4,n),e.add(`back`,t[`pauldron${r}`],[i,.28,-1.46],[90,0,0],.21,3.4,n);for(let i of[-.42,-1.16])e.add(`back`,t[`skirtS${r}`],[.6,i,-1],[76,0,4],.28,3.8,n)}}function uv(e,t,n,r=0,i=1){let a=e.velocity,o=Math.max(Math.hypot(a.x,a.z),1),s=Math.cos(e.yaw),c=Math.sin(e.yaw),l=(a.x*s-a.z*c)/o*i,u=(a.x*c+a.z*s)/o*i;return{main:t*(W(o/26,0,1)>.5?.35+.65*Math.max(u,0):1)+r*Math.max(u,0),left:n*Math.max(-l,0),right:n*Math.max(l,0),front:n*Math.max(-u,0),back:n*Math.max(u,0)}}var dv=180,fv=26,pv=new zt,mv=new R;function hv(e,t,n){let r=t.length();r<1e-4||e.premultiply(pv.setFromAxisAngle(mv.copy(t).divideScalar(r),r*n))}var gv=class{scene;mesh;wrecks=[];onImpact=()=>{};pieces=[];head=0;constructor(e,t,n){this.scene=e;let r=new J;r.box({size:[1,.3,.7],cut:[[1,0,1,.6],[-1,0,1,.8],[1,1,0,.8]],bevel:.05,paint:n[0]}),r.box({size:[.5,.35,.4],at:[.1,.2,0],bevel:.04,paint:n[1]??n[0]}),this.mesh=new Fs(r.toGeometry(),t,dv),this.mesh.castShadow=!0,this.mesh.frustumCulled=!1;let i=new z().makeScale(0,0,0);for(let e=0;e<dv;e++)this.pieces.push({p:new R,v:new R,q:new zt,spin:new R,size:0,life:0}),this.mesh.setMatrixAt(e,i);e.add(this.mesh)}scatter(e,t,n,r,i){for(let a=0;a<n;a++){let n=this.pieces[this.head];this.head=(this.head+1)%dv,n.p.copy(e).add(new R(Math.random()-.5,Math.random()-.5,Math.random()-.5)),n.v.set(Math.random()-.5,Math.random()-.2,Math.random()-.5).multiplyScalar(1.3).add(t).normalize().multiplyScalar(r*(.35+Math.random()*.9)),n.spin.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(26),n.size=i[0]+(i[1]-i[0])*Math.random()**2.5,n.life=5+Math.random()*5}}detach(e,t,n){e.updateWorldMatrix(!0,!1),e.geometry.boundingSphere||e.geometry.computeBoundingSphere();let r=e.geometry.boundingSphere,i=new Hn,a=new Ir(e.geometry,e.material);a.castShadow=!0,a.receiveShadow=!0,a.position.copy(r.center).negate(),i.add(a),e.matrixWorld.decompose(i.position,i.quaternion,i.scale),i.position.add(r.center.clone().applyQuaternion(i.quaternion)),this.scene.add(i),this.wrecks.push({object:i,v:t.clone(),spin:n.clone(),radius:r.radius*.5,life:60,smoke:0,rest:!1}),e.visible=!1}clear(){for(let e of this.wrecks)this.scene.remove(e.object);this.wrecks.length=0;for(let e of this.pieces)e.life=0}update(e){let t=new z,n=new R;this.pieces.forEach((r,i)=>{if(r.life<=0&&r.size===0)return;r.life-=e,r.life<=0&&(r.size=0);let a=r.size*.18;(r.p.y>a+.01||Math.abs(r.v.y)>.6)&&(r.v.y-=fv*e,r.p.addScaledVector(r.v,e),hv(r.q,r.spin,e),r.p.y<a&&(r.p.y=a,r.v.y=Math.abs(r.v.y)*.34,r.v.x*=.62,r.v.z*=.62,r.spin.multiplyScalar(.55))),t.compose(r.p,r.q,n.setScalar(r.size*Math.min(1,Math.max(r.life,0)))),this.mesh.setMatrixAt(i,t)}),this.mesh.instanceMatrix.needsUpdate=!0;for(let t of this.wrecks)if(!t.rest&&(t.v.y-=fv*e,t.object.position.addScaledVector(t.v,e),hv(t.object.quaternion,t.spin,e),t.object.position.y<t.radius)){let e=-t.v.y;t.object.position.y=t.radius,e>3&&this.onImpact(t.object.position,e,t.radius),t.v.set(t.v.x*.55,e*.24,t.v.z*.55),t.spin.multiplyScalar(.42),e<1.6&&(t.rest=!0)}}},_v=7,vv=5,yv=.46,bv=-1e3,xv=class{group=new Hn;copies;born={value:Array(_v).fill(bv)};uNow={value:0};last=new R;none=new z().makeScale(0,0,0);head=0;constructor(e,t,n){let r=Mg(`
uniform float uBorn[${_v}]; uniform float uNow, uLife; varying vec3 vN, vV; varying float vA, vZ, vY;
void main(){
  vA = 1. - (uNow - uBorn[gl_InstanceID]) / uLife;
  // 다 사라진 장은 화면 밖으로 보내 그리지 않는다
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vY = w.y;
  vec4 v = viewMatrix * w; vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * mat3(instanceMatrix) * normal); vV = normalize(-v.xyz); vZ = -v.z;
  gl_Position = vA > 0. ? projectionMatrix * v : vec4(2., 2., 2., 1.);
}`,`
uniform vec3 uColor; uniform float uNow; varying vec3 vN, vV; varying float vA, vZ, vY; ${jg}
void main(){
  float rim = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.8);
  float line = .8 + .2 * sin(vY * 26. - uNow * 40.);
  float a = clamp(vA, 0., 1.);
  // 카메라 코앞을 지나가도 화면을 덮지 않게 가까울수록 옅다
  gl_FragColor = vec4(uColor * (rim * .95 + .035) * line * a * a * softFade(vZ, .4) * smoothstep(8., 26., vZ), 0.);
}`,{...e,uColor:{value:n},uNow:this.uNow,uLife:{value:yv},uBorn:this.born});this.copies=t.map(e=>{let t=new Fs(e.geometry,r,_v);return t.frustumCulled=!1,t.renderOrder=4,this.group.add(t),[e,t]}),this.group.visible=!1}trace(e,t){if(!(this.last.distanceTo(t)<vv)){this.last.copy(t),this.born.value[this.head]=e;for(let[e,t]of this.copies)t.setMatrixAt(this.head,e.visible&&e.parent.visible?e.matrixWorld:this.none),t.instanceMatrix.needsUpdate=!0;this.head=(this.head+1)%_v,this.group.visible=!0}}update(e){this.uNow.value=e,this.group.visible&&this.born.value.every(t=>e-t>yv)&&(this.group.visible=!1)}clear(){this.born.value.fill(bv),this.group.visible=!1}},Sv={...Jf,neck:[0,3,.3],tail:[.62,-.75,-.7]},Cv={offGrip:mp.offGrip,wing:[30,26],tail:[9,7]};function wv(){let e=new J;return e.lathe({at:[0,.05,-.1],seg:20,paint:X.dark,profile:[[.36,-.4],[.36,-.18],[.3,-.14],[.3,-.04],[.36,0],[.36,.12],[.3,.16],[.3,.3],[.38,.34],[.34,.5]]}),e.box({size:[.98,.78,2.1],at:[0,1.16,-.3],rot:[-9,0,0],top:[.5,.72],shift:[0,-.2],cut:[[1,0,1,.66],[-1,0,1,.66],[0,1,1,.66],[1,0,-1,.7],[-1,0,-1,.7],[0,-1,-1,.8]],bevel:.045,paint:Q.indigo}),e.box({size:[.8,.5,1.1],at:[0,.72,-.5],cut:[[0,-1,-1,.7],[1,0,-1,.8],[-1,0,-1,.8]],bevel:.04,paint:Q.deep}),G_(e,[[.95,-.14],[.55,.2],[-1.1,.78],[-3.7,1.75],[-2.1,.52],[-.9,.08]],[0,1.36,0],[0,0,0],.13,Q.silver),e.box({size:[.2,.13,.9],at:[0,1.6,0],rot:[14,0,0],cut:[[0,1,1,.7]],bevel:.025,paint:Q.lemon}),e.box({size:[.34,.84,.6],at:[0,.38,.58],rot:[8,0,0],top:[2.1,1],cut:[[1,0,1,.6],[-1,0,1,.6],[0,-1,1,.7]],bevel:.04,paint:Q.pale}),e.box({size:[.05,.5,.08],at:[0,.32,.88],rot:[8,0,0],bevel:.01,paint:X.dark}),e.box({size:[1,.24,.8],at:[0,.93,.44],cut:[[1,0,1,.66],[-1,0,1,.66]],bevel:.02,paint:X.dark}),e.extrude({outline:[[.04,-.045],[-.3,-.045],[-.62,.045],[-.6,.1],[-.28,.045],[.02,.03]],thick:.1,bevel:.012,at:[0,.935,.83],rot:[0,-14,0],paint:Bf.eye}),e.box({size:[.06,.06,.06],at:[.27,.94,.8],bevel:.008,paint:Bf.core}),Uf(e,e=>{G_(e,[[.62,-.34],[.5,0],[-.7,.5],[-2.7,1.15],[-1.2,.02],[-.3,-.46]],[.46,.98,0],[0,12,-30],.1,Q.indigo),G_(e,[[.3,-.42],[.1,-.12],[-.8,0],[-1.9,.1],[-.9,-.42],[-.2,-.62]],[.5,.74,0],[0,16,-52],.08,Q.silver),e.drum({radius:.2,height:.2,at:[.52,.86,-.25],rot:[0,0,90],seg:16,paint:X.frame,cap:X.steel,dish:.04}),e.tube({path:[[.24,.4,-.6],[.32,.05,-.78],[.3,-.35,-.6]],radius:.06,rib:.04,steps:18,seg:8,paint:X.dark})}),e}function Tv(){let e=new J;e.box({size:[2.3,2.6,1.6],at:[0,1.5,-.2],cut:[[1,0,1,.8],[-1,0,1,.8],[1,-1,0,.7],[-1,-1,0,.7]],bevel:.05,paint:X.dark}),e.box({size:[.44,2.5,1.2],at:[-.12,1.42,.95],rot:[-7,-3,0],top:[1.7,1.12],cut:[[0,-1,1,.5],[1,0,1,.66],[-1,0,1,.66],[0,1,1,.8]],bevel:.05,paint:Q.deep}),e.box({size:[.2,1.9,.3],at:[-.14,1.5,1.52],rot:[-9,-3,0],top:[1.4,1],cut:[[1,0,1,.7],[-1,0,1,.7]],bevel:.03,paint:Q.silver}),e.drum({radius:.6,height:.5,at:[.94,1.98,.74],rot:[78,14,0],seg:28,paint:X.frame,bevel:.06,dish:.14,cap:X.dark}),e.drum({radius:.36,height:.62,at:[.955,1.99,.78],rot:[78,14,0],seg:6,paint:Bf.heart,bevel:.05});for(let t=0;t<5;t++){let n=t/5*Math.PI*2+.4;e.box({size:[.13,.42,.3],at:[.96+Math.cos(n)*.5,1.99+Math.sin(n)*.5,.96],rot:[0,14,n*180/Math.PI-90],top:[.6,.7],bevel:.02,paint:X.steel})}for(let[t,n]of[[1.3,1],[.98,.86],[.68,.7]])e.box({size:[n,.15,1.5],at:[.72,t,.18],rot:[6,10,9],cut:[[1,0,1,.68],[0,1,1,.84]],bevel:.03,paint:X.frame});return Kf(e,[.9,1.5,.66],[0,14,0],1.2,1.3,20,131),e.tube({path:[[.4,2.55,.7],[.75,2.75,1.15],[1.25,2.6,1.2],[1.5,2.2,1]],radius:.075,rib:.05,steps:24,seg:8,paint:X.dark}),e.tube({path:[[1.3,1.6,.6],[1.5,1.2,1],[1.36,.75,1.2],[1.42,.5,1.35]],radius:.06,rib:.04,steps:22,seg:8,paint:X.orange}),e.tube({path:[[.5,1.2,1],[.62,.8,1.3],[.55,.4,1.32]],radius:.05,steps:16,seg:8,paint:X.dark}),e.extrude({outline:[[0,.5],[.5,.62],[1.5,.55],[1.62,.1],[1.3,.24],[1.12,-.05],[.8,.28],[.52,.16],[.26,.34]],thick:.14,bevel:.025,at:[.4,2.42,1],rot:[-34,14,-3],paint:Q.indigo,edgePaint:X.steel}),e.extrude({outline:[[0,0],[.34,.12],[.62,.7],[.4,.6],[.3,.95],[.1,.5]],thick:.12,bevel:.02,at:[1.12,.62,.95],rot:[6,26,0],paint:Q.indigo,edgePaint:X.steel}),[[[1.95,.72,2],[-1.1,2.4,.55],[2,-15,5]],[[1.6,.6,1.8],[-1.02,1.82,.62],[5,-15,7]],[[1.2,.56,1.5],[-.86,1.26,.6],[8,-15,9]]].forEach(([t,n,r],i)=>e.box({size:t,at:n,rot:r,top:[.92,.7],shift:[.04,-.26],cut:[[-1,0,1,.62],[1,0,1,.9],[0,-1,1,.86],[-1,-1,0,.84]],bevel:.05,paint:i===1?Q.silver:Q.indigo})),qf(e,[-1.05,2.1,1.44],[0,-15,82],1.25,.045),Uf(e,e=>{G_(e,[[.8,-.4],[.72,.1],[-.2,.72],[-1.7,1.15],[-1.2,.3],[-.8,-.4]],[.96,2.85,-.1],[0,14,-40],.17,Q.indigo),e.box({size:[.74,.4,1.1],at:[.62,2.78,0],rot:[0,0,-14],cut:[[1,0,1,.8],[0,1,1,.8]],bevel:.04,paint:Q.deep}),e.box({size:[.6,1.5,1.3],at:[1.06,.85,-.2],rot:[0,0,10],top:[1.4,1.14],cut:[[1,-1,0,.7],[1,0,1,.8],[1,0,-1,.8]],bevel:.045,paint:Q.deep,faces:[{dir:[1,0,0],inset:.13,depth:.1,paint:X.dark,slats:5}]}),e.drum({radius:.68,height:.84,at:[2,2.3,0],rot:[0,0,90],seg:28,paint:X.frame,cap:X.steel,dish:.08}),e.box({size:[.62,.36,1.2],at:[1.62,2.98,-.1],rot:[0,0,-14],cut:[[1,1,0,.8],[0,1,1,.8],[0,1,-1,.84]],bevel:.04,paint:X.frame})}),e.box({size:[2.4,2.1,.8],at:[0,1.95,-.98],top:[.86,.8],cut:[[1,0,-1,.78],[-1,0,-1,.78],[0,-1,-1,.74]],bevel:.055,paint:Q.indigo}),e}function Ev(){let e=new J;return e.lathe({at:[.1,.05,.16],rot:[0,0,90],seg:12,paint:X.frame,profile:[[0,-.42],[.12,-.42],[.12,.42],[0,.42]]}),e.box({size:[.7,1.3,.22],at:[.1,-.7,.1],rot:[-10,12,0],bevel:.03,paint:X.dark}),e.extrude({outline:[[-.5,.1],[.62,.16],[.78,-1.1],[.42,-2.7],[.1,-3.3],[-.2,-2.2],[-.52,-1]],thick:.22,bevel:.045,at:[.1,-.02,.36],rot:[-12,14,3],paint:Q.indigo,edgePaint:Q.silver}),e.extrude({outline:[[-.22,-.1],[.34,-.06],[.4,-.9],[.12,-1.9],[-.2,-.9]],thick:.14,bevel:.03,at:[.12,-.05,.52],rot:[-12,14,3],paint:Q.silver}),e}function Dv(){let e=new J,t=[0,0,-8];e.box({size:[.4,.5,.9],at:[.4,.18,-.05],rot:t,cut:[[1,1,0,.8],[0,1,1,.8],[0,1,-1,.8]],bevel:.035,paint:X.frame}),e.box({size:[.56,1.5,1.5],at:[.5,-.6,-.1],rot:t,top:[.9,.84],cut:[[1,0,1,.78],[1,0,-1,.84],[0,-1,1,.76]],bevel:.05,paint:Q.deep}),G_(e,[[.95,.5],[.3,.72],[-.9,.3],[-2.1,-1.4],[-3.4,-4.1],[-1.7,-2.7],[-.1,-1.5],[.8,-.5]],[.86,-.35,0],[0,-6,-8],.17,Q.indigo),G_(e,[[.6,.3],[0,.42],[-.9,-.3],[-2,-2.2],[-.9,-1.6],[.2,-.8]],[1.02,-.4,0],[0,-6,-8],.12,Q.silver),Gf(e,[1,-.5,0],[0,0,84],.3,.3);for(let t of[-.42,-1.16])Gf(e,[.6,t,-1],[76,0,4],.28,.46);return e}function Ov(){let e=new J;return e.box({size:[.46,.7,.56],at:[.1,-.2,0],cut:[[1,-1,0,.84]],bevel:.04,paint:X.frame}),G_(e,[[.3,0],[.42,-2.4],[.2,-5],[-.1,-6.6],[-.3,-6.1],[-.52,-8.4],[-.86,-6.4],[-1,-7.3],[-1.02,-4.4],[-.72,-1.8],[-.34,0]],[.34,-.2,0],[0,-16,5],.13,Q.indigo),G_(e,[[.18,0],[.24,-1.8],[.02,-3.9],[-.34,-5.2],[-.52,-3.4],[-.4,-1.4],[-.16,0]],[.48,-.3,0],[0,-16,5],.1,Q.silver),qf(e,[.56,-2.3,-.1],[2,74,5],1.6,.04),e}function kv(){let e=new J;return e.drum({radius:.44,height:.98,rot:[0,0,90],seg:20,paint:X.frame,cap:X.steel,dish:.05}),e.box({size:[1,.8,1.5],at:[0,-.52,0],top:[.7,.76],bevel:.05,paint:Q.deep}),e.box({size:[.96,.8,2.5],at:[0,-.5,1.2],rot:[7,0,0],top:[.5,.42],shift:[0,-.7],cut:[[1,0,1,.5],[-1,0,1,.5],[0,-1,1,.8]],bevel:.05,paint:Q.indigo}),e.box({size:[.34,.34,1.7],at:[0,-.84,2.3],rot:[3,0,0],top:[.5,.6],shift:[0,-.2],cut:[[1,0,1,.4],[-1,0,1,.4]],bevel:.035,paint:Q.silver}),Uf(e,e=>G_(e,[[.8,-.3],[.4,.2],[-.8,.8],[-2,1],[-1.1,0],[-.5,-.4]],[.56,-.5,-.1],[0,-5,9],.12,Q.silver)),e.box({size:[.36,.5,1.5],at:[0,-.68,-1.1],rot:[-14,0,0],top:[.7,.6],shift:[0,.16],cut:[[1,0,-1,.6],[-1,0,-1,.6]],bevel:.04,paint:X.steel}),e.box({size:[.9,.14,2.6],at:[0,-1,.4],cut:[[1,0,1,.6],[-1,0,1,.6],[1,0,-1,.8],[-1,0,-1,.8]],bevel:.03,paint:X.dark}),e}function Av(){let e=new J;e.box({size:[.55,1.1,.74],at:[.25,.35,0],cut:[[1,1,0,.84],[0,1,-1,.84],[0,1,1,.84]],bevel:.04,paint:X.frame}),e.drum({radius:.48,height:1,at:[.55,.3,0],rot:[0,0,90],seg:24,paint:X.frame,cap:X.steel,dish:.08}),e.box({size:[.5,4.3,.66],at:[.62,2.6,-.1],bevel:.04,paint:X.dark}),Kf(e,[.88,3.2,-.05],[0,90,0],.56,2.4,20,149),e.box({size:[.78,1.9,1.1],at:[.62,2.1,-.02],top:[.86,.8],cut:[[1,0,1,.76],[-1,0,1,.76],[1,0,-1,.76],[-1,0,-1,.76]],bevel:.05,paint:Q.indigo}),G_(e,[[.55,1.2],[.6,2.9],[.28,3.5],[.12,2.9],[-.1,4.3],[-.34,3.2],[-.52,3.6],[-.5,2.4],[-.2,1.1]],[1.06,0,-.05],[0,0,-4],.15,Q.silver),G_(e,[[.1,.8],[0,1.9],[-.42,2.7],[-.7,2.2],[-1.3,2.9],[-1.1,1.6],[-.5,.7]],[1.36,0,-.45],[0,0,-12],.11,Q.indigo),e.tube({path:[[.7,4.6,-.1],[.95,5,-.2],[1.3,4.9,-.5],[1.45,4.3,-.7]],radius:.06,rib:.04,steps:22,seg:8,paint:X.orange}),e.tube({path:[[.55,4.6,0],[.4,5.3,.1],[.65,5.8,-.1]],radius:.045,steps:16,seg:8,paint:X.steel}),Wf(e,[[.9,1.5,.52],[.9,2.7,.5]],[90,0,0],.06);for(let[t,n]of[[2.2,.5],[4.1,.4]])e.box({size:[n*1.6,n*2.4,.5],at:[.62,t,-.84],cut:[[1,0,-1,.82],[-1,0,-1,.82]],bevel:.04,paint:X.frame}),Gf(e,[.62,t,-1],[80,0,0],n,n*1.6);return e}var jv=e=>d_(e.toGeometry(),Vf);function Mv(){let e=_p(),t=[`waist`,`hips`,`pack`,`skirtB`,`armL`,`armR`,`handL`,`handR`,`thighL`,`thighR`].map(t=>[t,d_(e[t],Vf)]),n={...Object.fromEntries(t),head:jv(wv()),chest:jv(Tv())},r={fore:q_(),pauldron:K_(),shin:J_(),foot:kv(),skirtF:Ev(),skirtS:Dv(),tail:Ov()};for(let[e,t]of Object.entries(r))n[`${e}L`]=jv(t),n[`${e}R`]=jv(t.mirrored());return n.wingL=jv(Av()),n.wingR=jv(Y_().mirrored()),n}var Nv={mute:{body:Sm,rig:Vm,parts:Um,weapon:()=>Hm().toGeometry(),armor:{marks:`foe`,wear:.85,clearcoat:.22},struts:{list:[{from:`thighL`,a:[.55,-1.5,-.95],to:`shinL`,b:[.55,-1.1,-1.15],radius:.24,sleeve:1.4},{from:`thighL`,a:[-.55,-1.5,-.95],to:`shinL`,b:[-.55,-1.1,-1.15],radius:.24,sleeve:1.4},{from:`chest`,a:[2.1,.1,-1.3],to:`armL`,b:[.2,-2,-.85],radius:.27,sleeve:1.6},{from:`hips`,a:[1.1,.2,-.95],to:`chest`,b:[1.4,.1,-1.2],radius:.24,sleeve:.9}],paints:[Z.frame,Z.steel,Z.brass]},chips:[Z.plate,Z.steel],trail:{color:[4.6,.95,.16],from:5.5,to:Bm.tip,life:.3},flame:[1.9,.5,.1],light:{color:16742960,idle:0,full:520},shot:[21,7.6,1.9],eye:[15,1.6,.5],vents:{at:[[`wingL`,.35,4.6,-.5],[`wingR`,-.35,4.6,-.5]],alpha:.3},embers:null,ghost:null,weight:{step:1.7,swing:2},jets:(e,t,n)=>{for(let n of[!1,!0])e.add(`main`,t.bones.pack,[1,-1.7,-1.1],[22,0,0],.56,8,n);for(let t of[8.3,10.1])e.add(`main`,n.weapon,[0,t,-1.6],[90,0,0],.56,5.5)}},after:{body:Sv,rig:Cv,parts:Mv,weapon:()=>jv(X_()),armor:{marks:`shared`,wear:.7,clearcoat:.4},struts:{list:B_,paints:[X.frame,X.steel,Q.lemon]},chips:[Q.indigo,X.steel],trail:{color:[5.4,.8,2.3],from:mp.base+1.2,to:mp.tip,life:.36},flame:[1.7,.28,.75],light:{color:16731282,idle:70,full:430},shot:[19,3.2,9.6],eye:[15,2.2,6.5],vents:{at:[[`wingL`,.6,4.9,-.1],[`chest`,.95,2.2,.9]],alpha:.16},embers:[7,1.1,3.2],ghost:[2.9,.42,1.35],weight:{step:.8,swing:1.2},jets:(e,t)=>lv(e,t.bones)}},Pv=class{kind;look;body;actor;armor;struts;arms;jets;trail;debris;ghosts;burst=0;constructor(e,t,n,r){this.kind=e;let i=this.look=Nv[e];this.armor=Ju(i.armor);let{material:a}=this.armor;this.body=new bp(i.body,i.parts(),a);let o=new Ap(this.body,i.rig),s=new Ir(i.weapon(),a);s.castShadow=!0,s.receiveShadow=!0,o.weapon.add(s),this.arms=new z_(this.body,a,e),this.actor=new u_(this.body,o),this.struts=new U_(o,V_(i.struts.list),a,...i.struts.paints),this.body.group.add(this.struts.group),this.jets=new Ug(r,new B(...i.flame)),i.jets(this.jets,this.body,o),this.trail=new o_(r,new B(...i.trail.color),i.trail.life),this.debris=new gv(t,a,i.chips),this.ghosts=i.ghost?new xv(r,[...this.body.meshes,s,...this.arms.meshes],new B(...i.ghost)):null,t.add(this.body.group),n.add(this.trail.mesh,...this.jets.meshes),this.ghosts&&n.add(this.ghosts.group),this.shown=!1}get shown(){return this.body.group.visible}set shown(e){if(this.body.group.visible=e,this.debris.mesh.visible=e,this.trail.mesh.visible=e,!e)for(let e of this.jets.meshes)e.visible=!1}reset(){this.trail.clear(),this.debris.clear(),this.ghosts?.clear(),this.burst=0;for(let e of Object.values(this.body.bones))e.visible=!0;for(let e of this.body.meshes)e.visible=!0;this.arms.reset()}},Fv=[30,13,4],Iv=[16,4.4,.8],Lv=[.5,.62,.72],Rv=[3,16,24],zv=[.62,.6,.57],Bv=[.2,.19,.19],Vv=[3.2,2.1,.7],Hv=[4.4,11.5,18],Uv={ping:.05,blast:.05,gun:.03,missile:.05},Wv=new R(0,1,0),Gv={stock:[.5,.58,.62],tuned:[.4,1.5,4.2],custom:[3.8,2.3,.4],proto:[6.5,1.5,.25]},Kv={blade:[`weapon`,0,9,0],arms:[`foreL`,.6,-1.2,0],shoulders:[`pauldronL`,1.4,.3,0],legs:[`shinL`,0,-1.6,.4],back:[`wingL`,.7,3.6,0]},qv={blade:[0,7,0],arms:[4.5,0,1],shoulders:[4.5,2.5,0],legs:[2.5,0,4],back:[1.5,2,-5]},Jv=.38,Yv=.6,Xv=class{view;chase;hud;sound;clock;heroBody;hero;wardrobe;arms;heroArmor=Ju({marks:`hero`,wear:.3});rivals;rival;sparks;clouds;lastImpact=-1/0;tracers;heard=new Map;heroTrail;heroJets;heroStruts;air;beacons;torn=[];mounting=null;hitLight=new Gc(16747068,0,90,1.7);bladeLight=new Gc(5822719,0,60,1.7);heroJetLight=new Gc(7980799,0,70,1.6);foeJetLight=new Gc(16742960,0,70,1.6);cuts=Array.from({length:8},()=>null);cutHead=0;now=1;light=0;waves=[];radial=0;split=0;cool=0;hold=0;exhaust=0;swing=0;hush=0;burst=0;rush=0;feet=new Map;best=0;hurtCount=0;hurtAt=-1/0;constructor(e,t,n,r,i){this.view=e,this.chase=t,this.hud=n,this.sound=r,this.clock=i;let{scene:a,fxScene:o,pipeline:s}=e;this.heroBody=new bp(Jf,_p(),this.heroArmor.material);let c=new Ap(this.heroBody,hp),l=gp(),u=new Ir(l.body.append(l.edge).toGeometry(),this.heroArmor.material);u.castShadow=!0,u.receiveShadow=!0,c.weapon.add(u),this.arms=new z_(this.heroBody,this.heroArmor.material),this.wardrobe=new cv(this.heroBody,u,this.arms),this.hero=new u_(this.heroBody,c),a.add(this.heroBody.group,this.hitLight,this.bladeLight,this.heroJetLight,this.foeJetLight),this.heroStruts=new U_(c,V_(B_),this.heroArmor.material,X.frame,X.steel,X.orange),this.heroBody.group.add(this.heroStruts.group);let{shared:d}=s;this.sparks=new Wg(d),this.clouds=new Hg(d),this.heroTrail=new o_(d,new B(.5,3.4,5.2),.34),this.tracers=new t_(d,this.heroArmor.material,X.bone,X.orange,X.frame),a.add(this.tracers.solid),this.heroJets=new Ug(d,new B(.22,.85,1.7)),lv(this.heroJets,this.heroBody.bones),this.air=new Rg(d),this.beacons=new Bg(d),this.beacons.onLand=(e,t)=>{this.clouds.puff({kind:`ring`,at:new R(e.x,.2,e.z),life:.7,size:[1,t===`proto`?13:8],color:Gv[t]}),this.sound()?.play(`drop`,t===`custom`||t===`proto`?2:1)},o.add(this.air.group,...this.beacons.meshes,this.clouds.mesh,this.heroTrail.mesh,this.sparks.mesh,...this.heroJets.meshes,...this.tracers.meshes);let f=(e,t,n)=>{this.dust(e,5,n*2.2,.5),this.sparks.burst({at:e,dir:Wv,spread:1.2,count:Math.round(t),speed:[4,20],life:[.2,.7],size:[.02,.05],color:Iv});let r=i(),a=r-this.lastImpact;a<.04||(this.lastImpact=r,this.sound()?.play(`step`,Math.min(t/9,2)*(a<.15?.16:a<.25?.25:.4)))},p=e=>{let t=new Pv(e,a,o,d);return t.debris.onImpact=f,t};this.rivals={mute:p(`mute`),after:p(`after`)},this.rival=this.rivals.mute,this.rival.shown=!0}get foe(){return this.rival.actor}face(e){this.rival.kind!==e&&(this.rival.reset(),this.rival.shown=!1,this.rival=this.rivals[e],this.foeJetLight.color.set(this.rival.look.light.color),this.rival.shown=!0)}warm(e){let{kind:t}=this.rival;this.heroBody.group.updateMatrixWorld(!0),this.heroJets.update(1,{main:1,left:1,right:1,front:1,back:1});for(let e of this.beacons.meshes)e.visible=!0;this.tracers.warm(!0);for(let t of[`after`,`mute`]){this.face(t);let{body:n,jets:r,ghosts:i,actor:a}=this.rival;n.group.updateMatrixWorld(!0),r.update(1,{main:1,left:1,right:1,front:1,back:1}),i?.trace(this.now,a.position.clone().addScalar(99));let o=[];n.group.traverse(e=>{e.frustumCulled&&o.push(e),e.frustumCulled=!1}),e();for(let e of o)e.frustumCulled=!0;i?.clear()}for(let e of this.beacons.meshes)e.visible=!1;this.tracers.warm(!1),this.face(t)}reset(){for(let e of[this.sparks,this.clouds,this.beacons,this.heroTrail,this.tracers,this.heard])e.clear();this.arms.reset(),this.rival.reset(),this.rival.shown=!0,this.torn=[],this.lastImpact=-1/0,this.settle(),this.cuts.fill(null);for(let e=0;e<8;e++)this.rival.armor.uniforms.uCutPlane.value[e].set(0,0,0,0);this.view.ground.clearScars(),this.waves.length=0,this.light=this.radial=this.split=this.cool=this.hold=this.hush=this.burst=this.rush=0,this.feet.clear(),this.best=this.hurtCount=0,this.hurtAt=-1/0}dress(e){this.mounting&&this.sound()?.play(`mount`),this.settle(),this.wardrobe.wear(e)}mount(e){this.settle(),this.mounting={slot:e,t:0},this.sound()?.play(`swing`,.7)}settle(){if(this.mounting){for(let[e]of this.wardrobe.movers(this.mounting.slot))e.position.set(0,0,0);this.mounting=null}}fly(e){let t=this.mounting;if(!t)return;t.t+=e;let{slot:n}=t,r=this.wardrobe.meshes(n);if(t.t<Jv){let e=1-(t.t/Jv)**3,[r,i,a]=qv[n];for(let[t,o]of this.wardrobe.movers(n))t.position.set(r*o*e,i*e,a*e)}else{this.settle();for(let e of r){let t=e.localToWorld(e.geometry.boundingSphere.center.clone());this.sparks.burst({at:t,dir:Wv,spread:1.6,count:90,speed:[6,34],life:[.2,.9],size:[.02,.06],color:Fv}),this.clouds.puff({kind:`flash`,at:t,life:.16,size:[1,5],color:[5,3,1.4]});for(let e=0;e<4;e++)this.clouds.puff({kind:`dust`,at:t,velocity:[(Math.random()-.5)*16,2+Math.random()*5,(Math.random()-.5)*16],life:.5+Math.random()*.4,size:[.4,2.4],color:[1,1,1.05],alpha:.35});this.flare(t,.5,16752736)}this.sound()?.play(`mount`),this.chase.push(0,-26,0),this.chase.punch(-24)}}spot(e){let[t,n,r,i]=Kv[e];return(t===`weapon`?this.hero.rig.weapon:this.heroBody.bones[t]).localToWorld(new R(n,r,i))}drop(e){let t=this.torn.reduce((e,t)=>e&&e.radius>=t.radius?e:t,null);t&&this.beacons.add(t,e,Gv[e])}trait(e){let t=this.hero.heart(new R),n=new R(this.hero.position.x,.2,this.hero.position.z);if(this.hud.perk(e),e===`stand`)this.hud.say(Rd.stand.name,`hot`),this.sound()?.play(`ready`),this.cool=1,this.hold=.5,this.clouds.puff({kind:`flash`,at:t,life:.35,size:[3,13],color:[9,4.4,1.6]}),this.clouds.puff({kind:`ring`,at:n,life:.7,size:[2,18],color:[4.5,2,.7]}),this.shock(t,.03,1.4);else if(e===`mend`)this.clouds.puff({kind:`ring`,at:n,life:.7,size:[2,12],color:[.8,3.6,5]}),this.sparks.burst({at:n,dir:Wv,spread:.5,count:90,speed:[6,26],life:[.4,1.2],size:[.03,.07],color:Rv,gravity:-6});else if(e===`ram`||e===`wake`){let e=this.hero.weaponPoint(9,new R);this.sparks.burst({at:e,dir:t.sub(e).negate(),spread:.5,count:110,speed:[20,90],life:[.15,.55],size:[.03,.09],color:Rv,stretch:.05,drag:3})}else e===`twice`&&this.clouds.puff({kind:`flash`,at:t,life:.2,size:[2,9],color:[1.4,5,8]})}dust(e,t,n,r=.6,i=zv){for(let a=0;a<t;a++){let o=a/t*Math.PI*2+Math.random(),s=n*(1.6+Math.random()*1.4),c=new R(e.x+Math.cos(o)*n*.35,Math.max(e.y,.2)+.5,e.z+Math.sin(o)*n*.35);this.clouds.puff({kind:`dust`,at:c,velocity:[Math.cos(o)*s,1.5+Math.random()*n*.5,Math.sin(o)*s],life:.9+Math.random()*1.3,size:[n*.25,n*(.6+Math.random()*.5)],color:i,alpha:r*(.6+Math.random()*.4)})}}splash(e,t,n){this.sparks.burst({at:new R(e.x,.3,e.z),dir:Wv,spread:1.5,count:t,speed:[n*.3,n],life:[.35,1],size:[.03,.09],color:Lv,gravity:30,stretch:.03})}flare(e,t,n){t<this.light||(this.light=t,this.hitLight.color.set(n),this.hitLight.position.copy(e))}shock(e,t,n=1.5){this.waves.push({at:e.clone(),t:0,power:t,speed:n}),this.waves.length>4&&this.waves.shift()}shove(e,t,n){let r=e.clone().transformDirection(this.view.camera.matrixWorldInverse),i=t/Math.max(Math.hypot(r.x,r.y),.55);this.chase.push(r.x*i,r.y*i,-r.x*(i/t)*n)}near(e){return W(1.3-e.distanceTo(this.view.camera.position)/110,.15,1)}quake(e,t){this.view.ground.crack(e.x,e.z,t);let n=new R(e.x,.4,e.z);this.clouds.puff({kind:`ring`,at:new R(e.x,.15,e.z),life:.55,size:[1,t*2.1],color:[2.6,1.5,.9]}),this.dust(n,26,t*.75,.75);for(let e=0;e<9;e++)this.clouds.puff({kind:`dust`,at:n,velocity:[(Math.random()-.5)*9,9+Math.random()*15,(Math.random()-.5)*9],life:1.4+Math.random(),size:[1.4,4.5+Math.random()*2.5],color:zv,alpha:.75});this.splash(n,160,30),this.sparks.burst({at:n,dir:Wv,spread:1.1,count:120,speed:[8,46],life:[.3,1.3],size:[.03,.1],color:Fv}),this.rival.debris.scatter(n,Wv,16,21,[.3,1.3])}handle(e){let t=this.sound(),{chase:n,hud:r}=this;switch(e.type){case`step`:{let r=e.who===`foe`?this.rival.look.weight.step:.85,i=r>1,a=new R(e.x,.2,e.z),o=W(e.stride/5,.35,1.2);this.dust(a,i?8:5,(i?3.4:2.1)*o,i?.5:.34),this.splash(a,Math.round((i?46:24)*o),i?15:11);let s=this.near(a);t?.play(`step`,r*o*s),n.push(0,(i?-15:-5)*o*s,0);break}case`swing`:e.who===`hero`&&(this.swing=1),t?.play(`swing`,e.who===`foe`?this.rival.look.weight.swing:e.move===`crash`?1.6:1);break;case`hit`:this.strike(e),t?.play(`hit`,e.move===`flash`?2.5:e.power*1.5),this.best=Math.max(this.best,r.hit());break;case`graze`:{this.hush=.5,t?.play(`flash`);let n=new R(e.dir.z*.16,1,-e.dir.x*.16).normalize();this.addCut(e.at,n,6.5,.32),this.clouds.puff({kind:`flash`,at:e.at,life:.2,size:[1,9],color:[1.2,5,7]});break}case`plow`:this.quake(e.at,8.5),t?.play(`slam`),n.push(0,-58,0);break;case`hurt`:this.tally(e.blow),r.hurt(),t?.play(`hurt`),this.sparks.burst({at:e.at,dir:e.dir,spread:.9,count:150,speed:[12,70],life:[.2,.9],size:[.03,.1],color:Fv}),this.clouds.puff({kind:`flash`,at:e.at,life:.18,size:[2,8],color:[9,4,1.5]}),this.dust(new R(e.at.x,.3,e.at.z),10,4),this.heroArmor.uniforms.uHit.value=1,this.flare(e.at,1,16742960),this.shock(e.at,.05),this.shove(e.dir.clone().addScaledVector(Wv,-.4),62,3.4),n.punch(-70),this.split=.012,this.radial=.045;break;case`slam`:this.quake(e.at,e.radius),t?.play(`slam`),this.flare(new R(e.at.x,3,e.at.z),1.1,16738848),this.shock(e.at,.02,2.4),n.push(0,-74*this.near(e.at),0),n.punch(44);break;case`land`:if(!e.quakes){this.clouds.puff({kind:`ring`,at:new R(e.at.x,.2,e.at.z),life:.7,size:[2,17],color:Qv(this.rival.look.eye,.06)}),this.dust(e.at,14,6,.4),this.splash(e.at,90,16),t?.play(`dash`,.7);break}this.quake(e.at,14),this.dust(e.at,18,13,.4),t?.play(`slam`),t?.play(`hit`,1.6),this.shock(new R(e.at.x,2,e.at.z),.022,2.4),n.push(0,-110,0),n.punch(80);break;case`tell`:{r.danger(),t?.play(`tell`);let e=this.rival.body.bones.head.localToWorld(new R(.2,.5,1.4));this.clouds.puff({kind:`flash`,at:e,life:.42,size:[1.5,7.5],color:this.rival.look.eye});break}case`dash`:{t?.play(`dash`);let r=this.hero.position;r.y<5&&(this.dust(new R(r.x,.3,r.z),9,3.6,.5),this.splash(r,70,22)),this.radial=.045,this.burst=1,n.punch(56);let i=this.hero.heart(new R).addScaledVector(e.dir,-4);this.clouds.puff({kind:`flash`,at:i,life:.16,size:[2,8],color:[.9,3.2,5.2]}),this.shock(i,.014,2);break}case`surge`:{let n=this.foe.position,r=W(e.speed/90,.3,1.2);if(this.rival.burst=1,this.rival.kind===`mute`)break;n.y<5&&(this.dust(new R(n.x,.3,n.z),8,3.4*r,.45),this.splash(n,Math.round(70*r),22)),this.clouds.puff({kind:`flash`,at:this.foe.heart(new R).addScaledVector(e.dir,-4),life:.16,size:[2,8*r],color:Qv(this.rival.look.eye,.34)}),t?.play(`dash`,.75*r*this.near(n));break}case`slip`:{let n=this.foe.heart(new R);this.rival.burst=1,t?.play(`dash`,.85*this.near(n)),this.clouds.puff({kind:`flash`,at:n,life:.2,size:[2,10],color:Qv(this.rival.look.eye,.4)}),this.shock(n,.014,2),this.splash(this.foe.position,60,20),r.say(e.again?`피해야 칼이 통한다`:`흘려 피함`,`hot`);break}case`ignite`:{let e=this.foe.heart(new R),i=new R(e.x,.2,e.z),{eye:a,light:o}=this.rival.look;r.say(`출력 해방`,`hot`),t?.play(`collapse`),t?.play(`dash`,1.4),this.rival.burst=1,this.cool=1,this.hold=.7;for(let[e,t]of[[.6,24],[1,40]])this.clouds.puff({kind:`ring`,at:i,life:e,size:[2,t],color:Qv(a,.3)});this.clouds.puff({kind:`flash`,at:e,life:.5,size:[3,17],color:Qv(a,.6)}),this.sparks.burst({at:e,dir:Wv,spread:1.7,count:260,speed:[12,80],life:[.4,1.8],size:[.03,.1],color:Qv(a,1.4),drag:1.8}),this.dust(i,22,9,.55),this.splash(e,160,34),this.flare(e,1.3,o.color),this.shock(e,.05,1.5),n.punch(-60);break}case`skid`:t?.play(`skid`,e.speed/40);break;case`evade`:t?.play(`evade`),r.say(`간파`,`cool`),this.cool=1,this.hold=.55,this.split=.008,this.shock(this.hero.heart(new R),.035,1.1);break;case`charging`:break;case`charged`:t?.play(`ready`),this.clouds.puff({kind:`flash`,at:this.hero.weaponPoint(8,new R),life:.3,size:[2,10],color:[2.5,10,14]}),this.clouds.puff({kind:`ring`,at:new R(this.hero.position.x,.2,this.hero.position.z),life:.5,size:[2,13],color:[.8,3.6,5]});break;case`release`:{this.radial=.09,n.punch(130);let e=this.hero.position;e.y<5&&(this.dust(new R(e.x,.3,e.z),16,6,.7),this.splash(e,160,32));break}case`break`:this.tear(e.bones,e.dir),t?.play(`tear`);break;case`stagger`:r.say(`균형 붕괴`,`hot`),t?.play(`collapse`),this.smoke(this.foe.heart(new R),6,3.4);for(let e of vp)for(let t of[`shin${e}`,`arm${e}`]){let e=this.rival.body.bones[t].getWorldPosition(new R);for(let t=0;t<4;t++)this.clouds.puff({kind:`dust`,at:e,velocity:[(Math.random()-.5)*22,4+Math.random()*9,(Math.random()-.5)*22],life:.6+Math.random()*.5,size:[.4,3.2],color:[1.1,1.1,1.12],alpha:.5});this.sparks.burst({at:e,dir:Wv,spread:1.3,count:34,speed:[6,34],life:[.2,.9],size:[.03,.08],color:Fv})}break;case`fall`:e.who===`foe`&&r.say(`마지막 일격`,`hot`);break;case`explode`:this.explode(e.at),t?.play(`explode`);break;case`trait`:this.trait(e.trait);break;case`leap`:case`touch`:this.tread(e);break;case`spool`:this.burst=Math.max(this.burst,.5),this.clouds.puff({kind:`flash`,at:this.behind(3),life:.24,size:[1,5],color:[.7,2.6,4.4]});break;case`assault`:t?.play(`rush`),this.blaze(e.dir,1),n.punch(130);break;case`chase`:t?.play(`dash`),this.blaze(e.dir,.7),n.punch(96);break;case`kick`:this.clash(e.at,e.dir,!0,!1),t?.play(`hit`,2.2),t?.play(`slam`),this.best=Math.max(this.best,r.hit());break;case`dry`:t?.play(`empty`),r.refuse(`energy`);break;case`shot`:this.fire(e);break;case`bite`:this.bite(e);break;case`burst`:this.pop(e.at,e.blast,e.kind);break;case`brace`:t?.play(`load`,1.4),this.hero.position.y<2&&this.dust(this.hero.position,8,3,.4);break;case`loaded`:t?.play(`load`,.6),r.loaded(e.mount);break;case`click`:t?.play(`empty`),r.refuse(e.mount);break;case`ring`:this.quake(e.at,11),t?.play(`slam`),this.flare(e.at.clone().setY(4),1.2,this.rival.look.light.color),this.shock(e.at.clone().setY(3),.04,1.4),n.push(0,-80*this.near(e.at),0);break;case`scour`:this.tally(),r.sting(!0),t?.play(`hurt`,.7),this.sparks.burst({at:e.at,dir:e.dir.clone().addScaledVector(Wv,.8),spread:1.1,count:120,speed:[10,56],life:[.2,.9],size:[.03,.1],color:Qv(this.rival.look.eye,1.2)}),this.clouds.puff({kind:`flash`,at:e.at,life:.16,size:[2,8],color:Qv(this.rival.look.eye,.4)}),this.heroArmor.uniforms.uHit.value=1,this.shove(e.dir,40,2),this.split=Math.max(this.split,.006);break;case`locked`:t?.play(`alert`),r.hunted();break;case`overload`:t?.play(`collapse`),r.say(`자세가 무너짐`,`hot`),this.smoke(this.hero.heart(new R),5,3);break;case`mend`:{t?.play(`repair`);let e=this.hero.heart(new R);this.clouds.puff({kind:`flash`,at:e,life:.4,size:[2,11],color:[1.1,4.6,5.4]}),this.sparks.burst({at:e,dir:Wv,spread:1.4,count:120,speed:[5,26],life:[.4,1.3],size:[.03,.08],color:Rv,gravity:-5});break}}}behind(e){let{yaw:t}=this.hero;return this.hero.heart(new R).add(new R(-Math.sin(t)*e,0,-Math.cos(t)*e))}tread(e){let t=e.who===`hero`,n=t?this.hero:this.foe,r=new R(n.position.x,.2,n.position.z),i=this.near(r)*(t?1:this.rival.look.weight.step*.8);if(e.type===`leap`){this.sound()?.play(`leap`,i),t&&(this.burst=Math.max(this.burst,.8)),this.dust(r,12,4.4,.6),this.splash(r,90,24),this.clouds.puff({kind:`ring`,at:r,life:.5,size:[1,11],color:t?[.6,1.9,2.8]:Qv(this.rival.look.shot,.09)}),this.chase.push(0,(t?-26:-12)*i,0);return}let a=W(e.speed/26,.25,1.5);this.sound()?.play(`land`,a*i),this.dust(r,Math.round(12*a)+4,4.6*a,.6),this.splash(r,Math.round(110*a),22),this.sparks.burst({at:r,dir:Wv,spread:1.6,count:Math.round(40*a),speed:[6,28],life:[.2,.7],size:[.03,.08],color:Fv}),a>.8&&this.view.ground.crack(r.x,r.z,3.4*a),this.chase.push(0,-46*a*i,0)}blaze(e,t){this.burst=.8+.5*t,this.rush=t,this.radial=.05+.04*t,this.split=.004*t;let n=this.behind(4);this.clouds.puff({kind:`flash`,at:n,life:.22,size:[2,9+5*t],color:[1.2,4.2,6.8]}),this.sparks.burst({at:n,dir:e.clone().negate(),spread:.7,count:Math.round(120*t),speed:[14,80],life:[.15,.6],size:[.03,.09],color:Rv,drag:2.4}),this.shock(n,.03*t,2),this.flare(n,.8*t,8835839);let r=this.hero.position;r.y>5||(this.dust(new R(r.x,.3,r.z),16,5.4,.6),this.splash(r,150,30))}crowd(e,t){let n=this.clock();n-(this.heard.get(e)??-1/0)<Uv[e]||(this.heard.set(e,n),this.sound()?.play(e,t))}tint=e=>e.from===`hero`?Hv:this.rival.look.shot;fire(e){let t=e.who===`hero`,{kind:n,at:r,dir:i}=e,a=t?1:this.near(r),o=t?Hv:this.rival.look.shot,s=e.mount??Zv[n];if(s&&(t?this.arms:this.rival.arms).kick(s),n===`slug`||n===`pellet`||n===`bolt`){let e=n===`pellet`?1.8:n===`bolt`?1.15:.85;this.clouds.puff({kind:`flash`,at:r.clone().addScaledVector(i,.6),life:.07,size:[.6,3.1*e],color:Qv(o,.45)}),this.sparks.burst({at:r,dir:i,spread:.3*e,count:Math.round(9*e*e),speed:[20,90],life:[.05,.22],size:[.03,.07],color:o,drag:5}),n!==`bolt`&&(this.sparks.burst({at:r.clone().addScaledVector(i,-4.6),dir:new R(i.z,1.1,-i.x),spread:.35,count:n===`pellet`?3:1,speed:[7,13],life:[.8,1.3],size:[.07,.11],color:Vv,gravity:34,drag:.3,stretch:.014}),Math.random()<.35*e&&this.clouds.puff({kind:`dust`,at:r,velocity:[i.x*7,2.5,i.z*7],life:.5,size:[.4,1.9*e],color:zv,alpha:.22})),this.flare(r,.16*e*a,t?10476799:this.rival.look.light.color),this.crowd(`gun`,(n===`pellet`?1.5:n===`bolt`?1.05:.8)*a),t&&this.shove(i.clone().negate(),n===`pellet`?34:3.4,.8);return}if(n===`missile`||n===`torpedo`){let e=n===`torpedo`?1.9:1;this.clouds.puff({kind:`flash`,at:r,life:.12,size:[.6,3.6*e],color:Qv(o,.4)});for(let t=0;t<2*e;t++)this.clouds.puff({kind:`dust`,at:r,velocity:[-i.x*8+(Math.random()-.5)*6,-2+Math.random()*3,-i.z*8+(Math.random()-.5)*6],life:.7+Math.random()*.4,size:[.5,2.6*e],color:zv,alpha:.34});this.crowd(`missile`,e*a);return}if(n===`crescent`){this.clouds.puff({kind:`flash`,at:r,life:.16,size:[2,9],color:Qv(o,.45)}),this.sound()?.play(`flash`);return}let c=n===`rail`;if(this.sound()?.play(`cannon`,a),this.clouds.puff({kind:`flash`,at:r.clone().addScaledVector(i,1.4),life:.17,size:[2,c?10:13],color:Qv(o,.7)}),this.sparks.burst({at:r,dir:i,spread:c?.12:.4,count:150,speed:[30,170],life:[.1,.5],size:[.04,.12],color:o,drag:4}),!c)for(let e=0;e<8;e++)this.clouds.puff({kind:`fire`,at:r.clone().addScaledVector(i,e*.5),velocity:[i.x*(12+e*3),i.y*14+2,i.z*(12+e*3)],life:.35+Math.random()*.3,size:[.8,3+Math.random()*1.4],color:Bv,alpha:.8});for(let e of[-1,1])for(let t=0;t<4;t++)this.clouds.puff({kind:`dust`,at:r,velocity:[i.z*e*(10+t*5)-i.x*6,2+Math.random()*3,-i.x*e*(10+t*5)-i.z*6],life:.8+Math.random()*.5,size:[.8,3.6],color:zv,alpha:.42});this.flare(r,1.1*a,t?12576511:this.rival.look.light.color),this.shock(r,.026*a,2.1);let l=t?this.hero:this.foe;l.position.y<4&&(this.dust(new R(l.position.x,.3,l.position.z),16,5.5,.55),this.splash(l.position,110,22)),t&&(this.shove(i.clone().negate(),74,2.2),this.chase.punch(-64),this.radial=Math.max(this.radial,.03))}tally(e=!1){(e||this.now-this.hurtAt>Yv)&&this.hurtCount++,this.hurtAt=this.now}bite(e){let t=e.who===`foe`,{at:n,dir:r,kind:i}=e,a=r.clone().negate().addScaledVector(Wv,.3),o=t?this.rival.armor:this.heroArmor,s=i===`rail`||i===`shell`||i===`torpedo`||i===`crescent`;if(this.sparks.burst({at:n,dir:a,spread:.85,count:s?130:i===`bolt`?26:13,speed:[8,s?80:46],life:[.12,s?.9:.5],size:[.03,s?.1:.07],color:Fv}),this.clouds.puff({kind:`flash`,at:n.clone().addScaledVector(r,-.8),life:.09,size:[.6,s?8:2.6],color:[7,4,1.8]}),o.uniforms.uHit.value=Math.max(o.uniforms.uHit.value,s?1:.22),e.blast>0?this.pop(n,e.blast,i):this.crowd(`ping`,(s?1.8:i===`pellet`?.7:1)*this.near(n)),t){if(this.hud.mark(s),(Math.random()<.3||s)&&this.rival.debris.scatter(n,a,s?12:1,18,[.12,s?.7:.34]),i!==`rail`)return;this.addCut(n,new R(r.z*.2,1,-r.x*.2).normalize(),2.6,1),this.smoke(n,5,2.6),this.chase.punch(-40)}else this.tally(),this.hud.sting(s),this.shove(r,s?44:7,1.4),s&&(this.split=Math.max(this.split,.006))}pop(e,t,n){if(t<=0){this.sparks.burst({at:e,dir:Wv,spread:1,count:8,speed:[6,26],life:[.15,.5],size:[.02,.06],color:Fv}),e.y<1&&this.dust(e,2,1.5,.3);return}let r=this.near(e),i=Math.round(2+t*1.1);this.clouds.puff({kind:`flash`,at:e,life:.1+t*.012,size:[t*.4,t*2],color:[10,5.4,2]});for(let n=0;n<i;n++){let n=$v(1).normalize(),r=t*(1.2+Math.random()*1.4);this.clouds.puff({kind:`fire`,at:e.clone().addScaledVector(n,t*.18),velocity:[n.x*r,Math.abs(n.y)*r+2,n.z*r],life:.35+Math.random()*.25+t*.03,size:[t*.2,t*(.55+Math.random()*.35)],color:Bv,alpha:.9})}if(this.smoke(e,Math.round(1+t*.5),1+t*.42),this.sparks.burst({at:e,dir:Wv,spread:1.6,count:Math.round(18+t*13),speed:[8,26+t*6],life:[.2,.9],size:[.03,.09],color:Fv}),e.y<t){let n=new R(e.x,.2,e.z);this.clouds.puff({kind:`ring`,at:n,life:.45,size:[1,t*2.2],color:[2.2,1.2,.6]}),this.dust(n,Math.round(3+t),t*.7,.55),t>5&&(this.view.ground.crack(e.x,e.z,t*.8),this.splash(n,Math.round(t*12),26))}this.flare(e,(.25+t*.075)*r,16748864),this.crowd(`blast`,W(t/5,.45,1.8)*r),this.shock(e,.003*t*r,2),this.chase.push(0,-4.5*t*r,0),n===`shell`&&this.chase.punch(-5*t*r)}strike(e){let t=e.move===`flash`;this.clash(e.at,e.dir,e.heavy,t),this.addCut(e.at,e.normal,t?6.5:3.6+(e.heavy?1.4:0),1)}clash(e,t,n,r){let{chase:i}=this,a={at:e,dir:t},o=+!!n,s=this.hero.position.clone().sub(this.foe.position).setY(0).normalize();this.sparks.burst({at:a.at,dir:a.dir.clone().addScaledVector(s,.25),spread:.34,count:170+o*170,speed:[18,105+o*45],life:[.18,.85],size:[.03,.1],color:Fv,stretch:.045,drag:2.2}),this.sparks.burst({at:a.at,dir:s.clone().addScaledVector(Wv,.35),spread:.95,count:80+o*90,speed:[8,48],life:[.3,1.2],size:[.025,.08],color:Fv}),this.sparks.burst({at:a.at,dir:a.dir.clone().addScaledVector(Wv,.6),spread:.8,count:26+o*30,speed:[5,26],life:[.7,1.9],size:[.1,.22],color:Iv,gravity:26,drag:.4,stretch:.03}),r&&this.sparks.burst({at:a.at,dir:a.dir,spread:.2,count:160,speed:[40,170],life:[.15,.6],size:[.04,.12],color:Rv,stretch:.05,drag:3}),this.clouds.puff({kind:`flash`,at:a.at.clone().addScaledVector(s,1.5),life:.16+o*.08,size:[2,7.5+o*5],color:r?[5,9,12]:[12,6.5,2.6]});for(let e=0;e<3+o*5;e++)this.clouds.puff({kind:`fire`,at:a.at.clone().add($v(1+o)),velocity:[a.dir.x*9+(Math.random()-.5)*7,a.dir.y*7+2,a.dir.z*9+(Math.random()-.5)*7],life:.35+Math.random()*.4,size:[.6,2+o*1.6+Math.random()],color:Bv,alpha:.9});this.smoke(a.at,3+o*4,2.4+o),this.rival.debris.scatter(a.at,a.dir.clone().addScaledVector(s,.5),5+o*12,20+o*9,[.18,.7+o*.5]),this.rival.armor.uniforms.uHit.value=1,this.flare(a.at.clone().addScaledVector(s,3),.9+o*.5,r?16756848:16747068),this.shock(a.at,.01+o*.02,2.2),this.foe.position.y<5&&this.dust(new R(this.foe.position.x,.3,this.foe.position.z),6+o*8,3.4+o*2,.45),this.shove(a.dir,48+o*44,2.6+o*1.6),i.punch(-46-o*44),this.radial=Math.max(this.radial,.012+o*.028),this.split=Math.max(this.split,.002+o*.005)}smoke(e,t,n){for(let r=0;r<t;r++)this.clouds.puff({kind:`dust`,at:e.clone().add($v(1.6)),velocity:[(Math.random()-.5)*6,3+Math.random()*5,(Math.random()-.5)*6],life:1.1+Math.random()*1.3,size:[n*.3,n*(.8+Math.random()*.6)],color:Bv,alpha:.6})}addCut(e,t,n,r){let i=this.rival.body.bones.chest;i.updateWorldMatrix(!0,!1);let a=i.matrixWorld.clone().invert();this.cuts[this.cutHead]={at:e.clone().applyMatrix4(a),normal:t.clone().transformDirection(a),length:n,heat:r},this.cutHead=(this.cutHead+1)%8}tear(e,t){let n=this.rival.debris.wrecks.length;for(let n of e){let e=this.rival.body.bones[n],r=this.rival.body.mesh(n);if(!r||!r.visible)continue;let i=e.getWorldPosition(new R),a=i.clone().sub(this.foe.heart(new R)).setY(0).normalize(),o=t.clone().multiplyScalar(9+Math.random()*7).addScaledVector(a,8).addScaledVector(Wv,13+Math.random()*6);this.rival.debris.detach(r,o,$v(9));for(let e of this.rival.arms.on(n))this.rival.debris.detach(e,o.clone().add($v(5)),$v(11));e.visible=!1,this.sparks.burst({at:i,dir:a.clone().addScaledVector(Wv,.6),spread:.9,count:110,speed:[8,55],life:[.3,1.3],size:[.03,.1],color:Fv}),this.rival.debris.scatter(i,a,10,19,[.2,.8]),this.smoke(i,5,2.8)}this.torn=this.rival.debris.wrecks.slice(n)}explode(e){let t=this.rival.debris.wrecks.length;this.rival.body.group.updateMatrixWorld(!0);for(let t of[...this.rival.body.meshes,...this.rival.arms.meshes]){if(!t.visible||!t.parent.visible)continue;let n=t.parent.getWorldPosition(new R).sub(e),r=n.setY(n.y*.5+2).normalize().multiplyScalar(16+Math.random()*20).addScaledVector(Wv,12+Math.random()*14);this.rival.debris.detach(t,r,$v(12))}this.torn=this.rival.debris.wrecks.slice(t),this.rival.body.group.visible=!1,this.clouds.puff({kind:`flash`,at:e,life:.3,size:[5,22],color:[9,4.4,1.6]}),this.clouds.puff({kind:`ring`,at:new R(e.x,.2,e.z),life:.9,size:[3,46],color:[2.4,1.1,.45]});for(let t=0;t<46;t++){let t=$v(2).normalize(),n=6+Math.random()*22;this.clouds.puff({kind:`fire`,at:e.clone().addScaledVector(t,2+Math.random()*2),velocity:[t.x*n,Math.abs(t.y)*n+5,t.z*n],life:.8+Math.random()*1.7,size:[2,6+Math.random()*5],color:Bv,alpha:.95})}for(let t=0;t<26;t++)this.clouds.puff({kind:`dust`,at:e.clone().add($v(5)),velocity:[(Math.random()-.5)*16,9+Math.random()*15,(Math.random()-.5)*16],life:2.6+Math.random()*3,size:[3,11+Math.random()*7],color:Bv,alpha:.8});this.sparks.burst({at:e,dir:Wv,spread:1.7,count:620,speed:[14,120],life:[.5,2.6],size:[.03,.11],color:Iv,drag:1.3}),this.quake(new R(e.x,0,e.z),17),this.rival.debris.scatter(e,Wv,70,38,[.3,1.7]),this.flare(e,2.4,16742956),this.shock(e,.06,1.9),this.chase.push(0,76,0),this.chase.punch(150),this.radial=.08,this.split=.01}afterStep(e,t){this.now+=e,this.heroTrail.add(this.now,this.hero.weaponPoint(mp.base+1.2,new R),this.hero.weaponPoint(mp.tip,new R),t.heroCuts);let{trail:n,look:r}=this.rival;this.rival.shown&&n.add(this.now,this.foe.weaponPoint(r.trail.from,new R),this.foe.weaponPoint(r.trail.to,new R),t.foeCuts),this.rival.debris.update(e),this.tracers.trace(this.now,t.rounds,this.tint)}thrust(e,t,n){let{hero:r,foe:i,rival:a}=this;this.burst*=Math.exp(-6.5*e),this.rush=n.hero.mode===`assault`?Math.max(this.rush,.55):this.rush*Math.exp(-5*e);let o=r.velocity,s=Math.max(Math.hypot(o.x,o.z),1),c=n.skidding?-1:1,l=Math.max(t*.6*W(s/26,0,1),this.burst*1.5);this.heroJets.update(e,uv(r,n.skidding?0:t,l,n.skidding?0:this.burst*.7+this.rush*.5,c));let u=this.heroJetLight;u.position.set(r.position.x,r.position.y+7.5+r.pose.py,r.position.z).addScaledVector(o,-5.5*c/s),s<6&&u.position.add(new R(-Math.sin(r.yaw)*5,0,-Math.cos(r.yaw)*5)),u.intensity=(t*230+this.burst*950+this.rush*420)*(.92+Math.sin(this.now*77)*.08);let{light:d}=a.look;a.burst*=Math.exp(-5*e);let f=a.shown?W(i.pose.bo,0,1):0;a.jets.update(e,uv(i,f,Math.max(f*.5,a.burst*1.4))),this.foeJetLight.position.set(i.position.x-Math.sin(i.yaw)*5,i.position.y+8,i.position.z-Math.cos(i.yaw)*5),this.foeJetLight.intensity=((a.shown?d.idle:0)+f*d.full)*(.9+Math.sin(this.now*63)*.1)}scrape(e,t,n){let r=e===this.hero?`hero`:`foe`;for(let i of vp){let a=e.rig.joint(`foot${i}`).p,[o,s]=e.toWorld(a.x,a.z),c=new R(o,.2,s),l=`${r}${i}`,u=this.feet.get(l);if(this.feet.set(l,c),!u||a.y>1.5||e.position.y>.5)continue;let d=c.clone().sub(u),f=d.length()/n;if(f<10||f>200)continue;let p=W((f-8)/30,0,1),m=d.normalize();this.sparks.burst({at:c,dir:m.clone().addScaledVector(Wv,.45),spread:.55,count:Math.round((t?16:10)*p*W(n*60,.3,1.5)),speed:[f*.3,f*1.1],life:[.2,.75],size:[.03,t?.1:.075],color:Fv}),Math.random()<.5*p&&this.clouds.puff({kind:`dust`,at:c.clone().setY(.7),velocity:[m.x*f*.25,2.4,m.z*f*.25],life:.8+Math.random()*.5,size:[.8,t?4.6:3.2],color:zv,alpha:.34})}}frame(e,t,n){t===0&&(this.now+=e*.12,this.rival.debris.update(e*.12)),this.fly(e);let{heroBody:r,rival:i,view:a}=this,{body:o,look:s}=i;r.group.updateMatrixWorld(!0),o.group.updateMatrixWorld(!0);let c=this.hero.pose,l=W(c.bo,0,1),u=t>0?t:e*.12;this.air.update(e,u,a.camera),this.heroStruts.update(),this.aimCannons(u,n),i.struts.update(),this.thrust(u,l,n);for(let[e,n]of[[this.hero,!1],[this.foe,s.weight.step>1]])t>0&&this.scrape(e,n,t);let d=Math.hypot(this.hero.velocity.x,this.hero.velocity.z);if(t>0&&l>.5&&d>24&&this.hero.position.y<4){let e=this.hero.velocity.clone().multiplyScalar(-1/d);this.sparks.burst({at:this.hero.position.clone().addScaledVector(e,2).setY(.3),dir:e.clone().addScaledVector(Wv,.7),spread:.8,count:10,speed:[8,26],life:[.3,.8],size:[.04,.1],color:Lv,gravity:30}),Math.random()<.5&&this.clouds.puff({kind:`dust`,at:this.hero.position.clone().addScaledVector(e,3).setY(.8),velocity:[e.x*6,2,e.z*6],life:.9,size:[1,4],color:zv,alpha:.35})}if(t>0&&this.downwash(n),this.exhaust-=t,this.exhaust<=0&&i.shown){this.exhaust=.13;let e=1-n.foe.hp/n.foe.max;for(let[t,n,r,i]of s.vents.at){let a=o.bones[t],c=a.localToWorld(new R(n,r,i));this.clouds.puff({kind:`dust`,at:c,velocity:[(Math.random()-.5)*2,6,(Math.random()-.5)*2-1],life:1.6,size:[.6,3],color:Bv,alpha:s.vents.alpha+e*.35}),a.visible||this.sparks.burst({at:c,dir:Wv,spread:1,count:5,speed:[4,18],life:[.2,.8],size:[.02,.05],color:Fv})}if(s.embers&&this.sparks.burst({at:this.foe.heart(new R).add($v(1.4)),dir:Wv,spread:1.5,count:n.foe.raged?9:3,speed:[1,7],life:[.6,1.7],size:[.03,.08],color:s.embers,gravity:-3,drag:1}),n.foe.mode===`fall`){let e=this.foe.heart(new R).add($v(3));this.sparks.burst({at:e,dir:Wv,spread:1.4,count:26,speed:[6,40],life:[.2,1],size:[.03,.09],color:Fv}),this.clouds.puff({kind:`fire`,at:e,velocity:[0,5,0],life:.6,size:[.8,3.6],color:Bv}),this.flare(e,.26,16742960)}}let f=n.hero.mode===`coil`?n.hero.charge:0;this.swing*=Math.exp(-6*t);let p=this.heroArmor.uniforms;p.uTime.value=this.now,p.uGlow.value=1+f*1.7+this.swing*.8+(n.hero.ready?Math.sin(this.now*40)*.25:0),p.uHit.value*=Math.exp(-7*e);let m=i.armor.uniforms;m.uTime.value=this.now,m.uHit.value*=Math.exp(-9*e);let{mode:h,raged:g}=n.foe;m.uGlow.value=h===`fall`?1.6+Math.sin(this.now*60)*1.2:(h===`attack`?1.9:1)+(g?.7+Math.sin(this.now*9)*.3:0),i.ghosts&&(i.shown&&(h===`slip`||h===`attack`||g)&&Math.hypot(this.foe.velocity.x,this.foe.velocity.z)>26&&i.ghosts.trace(this.now,this.foe.position),i.ghosts.update(this.now));let _=o.bones.chest.matrixWorld;this.cuts.forEach((e,n)=>{if(!e)return;e.heat=Math.max(.02,e.heat-t*(e.heat>.6?.9:.22));let r=e.at.clone().applyMatrix4(_),i=e.normal.clone().transformDirection(_);m.uCutAt.value[n].set(r.x,r.y,r.z,e.length),m.uCutPlane.value[n].set(i.x,i.y,i.z,e.heat)}),this.light*=Math.exp(-8.5*e),this.hitLight.intensity=this.light*1500,this.hero.weaponPoint(8,this.bladeLight.position),this.bladeLight.intensity=60+f*420+this.swing*520,this.sparks.update(this.now),this.clouds.update(this.now),this.beacons.update(u),this.tracers.update(this.now,n.rounds,this.tint,s.shot),this.heroTrail.update(this.now),i.trail.update(this.now);let v=a.pipeline.fx;this.hold=Math.max(0,this.hold-e),this.hush=Math.max(0,this.hush-e),this.hold<=0&&(this.cool+=(0-this.cool)*K(5,e)),this.radial*=Math.exp(-7*e),this.split*=Math.exp(-7*e);let y=+!ug();v.radial=this.radial*y,v.split=this.split*y;let b=Math.max(this.cool,this.hush>0?.75:0);v.desaturate+=(b*.6-v.desaturate)*K(14,e),v.tint.set(1-b*.2,1,1+b*.22),v.exposure=1.12;let x=this.foe.heart(new R).project(a.camera);v.radialCenter.copy(x.z<1&&n.foeAlive?new P(W(x.x*.5+.5,.2,.8),W(x.y*.5+.5,.2,.8)):new P(.5,.5));for(let t=0;t<4;t++){let n=this.waves[t],r=v.waves[t];if(!n){r.set(0,0,0,0);continue}n.t+=e;let i=n.at.clone().project(a.camera),o=W(1-n.t/.5,0,1);r.set(i.x*.5+.5,i.y*.5+.5,n.t*n.speed,i.z<1?n.power*o*o*y:0)}for(let e=this.waves.length-1;e>=0;e--)this.waves[e].t>.5&&this.waves.splice(e,1);this.sound()?.drive(l,f);let S=i.shown&&n.foe.mode!==`away`&&n.foe.mode!==`gone`,[C,w]=[this.hero.position,S?this.foe.position:this.hero.position];a.focus((C.x+w.x)/2,(C.z+w.z)/2,Math.hypot(C.x-w.x,C.z-w.z)/2+26)}aimCannons(e,t){let n=t.aiming||t.hero.mode===`brace`;this.arms.update(e,n?this.foe.heart(new R).sub(this.hero.spot(`chest`,$p.axis,new R)).normalize():null);let r=t.foe.raged?new R(0,0,1).applyQuaternion(this.rival.body.bones.chest.getWorldQuaternion(new zt)):null;this.rival.arms.update(e,r)}downwash(e){for(let t of[this.hero,this.foe]){let n=t.position.y;if(!t.flying||n<.5||n>15||t.velocity.y<-4||t===this.foe&&!e.foeAlive)continue;let r=1-n/16,i=new R(t.position.x,.3,t.position.z);Math.random()<.6*r&&this.dust(i,2,3.6*r+1,.3*r),Math.random()<.5&&this.splash(i,Math.round(16*r),18)}}},Zv={slug:`gun`,bolt:`gun`,missile:`pod`,shell:`cannon`},Qv=(e,t)=>[e[0]*t,e[1]*t,e[2]*t];function $v(e){return new R((Math.random()-.5)*2*e,(Math.random()-.5)*2*e,(Math.random()-.5)*2*e)}var ey=1/15,ty=.5,ny=.16,ry=.12,iy={angle:.5,away:31,up:-6,fov:44},ay={blade:{angle:-2.1,away:25,up:3,fov:46},arms:{angle:1.05,away:16,up:1,fov:42},shoulders:{angle:.75,away:15,up:2,fov:42},legs:{angle:.6,away:15,up:.5,fov:42},back:{angle:2.5,away:20,up:2,fov:44}},oy={gained:[],dropped:[],opened:null},sy={at:new R(-13,0,-30),look:new R(.5,0,10)},cy=class{hud;stock;store;view;chase;show;battle;input;phase=`title`;pilot=null;ballot=new nu;synth=null;audio=null;clock=0;played=0;ending=-1;pending=[];room;bay;got=oy;aimed=null;spin=0;stop={...iy,look:new R};backdrop=`stand`;sparrer=Tg(Math.random,.04);constructor(e,t,n,r,i){this.hud=t,this.stock=r,this.store=i,i.told=e=>t.warn(e??``),this.bay=new zf(n),this.room=new Og(n,this.ballot,e=>t.note(e)),this.view=new Ed(e),this.chase=new mg(this.view.camera),this.show=new Xv(this.view,this.chase,t,()=>this.synth,()=>this.clock),this.battle=new ag(this.show.hero,{kind:`mute`,actor:this.show.foe},e=>this.pending.push(e)),this.input=new _g(e,()=>this.phase===`play`),this.input.onRelease=()=>{this.phase===`play`&&this.pause()},document.addEventListener(`visibilitychange`,()=>{document.hidden&&this.phase===`play`&&this.pause(),(this.phase===`room`||this.phase===`bay`)&&this.synth?.mute(document.hidden)}),e.addEventListener(`webglcontextlost`,()=>{this.room.close(),this.bay.close(),this.phase=`broken`,this.synth?.mute(!0),t.show(!1),t.fail(`화면이 끊겼습니다`,`그래픽 장치와 연결이 끊겼습니다. 떨어진 부품은 저장했으니, 다시 불러오면 처음부터 싸울 수 있습니다.`)}),this.lobby()}lobby(){this.stand(),this.view.aside(0),this.synth?.mute(!0),this.phase=`title`,this.hud.title([{label:`출격`,run:()=>this.start()},this.toBay,this.toRoom])}toBay={label:`격납고`,run:()=>this.enter()};toRoom={label:`소리 고르기`,run:()=>this.choose(!1)};meet(e){this.show.face(e),this.battle.face({kind:e,actor:this.show.foe})}stand(){this.meet(this.stock.rival),this.battle.fit(tf,nf),this.battle.reset(),this.show.reset(),this.pending.length=0,this.chase.cancel(),this.show.dress(this.stock.worn),this.show.hero.place(0,-14,Math.PI)}keep(e){this.stock=e,this.store.save(e)}enter(){this.wake(),this.hud.close(),this.hud.show(!1),this.synth?.drive(0,0),this.stand(),this.phase=`bay`,this.view.aside(ry),this.spin=0,Object.assign(this.stop,iy),this.show.heroBody.group.updateMatrixWorld(!0),this.stop.look.copy(this.gaze(null)),this.bay.open({stock:()=>this.stock,equip:e=>{this.keep(bf(this.stock,e.slot,e.id)),this.show.dress(this.stock.worn),this.show.mount(e.slot)},aim:(e,t)=>this.keep({...this.stock,rival:e,danger:t}),wear:e=>this.show.dress(e),look:e=>{this.aimed=e,this.spin=0},spot:e=>{let t=this.show.spot(e).project(this.view.camera);return t.z<1?t.set(t.x*.5+.5,.5-t.y*.5,0):null},sortie:()=>this.start(),leave:()=>{this.bay.close(),this.lobby()}})}gaze(e){return e?this.show.spot(e):this.show.hero.position.clone().setY(9.6)}survey(e,t){let{stop:n,show:r}=this,i=this.aimed?ay[this.aimed]:iy;this.spin-=t*2.4;let a=K(5.5,e);for(let e of[`away`,`up`,`fov`])n[e]+=(i[e]-n[e])*a;n.angle+=(i.angle+this.spin+Math.sin(this.clock*.24)*.05-n.angle)*a,n.look.lerp(this.gaze(this.aimed),a);let o=r.hero.yaw+n.angle,s=new R(n.look.x+Math.sin(o)*n.away,W(n.look.y+n.up,2,40),n.look.z+Math.cos(o)*n.away);this.chase.play({at:s,look:n.look,fov:n.fov,in:0,hold:9,out:1})}choose(e){this.wake(),this.hud.close(),this.hud.show(!1),this.synth?.drive(0,0),e||this.stand(),this.backdrop=e?`frozen`:`stand`,this.phase=`room`,this.view.aside(e?ty:ny),this.room.open({synth:this.synth,spar:e?null:e=>{this.stand(),this.backdrop=e?`spar`:`stand`,this.view.aside(e?ty:ny),this.synth?.drive(0,0),e&&this.spar()},leave:()=>{if(!e)return this.lobby();this.view.aside(0),this.hud.show(!0),this.pause()}})}spar(){this.stand(),this.ending=-1,this.chase.snap(.5),this.battle.engage()}start(){this.wake(),this.input.capture(),this.bay.close(),this.view.aside(0),this.hud.close(),this.meet(this.stock.rival),this.hud.reset(this.stock.rival,this.stock.danger),this.hud.show(!0),this.hud.fadeKeys(!1),this.battle.fit(ff(this.stock.worn),pf(this.stock.danger)),this.battle.reset(),this.show.reset(),this.show.dress(this.stock.worn),this.pending.length=0,this.got=oy,this.phase=`play`,this.played=0,this.ending=-1,this.chase.cancel(),this.chase.snap(.5),this.battle.engage();let e=this.show.hero.position;this.input.drop(),this.chase.play({at:()=>e.clone().add(sy.at).setY(2.6),look:()=>e.clone().add(sy.look).setY(12.5),fov:52,in:0,hold:1.1,out:.8,drift:new R(.6,0,2.2)})}wake(){try{this.synth||(this.audio??=new AudioContext,this.synth=new Eu(this.audio,this.ballot.now),this.synth.loaded.then(e=>{e||this.hud.note(`녹음 파일 일부를 읽지 못해 다른 소리로 대신합니다`)})),this.audio?.resume().catch(()=>this.hud.note(`소리를 켜지 못했습니다`)),this.synth.mute(!1)}catch(e){console.warn(`소리를 켜지 못했다`,e),this.hud.note(`소리를 켜지 못해 소리 없이 진행합니다`)}}pause(){this.phase=`pause`,this.battle.letGo(),this.synth?.mute(!0),this.hud.pause([{label:`이어서 싸우기`,run:()=>{this.wake(),this.input.capture(),this.hud.close(),this.input.drop(),this.phase=`play`}},{label:`그만두기`,run:()=>this.finish(this.verdict??`quit`)},{label:`소리 고르기`,run:()=>this.choose(!0)}])}get verdict(){let{hero:e,foe:t}=this.battle;return t.hp<=0?`win`:e.mode===`down`?`lose`:null}finish(e){this.phase=`result`,this.battle.settle(),this.backdrop=e===`quit`?`frozen`:`stand`,this.hud.show(!1),document.pointerLockElement&&document.exitPointerLock();let{got:t,stock:{worn:n,rival:r}}=this,i={label:t.opened?`위험 ${t.opened} ${Nd[r].name}에게 출격`:`다시 싸우기`,key:`R`,run:()=>this.start()},a=t.gained.some(e=>!t.dropped.includes(e)&&mf(e)>mf(n[e.slot]));this.hud.result({end:e,seconds:this.played,hurt:this.show.hurtCount,best:this.show.best,haul:t,worn:n,rival:r},a?[this.toBay,i,this.toRoom]:[i,this.toBay,this.toRoom])}tick(e){if(this.phase===`broken`)return;let t=Math.min(e,ey);this.clock+=t;let{battle:n,show:r,chase:i,hud:a,input:o,view:s}=this;o.restart&&(o.restart=!1,(this.phase===`result`||this.phase===`bay`)&&this.start());let[c,l]=o.takeLook(),u=o.read(i.steer),d=this.phase===`room`&&this.backdrop===`spar`;if(this.phase===`pause`||(this.phase===`room`||this.phase===`result`)&&this.backdrop===`frozen`){s.render(0,this.clock);return}let f=this.phase===`play`,p=(f||d)&&n.foe.mode!==`fall`,m=d?this.sparrer:this.pilot,h=p?m?m(n,t):u:gh,g=n.play(t,h,e=>(r.afterStep(e,n),this.flush()));this.flush(),f&&(n.foe.mode!==`drop`&&this.ending<0&&(this.played+=t),a.fadeKeys(this.played>9)),(f||d)&&this.endCheck(t);let _=r.hero.position;if(this.phase===`title`||this.phase===`room`&&!d){r.hero.yaw=Math.PI;let e=Math.PI+.42+Math.sin(this.clock*.11)*.22;i.play({at:new R(_.x+Math.sin(e)*25,2.6,_.z+Math.cos(e)*25),look:new R(_.x+6.5,11,_.z),fov:45,in:0,hold:9,out:1})}this.phase===`bay`&&(r.hero.yaw=Math.PI,this.survey(t,c)),(h.mx!==0||h.mz!==0)&&n.hero.mode!==`attack`&&i.yield(),i.crossing=n.foePiercing,i.lag=n.flashing&&n.heroAttackTime<.9?.3:n.foePiercing?.6:n.hero.mode===`dash`?.55:1,i.update(t,_,r.hero.velocity,n.foeAlive&&n.foe.mode!==`drop`?r.foe.position.clone().setY(n.foeLift):null,c,l,r.hero.pose.bo*Math.min(r.hero.velocity.length()/52,1.35)),s.camera.updateMatrixWorld(),r.frame(t,g,n),a.update(t,n,r.foe.heart(new R),s.camera),this.bay.follow(),s.render(t,this.clock)}flush(){if(this.pending.length===0)return!1;let e=this.pending;this.pending=[];for(let t of e)this.show.handle(t),this.direct(t),this.phase===`play`&&this.collect(t);return this.battle.freeze>0}collect(e){if(e.type===`spoil`){let{danger:t,next:n}=this.stock,{kind:r}=this.battle,i=e.order===Ud.length-1,a=lf(r,Ud[e.order],t,e.clean,n,Math.random),[o,s]=xf(this.stock,a),[c,l]=i?Sf(o):[o,null];if(this.got={gained:[...this.got.gained,a],dropped:[...this.got.dropped,...s],opened:l},this.keep(c),i)return}else if(e.type!==`explode`)return;let t=this.got.gained.at(-1);t&&(this.show.drop(t.grade),this.hud.loot(t))}direct(e){let{hero:t,foe:n}=this.show;if(e.type===`graze`){let t=new R(e.dir.z,0,-e.dir.x),r=e.end.clone().addScaledVector(e.dir,22).addScaledVector(t,24).setY(e.end.y+2.6);this.chase.play({at:r,look:()=>e.end.clone().lerp(n.position,.28).setY(e.end.y+9.5),fov:46,in:0,hold:1.4,out:.6,drift:e.dir.clone().multiplyScalar(-1.4),yields:!0})}else if(e.type===`fall`&&e.who===`foe`){let e=n.position.clone().sub(t.position).setY(0).normalize(),r=new R(e.z,0,-e.x),i=Math.min(n.position.distanceTo(t.position)*.4,6.5),a=()=>n.position.clone().addScaledVector(e,-i);this.chase.play({at:()=>a().addScaledVector(r,27).addScaledVector(e,-9).setY(n.position.y+3),look:()=>a().setY(n.position.y+8.5),fov:44,in:.35,hold:3.6,out:1.2,drift:e.clone().multiplyScalar(1.1),yields:!0})}}endCheck(e){let{verdict:t}=this;!t||t===`win`&&this.battle.foe.mode!==`gone`||(this.ending=Math.max(this.ending,0)+e,this.ending<=(t===`win`?3.4:2.8)||t===`lose`&&this.battle.unsettled||(this.phase===`room`?this.spar():this.finish(t)))}},$=(e,t,n=``)=>{let r=document.createElement(`div`);return r.className=e,r.innerHTML=n,t.append(r),r},ly=2*Math.PI*46,uy=2*Math.PI*57/3,dy={gun:`왼클릭`,blade:`우클릭`,pod:`Q`,cannon:`E`},fy=Object.keys(dy),py=.55,my=2.6,hy={missile:`유도탄 접근`,torpedo:`유도탄 접근`,shell:`포탄 접근`,crescent:`칼바람 접근`},gy=(e,t)=>{e.textContent!==t&&(e.textContent=t)},_y=(e,t)=>{e.style.transform=`scaleX(${t.toFixed(3)})`},vy=(e,t)=>{e.classList.remove(t),e.offsetWidth,e.classList.add(t)};function yy({haul:e,worn:t,rival:n}){let r=e.gained.map(n=>{let r=e.dropped.includes(n)?`창고가 차서 버림`:mf(n)>mf(t[n.slot])?`<em class="up">지금 것보다 좋음</em>`:``;return`<li><i>${Ad[n.slot].name}</i>${If(n)}<span class="n">${Math.round(sf(n)*100)}</span><small>${r}</small></li>`}),i=e.dropped.filter(t=>!e.gained.includes(t)).length,a=[e.opened?`위험 ${e.opened} 단계가 열렸습니다. ${Nd[n].name}이 기다립니다.`:``,i?`창고가 차서 가장 약한 부품 ${i}개를 버렸습니다.`:``].filter(Boolean);return`${r.length?`<ul class="haul">${r.join(``)}</ul>`:``}${a.length?`<p>${a.join(` `)}</p>`:``}`}var by=class{root;heroBar;heroLag;foeBox;foeBar;foeLag;poise;lock;arc;combo;call;red;cover;keys;memo;loots;perks;alarm;rival;rank;life;kits;core;energy;strain;inbound;inboundFill;inboundName;guard;range;rows;heroShown=1;foeShown=1;comboLeft=0;comboCount=0;lessons=3;warnings=2;constructor(e){this.root=$(`hud`,e);let t=$(`me`,this.root,`<p><b>여명</b><span></span></p>`);this.life=t.querySelector(`span`);let n=$(`bar`,t);this.heroLag=$(`lag`,n),this.heroBar=$(`fill`,n),this.kits=$(`kits`,t,`<kbd>R</kbd>수리<i></i><i></i><i></i>`),this.perks=$(`perk`,t),this.core=$(`core`,this.root),this.inbound=$(`inbound`,this.core,`<b></b>`),this.inboundName=this.inbound.querySelector(`b`),this.inboundFill=$(`fill`,$(`bar`,this.inbound)),this.energy=$(`fill`,$(`bar energy`,this.core)),this.strain=$(`fill`,$(`bar strain`,this.core));let r=$(`arms`,this.root);this.rows=Object.fromEntries(fy.map(e=>{let t=$(`arm`,r,`<kbd>${dy[e]}</kbd><b></b><span></span>`);return[e,{root:t,name:t.querySelector(`b`),left:t.querySelector(`span`),fill:$(`fill`,$(`bar`,t))}]})),this.foeBox=$(`foe`,this.root,`<b></b><i></i>`),this.rival=this.foeBox.querySelector(`b`),this.rank=this.foeBox.querySelector(`i`);let i=$(`bar`,this.foeBox);this.foeLag=$(`lag`,i),this.foeBar=$(`fill`,i),this.guard=$(`fill`,$(`bar guard`,this.foeBox)),this.lock=$(`lock`,this.root,`<svg viewBox="-50 -50 100 100"><path d="M-40-18V-40H-18M18-40H40V-18M40 18V40H18M-18 40H-40V18"/><circle r="46" transform="rotate(-90)" stroke-dasharray="${ly}" stroke-dashoffset="${ly}"/><g transform="rotate(30)"><circle class="rail" r="57" stroke-dasharray="${uy} 999"/><circle class="poise" r="57" stroke-dasharray="${uy} 999"/></g><path class="mark" d="M-26-26L-14-14M26-26L14-14M26 26L14 14M-26 26L-14 14"/></svg><span></span>`),this.range=this.lock.querySelector(`span`),this.arc=this.lock.querySelector(`circle`),this.poise=this.lock.querySelector(`.poise`),this.combo=$(`combo`,this.root),this.call=$(`call`,this.root),this.keys=$(`keys`,this.root,`<span><kbd>W A S D</kbd>이동</span><span><kbd>Space</kbd>누르는 동안 상승</span><span><kbd>Shift</kbd>회피</span><span><kbd>Shift 누르기</kbd>돌격</span><span><kbd>우클릭 누르기</kbd>모아 베기</span>`),this.memo=$(`note`,this.root),this.loots=$(`loots`,this.root),this.red=$(`red`,this.root),this.cover=$(`cover`,e),this.alarm=$(`alarm`,e),this.alarm.setAttribute(`role`,`status`),this.show(!1)}show(e){this.root.classList.toggle(`on`,e)}title(e){this.panel(`title`,`<h1>여명</h1><p>끊긴 신호를 되찾는다</p>`,e,`소리를 켜고 하면 훨씬 좋습니다`)}handheld(e){this.panel(`title`,`<h1>여명</h1><p>키보드와 마우스로 하는 게임입니다. PC의 Chrome이나 Edge에서 이 주소를 열어 주세요.</p>`,[{label:`그래도 열기`,run:e}])}pause(e){this.panel(`pause`,`<h2>멈춤</h2>`,e,`그만둬도 떨어진 부품은 가져갑니다`)}result(e,t){let n=`${Math.floor(e.seconds/60)}분 ${Math.floor(e.seconds%60)}초`;this.panel(e.end,`<h2>${{win:`격파`,lose:`대파`,quit:`철수`}[e.end]}</h2><dl><dt>시간</dt><dd>${n}</dd><dt>맞은 횟수</dt><dd>${e.hurt}</dd><dt>가장 긴 연격</dt><dd>${e.best}</dd></dl>${yy(e)}${e.end!==`lose`||e.haul.gained.length?``:`<p>포와 유도탄으로 적의 균형을 깎고, 무너졌을 때 칼로 몰아치세요. 붉은 표시가 조여들면 Shift로 피하고, 내구가 줄면 R로 수리하세요.</p>`}`,t)}fail(e,t,...n){this.panel(`lose`,`<h2>${e}</h2><p>${t}</p>`,[{label:`다시 불러오기`,run:()=>location.reload()},...n])}panel(e,t,n,r=``){this.cover.className=`cover on ${e}`;let i=n.map((e,t)=>`<button type="button"${t?` class="second"`:``}>${e.label}${e.key?` <kbd>${e.key}</kbd>`:``}</button>`).join(``);this.cover.innerHTML=`<section>${t}<div>${i}</div>${r&&`<small>${r}</small>`}</section>`,this.cover.querySelectorAll(`button`).forEach((e,t)=>e.addEventListener(`click`,n[t].run,{once:!0}))}close(){this.cover.className=`cover`,this.cover.innerHTML=``}fadeKeys(e){this.keys.classList.toggle(`dim`,e)}say(e,t){this.call.textContent=e,this.call.className=`call`,this.call.offsetWidth,this.call.className=`call on ${t}`}note(e){this.memo.textContent=e,this.memo.className=`note`,this.memo.offsetWidth,this.memo.className=`note on`}loot(e){let t=$(`loot`,this.loots,`<i>${Ad[e.slot].name}</i>${If(e)}`);t.addEventListener(`animationend`,()=>t.remove())}perk(e){this.perks.textContent=Rd[e].name,this.perks.className=`perk`,this.perks.offsetWidth,this.perks.className=`perk on`}warn(e){this.alarm.textContent=e}danger(){this.root.classList.contains(`on`)&&(this.lessons>0&&(this.lessons--,this.say(`Shift로 피하기`,`hot`)),vy(this.lock,`danger`))}hunted(){this.warnings<=0||!this.root.classList.contains(`on`)||(this.warnings--,this.say(`유도탄은 닿기 직전에 Shift`,`hot`))}hurt(){this.red.classList.remove(`sting`),vy(this.red,`on`),this.comboLeft=0}sting(e){if(e)return this.hurt();this.red.classList.remove(`on`),vy(this.red,`sting`)}mark(e){this.lock.classList.toggle(`deep`,e),vy(this.lock,`hit`)}loaded(e){vy(this.rows[e].root,`fresh`)}refuse(e){vy(e===`energy`?this.core:this.rows[e].root,`no`)}hit(){return this.comboCount=this.comboLeft>0?this.comboCount+1:1,this.comboLeft=2.6,this.combo.innerHTML=`<b>${this.comboCount}</b>연격`,vy(this.combo,`pop`),this.comboCount}reset(e,t){this.rival.textContent=Nd[e].name,this.rank.textContent=`${Nd[e].what} · 위험 ${t}`,this.loots.replaceChildren(),this.perks.className=`perk`,this.heroShown=this.foeShown=1,this.comboLeft=0;for(let e of Object.values(this.rows))e.root.classList.remove(`fresh`,`no`);this.core.classList.remove(`no`)}update(e,t,n,r){let i=t.hero.hp/t.hero.max,a=t.foe.hp/t.foe.max;this.heroShown=Math.max(i,this.heroShown-e*.35),this.foeShown=Math.max(a,this.foeShown-e*.22),_y(this.heroBar,i),_y(this.heroLag,this.heroShown),_y(this.foeBar,a),_y(this.foeLag,this.foeShown);let o=Math.max(t.foe.poise,0)/t.foe.guard;this.poise.style.strokeDasharray=`${(uy*o).toFixed(1)} 999`,_y(this.guard,o),this.gauges(t),this.lock.classList.toggle(`weak`,o<.35),this.lock.classList.toggle(`read`,t.foe.reads),this.lock.classList.toggle(`broken`,t.foe.mode===`stagger`),this.heroBar.classList.toggle(`low`,i<.35),this.foeBox.classList.toggle(`on`,t.foeAlive&&t.foe.mode!==`drop`),this.comboLeft-=e,this.combo.classList.toggle(`on`,this.comboLeft>0&&this.comboCount>1);let s=n.clone().project(r),c=t.locked&&t.foeAlive&&s.z<1&&t.foe.mode!==`drop`;if(this.lock.classList.toggle(`on`,c),c){let{clientWidth:e,clientHeight:n}=this.root;gy(this.range,`${Math.round(t.range*2)}`),this.lock.style.transform=`translate(${((s.x*.5+.5)*e).toFixed(1)}px, ${((-s.y*.5+.5)*n).toFixed(1)}px)`}let l=t.hero.mode===`coil`?t.hero.charge:+(t.counterLeft>0);this.arc.style.strokeDashoffset=`${ly*(1-l)}`,this.lock.classList.toggle(`ready`,l>=1)}gauges(e){let{hero:t,energy:n,rack:r}=e;gy(this.life,`${Math.ceil(t.hp)}`),this.kits.querySelectorAll(`i`).forEach((e,n)=>e.classList.toggle(`spent`,n>=t.kits)),this.kits.classList.toggle(`urge`,t.kits>0&&t.hp<t.max*.35),_y(this.energy,n.left/100),this.core.classList.toggle(`dry`,n.dry),_y(this.strain,e.heroShaken?1:t.strain/100),this.core.classList.toggle(`shaken`,e.heroShaken),this.core.classList.toggle(`tense`,t.strain>68);let{inbound:i}=e,a=i&&i.left<my?hy[i.kind]:void 0;this.inbound.classList.toggle(`on`,a!==void 0),i&&a&&(gy(this.inboundName,a),this.inbound.classList.toggle(`close`,i.left<py),_y(this.inboundFill,1-i.left/my));for(let t of fy){let n=this.rows[t],i=e.readiness(t);gy(n.name,t===`blade`?`칼`:r[t].name);let a=t===`gun`&&!r.reloading;gy(n.left,a?`${r.left}`:t===`pod`&&r.queued>0?`발사`:i>=1?``:t===`blade`?`식는 중`:`장전`),_y(n.fill,a?r.left/r.gun.mag:i),n.root.classList.toggle(`wait`,i<1)}}},xy=`yeomyeong.stock`,Sy=class extends Error{name=`Unreadable`},Cy=`다른 창에서 부품이 바뀌어 이 창의 것은 저장하지 않았습니다. 다시 불러와 주세요.`,wy=e=>`${e} 다음에 부품을 바꾸거나 얻을 때 다시 저장합니다.`,Ty=(e,t)=>({async get(){try{let t=e().getItem(xy);return{text:t,mark:hf(t)}}catch{throw Error(`브라우저가 저장소를 막고 있습니다. 이 사이트의 데이터 저장을 허용한 뒤 다시 불러와 주세요.`)}},async put(n,r){try{let i=e().getItem(xy);if(!r.includes(hf(i)))throw Error(Cy);i!==null&&!kf(i).intact&&e().setItem(`${xy}.broken-${t()}`,i),e().setItem(xy,n)}catch(e){throw e instanceof Error&&e.message===Cy?e:Error(wy(`브라우저가 저장을 막고 있습니다.`))}}}),Ey=class{shelf;told=()=>{};waiting=null;busy=null;seen=[];constructor(e=Ty(()=>localStorage,Date.now)){this.shelf=e}async load(){let{text:e,mark:t}=await this.shelf.get();if(this.seen=[t],e===null)return gf();let{stock:n}=kf(e);if(!n)throw new Sy(`저장된 부품이 망가져 읽을 수 없습니다.`);return n}save(e){return this.waiting=e,this.busy??=this.drain()}async flush(){this.waiting&&await this.send(this.waiting)}async drain(){for(await Promise.resolve();this.waiting;)await this.send(this.waiting);this.busy=null}async send(e){this.waiting=null;let t=JSON.stringify(e),n=hf(t),{seen:r}=this;this.seen=[...r,n];try{await this.shelf.put(t,r),this.seen=[n],this.told(null)}catch(e){this.told(e instanceof Error?e.message:String(e))}}},Dy=document.querySelector(`#boot`),Oy=document.querySelector(`#ui`),ky=new by(Oy),Ay=new Ey;s(),window.addEventListener(`pagehide`,()=>void Ay.flush());function jy(e){let t=new cy(document.querySelector(`#view`),ky,Oy,e,Ay);t.tick(1/60),t.show.warm(()=>t.view.render(0,0)),Dy.classList.add(`off`);let n=performance.now(),r=e=>{requestAnimationFrame(r);let i=(e-n)/1e3;n=e,t.tick(i)};requestAnimationFrame(r)}function My(e){try{jy(e)}catch(e){console.error(e),Dy.classList.add(`off`);let t=document.createElement(`canvas`).getContext(`webgl2`)!==null;ky.fail(`시작하지 못했습니다`,t?`기체를 조립하다가 오류가 났습니다. 다시 불러와도 같으면 개발자 도구의 콘솔에 원인이 남아 있습니다.`:`이 브라우저에서 3D 그래픽(WebGL2)을 켤 수 없습니다. 하드웨어 가속이 켜져 있는지 확인해 주세요.`)}}var Ny=Ay.load();Ny.catch(e=>{console.error(e),Dy.classList.add(`off`);let t=e instanceof Error?e.message:``;e instanceof Sy?ky.fail(`부품을 읽지 못했습니다`,`${t} 처음부터 시작해도 망가진 것은 지우지 않고 따로 남겨 둡니다.`,{label:`처음부터 시작`,run:()=>{ky.close(),My(gf())}}):ky.fail(`부품을 읽지 못했습니다`,`모아 둔 부품은 그대로 있습니다. ${t}`)});var Py=()=>void requestAnimationFrame(()=>requestAnimationFrame(()=>void Ny.then(My,()=>{})));window.matchMedia(`(any-pointer: fine)`).matches?Py():(Dy.classList.add(`off`),ky.handheld(()=>{ky.close(),Dy.classList.remove(`off`),Py()}));