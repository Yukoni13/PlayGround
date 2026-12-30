(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(s){if(s.ep)return;s.ep=!0;const a=e(s);fetch(s.href,a)}})();/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const qo="188",au=0,Ll=1,ru=2,Gs=1,ou=2,Bs=3,Ii=0,vn=1,Ie=2,Li=0,Mi=1,Bn=2,Dl=3,Il=4,lu=5,fs=100,cu=101,hu=102,uu=103,fu=104,du=200,pu=201,mu=202,gu=203,Jc=204,Qc=205,_u=206,xu=207,vu=208,Mu=209,Su=210,yu=211,bu=212,Tu=213,wu=214,to=0,eo=1,no=2,Vs=3,io=4,so=5,ao=6,ro=7,jc=0,Eu=1,Au=2,oi=0,Yo=1,Ko=2,$o=3,sr=4,Zo=5,Jo=6,Qo=7,th=300,Si=301,Ui=302,Di=303,Fa=304,ms=1e3,xn=1001,oo=1002,Pe=1003,pr=1004,Ul=1005,Me=1006,Ru=1007,Ni=1008,Tn=1009,eh=1010,nh=1011,Ws=1012,jo=1013,kn=1014,on=1015,We=1016,tl=1017,el=1018,gs=1020,ih=35902,sh=35899,ah=1021,rh=1022,An=1023,Yn=1026,ii=1027,nl=1028,il=1029,Fi=1030,sl=1031,al=1033,Oa=33776,Ba=33777,ka=33778,za=33779,lo=35840,co=35841,ho=35842,uo=35843,fo=36196,po=37492,mo=37496,go=37488,_o=37489,Ya=37490,xo=37491,vo=37808,Mo=37809,So=37810,yo=37811,bo=37812,To=37813,wo=37814,Eo=37815,Ao=37816,Ro=37817,Co=37818,Po=37819,Lo=37820,Do=37821,Io=36492,Uo=36494,No=36495,Fo=36283,Oo=36284,Ka=36285,Bo=36286,Cu=3200,ko=0,Pu=1,si="",mn="srgb",Oi="srgb-linear",$a="linear",_e="srgb",mr=7680,Lu=519,Du=512,Iu=513,Uu=514,oh=515,Nu=516,Fu=517,lh=518,ch=519,hh=35044,Nl="300 es",Fn=2e3,Xs=2001;function Ou(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Za(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Bu(){const i=Za("canvas");return i.style.display="block",i}const Fl={};function Ja(...i){const t="THREE."+i.shift();console.log(t,...i)}function uh(i){const t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Vt(...i){i=uh(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function he(...i){i=uh(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function On(...i){const t=i.join(" ");t in Fl||(Fl[t]=!0,Vt(...i))}function ku(i,t,e){return new Promise(function(n,s){function a(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(a,e);break;default:n()}}setTimeout(a,e)})}const zu={[to]:to,[no]:ao,[io]:io,[Vs]:so,[eo]:eo,[ao]:no,[ro]:ro,[so]:Vs};class zi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const a=s.indexOf(e);a!==-1&&s.splice(a,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let a=0,r=s.length;a<r;a++)s[a].call(this,t);t.target=null}}}const sn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],gr=Math.PI/180,Qa=180/Math.PI;function Gi(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(sn[i&255]+sn[i>>8&255]+sn[i>>16&255]+sn[i>>24&255]+"-"+sn[t&255]+sn[t>>8&255]+"-"+sn[t>>16&15|64]+sn[t>>24&255]+"-"+sn[e&63|128]+sn[e>>8&255]+"-"+sn[e>>16&255]+sn[e>>24&255]+sn[n&255]+sn[n>>8&255]+sn[n>>16&255]+sn[n>>24&255]).toLowerCase()}function te(i,t,e){return Math.max(t,Math.min(e,i))}function Gu(i,t){return(i%t+t)%t}function _r(i,t,e){return(1-e)*i+e*t}function zo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function ar(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function fh(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;const e=ar(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function dh(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;const e=ar(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}class Et{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),a=this.x-t.x,r=this.y-t.y;return this.x=a*n-r*s+t.x,this.y=a*s+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Rn{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,a,r,o){let l=n[s+0],c=n[s+1],h=n[s+2],f=n[s+3],u=a[r+0],p=a[r+1],g=a[r+2],x=a[r+3];if(f!==x||l!==u||c!==p||h!==g){let d=l*u+c*p+h*g+f*x;d<0&&(u=-u,p=-p,g=-g,x=-x,d=-d);let m=1-o;if(d<.9995){const v=Math.acos(d),M=Math.sin(v);m=Math.sin(m*v)/M,o=Math.sin(o*v)/M,l=l*m+u*o,c=c*m+p*o,h=h*m+g*o,f=f*m+x*o}else{l=l*m+u*o,c=c*m+p*o,h=h*m+g*o,f=f*m+x*o;const v=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=v,c*=v,h*=v,f*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,a,r){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],f=a[r],u=a[r+1],p=a[r+2],g=a[r+3];return t[e]=o*g+h*f+l*p-c*u,t[e+1]=l*g+h*u+c*f-o*p,t[e+2]=c*g+h*p+o*u-l*f,t[e+3]=h*g-o*f-l*u-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,a=t._z,r=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),f=o(a/2),u=l(n/2),p=l(s/2),g=l(a/2);switch(r){case"XYZ":this._x=u*h*f+c*p*g,this._y=c*p*f-u*h*g,this._z=c*h*g+u*p*f,this._w=c*h*f-u*p*g;break;case"YXZ":this._x=u*h*f+c*p*g,this._y=c*p*f-u*h*g,this._z=c*h*g-u*p*f,this._w=c*h*f+u*p*g;break;case"ZXY":this._x=u*h*f-c*p*g,this._y=c*p*f+u*h*g,this._z=c*h*g+u*p*f,this._w=c*h*f-u*p*g;break;case"ZYX":this._x=u*h*f-c*p*g,this._y=c*p*f+u*h*g,this._z=c*h*g-u*p*f,this._w=c*h*f+u*p*g;break;case"YZX":this._x=u*h*f+c*p*g,this._y=c*p*f+u*h*g,this._z=c*h*g-u*p*f,this._w=c*h*f-u*p*g;break;case"XZY":this._x=u*h*f-c*p*g,this._y=c*p*f-u*h*g,this._z=c*h*g+u*p*f,this._w=c*h*f+u*p*g;break;default:Vt("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],a=e[8],r=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=n+o+f;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(a-c)*p,this._z=(r-s)*p}else if(n>o&&n>f){const p=2*Math.sqrt(1+n-o-f);this._w=(h-l)/p,this._x=.25*p,this._y=(s+r)/p,this._z=(a+c)/p}else if(o>f){const p=2*Math.sqrt(1+o-n-f);this._w=(a-c)/p,this._x=(s+r)/p,this._y=.25*p,this._z=(l+h)/p}else{const p=2*Math.sqrt(1+f-n-o);this._w=(r-s)/p,this._x=(a+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(te(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,a=t._z,r=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+r*o+s*c-a*l,this._y=s*h+r*l+a*o-n*c,this._z=a*h+r*c+n*l-s*o,this._w=r*h-n*o-s*l-a*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,a=t._z,r=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,a=-a,r=-r,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+a*e,this._w=this._w*l+r*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+a*e,this._w=this._w*l+r*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),a=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),a*Math.sin(e),a*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class N{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ol.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ol.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,a=t.elements;return this.x=a[0]*e+a[3]*n+a[6]*s,this.y=a[1]*e+a[4]*n+a[7]*s,this.z=a[2]*e+a[5]*n+a[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,a=t.elements,r=1/(a[3]*e+a[7]*n+a[11]*s+a[15]);return this.x=(a[0]*e+a[4]*n+a[8]*s+a[12])*r,this.y=(a[1]*e+a[5]*n+a[9]*s+a[13])*r,this.z=(a[2]*e+a[6]*n+a[10]*s+a[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,a=t.x,r=t.y,o=t.z,l=t.w,c=2*(r*s-o*n),h=2*(o*e-a*s),f=2*(a*n-r*e);return this.x=e+l*c+r*f-o*h,this.y=n+l*h+o*c-a*f,this.z=s+l*f+a*h-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s,this.y=a[1]*e+a[5]*n+a[9]*s,this.z=a[2]*e+a[6]*n+a[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,a=t.z,r=e.x,o=e.y,l=e.z;return this.x=s*l-a*o,this.y=a*r-n*l,this.z=n*o-s*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return xr.copy(this).projectOnVector(t),this.sub(xr)}reflect(t){return this.sub(xr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const xr=new N,Ol=new Rn;class Xt{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,a,r,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,a,r,o,l,c)}set(t,e,n,s,a,r,o,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=a,h[5]=l,h[6]=n,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,a=this.elements,r=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],p=n[5],g=n[8],x=s[0],d=s[3],m=s[6],v=s[1],M=s[4],b=s[7],E=s[2],T=s[5],_=s[8];return a[0]=r*x+o*v+l*E,a[3]=r*d+o*M+l*T,a[6]=r*m+o*b+l*_,a[1]=c*x+h*v+f*E,a[4]=c*d+h*M+f*T,a[7]=c*m+h*b+f*_,a[2]=u*x+p*v+g*E,a[5]=u*d+p*M+g*T,a[8]=u*m+p*b+g*_,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*r*h-e*o*c-n*a*h+n*o*l+s*a*c-s*r*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*r-o*c,u=o*l-h*a,p=c*a-r*l,g=e*f+n*u+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/g;return t[0]=f*x,t[1]=(s*c-h*n)*x,t[2]=(o*n-s*r)*x,t[3]=u*x,t[4]=(h*e-s*l)*x,t[5]=(s*a-o*e)*x,t[6]=p*x,t[7]=(n*l-c*e)*x,t[8]=(r*e-n*a)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,a,r,o){const l=Math.cos(a),c=Math.sin(a);return this.set(n*l,n*c,-n*(l*r+c*o)+r+t,-s*c,s*l,-s*(-c*r+l*o)+o+e,0,0,1),this}scale(t,e){return On("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(vr.makeScale(t,e)),this}rotate(t){return On("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(vr.makeRotation(-t)),this}translate(t,e){return On("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(vr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const vr=new Xt,Bl=new Xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),kl=new Xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Hu(){const i={enabled:!0,workingColorSpace:Oi,spaces:{},convert:function(s,a,r){return this.enabled===!1||a===r||!a||!r||(this.spaces[a].transfer===_e&&(s.r=li(s.r),s.g=li(s.g),s.b=li(s.b)),this.spaces[a].primaries!==this.spaces[r].primaries&&(s.applyMatrix3(this.spaces[a].toXYZ),s.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===_e&&(s.r=ps(s.r),s.g=ps(s.g),s.b=ps(s.b))),s},workingToColorSpace:function(s,a){return this.convert(s,this.workingColorSpace,a)},colorSpaceToWorking:function(s,a){return this.convert(s,a,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===si?$a:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,a=this.workingColorSpace){return s.fromArray(this.spaces[a].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,a,r){return s.copy(this.spaces[r].fromXYZ).multiply(this.spaces[a].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Oi]:{primaries:t,whitePoint:n,transfer:$a,toXYZ:Bl,fromXYZ:kl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:mn},outputColorSpaceConfig:{drawingBufferColorSpace:mn}},[mn]:{primaries:t,whitePoint:n,transfer:_e,toXYZ:Bl,fromXYZ:kl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:mn}}}),i}const ae=Hu();function li(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ps(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Wi;class Vu{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Wi===void 0&&(Wi=Za("canvas")),Wi.width=t.width,Wi.height=t.height;const s=Wi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Wi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Za("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),a=s.data;for(let r=0;r<a.length;r++)a[r]=li(a[r]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(li(e[n]/255)*255):e[n]=li(e[n]);return{data:e,width:t.width,height:t.height}}else return Vt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Wu=0;class rl{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Wu++}),this.uuid=Gi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let a;if(Array.isArray(s)){a=[];for(let r=0,o=s.length;r<o;r++)s[r].isDataTexture?a.push(Mr(s[r].image)):a.push(Mr(s[r]))}else a=Mr(s);n.url=a}return e||(t.images[this.uuid]=n),n}}function Mr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Vu.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Vt("Texture: Unable to serialize Texture."),{})}let Xu=0;const Sr=new N;class ln extends zi{constructor(t=ln.DEFAULT_IMAGE,e=ln.DEFAULT_MAPPING,n=xn,s=xn,a=Me,r=Ni,o=An,l=Tn,c=ln.DEFAULT_ANISOTROPY,h=si){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Xu++}),this.uuid=Gi(),this.name="",this.source=new rl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=a,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Et(0,0),this.repeat=new Et(1,1),this.center=new Et(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Sr).x}get height(){return this.source.getSize(Sr).y}get depth(){return this.source.getSize(Sr).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){Vt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){Vt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==th)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ms:t.x=t.x-Math.floor(t.x);break;case xn:t.x=t.x<0?0:1;break;case oo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ms:t.y=t.y-Math.floor(t.y);break;case xn:t.y=t.y<0?0:1;break;case oo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ln.DEFAULT_IMAGE=null;ln.DEFAULT_MAPPING=th;ln.DEFAULT_ANISOTROPY=1;class Le{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,a=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s+r[12]*a,this.y=r[1]*e+r[5]*n+r[9]*s+r[13]*a,this.z=r[2]*e+r[6]*n+r[10]*s+r[14]*a,this.w=r[3]*e+r[7]*n+r[11]*s+r[15]*a,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){const e=te(t.w,-1,1);this.w=2*Math.acos(e);const n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,a;const l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],p=l[5],g=l[9],x=l[2],d=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-x)<.01&&Math.abs(g-d)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+x)<.1&&Math.abs(g+d)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const M=(c+1)/2,b=(p+1)/2,E=(m+1)/2,T=(h+u)/4,_=(f+x)/4,S=(g+d)/4;return M>b&&M>E?M<.01?(n=0,s=.707106781,a=.707106781):(n=Math.sqrt(M),s=T/n,a=_/n):b>E?b<.01?(n=.707106781,s=0,a=.707106781):(s=Math.sqrt(b),n=T/s,a=S/s):E<.01?(n=.707106781,s=.707106781,a=0):(a=Math.sqrt(E),n=_/a,s=S/a),this.set(n,s,a,e),this}let v=Math.sqrt((d-g)*(d-g)+(f-x)*(f-x)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(d-g)/v,this.y=(f-x)/v,this.z=(u-h)/v,this.w=Math.acos((c+p+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this.w=te(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this.w=te(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class qu extends zi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Me,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Le(0,0,t,e),this.scissorTest=!1,this.viewport=new Le(0,0,t,e),this.textures=[];const s=n.count;for(let a=0;a<s;a++)this.textures[a]=new ln({width:t,height:e,depth:n.depth}),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:Me,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let a=0,r=this.textures.length;a<r;a++){const o=this.textures[a],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new rl(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class cn extends qu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class ph extends ln{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Pe,this.minFilter=Pe,this.wrapR=xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Yu extends ln{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Pe,this.minFilter=Pe,this.wrapR=xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}class Wt{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,a,r,o,l,c,h,f,u,p,g,x,d){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,a,r,o,l,c,h,f,u,p,g,x,d)}set(t,e,n,s,a,r,o,l,c,h,f,u,p,g,x,d){const m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=a,m[5]=r,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=f,m[14]=u,m[3]=p,m[7]=g,m[11]=x,m[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Wt().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,n=t.elements,s=1/Xi.setFromMatrixColumn(t,0).length(),a=1/Xi.setFromMatrixColumn(t,1).length(),r=1/Xi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*a,e[5]=n[5]*a,e[6]=n[6]*a,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,a=t.z,r=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(a),f=Math.sin(a);if(t.order==="XYZ"){const u=r*h,p=r*f,g=o*h,x=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=p+g*c,e[5]=u-x*c,e[9]=-o*l,e[2]=x-u*c,e[6]=g+p*c,e[10]=r*l}else if(t.order==="YXZ"){const u=l*h,p=l*f,g=c*h,x=c*f;e[0]=u+x*o,e[4]=g*o-p,e[8]=r*c,e[1]=r*f,e[5]=r*h,e[9]=-o,e[2]=p*o-g,e[6]=x+u*o,e[10]=r*l}else if(t.order==="ZXY"){const u=l*h,p=l*f,g=c*h,x=c*f;e[0]=u-x*o,e[4]=-r*f,e[8]=g+p*o,e[1]=p+g*o,e[5]=r*h,e[9]=x-u*o,e[2]=-r*c,e[6]=o,e[10]=r*l}else if(t.order==="ZYX"){const u=r*h,p=r*f,g=o*h,x=o*f;e[0]=l*h,e[4]=g*c-p,e[8]=u*c+x,e[1]=l*f,e[5]=x*c+u,e[9]=p*c-g,e[2]=-c,e[6]=o*l,e[10]=r*l}else if(t.order==="YZX"){const u=r*l,p=r*c,g=o*l,x=o*c;e[0]=l*h,e[4]=x-u*f,e[8]=g*f+p,e[1]=f,e[5]=r*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*f+g,e[10]=u-x*f}else if(t.order==="XZY"){const u=r*l,p=r*c,g=o*l,x=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+x,e[5]=r*h,e[9]=p*f-g,e[2]=g*f-p,e[6]=o*h,e[10]=x*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ku,t,$u)}lookAt(t,e,n){const s=this.elements;return Mn.subVectors(t,e),Mn.lengthSq()===0&&(Mn.z=1),Mn.normalize(),di.crossVectors(n,Mn),di.lengthSq()===0&&(Math.abs(n.z)===1?Mn.x+=1e-4:Mn.z+=1e-4,Mn.normalize(),di.crossVectors(n,Mn)),di.normalize(),na.crossVectors(Mn,di),s[0]=di.x,s[4]=na.x,s[8]=Mn.x,s[1]=di.y,s[5]=na.y,s[9]=Mn.y,s[2]=di.z,s[6]=na.z,s[10]=Mn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,a=this.elements,r=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],p=n[13],g=n[2],x=n[6],d=n[10],m=n[14],v=n[3],M=n[7],b=n[11],E=n[15],T=s[0],_=s[4],S=s[8],R=s[12],y=s[1],L=s[5],D=s[9],C=s[13],I=s[2],F=s[6],G=s[10],k=s[14],V=s[3],B=s[7],H=s[11],tt=s[15];return a[0]=r*T+o*y+l*I+c*V,a[4]=r*_+o*L+l*F+c*B,a[8]=r*S+o*D+l*G+c*H,a[12]=r*R+o*C+l*k+c*tt,a[1]=h*T+f*y+u*I+p*V,a[5]=h*_+f*L+u*F+p*B,a[9]=h*S+f*D+u*G+p*H,a[13]=h*R+f*C+u*k+p*tt,a[2]=g*T+x*y+d*I+m*V,a[6]=g*_+x*L+d*F+m*B,a[10]=g*S+x*D+d*G+m*H,a[14]=g*R+x*C+d*k+m*tt,a[3]=v*T+M*y+b*I+E*V,a[7]=v*_+M*L+b*F+E*B,a[11]=v*S+M*D+b*G+E*H,a[15]=v*R+M*C+b*k+E*tt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],a=t[12],r=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],p=t[14],g=t[3],x=t[7],d=t[11],m=t[15],v=l*p-c*u,M=o*p-c*f,b=o*u-l*f,E=r*p-c*h,T=r*u-l*h,_=r*f-o*h;return e*(x*v-d*M+m*b)-n*(g*v-d*E+m*T)+s*(g*M-x*E+m*_)-a*(g*b-x*T+d*_)}determinantAffine(){const t=this.elements,e=t[0],n=t[4],s=t[8],a=t[1],r=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(r*h-o*c)-n*(a*h-o*l)+s*(a*c-r*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],a=t[3],r=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],p=t[11],g=t[12],x=t[13],d=t[14],m=t[15],v=e*o-n*r,M=e*l-s*r,b=e*c-a*r,E=n*l-s*o,T=n*c-a*o,_=s*c-a*l,S=h*x-f*g,R=h*d-u*g,y=h*m-p*g,L=f*d-u*x,D=f*m-p*x,C=u*m-p*d,I=v*C-M*D+b*L+E*y-T*R+_*S;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const F=1/I;return t[0]=(o*C-l*D+c*L)*F,t[1]=(s*D-n*C-a*L)*F,t[2]=(x*_-d*T+m*E)*F,t[3]=(u*T-f*_-p*E)*F,t[4]=(l*y-r*C-c*R)*F,t[5]=(e*C-s*y+a*R)*F,t[6]=(d*b-g*_-m*M)*F,t[7]=(h*_-u*b+p*M)*F,t[8]=(r*D-o*y+c*S)*F,t[9]=(n*y-e*D-a*S)*F,t[10]=(g*T-x*b+m*v)*F,t[11]=(f*b-h*T-p*v)*F,t[12]=(o*R-r*L-l*S)*F,t[13]=(e*L-n*R+s*S)*F,t[14]=(x*M-g*E-d*v)*F,t[15]=(h*E-f*M+u*v)*F,this}scale(t){const e=this.elements,n=t.x,s=t.y,a=t.z;return e[0]*=n,e[4]*=s,e[8]*=a,e[1]*=n,e[5]*=s,e[9]*=a,e[2]*=n,e[6]*=s,e[10]*=a,e[3]*=n,e[7]*=s,e[11]*=a,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),a=1-n,r=t.x,o=t.y,l=t.z,c=a*r,h=a*o;return this.set(c*r+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*r,0,c*l-s*o,h*l+s*r,a*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,a,r){return this.set(1,n,a,0,t,1,r,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,a=e._x,r=e._y,o=e._z,l=e._w,c=a+a,h=r+r,f=o+o,u=a*c,p=a*h,g=a*f,x=r*h,d=r*f,m=o*f,v=l*c,M=l*h,b=l*f,E=n.x,T=n.y,_=n.z;return s[0]=(1-(x+m))*E,s[1]=(p+b)*E,s[2]=(g-M)*E,s[3]=0,s[4]=(p-b)*T,s[5]=(1-(u+m))*T,s[6]=(d+v)*T,s[7]=0,s[8]=(g+M)*_,s[9]=(d-v)*_,s[10]=(1-(u+x))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const a=this.determinantAffine();if(a===0)return n.set(1,1,1),e.identity(),this;let r=Xi.set(s[0],s[1],s[2]).length();const o=Xi.set(s[4],s[5],s[6]).length(),l=Xi.set(s[8],s[9],s[10]).length();a<0&&(r=-r),Dn.copy(this);const c=1/r,h=1/o,f=1/l;return Dn.elements[0]*=c,Dn.elements[1]*=c,Dn.elements[2]*=c,Dn.elements[4]*=h,Dn.elements[5]*=h,Dn.elements[6]*=h,Dn.elements[8]*=f,Dn.elements[9]*=f,Dn.elements[10]*=f,e.setFromRotationMatrix(Dn),n.x=r,n.y=o,n.z=l,this}makePerspective(t,e,n,s,a,r,o=Fn,l=!1){const c=this.elements,h=2*a/(e-t),f=2*a/(n-s),u=(e+t)/(e-t),p=(n+s)/(n-s);let g,x;if(l)g=a/(r-a),x=r*a/(r-a);else if(o===Fn)g=-(r+a)/(r-a),x=-2*r*a/(r-a);else if(o===Xs)g=-r/(r-a),x=-r*a/(r-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,a,r,o=Fn,l=!1){const c=this.elements,h=2/(e-t),f=2/(n-s),u=-(e+t)/(e-t),p=-(n+s)/(n-s);let g,x;if(l)g=1/(r-a),x=r/(r-a);else if(o===Fn)g=-2/(r-a),x=-(r+a)/(r-a);else if(o===Xs)g=-1/(r-a),x=-a/(r-a);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Xi=new N,Dn=new Wt,Ku=new N(0,0,0),$u=new N(1,1,1),di=new N,na=new N,Mn=new N,zl=new Wt,Gl=new Rn;class ci{constructor(t=0,e=0,n=0,s=ci.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,a=s[0],r=s[4],o=s[8],l=s[1],c=s[5],h=s[9],f=s[2],u=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(te(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-r,a)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-te(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,a),this._z=0);break;case"ZXY":this._x=Math.asin(te(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-te(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(te(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,a)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-te(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,a)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Vt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return zl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(zl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Gl.setFromEuler(this),this.setFromQuaternion(Gl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ci.DEFAULT_ORDER="XYZ";class mh{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Zu=0;const Hl=new N,qi=new Rn,Kn=new Wt,ia=new N,ws=new N,Ju=new N,Qu=new Rn,Vl=new N(1,0,0),Wl=new N(0,1,0),Xl=new N(0,0,1),ql={type:"added"},ju={type:"removed"},Yi={type:"childadded",child:null},yr={type:"childremoved",child:null};let br=!0,Tr=!0;class Ge extends zi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Zu++}),this.uuid=Gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ge.DEFAULT_UP.clone();const t=new N,e=new ci,n=new Rn,s=new N(1,1,1);function a(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(a),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Wt},normalMatrix:{value:new Xt}}),this.matrix=new Wt,this.matrixWorld=new Wt,this.matrixAutoUpdate=br,this.matrixWorldAutoUpdate=Tr,this.matrixWorldNeedsUpdate=!1,this.layers=new mh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return qi.setFromAxisAngle(t,e),this.quaternion.multiply(qi),this}rotateOnWorldAxis(t,e){return qi.setFromAxisAngle(t,e),this.quaternion.premultiply(qi),this}rotateX(t){return this.rotateOnAxis(Vl,t)}rotateY(t){return this.rotateOnAxis(Wl,t)}rotateZ(t){return this.rotateOnAxis(Xl,t)}translateOnAxis(t,e){return Hl.copy(t).applyQuaternion(this.quaternion),this.position.add(Hl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Vl,t)}translateY(t){return this.translateOnAxis(Wl,t)}translateZ(t){return this.translateOnAxis(Xl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Kn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ia.copy(t):ia.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ws.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Kn.lookAt(ws,ia,this.up):Kn.lookAt(ia,ws,this.up),this.quaternion.setFromRotationMatrix(Kn),s&&(Kn.extractRotation(s.matrixWorld),qi.setFromRotationMatrix(Kn),this.quaternion.premultiply(qi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(he("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ql),Yi.child=t,this.dispatchEvent(Yi),Yi.child=null):he("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ju),yr.child=t,this.dispatchEvent(yr),yr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Kn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Kn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Kn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ql),Yi.child=t,this.dispatchEvent(Yi),Yi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ws,t,Ju),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ws,Qu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,s=t.z,a=this.matrix.elements;a[12]+=e-a[0]*e-a[4]*n-a[8]*s,a[13]+=n-a[1]*e-a[5]*n-a[9]*s,a[14]+=s-a[2]*e-a[6]*n-a[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){const a=this.children;for(let r=0,o=a.length;r<o;r++)a[r].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function a(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=a(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const f=l[c];a(t.shapes,f)}else a(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(a(t.materials,this.material[l]));s.material=o}else s.material=a(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(a(t.animations,l))}}if(e){const o=r(t.geometries),l=r(t.materials),c=r(t.textures),h=r(t.images),f=r(t.shapes),u=r(t.skeletons),p=r(t.animations),g=r(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function r(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return On('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),br}static set DEFAULT_MATRIX_AUTO_UPDATE(t){On('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),br=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return On('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Tr}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){On('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Tr=t}}Ge.DEFAULT_UP=new N(0,1,0);class Ce extends Ge{constructor(){super(),this.isGroup=!0,this.type="Group"}}const tf={type:"move"};class wr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ce,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ce,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ce,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,a=null,r=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const x of t.hand.values()){const d=e.getJointPose(x,n),m=this._getHandJoint(c,x);d!==null&&(m.matrix.fromArray(d.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=d.radius),m.visible=d!==null}const h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),p=.02,g=.005;c.inputState.pinching&&u>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(a=e.getPose(t.gripSpace,n),a!==null&&(l.matrix.fromArray(a.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,a.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(a.linearVelocity)):l.hasLinearVelocity=!1,a.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(a.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&a!==null&&(s=a),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(tf)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=a!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ce;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const gh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},In={h:0,s:0,l:0},wi={h:0,s:0,l:0};function Er(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Mt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=mn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ae.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ae.workingColorSpace){return this.r=t,this.g=e,this.b=n,ae.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ae.workingColorSpace){if(t=Gu(t,1),e=te(e,0,1),n=te(n,0,1),e===0)this.r=this.g=this.b=n;else{const a=n<=.5?n*(1+e):n+e-n*e,r=2*n-a;this.r=Er(r,a,t+1/3),this.g=Er(r,a,t),this.b=Er(r,a,t-1/3)}return ae.colorSpaceToWorking(this,s),this}setStyle(t,e=mn){function n(a){a!==void 0&&parseFloat(a)<1&&Vt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let a;const r=s[1],o=s[2];switch(r){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,e);if(a=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(100,parseFloat(a[1]))/100,Math.min(100,parseFloat(a[2]))/100,Math.min(100,parseFloat(a[3]))/100,e);break;case"hsl":case"hsla":if(a=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,e);break;default:Vt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const a=s[1],r=a.length;if(r===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(a,16),e);Vt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=mn){const n=gh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Vt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=li(t.r),this.g=li(t.g),this.b=li(t.b),this}copyLinearToSRGB(t){return this.r=ps(t.r),this.g=ps(t.g),this.b=ps(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=mn){return ae.workingToColorSpace(an.copy(this),t),Math.round(te(an.r*255,0,255))*65536+Math.round(te(an.g*255,0,255))*256+Math.round(te(an.b*255,0,255))}getHexString(t=mn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ae.workingColorSpace){ae.workingToColorSpace(an.copy(this),e);const n=an.r,s=an.g,a=an.b,r=Math.max(n,s,a),o=Math.min(n,s,a);let l,c;const h=(o+r)/2;if(o===r)l=0,c=0;else{const f=r-o;switch(c=h<=.5?f/(r+o):f/(2-r-o),r){case n:l=(s-a)/f+(s<a?6:0);break;case s:l=(a-n)/f+2;break;case a:l=(n-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ae.workingColorSpace){return ae.workingToColorSpace(an.copy(this),e),t.r=an.r,t.g=an.g,t.b=an.b,t}getStyle(t=mn){ae.workingToColorSpace(an.copy(this),t);const e=an.r,n=an.g,s=an.b;return t!==mn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(In),this.setHSL(In.h+t,In.s+e,In.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(In),t.getHSL(wi),In.s===0&&(In.h=wi.h),wi.s===0&&(wi.h=In.h);const n=_r(In.h,wi.h,e),s=_r(In.s,wi.s,e),a=_r(In.l,wi.l,e);return this.setHSL(n,s,a),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,a=t.elements;return this.r=a[0]*e+a[3]*n+a[6]*s,this.g=a[1]*e+a[4]*n+a[7]*s,this.b=a[2]*e+a[5]*n+a[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const an=new Mt;Mt.NAMES=gh;class ol{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Mt(t),this.density=e}clone(){return new ol(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class ef extends Ge{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ci,this.environmentIntensity=1,this.environmentRotation=new ci,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const Un=new N,$n=new N,Ar=new N,Zn=new N,Ki=new N,$i=new N,Yl=new N,Rr=new N,Cr=new N,Pr=new N,Lr=new Le,Dr=new Le,Ir=new Le;class ai{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Un.subVectors(t,e),s.cross(Un);const a=s.lengthSq();return a>0?s.multiplyScalar(1/Math.sqrt(a)):s.set(0,0,0)}static getBarycoord(t,e,n,s,a){Un.subVectors(s,e),$n.subVectors(n,e),Ar.subVectors(t,e);const r=Un.dot(Un),o=Un.dot($n),l=Un.dot(Ar),c=$n.dot($n),h=$n.dot(Ar),f=r*c-o*o;if(f===0)return a.set(0,0,0),null;const u=1/f,p=(c*l-o*h)*u,g=(r*h-o*l)*u;return a.set(1-p-g,g,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Zn)===null?!1:Zn.x>=0&&Zn.y>=0&&Zn.x+Zn.y<=1}static getInterpolation(t,e,n,s,a,r,o,l){return this.getBarycoord(t,e,n,s,Zn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(a,Zn.x),l.addScaledVector(r,Zn.y),l.addScaledVector(o,Zn.z),l)}static getInterpolatedAttribute(t,e,n,s,a,r){return Lr.setScalar(0),Dr.setScalar(0),Ir.setScalar(0),Lr.fromBufferAttribute(t,e),Dr.fromBufferAttribute(t,n),Ir.fromBufferAttribute(t,s),r.setScalar(0),r.addScaledVector(Lr,a.x),r.addScaledVector(Dr,a.y),r.addScaledVector(Ir,a.z),r}static isFrontFacing(t,e,n,s){return Un.subVectors(n,e),$n.subVectors(t,e),Un.cross($n).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Un.subVectors(this.c,this.b),$n.subVectors(this.a,this.b),Un.cross($n).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return ai.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return ai.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,a){return ai.getInterpolation(t,this.a,this.b,this.c,e,n,s,a)}containsPoint(t){return ai.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return ai.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,a=this.c;let r,o;Ki.subVectors(s,n),$i.subVectors(a,n),Rr.subVectors(t,n);const l=Ki.dot(Rr),c=$i.dot(Rr);if(l<=0&&c<=0)return e.copy(n);Cr.subVectors(t,s);const h=Ki.dot(Cr),f=$i.dot(Cr);if(h>=0&&f<=h)return e.copy(s);const u=l*f-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return r=l/(l-h),e.copy(n).addScaledVector(Ki,r);Pr.subVectors(t,a);const p=Ki.dot(Pr),g=$i.dot(Pr);if(g>=0&&p<=g)return e.copy(a);const x=p*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector($i,o);const d=h*g-p*f;if(d<=0&&f-h>=0&&p-g>=0)return Yl.subVectors(a,s),o=(f-h)/(f-h+(p-g)),e.copy(s).addScaledVector(Yl,o);const m=1/(d+x+u);return r=x*m,o=u*m,e.copy(n).addScaledVector(Ki,r).addScaledVector($i,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class Hi{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Nn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Nn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Nn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const a=n.getAttribute("position");if(e===!0&&a!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let r=0,o=a.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,Nn):Nn.fromBufferAttribute(a,r),Nn.applyMatrix4(t.matrixWorld),this.expandByPoint(Nn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),sa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),sa.copy(n.boundingBox)),sa.applyMatrix4(t.matrixWorld),this.union(sa)}const s=t.children;for(let a=0,r=s.length;a<r;a++)this.expandByObject(s[a],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Nn),Nn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Es),aa.subVectors(this.max,Es),Zi.subVectors(t.a,Es),Ji.subVectors(t.b,Es),Qi.subVectors(t.c,Es),!Ur(nf,Zi,Ji,Qi,aa)))return!1;pi.subVectors(Ji,Zi),mi.subVectors(Qi,Ji),Ei.subVectors(Zi,Qi);let e=[0,-pi.z,pi.y,0,-mi.z,mi.y,0,-Ei.z,Ei.y,pi.z,0,-pi.x,mi.z,0,-mi.x,Ei.z,0,-Ei.x,-pi.y,pi.x,0,-mi.y,mi.x,0,-Ei.y,Ei.x,0];return Ur(e,Zi,Ji,Qi,aa)?(ra.crossVectors(pi,mi),e=[ra.x,ra.y,ra.z],Ur(e,Zi,Ji,Qi,aa)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Nn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Nn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Jn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Jn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Jn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Jn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Jn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Jn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Jn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Jn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Jn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Jn=[new N,new N,new N,new N,new N,new N,new N,new N],Nn=new N,sa=new Hi,Zi=new N,Ji=new N,Qi=new N,pi=new N,mi=new N,Ei=new N,Es=new N,aa=new N,ra=new N,Ai=new N,nf=[1,0,0,0,1,0,0,0,1];function Ur(i,t,e,n,s){for(let a=0,r=i.length-3;a<=r;a+=3){Ai.fromArray(i,a);const o=s.x*Math.abs(Ai.x)+s.y*Math.abs(Ai.y)+s.z*Math.abs(Ai.z),l=t.dot(Ai),c=e.dot(Ai),h=n.dot(Ai);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const ze=new N,oa=new Et;let sf=0;class Je extends zi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:sf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=hh,this.updateRanges=[],this.gpuType=on,this.version=0,this._normalizationScale=t!==void 0?ar(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,a=this.itemSize;s<a;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)oa.fromBufferAttribute(this,e),oa.applyMatrix3(t),this.setXY(e,oa.x,oa.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix3(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix4(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyNormalMatrix(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.transformDirection(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,a){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),a=this._normalize(a)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=a,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):fh(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):dh(t,this.array)}}class _h extends Je{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class xh extends Je{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ee extends Je{constructor(t,e,n){super(new Float32Array(t),e,n)}}const af=new Hi,As=new N,Nr=new N;class Ms{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):af.setFromPoints(t).getCenter(n);let s=0;for(let a=0,r=t.length;a<r;a++)s=Math.max(s,n.distanceToSquared(t[a]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;As.subVectors(t,this.center);const e=As.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(As,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Nr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(As.copy(t.center).add(Nr)),this.expandByPoint(As.copy(t.center).sub(Nr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let rf=0;const wn=new Wt,Fr=new Ge,ji=new N,Sn=new Hi,Rs=new Hi,Hn=new N,la=new N,ca=new N;class Ue extends zi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:rf++}),this.uuid=Gi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ou(t)?xh:_h)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const a=new Xt().getNormalMatrix(t);n.applyNormalMatrix(a),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return wn.makeRotationFromQuaternion(t),this.applyMatrix4(wn),this}rotateX(t){return wn.makeRotationX(t),this.applyMatrix4(wn),this}rotateY(t){return wn.makeRotationY(t),this.applyMatrix4(wn),this}rotateZ(t){return wn.makeRotationZ(t),this.applyMatrix4(wn),this}translate(t,e,n){return wn.makeTranslation(t,e,n),this.applyMatrix4(wn),this}scale(t,e,n){return wn.makeScale(t,e,n),this.applyMatrix4(wn),this}lookAt(t){return Fr.lookAt(t),Fr.updateMatrix(),this.applyMatrix4(Fr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ji).negate(),this.translate(ji.x,ji.y,ji.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,a=t.length;s<a;s++){const r=t[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ee(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const a=t[s];e.setXYZ(s,a.x,a.y,a.z||0)}t.length>e.count&&Vt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){he("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const a=e[n];Sn.setFromBufferAttribute(a),this.morphTargetsRelative?(la.addVectors(this.boundingBox.min,Sn.min),ca.addVectors(this.boundingBox.max,Sn.max),this.boundingBox.expandByPoint(la),this.boundingBox.expandByPoint(ca)):(this.boundingBox.expandByPoint(Sn.min),this.boundingBox.expandByPoint(Sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&he('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ms);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){he("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){const n=this.boundingSphere.center;if(Sn.setFromBufferAttribute(t),e)for(let a=0,r=e.length;a<r;a++){const o=e[a];Rs.setFromBufferAttribute(o),this.morphTargetsRelative?(la.addVectors(Sn.min,Rs.min),ca.addVectors(Sn.max,Rs.max),Sn.expandByPoint(la),Sn.expandByPoint(ca)):(Sn.expandByPoint(Rs.min),Sn.expandByPoint(Rs.max))}Sn.getCenter(n);let s=0;for(let a=0,r=t.count;a<r;a++)Hn.fromBufferAttribute(t,a),s=Math.max(s,n.distanceToSquared(Hn));if(e)for(let a=0,r=e.length;a<r;a++){const o=e[a],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Hn.fromBufferAttribute(o,c),l&&(ji.fromBufferAttribute(t,c),Hn.add(ji)),s=Math.max(s,n.distanceToSquared(Hn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&he('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){he("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,a=e.uv;let r=this.getAttribute("tangent");(r===void 0||r.count!==n.count)&&(r=new Je(new Float32Array(4*n.count),4),this.setAttribute("tangent",r));const o=[],l=[],c=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new N,l[R]=new N;const h=new N,f=new N,u=new N,p=new Et,g=new Et,x=new Et,d=new N,m=new N;function v(R,y,L){c[R]=c[y]=c[L]=1,h.fromBufferAttribute(n,R),f.fromBufferAttribute(n,y),u.fromBufferAttribute(n,L),p.fromBufferAttribute(a,R),g.fromBufferAttribute(a,y),x.fromBufferAttribute(a,L),f.sub(h),u.sub(h),g.sub(p),x.sub(p);const D=1/(g.x*x.y-x.x*g.y);isFinite(D)&&(d.copy(f).multiplyScalar(x.y).addScaledVector(u,-g.y).multiplyScalar(D),m.copy(u).multiplyScalar(g.x).addScaledVector(f,-x.x).multiplyScalar(D),o[R].add(d),o[y].add(d),o[L].add(d),l[R].add(m),l[y].add(m),l[L].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let R=0,y=M.length;R<y;++R){const L=M[R],D=L.start,C=L.count;for(let I=D,F=Math.min(t.count,D+C);I<F;I+=3)v(t.getX(I+0),t.getX(I+1),t.getX(I+2))}const b=new N,E=new N,T=new N,_=new N;function S(R){T.fromBufferAttribute(s,R),_.copy(T);const y=o[R];b.copy(y),b.sub(T.multiplyScalar(T.dot(y))).normalize(),b.lengthSq()===0&&(Math.abs(_.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(_,b).normalize()),E.crossVectors(_,y);const D=E.dot(l[R])<0?-1:1;r.setXYZW(R,b.x,b.y,b.z,D)}for(let R=0,y=n.count;R<y;++R)c[R]&&S(R);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Je(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);const s=new N,a=new N,r=new N,o=new N,l=new N,c=new N,h=new N,f=new N;if(t)for(let u=0,p=t.count;u<p;u+=3){const g=t.getX(u+0),x=t.getX(u+1),d=t.getX(u+2);s.fromBufferAttribute(e,g),a.fromBufferAttribute(e,x),r.fromBufferAttribute(e,d),h.subVectors(r,a),f.subVectors(s,a),h.cross(f),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,d),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(d,c.x,c.y,c.z)}else for(let u=0,p=e.count;u<p;u+=3)s.fromBufferAttribute(e,u+0),a.fromBufferAttribute(e,u+1),r.fromBufferAttribute(e,u+2),h.subVectors(r,a),f.subVectors(s,a),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Hn.fromBufferAttribute(t,e),Hn.normalize(),t.setXYZ(e,Hn.x,Hn.y,Hn.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h);let p=0,g=0;for(let x=0,d=l.length;x<d;x++){o.isInterleavedBufferAttribute?p=l[x]*o.data.stride+o.offset:p=l[x]*h;for(let m=0;m<h;m++)u[g++]=c[p++]}return new Je(u,h,f)}if(this.index===null)return Vt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ue,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=t(l,n);e.setAttribute(o,c)}const a=this.morphAttributes;for(const o in a){const l=[],c=a[o];for(let h=0,f=c.length;h<f;h++){const u=c[h],p=t(u,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,l=r.length;o<l;o++){const c=r[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let a=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){const p=c[f];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,a=!0)}a&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const a=t.morphAttributes;for(const c in a){const h=[],f=a[c];for(let u=0,p=f.length;u<p;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,h=r.length;c<h;c++){const f=r[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class of{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=hh,this.updateRanges=[],this.version=0,this.uuid=Gi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,a=this.stride;s<a;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Kl(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);const n=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});const e=Kl(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function Kl(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Gi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}const fn=new N;class ja{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s,this._normalizationScale=t!==void 0?ar(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.applyMatrix4(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.applyNormalMatrix(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.transformDirection(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,a){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),a=this._normalize(a)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=a,this}clone(t){if(t===void 0){Ja("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[s+a])}return new Je(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new ja(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Ja("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[s+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):fh(t,this.data.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):dh(t,this.data.array)}}const Or=new N,lf=new N,cf=new Xt;class ni{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Or.subVectors(n,e).cross(lf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){const s=t.delta(Or),a=this.normal.dot(s);if(a===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/a;return n===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(s,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||cf.getNormalMatrix(t),s=this.coplanarPoint(Or).applyMatrix4(t),a=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(a),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let hf=0;class Vi extends zi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:hf++}),this.uuid=Gi(),this.name="",this.type="Material",this.blending=Mi,this.side=Ii,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Jc,this.blendDst=Qc,this.blendEquation=fs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Mt(0,0,0),this.blendAlpha=0,this.depthFunc=Vs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mr,this.stencilZFail=mr,this.stencilZPass=mr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){Vt(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){Vt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(a=>a.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(a){const r=[];for(const o in a){const l=a[o];delete l.metadata,r.push(l)}return r}if(e){const a=s(t.textures),r=s(t.images);a.length>0&&(n.textures=a),r.length>0&&(n.images=r)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Mt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new ni().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Et().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Et().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let a=0;a!==s;++a)n[a]=e[a].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class vh extends Vi{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Mt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let ts;const Cs=new N,es=new N,ns=new N,is=new Et,Ps=new Et,Mh=new Wt,ha=new N,Ls=new N,ua=new N,$l=new Et,Br=new Et,Zl=new Et;class uf extends Ge{constructor(t=new vh){if(super(),this.isSprite=!0,this.type="Sprite",ts===void 0){ts=new Ue;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new of(e,5);ts.setIndex([0,1,2,0,2,3]),ts.setAttribute("position",new ja(n,3,0,!1)),ts.setAttribute("uv",new ja(n,2,3,!1))}this.geometry=ts,this.material=t,this.center=new Et(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&he('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),es.setFromMatrixScale(this.matrixWorld),Mh.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ns.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&es.multiplyScalar(-ns.z);const n=this.material.rotation;let s,a;n!==0&&(a=Math.cos(n),s=Math.sin(n));const r=this.center;fa(ha.set(-.5,-.5,0),ns,r,es,s,a),fa(Ls.set(.5,-.5,0),ns,r,es,s,a),fa(ua.set(.5,.5,0),ns,r,es,s,a),$l.set(0,0),Br.set(1,0),Zl.set(1,1);let o=t.ray.intersectTriangle(ha,Ls,ua,!1,Cs);if(o===null&&(fa(Ls.set(-.5,.5,0),ns,r,es,s,a),Br.set(0,1),o=t.ray.intersectTriangle(ha,ua,Ls,!1,Cs),o===null))return;const l=t.ray.origin.distanceTo(Cs);l<t.near||l>t.far||e.push({distance:l,point:Cs.clone(),uv:ai.getInterpolation(Cs,ha,Ls,ua,$l,Br,Zl,new Et),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){const e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}}function fa(i,t,e,n,s,a){is.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Ps.x=a*is.x-s*is.y,Ps.y=s*is.x+a*is.y):Ps.copy(is),i.copy(t),i.x+=Ps.x,i.y+=Ps.y,i.applyMatrix4(Mh)}const Qn=new N,kr=new N,da=new N,pa=new N;class Sh{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Qn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Qn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Qn.copy(this.origin).addScaledVector(this.direction,e),Qn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){kr.copy(t).add(e).multiplyScalar(.5),da.copy(e).sub(t).normalize(),pa.copy(this.origin).sub(kr);const a=t.distanceTo(e)*.5,r=-this.direction.dot(da),o=pa.dot(this.direction),l=-pa.dot(da),c=pa.lengthSq(),h=Math.abs(1-r*r);let f,u,p,g;if(h>0)if(f=r*l-o,u=r*o-l,g=a*h,f>=0)if(u>=-g)if(u<=g){const x=1/h;f*=x,u*=x,p=f*(f+r*u+2*o)+u*(r*f+u+2*l)+c}else u=a,f=Math.max(0,-(r*u+o)),p=-f*f+u*(u+2*l)+c;else u=-a,f=Math.max(0,-(r*u+o)),p=-f*f+u*(u+2*l)+c;else u<=-g?(f=Math.max(0,-(-r*a+o)),u=f>0?-a:Math.min(Math.max(-a,-l),a),p=-f*f+u*(u+2*l)+c):u<=g?(f=0,u=Math.min(Math.max(-a,-l),a),p=u*(u+2*l)+c):(f=Math.max(0,-(r*a+o)),u=f>0?a:Math.min(Math.max(-a,-l),a),p=-f*f+u*(u+2*l)+c);else u=r>0?-a:a,f=Math.max(0,-(r*u+o)),p=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(kr).addScaledVector(da,u),p}intersectSphere(t,e){if(t.radius<0)return null;Qn.subVectors(t.center,this.origin);const n=Qn.dot(this.direction),s=Qn.dot(Qn)-n*n,a=t.radius*t.radius;if(s>a)return null;const r=Math.sqrt(a-s),o=n-r,l=n+r;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,a,r,o,l;const c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),h>=0?(a=(t.min.y-u.y)*h,r=(t.max.y-u.y)*h):(a=(t.max.y-u.y)*h,r=(t.min.y-u.y)*h),n>r||a>s||((a>n||isNaN(n))&&(n=a),(r<s||isNaN(s))&&(s=r),f>=0?(o=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Qn)!==null}intersectTriangle(t,e,n,s,a){const r=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,f=t.x-r.x,u=t.y-r.y,p=t.z-r.z,g=e.x-r.x,x=e.y-r.y,d=e.z-r.z,m=n.x-r.x,v=n.y-r.y,M=n.z-r.z,b=Math.abs(l),E=Math.abs(c),T=Math.abs(h);let _,S,R,y,L,D,C,I,F,G,k,V;if(b>=E&&b>=T?(R=l,D=f,F=g,V=m,l>=0?(_=c,S=h,y=u,L=p,C=x,I=d,G=v,k=M):(_=h,S=c,y=p,L=u,C=d,I=x,G=M,k=v)):E>=T?(R=c,D=u,F=x,V=v,c>=0?(_=h,S=l,y=p,L=f,C=d,I=g,G=M,k=m):(_=l,S=h,y=f,L=p,C=g,I=d,G=m,k=M)):(R=h,D=p,F=d,V=M,h>=0?(_=l,S=c,y=f,L=u,C=g,I=x,G=m,k=v):(_=c,S=l,y=u,L=f,C=x,I=g,G=v,k=m)),R===0)return null;const B=_/R,H=S/R,tt=1/R,nt=y-B*D,ut=L-H*D,Y=C-B*F,it=I-H*F,ct=G-B*V,Tt=k-H*V,dt=ct*it-Tt*Y,Ot=nt*Tt-ut*ct,le=Y*ut-it*nt;if(s){if(dt<0||Ot<0||le<0)return null}else if((dt<0||Ot<0||le<0)&&(dt>0||Ot>0||le>0))return null;const Ct=dt+Ot+le;if(Ct===0)return null;const ne=tt*(dt*D+Ot*F+le*V);return(Ct>0?ne<0:ne>0)?null:this.at(ne/Ct,a)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class hi extends Vi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ci,this.combine=jc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Jl=new Wt,Ri=new Sh,ma=new Ms,Ql=new N,ga=new N,_a=new N,xa=new N,jl=new N,tc=new N,ec=new N,va=new Et,Ma=new Et,Sa=new Et,zr=new Le,ya=new Le,nc=new N,ba=new N;class Rt extends Ge{constructor(t=new Ue,e=new hi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){const s=this.geometry,a=s.attributes[t],r=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(a,e);const l=this.morphTargetInfluences;if(r&&l){ya.setScalar(0);for(let c=0,h=r.length;c<h;c++){const f=l[c];f!==0&&(zr.fromBufferAttribute(r[c],e),o?ya.addScaledVector(zr,f):ya.addScaledVector(zr.sub(n),f))}n.add(ya)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.material,a=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ma.copy(n.boundingSphere),ma.applyMatrix4(a),Ri.copy(t.ray).recast(t.near),!(ma.containsPoint(Ri.origin)===!1&&(Ri.intersectSphere(ma,Ql)===null||Ri.origin.distanceToSquared(Ql)>(t.far-t.near)**2))&&(Jl.copy(a).invert(),Ri.copy(t.ray).applyMatrix4(Jl),!(n.boundingBox!==null&&Ri.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ri)))}_computeIntersections(t,e,n){let s;const a=this.geometry,r=this.material,o=a.index,l=a.attributes.position,c=a.attributes.uv,h=a.attributes.uv1,f=a.attributes.normal,u=a.groups,p=a.drawRange;if(o!==null)if(Array.isArray(r))for(let g=0,x=u.length;g<x;g++){const d=u[g],m=r[d.materialIndex],v=Math.max(d.start,p.start),M=Math.min(o.count,Math.min(d.start+d.count,p.start+p.count));for(let b=v,E=M;b<E;b+=3){const T=o.getX(b),_=o.getX(b+1),S=o.getX(b+2);s=Ta(this,m,t,n,c,h,f,T,_,S),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{const g=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let d=g,m=x;d<m;d+=3){const v=o.getX(d),M=o.getX(d+1),b=o.getX(d+2);s=Ta(this,r,t,n,c,h,f,v,M,b),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,x=u.length;g<x;g++){const d=u[g],m=r[d.materialIndex],v=Math.max(d.start,p.start),M=Math.min(l.count,Math.min(d.start+d.count,p.start+p.count));for(let b=v,E=M;b<E;b+=3){const T=b,_=b+1,S=b+2;s=Ta(this,m,t,n,c,h,f,T,_,S),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{const g=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let d=g,m=x;d<m;d+=3){const v=d,M=d+1,b=d+2;s=Ta(this,r,t,n,c,h,f,v,M,b),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}}}function ff(i,t,e,n,s,a,r,o){let l;if(t.side===vn?l=n.intersectTriangle(r,a,s,!0,o):l=n.intersectTriangle(s,a,r,t.side===Ii,o),l===null)return null;ba.copy(o),ba.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(ba);return c<e.near||c>e.far?null:{distance:c,point:ba.clone(),object:i}}function Ta(i,t,e,n,s,a,r,o,l,c){i.getVertexAttribute("position",o,ga),i.getVertexAttribute("position",l,_a),i.getVertexAttribute("position",c,xa);const h=ff(i,t,e,n,ga,_a,xa,nc);if(h){const f=new N;ai.getBarycoord(nc,ga,_a,xa,f),s&&(i.getVertexAttribute("uv",o,va),i.getVertexAttribute("uv",l,Ma),i.getVertexAttribute("uv",c,Sa),h.uv=new Et().addScaledVector(va,f.x).addScaledVector(Ma,f.y).addScaledVector(Sa,f.z)),a&&(i.getVertexAttribute("uv1",o,va),i.getVertexAttribute("uv1",l,Ma),i.getVertexAttribute("uv1",c,Sa),h.uv1=new Et().addScaledVector(va,f.x).addScaledVector(Ma,f.y).addScaledVector(Sa,f.z)),r&&(i.getVertexAttribute("normal",o,jl),i.getVertexAttribute("normal",l,tc),i.getVertexAttribute("normal",c,ec),h.normal=new N().addScaledVector(jl,f.x).addScaledVector(tc,f.y).addScaledVector(ec,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new N,materialIndex:0};ai.getNormal(ga,_a,xa,u.normal),h.face=u,h.barycoord=f}return h}class _s extends ln{constructor(t=null,e=1,n=1,s,a,r,o,l,c=Pe,h=Pe,f,u){super(null,r,o,l,c,h,s,a,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ic extends Je{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const ss=new Wt,sc=new Wt,wa=[],ac=new Hi,df=new Wt,Ds=new Rt,Is=new Ms;class Ga extends Rt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ic(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,df)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Hi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ss),ac.copy(t.boundingBox).applyMatrix4(ss),this.boundingBox.union(ac)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ms),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ss),Is.copy(t.boundingSphere).applyMatrix4(ss),this.boundingSphere.union(Is)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,a=n.length+1,r=t*a+1;for(let o=0;o<n.length;o++)n[o]=s[r+o]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(Ds.geometry=this.geometry,Ds.material=this.material,Ds.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Is.copy(this.boundingSphere),Is.applyMatrix4(n),t.ray.intersectsSphere(Is)!==!1))for(let a=0;a<s;a++){this.getMatrixAt(a,ss),sc.multiplyMatrices(n,ss),Ds.matrixWorld=sc,Ds.raycast(t,wa);for(let r=0,o=wa.length;r<o;r++){const l=wa[r];l.instanceId=a,l.object=this,e.push(l)}wa.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new ic(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new _s(new Float32Array(s*this.count),s,this.count,nl,on));const a=this.morphTexture.source.data.data;let r=0;for(let c=0;c<n.length;c++)r+=n[c];const o=this.geometry.morphTargetsRelative?1:1-r,l=s*t;return a[l]=o,a.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Ci=new Ms,pf=new Et(.5,.5),Ea=new N;class qs{constructor(t=new ni,e=new ni,n=new ni,s=new ni,a=new ni,r=new ni){this.planes=[t,e,n,s,a,r]}set(t,e,n,s,a,r){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(a),o[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Fn,n=!1){const s=this.planes,a=t.elements,r=a[0],o=a[1],l=a[2],c=a[3],h=a[4],f=a[5],u=a[6],p=a[7],g=a[8],x=a[9],d=a[10],m=a[11],v=a[12],M=a[13],b=a[14],E=a[15];if(s[0].setComponents(c-r,p-h,m-g,E-v).normalize(),s[1].setComponents(c+r,p+h,m+g,E+v).normalize(),s[2].setComponents(c+o,p+f,m+x,E+M).normalize(),s[3].setComponents(c-o,p-f,m-x,E-M).normalize(),n)s[4].setComponents(l,u,d,b).normalize(),s[5].setComponents(c-l,p-u,m-d,E-b).normalize();else if(s[4].setComponents(c-l,p-u,m-d,E-b).normalize(),e===Fn)s[5].setComponents(c+l,p+u,m+d,E+b).normalize();else if(e===Xs)s[5].setComponents(l,u,d,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ci.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ci.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ci)}intersectsSprite(t){Ci.center.set(0,0,0);const e=pf.distanceTo(t.center);return Ci.radius=.7071067811865476+e,Ci.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ci)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let a=0;a<6;a++)if(e[a].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Ea.x=s.normal.x>0?t.max.x:t.min.x,Ea.y=s.normal.y>0?t.max.y:t.min.y,Ea.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ea)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const rc=new Wt;class ll{constructor(){this.coordinateSystem=Fn,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){const a=e[s];rc.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),n[s]===void 0&&(n[s]=new qs),n[s].setFromProjectionMatrix(rc,a.coordinateSystem,a.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new qs),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new ll().copy(this)}}class yh extends Vi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Mt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const oc=new Wt,Go=new Sh,Aa=new Ms,Ra=new N;class cl extends Ge{constructor(t=new Ue,e=new yh){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.matrixWorld,a=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Aa.copy(n.boundingSphere),Aa.applyMatrix4(s),Aa.radius+=a,t.ray.intersectsSphere(Aa)===!1)return;oc.copy(s).invert(),Go.copy(t.ray).applyMatrix4(oc);const o=a/s.getMaxScaleOnAxis(),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){const u=Math.max(0,r.start),p=Math.min(c.count,r.start+r.count);for(let g=u,x=p;g<x;g++){const d=c.getX(g);Ra.fromBufferAttribute(f,d),lc(Ra,d,l,s,t,e,this)}}else{const u=Math.max(0,r.start),p=Math.min(f.count,r.start+r.count);for(let g=u,x=p;g<x;g++)Ra.fromBufferAttribute(f,g),lc(Ra,g,l,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}}function lc(i,t,e,n,s,a,r){const o=Go.distanceSqToPoint(i);if(o<e){const l=new N;Go.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;a.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}class bh extends ln{constructor(t=[],e=Si,n,s,a,r,o,l,c,h){super(t,e,n,s,a,r,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Th extends ln{constructor(t,e,n,s,a,r,o,l,c){super(t,e,n,s,a,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Bi extends ln{constructor(t,e,n=kn,s,a,r,o=Pe,l=Pe,c,h=Yn,f=1){if(h!==Yn&&h!==ii)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:t,height:e,depth:f};super(u,s,a,r,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new rl(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class wh extends Bi{constructor(t,e=kn,n=Si,s,a,r=Pe,o=Pe,l,c=Yn){const h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,s,a,r,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class Eh extends ln{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class fe extends Ue{constructor(t=1,e=1,n=1,s=1,a=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:a,depthSegments:r};const o=this;s=Math.floor(s),a=Math.floor(a),r=Math.floor(r);const l=[],c=[],h=[],f=[];let u=0,p=0;g("z","y","x",-1,-1,n,e,t,r,a,0),g("z","y","x",1,-1,n,e,-t,r,a,1),g("x","z","y",1,1,t,n,e,s,r,2),g("x","z","y",1,-1,t,n,-e,s,r,3),g("x","y","z",1,-1,t,e,n,s,a,4),g("x","y","z",-1,-1,t,e,-n,s,a,5),this.setIndex(l),this.setAttribute("position",new ee(c,3)),this.setAttribute("normal",new ee(h,3)),this.setAttribute("uv",new ee(f,2));function g(x,d,m,v,M,b,E,T,_,S,R){const y=b/_,L=E/S,D=b/2,C=E/2,I=T/2,F=_+1,G=S+1;let k=0,V=0;const B=new N;for(let H=0;H<G;H++){const tt=H*L-C;for(let nt=0;nt<F;nt++){const ut=nt*y-D;B[x]=ut*v,B[d]=tt*M,B[m]=I,c.push(B.x,B.y,B.z),B[x]=0,B[d]=0,B[m]=T>0?1:-1,h.push(B.x,B.y,B.z),f.push(nt/_),f.push(1-H/S),k+=1}}for(let H=0;H<S;H++)for(let tt=0;tt<_;tt++){const nt=u+tt+F*H,ut=u+tt+F*(H+1),Y=u+(tt+1)+F*(H+1),it=u+(tt+1)+F*H;l.push(nt,ut,it),l.push(ut,Y,it),V+=6}o.addGroup(p,V,R),p+=V,u+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new fe(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class ti extends Ue{constructor(t=1,e=1,n=4,s=8,a=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:a},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),a=Math.max(1,Math.floor(a));const r=[],o=[],l=[],c=[],h=e/2,f=Math.PI/2*t,u=e,p=2*f+u,g=n*2+a,x=s+1,d=new N,m=new N;for(let v=0;v<=g;v++){let M=0,b=0,E=0,T=0;if(v<=n){const R=v/n,y=R*Math.PI/2;b=-h-t*Math.cos(y),E=t*Math.sin(y),T=-t*Math.cos(y),M=R*f}else if(v<=n+a){const R=(v-n)/a;b=-h+R*e,E=t,T=0,M=f+R*u}else{const R=(v-n-a)/n,y=R*Math.PI/2;b=h+t*Math.sin(y),E=t*Math.cos(y),T=t*Math.sin(y),M=f+u+R*f}const _=Math.max(0,Math.min(1,M/p));let S=0;v===0?S=-.5/s:v===g&&(S=.5/s);for(let R=0;R<=s;R++){const y=R/s,L=y*Math.PI*2,D=Math.sin(L),C=Math.cos(L);m.x=-E*C,m.y=b,m.z=E*D,o.push(m.x,m.y,m.z),d.set(-E*C,T,E*D),d.normalize(),l.push(d.x,d.y,d.z),c.push(y+S,_)}if(v>0){const R=(v-1)*x;for(let y=0;y<s;y++){const L=R+y,D=R+y+1,C=v*x+y,I=v*x+y+1;r.push(L,D,C),r.push(D,I,C)}}}this.setIndex(r),this.setAttribute("position",new ee(o,3)),this.setAttribute("normal",new ee(l,3)),this.setAttribute("uv",new ee(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ti(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}}class yn extends Ue{constructor(t=1,e=1,n=1,s=32,a=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:a,openEnded:r,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),a=Math.floor(a);const h=[],f=[],u=[],p=[];let g=0;const x=[],d=n/2;let m=0;v(),r===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ee(f,3)),this.setAttribute("normal",new ee(u,3)),this.setAttribute("uv",new ee(p,2));function v(){const b=new N,E=new N;let T=0;const _=(e-t)/n;for(let S=0;S<=a;S++){const R=[],y=S/a,L=y*(e-t)+t;for(let D=0;D<=s;D++){const C=D/s,I=C*l+o,F=Math.sin(I),G=Math.cos(I);E.x=L*F,E.y=-y*n+d,E.z=L*G,f.push(E.x,E.y,E.z),b.set(F,_,G).normalize(),u.push(b.x,b.y,b.z),p.push(C,1-y),R.push(g++)}x.push(R)}for(let S=0;S<s;S++)for(let R=0;R<a;R++){const y=x[R][S],L=x[R+1][S],D=x[R+1][S+1],C=x[R][S+1];(t>0||R!==0)&&(h.push(y,L,C),T+=3),(e>0||R!==a-1)&&(h.push(L,D,C),T+=3)}c.addGroup(m,T,0),m+=T}function M(b){const E=g,T=new Et,_=new N;let S=0;const R=b===!0?t:e,y=b===!0?1:-1;for(let D=1;D<=s;D++)f.push(0,d*y,0),u.push(0,y,0),p.push(.5,.5),g++;const L=g;for(let D=0;D<=s;D++){const I=D/s*l+o,F=Math.cos(I),G=Math.sin(I);_.x=R*G,_.y=d*y,_.z=R*F,f.push(_.x,_.y,_.z),u.push(0,y,0),T.x=F*.5+.5,T.y=G*.5*y+.5,p.push(T.x,T.y),g++}for(let D=0;D<s;D++){const C=E+D,I=L+D;b===!0?h.push(I,I+1,C):h.push(I+1,I,C),S+=3}c.addGroup(m,S,b===!0?1:2),m+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new yn(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class rr extends yn{constructor(t=1,e=1,n=32,s=1,a=!1,r=0,o=Math.PI*2){super(0,t,e,n,s,a,r,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:a,thetaStart:r,thetaLength:o}}static fromJSON(t){return new rr(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ee extends Ue{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const a=t/2,r=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,f=t/o,u=e/l,p=[],g=[],x=[],d=[];for(let m=0;m<h;m++){const v=m*u-r;for(let M=0;M<c;M++){const b=M*f-a;g.push(b,-v,0),x.push(0,0,1),d.push(M/o),d.push(1-m/l)}}for(let m=0;m<l;m++)for(let v=0;v<o;v++){const M=v+c*m,b=v+c*(m+1),E=v+1+c*(m+1),T=v+1+c*m;p.push(M,b,T),p.push(b,E,T)}this.setIndex(p),this.setAttribute("position",new ee(g,3)),this.setAttribute("normal",new ee(x,3)),this.setAttribute("uv",new ee(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ee(t.width,t.height,t.widthSegments,t.heightSegments)}}class or extends Ue{constructor(t=.5,e=1,n=32,s=1,a=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:a,thetaLength:r},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let f=t;const u=(e-t)/s,p=new N,g=new Et;for(let x=0;x<=s;x++){for(let d=0;d<=n;d++){const m=a+d/n*r;p.x=f*Math.cos(m),p.y=f*Math.sin(m),l.push(p.x,p.y,p.z),c.push(0,0,1),g.x=(p.x/e+1)/2,g.y=(p.y/e+1)/2,h.push(g.x,g.y)}f+=u}for(let x=0;x<s;x++){const d=x*(n+1);for(let m=0;m<n;m++){const v=m+d,M=v,b=v+n+1,E=v+n+2,T=v+1;o.push(M,b,T),o.push(b,E,T)}}this.setIndex(o),this.setAttribute("position",new ee(l,3)),this.setAttribute("normal",new ee(c,3)),this.setAttribute("uv",new ee(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new or(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Ve extends Ue{constructor(t=1,e=32,n=16,s=0,a=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:a,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(r+o,Math.PI);let c=0;const h=[],f=new N,u=new N,p=[],g=[],x=[],d=[];for(let m=0;m<=n;m++){const v=[],M=m/n,b=r+M*o,E=t*Math.cos(b),T=Math.sqrt(t*t-E*E);let _=0;m===0&&r===0?_=.5/e:m===n&&l===Math.PI&&(_=-.5/e);for(let S=0;S<=e;S++){const R=S/e,y=s+R*a;f.x=-T*Math.cos(y),f.y=E,f.z=T*Math.sin(y),g.push(f.x,f.y,f.z),u.copy(f).normalize(),x.push(u.x,u.y,u.z),d.push(R+_,1-M),v.push(c++)}h.push(v)}for(let m=0;m<n;m++)for(let v=0;v<e;v++){const M=h[m][v+1],b=h[m][v],E=h[m+1][v],T=h[m+1][v+1];(m!==0||r>0)&&p.push(M,b,T),(m!==n-1||l<Math.PI)&&p.push(b,E,T)}this.setIndex(p),this.setAttribute("position",new ee(g,3)),this.setAttribute("normal",new ee(x,3)),this.setAttribute("uv",new ee(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ve(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class vi extends Ue{constructor(t=1,e=.4,n=12,s=48,a=Math.PI*2,r=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:a,thetaStart:r,thetaLength:o},n=Math.floor(n),s=Math.floor(s);const l=[],c=[],h=[],f=[],u=new N,p=new N,g=new N;for(let x=0;x<=n;x++){const d=r+x/n*o;for(let m=0;m<=s;m++){const v=m/s*a;p.x=(t+e*Math.cos(d))*Math.cos(v),p.y=(t+e*Math.cos(d))*Math.sin(v),p.z=e*Math.sin(d),c.push(p.x,p.y,p.z),u.x=t*Math.cos(v),u.y=t*Math.sin(v),g.subVectors(p,u).normalize(),h.push(g.x,g.y,g.z),f.push(m/s),f.push(x/n)}}for(let x=1;x<=n;x++)for(let d=1;d<=s;d++){const m=(s+1)*x+d-1,v=(s+1)*(x-1)+d-1,M=(s+1)*(x-1)+d,b=(s+1)*x+d;l.push(m,v,b),l.push(v,M,b)}this.setIndex(l),this.setAttribute("position",new ee(c,3)),this.setAttribute("normal",new ee(h,3)),this.setAttribute("uv",new ee(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vi(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}function xs(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];if(cc(s))s.isRenderTargetTexture?(Vt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(cc(s[0])){const a=[];for(let r=0,o=s.length;r<o;r++)a[r]=s[r].clone();t[e][n]=a}else t[e][n]=s.slice();else t[e][n]=s}}return t}function dn(i){const t={};for(let e=0;e<i.length;e++){const n=xs(i[e]);for(const s in n)t[s]=n[s]}return t}function cc(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function mf(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Ah(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ae.workingColorSpace}const Ys={clone:xs,merge:dn};var gf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_f=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Qe extends Vi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gf,this.fragmentShader=_f,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=xs(t.uniforms),this.uniformsGroups=mf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?e.uniforms[s]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[s]={type:"m4",value:r.toArray()}:e.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const n in t.uniforms){const s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Mt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Et().fromArray(s.value);break;case"v3":this.uniforms[n].value=new N().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Le().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Xt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Wt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class Rh extends Qe{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class ue extends Vi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Mt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Mt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ko,this.normalScale=new Et(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ci,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class _n extends ue{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Et(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Mt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Mt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Mt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return te(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return On('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){On('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class xf extends Vi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Cu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class vf extends Vi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const hc={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(uc(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!uc(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function uc(i){try{const t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}class Mf{constructor(t,e,n){const s=this;let a=!1,r=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,a===!1&&s.onStart!==void 0&&s.onStart(h,r,o),a=!0},this.itemEnd=function(h){r++,s.onProgress!==void 0&&s.onProgress(h,r,o),r===o&&(a=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){const f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){const p=c[f],g=c[f+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const Sf=new Mf;class hl{constructor(t){this.manager=t!==void 0?t:Sf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){const n=this;return new Promise(function(s,a){n.load(t,s,e,a)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}}hl.DEFAULT_MATERIAL_NAME="__DEFAULT";const jn={};class yf extends Error{constructor(t,e){super(t),this.response=e}}class bf extends hl{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,s){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const a=hc.get(`file:${t}`);if(a!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(a),this.manager.itemEnd(t)},0);return}if(jn[t]!==void 0){jn[t].push({onLoad:e,onProgress:n,onError:s});return}jn[t]=[],jn[t].push({onLoad:e,onProgress:n,onError:s});const r=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(r).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Vt("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const h=jn[t],f=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),p=u?parseInt(u):0,g=p!==0;let x=0;const d=new ReadableStream({start(m){v();function v(){f.read().then(({done:M,value:b})=>{if(M)m.close();else{x+=b.byteLength;const E=new ProgressEvent("progress",{lengthComputable:g,loaded:x,total:p});for(let T=0,_=h.length;T<_;T++){const S=h[T];S.onProgress&&S.onProgress(E)}m.enqueue(b),v()}},M=>{m.error(M)})}}});return new Response(d)}else throw new yf(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{const f=/charset="?([^;"\s]*)"?/i.exec(o),u=f&&f[1]?f[1].toLowerCase():void 0,p=new TextDecoder(u);return c.arrayBuffer().then(g=>p.decode(g))}}}).then(c=>{hc.add(`file:${t}`,c);const h=jn[t];delete jn[t];for(let f=0,u=h.length;f<u;f++){const p=h[f];p.onLoad&&p.onLoad(c)}}).catch(c=>{const h=jn[t];if(h===void 0)throw this.manager.itemError(t),c;delete jn[t];for(let f=0,u=h.length;f<u;f++){const p=h[f];p.onError&&p.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class Tf extends hl{constructor(t){super(t)}load(t,e,n,s){const a=this,r=new _s,o=new bf(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(a.withCredentials),o.load(t,function(l){let c;try{c=a.parse(l)}catch(h){s!==void 0?s(h):he(h);return}a._applyTexData(r,c),e&&e(r,c)},n,s),r}createDataTexture(t){const e=new _s;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:xn,t.wrapT=e.wrapT!==void 0?e.wrapT:xn,t.magFilter=e.magFilter!==void 0?e.magFilter:Me,t.minFilter=e.minFilter!==void 0?e.minFilter:Me,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=Ni),e.mipmapCount===1&&(t.minFilter=Me),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}}class ul extends Ge{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Mt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class wf extends ul{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Mt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const Gr=new Wt,fc=new N,dc=new N;class Ch{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Et(512,512),this.mapType=Tn,this.map=null,this.mapPass=null,this.matrix=new Wt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new qs,this._frameExtents=new Et(1,1),this._viewportCount=1,this._viewports=[new Le(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;fc.setFromMatrixPosition(t.matrixWorld),e.position.copy(fc),dc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(dc),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Gr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Gr,t.coordinateSystem,t.reversedDepth);const a=this._frameExtents,r=s?s.z/a.x:1,o=s?s.w/a.y:1,l=s?s.x/a.x:0,c=s?s.y/a.y:0;t.coordinateSystem===Xs||t.reversedDepth?e.set(.5*r,0,0,.5*r+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*r,0,0,.5*r+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Gr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Ca=new N,Pa=new Rn,Vn=new N;class Ph extends Ge{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Wt,this.projectionMatrix=new Wt,this.projectionMatrixInverse=new Wt,this.coordinateSystem=Fn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ca,Pa,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ca,Pa,Vn.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){const s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Ca,Pa,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ca,Pa,Vn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const gi=new N,pc=new Et,mc=new Et;class bn extends Ph{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Qa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(gr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Qa*2*Math.atan(Math.tan(gr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gi.x,gi.y).multiplyScalar(-t/gi.z),gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gi.x,gi.y).multiplyScalar(-t/gi.z)}getViewSize(t,e){return this.getViewBounds(t,pc,mc),e.subVectors(mc,pc)}setViewOffset(t,e,n,s,a,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(gr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,a=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;a+=r.offsetX*s/l,e-=r.offsetY*n/c,s*=r.width/l,n*=r.height/c}const o=this.filmOffset;o!==0&&(a+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class Ef extends Ch{constructor(){super(new bn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){const e=this.camera,n=Qa*2*t.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,a=t.distance||e.far;(n!==e.fov||s!==e.aspect||a!==e.far)&&(e.fov=n,e.aspect=s,e.far=a,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){const t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}}class Af extends ul{constructor(t,e,n=0,s=Math.PI/3,a=0,r=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.target=new Ge,this.distance=n,this.angle=s,this.penumbra=a,this.decay=r,this.map=null,this.shadow=new Ef}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}}class fl extends Ph{constructor(t=-1,e=1,n=1,s=-1,a=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=a,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,a,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let a=n-t,r=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,r=a+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(a,r,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Rf extends Ch{constructor(){super(new fl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class gc extends ul{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.target=new Ge,this.shadow=new Rf}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}const as=-90,rs=1;class dl extends Ge{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new bn(as,rs,t,e);s.layers=this.layers,this.add(s);const a=new bn(as,rs,t,e);a.layers=this.layers,this.add(a);const r=new bn(as,rs,t,e);r.layers=this.layers,this.add(r);const o=new bn(as,rs,t,e);o.layers=this.layers,this.add(o);const l=new bn(as,rs,t,e);l.layers=this.layers,this.add(l);const c=new bn(as,rs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,a,r,o,l]=e;for(const c of e)this.remove(c);if(t===Fn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Xs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[a,r,o,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let d=!1;t.isWebGLRenderer===!0?d=t.state.buffers.depth.getReversed():d=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,1,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,2,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,p),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Cf extends bn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}class Pf{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=Lf.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}}function Lf(){this._document.hidden===!1&&this.reset()}const ri=Df();function Df(){const i=new ArrayBuffer(4),t=new Float32Array(i),e=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){const c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}const a=new Uint32Array(2048),r=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,a[l]=c|h}for(let l=1024;l<2048;++l)a[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)r[l]=l<<23;r[31]=1199570944,r[32]=2147483648;for(let l=33;l<63;++l)r[l]=2147483648+(l-32<<23);r[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:s,mantissaTable:a,exponentTable:r,offsetTable:o}}function If(i){Math.abs(i)>65504&&Vt("DataUtils.toHalfFloat(): Value out of range."),i=te(i,-65504,65504),ri.floatView[0]=i;const t=ri.uint32View[0],e=t>>23&511;return ri.baseTable[e]+((t&8388607)>>ri.shiftTable[e])}function Uf(i){const t=i>>10;return ri.uint32View[0]=ri.mantissaTable[ri.offsetTable[t]+(i&1023)]+ri.exponentTable[t],ri.floatView[0]}class La{static toHalfFloat(t){return If(t)}static fromHalfFloat(t){return Uf(t)}}function _c(i,t,e,n){const s=Nf(n);switch(e){case ah:return i*t;case nl:return i*t/s.components*s.byteLength;case il:return i*t/s.components*s.byteLength;case Fi:return i*t*2/s.components*s.byteLength;case sl:return i*t*2/s.components*s.byteLength;case rh:return i*t*3/s.components*s.byteLength;case An:return i*t*4/s.components*s.byteLength;case al:return i*t*4/s.components*s.byteLength;case Oa:case Ba:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ka:case za:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case co:case uo:return Math.max(i,16)*Math.max(t,8)/4;case lo:case ho:return Math.max(i,8)*Math.max(t,8)/2;case fo:case po:case go:case _o:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case mo:case Ya:case xo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case vo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Mo:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case So:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case yo:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case bo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case To:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case wo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Eo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ao:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ro:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Co:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Po:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Lo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Do:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Io:case Uo:case No:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Fo:case Oo:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ka:case Bo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Nf(i){switch(i){case Tn:case eh:return{byteLength:1,components:1};case Ws:case nh:case We:return{byteLength:2,components:1};case tl:case el:return{byteLength:2,components:4};case kn:case jo:case on:return{byteLength:4,components:1};case ih:case sh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:qo}}));typeof window<"u"&&(window.__THREE__?Vt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=qo);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Lh(){let i=null,t=!1,e=null,n=null;function s(a,r){n=i.requestAnimationFrame(s),e(a,r)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(a){e=a},setContext:function(a){i=a}}}function Ff(i){const t=new WeakMap;function e(l,c){const h=l.array,f=l.usage,u=h.byteLength,p=i.createBuffer();i.bindBuffer(c,p),i.bufferData(c,h,f),l.onUploadCallback();let g;if(h instanceof Float32Array)g=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=i.HALF_FLOAT;else if(h instanceof Uint16Array)g=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=i.SHORT;else if(h instanceof Uint32Array)g=i.UNSIGNED_INT;else if(h instanceof Int32Array)g=i.INT;else if(h instanceof Int8Array)g=i.BYTE;else if(h instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){const f=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,f);else{u.sort(s);let p=0;for(let g=1;g<u.length;g++){const x=u[p],d=u[g];d.start<=x.start+x.count+1?x.count=Math.max(x.count,d.start+d.count-x.start):(++p,u[p]=d)}u.length=p+1;for(let g=0,x=u.length;g<x;g++){const d=u[g];i.bufferSubData(h,d.start*f.BYTES_PER_ELEMENT,f,d.start,d.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function a(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function r(l){l.isInterleavedBufferAttribute&&(l=l.data);const c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const f=t.get(l);(!f||f.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:a,remove:r,update:o}}var Of=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bf=`#ifdef USE_ALPHAHASH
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
#endif`,kf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Hf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Vf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Wf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Xf=`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,qf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Yf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Kf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$f=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Zf=`#ifdef USE_IRIDESCENCE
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
#endif`,Jf=`#ifdef USE_BUMPMAP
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
#endif`,Qf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,jf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,td=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ed=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,nd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,id=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,sd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,ad=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,rd=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,od=`vec3 transformedNormal = objectNormal;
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
#endif`,ld=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,cd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ud=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,fd="gl_FragColor = linearToOutputTexel( gl_FragColor );",dd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,pd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,md=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,gd=`#ifdef USE_ENVMAP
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
#endif`,_d=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,xd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,vd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Md=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Sd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,yd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,bd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Td=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,wd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ed=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ad=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Rd=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Cd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Pd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ld=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Dd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Id=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,Ud=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Nd=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Fd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Od=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bd=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,kd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,zd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Vd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Wd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Xd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,qd=`#if defined( USE_POINTS_UV )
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
#endif`,Yd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Kd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$d=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Zd=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Jd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qd=`#ifdef USE_MORPHTARGETS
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
#endif`,jd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,tp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ep=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,np=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ip=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ap=`#ifdef USE_NORMALMAP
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
#endif`,rp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,op=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,lp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,cp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,hp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,up=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,fp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,dp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,pp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,mp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,gp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,_p=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,xp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,vp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,Mp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,Sp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,yp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,bp=`#ifdef USE_SKINNING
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
#endif`,Tp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wp=`#ifdef USE_SKINNING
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
#endif`,Ep=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ap=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Rp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pp=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Lp=`#ifdef USE_TRANSMISSION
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
#endif`,Dp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Ip=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,Up=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,Np=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Fp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Op=`uniform sampler2D t2D;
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
}`,Bp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kp=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hp=`#include <common>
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
}`,Vp=`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Wp=`#define DISTANCE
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
}`,Xp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,qp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Yp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kp=`uniform float scale;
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
}`,$p=`uniform vec3 diffuse;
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
}`,Zp=`#include <common>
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
}`,Jp=`uniform vec3 diffuse;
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
}`,Qp=`#define LAMBERT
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
}`,jp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,t0=`#define MATCAP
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
}`,e0=`#define MATCAP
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
}`,n0=`#define NORMAL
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
}`,i0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,s0=`#define PHONG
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
}`,a0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,r0=`#define STANDARD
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
}`,o0=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,l0=`#define TOON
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
}`,c0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,h0=`uniform float size;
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
}`,u0=`uniform vec3 diffuse;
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
}`,f0=`#include <common>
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
}`,d0=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,p0=`uniform float rotation;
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
}`,m0=`uniform vec3 diffuse;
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
}`,$t={alphahash_fragment:Of,alphahash_pars_fragment:Bf,alphamap_fragment:kf,alphamap_pars_fragment:zf,alphatest_fragment:Gf,alphatest_pars_fragment:Hf,aomap_fragment:Vf,aomap_pars_fragment:Wf,batching_pars_vertex:Xf,batching_vertex:qf,begin_vertex:Yf,beginnormal_vertex:Kf,bsdfs:$f,iridescence_fragment:Zf,bumpmap_pars_fragment:Jf,clipping_planes_fragment:Qf,clipping_planes_pars_fragment:jf,clipping_planes_pars_vertex:td,clipping_planes_vertex:ed,color_fragment:nd,color_pars_fragment:id,color_pars_vertex:sd,color_vertex:ad,common:rd,defaultnormal_vertex:od,displacementmap_pars_vertex:ld,displacementmap_vertex:cd,emissivemap_fragment:hd,emissivemap_pars_fragment:ud,colorspace_fragment:fd,colorspace_pars_fragment:dd,envmap_fragment:pd,envmap_common_pars_fragment:md,envmap_pars_fragment:gd,envmap_pars_vertex:_d,envmap_physical_pars_fragment:Rd,envmap_vertex:xd,fog_vertex:vd,fog_pars_vertex:Md,fog_fragment:Sd,fog_pars_fragment:yd,gradientmap_pars_fragment:bd,lightmap_pars_fragment:Td,lights_lambert_fragment:wd,lights_lambert_pars_fragment:Ed,lights_pars_begin:Ad,lights_toon_fragment:Cd,lights_toon_pars_fragment:Pd,lights_phong_fragment:Ld,lights_phong_pars_fragment:Dd,lights_physical_fragment:Id,lights_physical_pars_fragment:Ud,lights_fragment_begin:Nd,lights_fragment_maps:Fd,lights_fragment_end:Od,lightprobes_pars_fragment:Bd,logdepthbuf_fragment:kd,logdepthbuf_pars_fragment:zd,logdepthbuf_pars_vertex:Gd,logdepthbuf_vertex:Hd,map_fragment:Vd,map_pars_fragment:Wd,map_particle_fragment:Xd,map_particle_pars_fragment:qd,metalnessmap_fragment:Yd,metalnessmap_pars_fragment:Kd,morphinstance_vertex:$d,morphcolor_vertex:Zd,morphnormal_vertex:Jd,morphtarget_pars_vertex:Qd,morphtarget_vertex:jd,normal_fragment_begin:tp,normal_fragment_maps:ep,normal_pars_fragment:np,normal_pars_vertex:ip,normal_vertex:sp,normalmap_pars_fragment:ap,clearcoat_normal_fragment_begin:rp,clearcoat_normal_fragment_maps:op,clearcoat_pars_fragment:lp,iridescence_pars_fragment:cp,opaque_fragment:hp,packing:up,premultiplied_alpha_fragment:fp,project_vertex:dp,dithering_fragment:pp,dithering_pars_fragment:mp,roughnessmap_fragment:gp,roughnessmap_pars_fragment:_p,shadowmap_pars_fragment:xp,shadowmap_pars_vertex:vp,shadowmap_vertex:Mp,shadowmask_pars_fragment:Sp,skinbase_vertex:yp,skinning_pars_vertex:bp,skinning_vertex:Tp,skinnormal_vertex:wp,specularmap_fragment:Ep,specularmap_pars_fragment:Ap,tonemapping_fragment:Rp,tonemapping_pars_fragment:Cp,transmission_fragment:Pp,transmission_pars_fragment:Lp,uv_pars_fragment:Dp,uv_pars_vertex:Ip,uv_vertex:Up,worldpos_vertex:Np,background_vert:Fp,background_frag:Op,backgroundCube_vert:Bp,backgroundCube_frag:kp,cube_vert:zp,cube_frag:Gp,depth_vert:Hp,depth_frag:Vp,distance_vert:Wp,distance_frag:Xp,equirect_vert:qp,equirect_frag:Yp,linedashed_vert:Kp,linedashed_frag:$p,meshbasic_vert:Zp,meshbasic_frag:Jp,meshlambert_vert:Qp,meshlambert_frag:jp,meshmatcap_vert:t0,meshmatcap_frag:e0,meshnormal_vert:n0,meshnormal_frag:i0,meshphong_vert:s0,meshphong_frag:a0,meshphysical_vert:r0,meshphysical_frag:o0,meshtoon_vert:l0,meshtoon_frag:c0,points_vert:h0,points_frag:u0,shadow_vert:f0,shadow_frag:d0,sprite_vert:p0,sprite_frag:m0};class pl extends cn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new bh(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new fe(5,5,5),a=new Qe({name:"CubemapFromEquirect",uniforms:xs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:vn,blending:Li});a.uniforms.tEquirect.value=e;const r=new Rt(s,a),o=e.minFilter;return e.minFilter===Ni&&(e.minFilter=Me),new dl(1,10,this).update(t,r),e.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const a=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,s);t.setRenderTarget(a)}}class Dh{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new dl(1,10,null),this._boxMesh=new Rt(new fe(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Si||t.mapping===Ui?(this._cubemapMaterial===null&&(this._cubemapMaterial=vc(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=xc(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){const s=this._boxMesh,a=this._cubeCamera;s.material=n,a.renderTarget=t,a.activeMipmapLevel=e;const r=t.width>>e;t.viewport.set(0,0,r,r),a.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vc(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xc(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function tr(i,t,e){return new pl(i,{minFilter:Ni,generateMipmaps:t,type:We,colorSpace:Oi,depthBuffer:e})}function Ss(i,t,e){return new Qe({name:i,uniforms:t,vertexShader:$t.cube_vert,fragmentShader:e,side:vn,blending:Li,depthTest:!1,depthWrite:!1})}function xc(i){return Ss(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function vc(i){return Ss(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const g0=256,Mc=256,_0=512;class x0{constructor(t){this._cubeMapGenerator=new Dh(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){const s=e*9-1,a=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,r=Math.min(Math.max(zo(6/a),16),g0),o=Math.min(2*r,Mc),l=2/o,c=2/r,h=Math.max(Math.sqrt(Math.max(a*a-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==r&&(n.dispose(),n=null),n===null&&(n=tr(r,!1,!1),n.texture.minFilter=Me);const f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=v0());const u=this._blurMaterial.uniforms;return u.envMap.value=f.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(f.width/o),u.sourceSize.value=o,u.radius.value=r>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){const e=t.image,s=t.mapping===Si||t.mapping===Ui?e[0].width||e[0].image.width:e.width/8,a=Math.min(Math.max(zo(s),Mc),_0);return this._sourceTarget!==null&&this._sourceTarget.width!==a&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=tr(a,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}}function v0(){return Ss("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}const wt={common:{diffuse:{value:new Mt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},envMapRotation:{value:new Xt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new Et(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Mt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Mt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new Mt(16777215)},opacity:{value:1},center:{value:new Et(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},Xn={basic:{uniforms:dn([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:dn([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,wt.lights,{emissive:{value:new Mt(0)},envMapIntensity:{value:1}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:dn([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,wt.lights,{emissive:{value:new Mt(0)},specular:{value:new Mt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:dn([wt.common,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.roughnessmap,wt.metalnessmap,wt.fog,wt.lights,{emissive:{value:new Mt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:dn([wt.common,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.gradientmap,wt.fog,wt.lights,{emissive:{value:new Mt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:dn([wt.common,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:dn([wt.points,wt.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:dn([wt.common,wt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:dn([wt.common,wt.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:dn([wt.common,wt.bumpmap,wt.normalmap,wt.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:dn([wt.sprite,wt.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xt}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distance:{uniforms:dn([wt.common,wt.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distance_vert,fragmentShader:$t.distance_frag},shadow:{uniforms:dn([wt.lights,wt.fog,{color:{value:new Mt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};Xn.physical={uniforms:dn([Xn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new Et(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Xt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new Mt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new Et},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new Mt(0)},specularColor:{value:new Mt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new Et},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};const Da={r:0,b:0,g:0},M0=new Wt,Ih=new Xt;Ih.set(-1,0,0,0,1,0,0,0,1);function S0(i,t,e,n,s,a){const r=new Mt(0);let o=s===!0?0:1,l,c,h=null,f=0,u=null,p=new WeakMap,g=null;function x(E){let T=E.isScene===!0?E.background:null;if(T&&T.isTexture){const _=T.mapping;(_===Si||_===Ui||_===Di||_===Fa)&&E.backgroundBlurriness>0&&T.isPMREMTexture===!1?T=d(E):T=t.get(T)}return T}function d(E){const T=E.background;let _=p.get(E);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},p.set(E,_));const S=E.backgroundBlurriness;if(_.texture!==T||_.version!==T.pmremVersion||_.blurriness!==S){const R=T.image;if(!(R&&(T.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;g===null&&(g=new x0(i)),_.renderTarget=g.fromTexture(T,S,_.renderTarget),_.texture!==T&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),T.addEventListener("dispose",_.onTextureDispose),_.texture=T),_.version=T.pmremVersion,_.blurriness=S}return _.renderTarget.texture}function m(E){let T=!1;const _=x(E);_===null?M(r,o):_&&_.isColor&&(M(_,1),T=!0);const S=i.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,a):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,a),(i.autoClear||T)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(E,T){const _=x(T);_&&_.isCubeTexture?(c===void 0&&(c=new Rt(new fe(1,1,1),new Qe({name:"BackgroundCubeMaterial",uniforms:xs(Xn.backgroundCube.uniforms),vertexShader:Xn.backgroundCube.vertexShader,fragmentShader:Xn.backgroundCube.fragmentShader,side:vn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,R,y){this.matrixWorld.copyPosition(y.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(M0.makeRotationFromEuler(T.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Ih),c.material.toneMapped=ae.getTransfer(_.colorSpace)!==_e,(h!==_||f!==_.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,u=i.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Rt(new Ee(2,2),new Qe({name:"BackgroundMaterial",uniforms:xs(Xn.background.uniforms),vertexShader:Xn.background.vertexShader,fragmentShader:Xn.background.fragmentShader,side:Ii,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=ae.getTransfer(_.colorSpace)!==_e,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,f=_.version,u=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function M(E,T){E.getRGB(Da,Ah(i)),e.buffers.color.setClear(Da.r,Da.g,Da.b,T,a)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),p=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return r},setClearColor:function(E,T=1){r.set(E),o=T,M(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,M(r,o)},render:m,addToRenderList:v,dispose:b}}function y0(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let a=s,r=!1;function o(L,D,C,I,F){let G=!1;const k=f(L,I,C,D);a!==k&&(a=k,c(a.object)),G=p(L,I,C,F),G&&g(L,I,C,F),F!==null&&t.update(F,i.ELEMENT_ARRAY_BUFFER),(G||r)&&(r=!1,b(L,D,C,I),F!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(F).buffer))}function l(){return i.createVertexArray()}function c(L){return i.bindVertexArray(L)}function h(L){return i.deleteVertexArray(L)}function f(L,D,C,I){const F=I.wireframe===!0;let G=n[D.id];G===void 0&&(G={},n[D.id]=G);const k=L.isInstancedMesh===!0?L.id:0;let V=G[k];V===void 0&&(V={},G[k]=V);let B=V[C.id];B===void 0&&(B={},V[C.id]=B);let H=B[F];return H===void 0&&(H=u(l()),B[F]=H),H}function u(L){const D=[],C=[],I=[];for(let F=0;F<e;F++)D[F]=0,C[F]=0,I[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:C,attributeDivisors:I,object:L,attributes:{},index:null}}function p(L,D,C,I){const F=a.attributes,G=D.attributes;let k=0;const V=C.getAttributes();for(const B in V)if(V[B].location>=0){const tt=F[B];let nt=G[B];if(nt===void 0&&(B==="instanceMatrix"&&L.instanceMatrix&&(nt=L.instanceMatrix),B==="instanceColor"&&L.instanceColor&&(nt=L.instanceColor)),tt===void 0||tt.attribute!==nt||nt&&tt.data!==nt.data)return!0;k++}return a.attributesNum!==k||a.index!==I}function g(L,D,C,I){const F={},G=D.attributes;let k=0;const V=C.getAttributes();for(const B in V)if(V[B].location>=0){let tt=G[B];tt===void 0&&(B==="instanceMatrix"&&L.instanceMatrix&&(tt=L.instanceMatrix),B==="instanceColor"&&L.instanceColor&&(tt=L.instanceColor));const nt={};nt.attribute=tt,tt&&tt.data&&(nt.data=tt.data),F[B]=nt,k++}a.attributes=F,a.attributesNum=k,a.index=I}function x(){const L=a.newAttributes;for(let D=0,C=L.length;D<C;D++)L[D]=0}function d(L){m(L,0)}function m(L,D){const C=a.newAttributes,I=a.enabledAttributes,F=a.attributeDivisors;C[L]=1,I[L]===0&&(i.enableVertexAttribArray(L),I[L]=1),F[L]!==D&&(i.vertexAttribDivisor(L,D),F[L]=D)}function v(){const L=a.newAttributes,D=a.enabledAttributes;for(let C=0,I=D.length;C<I;C++)D[C]!==L[C]&&(i.disableVertexAttribArray(C),D[C]=0)}function M(L,D,C,I,F,G,k){k===!0?i.vertexAttribIPointer(L,D,C,F,G):i.vertexAttribPointer(L,D,C,I,F,G)}function b(L,D,C,I){x();const F=I.attributes,G=C.getAttributes(),k=D.defaultAttributeValues;for(const V in G){const B=G[V];if(B.location>=0){let H=F[V];if(H===void 0&&(V==="instanceMatrix"&&L.instanceMatrix&&(H=L.instanceMatrix),V==="instanceColor"&&L.instanceColor&&(H=L.instanceColor)),H!==void 0){const tt=H.normalized,nt=H.itemSize,ut=t.get(H);if(ut===void 0)continue;const Y=ut.buffer,it=ut.type,ct=ut.bytesPerElement,Tt=it===i.INT||it===i.UNSIGNED_INT||H.gpuType===jo;if(H.isInterleavedBufferAttribute){const dt=H.data,Ot=dt.isInterleavedBuffer===!0?dt.stride:dt.itemSize,le=H.offset;if(dt.isInstancedInterleavedBuffer||dt.isInstancedBufferAttribute){for(let Ct=0;Ct<B.locationSize;Ct++)m(B.location+Ct,dt.meshPerAttribute);L.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=dt.meshPerAttribute*dt.count)}else for(let Ct=0;Ct<B.locationSize;Ct++)d(B.location+Ct);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let Ct=0;Ct<B.locationSize;Ct++)M(B.location+Ct,nt/B.locationSize,it,tt,Ot*ct,(le+nt/B.locationSize*Ct)*ct,Tt)}else{if(H.isInstancedBufferAttribute){for(let dt=0;dt<B.locationSize;dt++)m(B.location+dt,H.meshPerAttribute);L.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let dt=0;dt<B.locationSize;dt++)d(B.location+dt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let dt=0;dt<B.locationSize;dt++)M(B.location+dt,nt/B.locationSize,it,tt,nt*ct,nt/B.locationSize*dt*ct,Tt)}}else if(k!==void 0){const tt=k[V];if(tt!==void 0)switch(tt.length){case 2:i.vertexAttrib2fv(B.location,tt);break;case 3:i.vertexAttrib3fv(B.location,tt);break;case 4:i.vertexAttrib4fv(B.location,tt);break;default:i.vertexAttrib1fv(B.location,tt)}}}}v()}function E(){R();for(const L in n){const D=n[L];for(const C in D){const I=D[C];for(const F in I){const G=I[F];for(const k in G)h(G[k].object),delete G[k];delete I[F]}}delete n[L]}}function T(L){if(n[L.id]===void 0)return;const D=n[L.id];for(const C in D){const I=D[C];for(const F in I){const G=I[F];for(const k in G)h(G[k].object),delete G[k];delete I[F]}}delete n[L.id]}function _(L){for(const D in n){const C=n[D];for(const I in C){const F=C[I];if(F[L.id]===void 0)continue;const G=F[L.id];for(const k in G)h(G[k].object),delete G[k];delete F[L.id]}}}function S(L){for(const D in n){const C=n[D],I=L.isInstancedMesh===!0?L.id:0,F=C[I];if(F!==void 0){for(const G in F){const k=F[G];for(const V in k)h(k[V].object),delete k[V];delete F[G]}delete C[I],Object.keys(C).length===0&&delete n[D]}}}function R(){y(),r=!0,a!==s&&(a=s,c(a.object))}function y(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:y,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:d,disableUnusedAttributes:v}}function b0(i,t,e){let n;function s(l){n=l}function a(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function r(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let p=0;p<h;p++)u+=c[p];e.update(u,n,1)}this.setMode=s,this.render=a,this.renderInstances=r,this.renderMultiDraw=o}function T0(i,t,e,n){let s;function a(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const _=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(_){return!(_!==An&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){const S=_===We&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Tn&&_!==on&&!S&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(Vt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Vt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Vt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:d,maxAttributes:m,maxVertexUniforms:v,maxVaryings:M,maxFragmentUniforms:b,maxSamples:E,samples:T}}function w0(i){const t=this;let e=null,n=0,s=!1,a=!1;const r=new ni,o=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){const p=f.length!==0||u||n!==0||s;return s=u,n=f.length,p},this.beginShadows=function(){a=!0,h(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,p){const g=f.clippingPlanes,x=f.clipIntersection,d=f.clipShadows,m=i.get(f);if(!s||g===null||g.length===0||a&&!d)a?h(null):c();else{const v=a?0:n,M=v*4;let b=m.clippingState||null;l.value=b,b=h(g,u,M,p);for(let E=0;E!==M;++E)b[E]=e[E];m.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,p,g){const x=f!==null?f.length:0;let d=null;if(x!==0){if(d=l.value,g!==!0||d===null){const m=p+x*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(d===null||d.length<m)&&(d=new Float32Array(m));for(let M=0,b=p;M!==x;++M,b+=4)r.copy(f[M]).applyMatrix4(v,o),r.normal.toArray(d,b),d[b+3]=r.constant}l.value=d,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,d}}const Sc=256,E0=3,A0=20,Uh=256,Nh=16,R0=3,C0=new N,P0=new Mt;class Ks{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Dh(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,a={}){const{size:r=256,position:o=C0}=a,l=this._renderer;this._setSize(r);const c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);const f=l.autoClear,u=l.autoClearColor,p=l.autoClearDepth,g=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(P0));const d=new dl(n,s,h);return d.position.copy(o),d.update(l,t),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=p,l.autoClearStencil=g,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Sc,zo(t))}_fromTexture(t,e){t.mapping===Si||t.mapping===Ui?this._setSize(t.image.length===0?Sc:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const t=this._cubeSize,e=tr(t,!1,!1),n=Math.log2(t)-E0;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=tr(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=L0(),this._integrationMaterial=D0());const e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(e/Nh);for(let r=0;r<=n;r++){const o=Ks.lodToRoughness(r,n);if(r>n-R0)a.roughness.value=o,this._cubeMapGenerator.render(t,r,this._integrationMaterial);else{const l=o>0?Math.log2(e)+.5*Math.log2(6/(Uh*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,r,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=I0());const n=this._blurMaterial,s=n.uniforms,a=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=a.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(a,0,n)}}function L0(){return Ss("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Uh}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function D0(){return Ss("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Nh}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function I0(){return Ss("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${A0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function U0(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,p=!1){return u==null?null:p?r(u):a(u)}function a(u){if(u&&u.isTexture){const p=u.mapping;if(p===Di||p===Fa)if(t.has(u)){const g=t.get(u).texture;return o(g,u.mapping)}else{const g=u.image;if(g&&g.height>0){const x=new pl(g.height);return x.fromEquirectangularTexture(i,u),t.set(u,x),u.addEventListener("dispose",c),o(x.texture,u.mapping)}else return null}}return u}function r(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){const p=u.mapping,g=p===Di||p===Fa,x=p===Si||p===Ui;if(g||x){let d=e.get(u);const m=d!==void 0?d.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new Ks(i)),d=g?n.fromEquirectangular(u,d):n.fromCubemap(u,d),d.texture.pmremVersion=u.pmremVersion,e.set(u,d),d.texture;if(d!==void 0)return d.texture;{const v=u.image;return g&&v&&v.height>0||x&&v&&l(v)?(n===null&&(n=new Ks(i)),d=g?n.fromEquirectangular(u):n.fromCubemap(u),d.texture.pmremVersion=u.pmremVersion,e.set(u,d),u.addEventListener("dispose",h),d.texture):null}}}return u}function o(u,p){return p===Di?u.mapping=Si:p===Fa&&(u.mapping=Ui),u}function l(u){let p=0;const g=6;for(let x=0;x<g;x++)u[x]!==void 0&&p++;return p===g}function c(u){const p=u.target;p.removeEventListener("dispose",c);const g=t.get(p);g!==void 0&&(t.delete(p),g.dispose())}function h(u){const p=u.target;p.removeEventListener("dispose",h);const g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function N0(i){const t={};function e(n){if(t[n]!==void 0)return t[n];const s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&On("WebGLRenderer: "+n+" extension not supported."),s}}}function F0(i,t,e,n){const s={},a=new WeakMap,r=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&t.remove(g.index);for(const d in g.attributes)t.remove(g.attributes[d]);g.removeEventListener("dispose",o),delete s[g.id],r.unregister(g);const x=a.get(g);x&&(t.remove(x),a.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,e.memory.geometries--}function c(g,x){return s[x.id]!==void 0||(x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),r.register(x,x.id,x),e.memory.geometries++),x}function h(g){const x=g.attributes;for(const d in x)t.update(x[d],i.ARRAY_BUFFER)}function f(g){const x=g.index,d=g.attributes.position;let m=0;if(d===void 0)return;const v=x!==null?x.count:d.count-1,M=d.count>=65535?xh:_h,b=new M(Math.ceil(v/3)*6,1),E=b.array;if(x!==null){const _=x.array;m=x.version;for(let S=0,R=0;S<v;S+=3){const y=_[S+0],L=_[S+1],D=_[S+2];E[R++]=y,E[R++]=L,E[R++]=L,E[R++]=D,E[R++]=D,E[R++]=y}}else{m=d.version;for(let _=0,S=0;_<v;_+=3){const R=_+0,y=_+1,L=_+2;E[S++]=R,E[S++]=y,E[S++]=y,E[S++]=L,E[S++]=L,E[S++]=R}}b.version=m;const T=a.get(g);T&&t.remove(T),a.set(g,b)}function u(g){const x=a.get(g);if(x){const d=g.index;d!==null&&x.version<d.version&&f(g)}else f(g);return a.get(g)}function p(){for(const g in s){const x=s[g].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:u,dispose:p}}function O0(i,t,e){let n;function s(f){n=f}let a,r;function o(f){a=f.type,r=f.bytesPerElement}function l(f,u){i.drawElements(n,u,a,f*r),e.update(u,n,1)}function c(f,u,p){p!==0&&(i.drawElementsInstanced(n,u,a,f*r,p),e.update(u,n,p))}function h(f,u,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,a,f,0,p);let x=0;for(let d=0;d<p;d++)x+=u[d];e.update(x,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function B0(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(a,r,o){switch(e.calls++,r){case i.TRIANGLES:e.triangles+=o*(a/3);break;case i.LINES:e.lines+=o*(a/2);break;case i.LINE_STRIP:e.lines+=o*(a-1);break;case i.LINE_LOOP:e.lines+=o*a;break;case i.POINTS:e.points+=o*a;break;default:he("WebGLInfo: Unknown draw mode:",r);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function k0(i,t,e){const n=new WeakMap,s=new Le;function a(r,o,l){const c=r.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==f){let y=function(){S.dispose(),n.delete(o),o.removeEventListener("dispose",y)};var p=y;u!==void 0&&u.texture.dispose();const g=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,d=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],v=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let b=0;g===!0&&(b=1),x===!0&&(b=2),d===!0&&(b=3);let E=o.attributes.position.count*b,T=1;E>t.maxTextureSize&&(T=Math.ceil(E/t.maxTextureSize),E=t.maxTextureSize);const _=new Float32Array(E*T*4*f),S=new ph(_,E,T,f);S.type=on,S.needsUpdate=!0;const R=b*4;for(let L=0;L<f;L++){const D=m[L],C=v[L],I=M[L],F=E*T*4*L;for(let G=0;G<D.count;G++){const k=G*R;g===!0&&(s.fromBufferAttribute(D,G),_[F+k+0]=s.x,_[F+k+1]=s.y,_[F+k+2]=s.z,_[F+k+3]=0),x===!0&&(s.fromBufferAttribute(C,G),_[F+k+4]=s.x,_[F+k+5]=s.y,_[F+k+6]=s.z,_[F+k+7]=0),d===!0&&(s.fromBufferAttribute(I,G),_[F+k+8]=s.x,_[F+k+9]=s.y,_[F+k+10]=s.z,_[F+k+11]=I.itemSize===4?s.w:1)}}u={count:f,texture:S,size:new Et(E,T)},n.set(o,u),o.addEventListener("dispose",y)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",r.morphTexture,e);else{let g=0;for(let d=0;d<c.length;d++)g+=c[d];const x=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",x),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:a}}function z0(i,t,e,n,s){let a=new WeakMap;function r(c){const h=s.render.frame,f=c.geometry,u=t.get(c,f);if(a.get(u)!==h&&(t.update(u),a.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),a.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),a.set(c,h))),c.isSkinnedMesh){const p=c.skeleton;a.get(p)!==h&&(p.update(),a.set(p,h))}return u}function o(){a=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:r,dispose:o}}const G0={[Yo]:"LINEAR_TONE_MAPPING",[Ko]:"REINHARD_TONE_MAPPING",[$o]:"CINEON_TONE_MAPPING",[sr]:"ACES_FILMIC_TONE_MAPPING",[Jo]:"AGX_TONE_MAPPING",[Qo]:"NEUTRAL_TONE_MAPPING",[Zo]:"CUSTOM_TONE_MAPPING"};function H0(i,t,e,n,s,a){const r=new cn(t,e,{type:i,depthBuffer:s,stencilBuffer:a,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,l=null,c=null;const h=new Ue;h.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ee([0,2,0,0,2,0],2));const f=new Rh({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new Rt(h,f),p=new fl(-1,1,1,-1,0,1);let g=null,x=null,d=!1,m,v=null,M=[],b=!1,E=performance.now();this.setSize=function(T,_){r.setSize(T,_),o!==null&&o.setSize(T,_),l!==null&&l.setSize(T,_);for(let S=0;S<M.length;S++){const R=M[S];R.setSize&&R.setSize(T,_)}},this.setEffects=function(T){M=T,b=M.length>0&&M[0].isRenderPass===!0;const _=r.width,S=r.height;M.length>0&&o===null&&(o=new cn(_,S,{type:We,depthBuffer:!1,stencilBuffer:!1}),l=new cn(_,S,{type:We,depthBuffer:!1,stencilBuffer:!1}));const R=s===!0&&M.some(y=>y.needsDepthTexture===!0);R!==(r.depthTexture!==null)&&(R===!0&&c===null&&(c=new Bi(_,S),a===!0&&(c.format=ii,c.type=gs)),r.dispose(),r.depthTexture=R?c:null,r.resolveDepthBuffer=R,r.storeMultisampledDepthBuffer=R);for(let y=0;y<M.length;y++){const L=M[y];L.setSize&&L.setSize(_,S),R&&L.needsDepthTexture===!0&&L.setDepthTexture&&L.setDepthTexture(c)}},this.begin=function(T,_){if(d||T.toneMapping===oi&&M.length===0)return!1;if(v=_,_!==null){const S=_.width,R=_.height;(r.width!==S||r.height!==R)&&this.setSize(S,R)}return b===!1&&T.setRenderTarget(r),m=T.toneMapping,T.toneMapping=oi,!0},this.hasRenderPass=function(){return b},this.end=function(T){T.toneMapping=m,d=!0;const _=performance.now(),S=(_-E)/1e3;E=_;let R=r,y=o;for(let L=0;L<M.length;L++){const D=M[L];D.enabled!==!1&&(D.render(T,y,R,S),D.needsSwap!==!1&&(R=y,y=y===o?l:o))}if(g!==T.outputColorSpace||x!==T.toneMapping){g=T.outputColorSpace,x=T.toneMapping,f.defines={},ae.getTransfer(g)===_e&&(f.defines.SRGB_TRANSFER="");const L=G0[x];L&&(f.defines[L]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=R.texture,T.setRenderTarget(v),T.render(u,p),v=null,d=!1},this.isCompositing=function(){return d},this.dispose=function(){r.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),f.dispose()}}const Fh=new ln,Oh=new Bi(1,1),Bh=new wh(1),kh=new ph,zh=new Yu,Gh=new bh,yc=[],bc=[],Tc=new Float32Array(16),wc=new Float32Array(9),Ec=new Float32Array(4);function ys(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let a=yc[s];if(a===void 0&&(a=new Float32Array(s),yc[s]=a),t!==0){n.toArray(a,0);for(let r=1,o=0;r!==t;++r)o+=e,i[r].toArray(a,o)}return a}function Xe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function qe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function lr(i,t){let e=bc[t];e===void 0&&(e=new Int32Array(t),bc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function V0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function W0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;i.uniform2fv(this.addr,t),qe(e,t)}}function X0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Xe(e,t))return;i.uniform3fv(this.addr,t),qe(e,t)}}function q0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;i.uniform4fv(this.addr,t),qe(e,t)}}function Y0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;Ec.set(n),i.uniformMatrix2fv(this.addr,!1,Ec),qe(e,n)}}function K0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;wc.set(n),i.uniformMatrix3fv(this.addr,!1,wc),qe(e,n)}}function $0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Xe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),qe(e,t)}else{if(Xe(e,n))return;Tc.set(n),i.uniformMatrix4fv(this.addr,!1,Tc),qe(e,n)}}function Z0(i,t){const e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function J0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;i.uniform2iv(this.addr,t),qe(e,t)}}function Q0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;i.uniform3iv(this.addr,t),qe(e,t)}}function j0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;i.uniform4iv(this.addr,t),qe(e,t)}}function tm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function em(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;i.uniform2uiv(this.addr,t),qe(e,t)}}function nm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;i.uniform3uiv(this.addr,t),qe(e,t)}}function im(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;i.uniform4uiv(this.addr,t),qe(e,t)}}function cr(i){return i.version===0&&(i.compareFunction=ch,i.needsUpdate=!0),i}function sm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let a;this.type===i.SAMPLER_2D_SHADOW?a=cr(Oh):a=Fh,e.setTexture2D(t||a,s)}function am(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||zh,s)}function rm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let a;this.type===i.SAMPLER_CUBE_SHADOW?a=cr(Bh):a=Gh,e.setTextureCube(t||a,s)}function om(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||kh,s)}function lm(i){switch(i){case 5126:return V0;case 35664:return W0;case 35665:return X0;case 35666:return q0;case 35674:return Y0;case 35675:return K0;case 35676:return $0;case 5124:case 35670:return Z0;case 35667:case 35671:return J0;case 35668:case 35672:return Q0;case 35669:case 35673:return j0;case 5125:return tm;case 36294:return em;case 36295:return nm;case 36296:return im;case 35678:case 36198:case 36298:case 36306:case 35682:return sm;case 35679:case 36299:case 36307:return am;case 35680:case 36300:case 36308:case 36293:return rm;case 36289:case 36303:case 36311:case 36292:return om}}function cm(i,t){i.uniform1fv(this.addr,t)}function hm(i,t){const e=ys(t,this.size,2);i.uniform2fv(this.addr,e)}function um(i,t){const e=ys(t,this.size,3);i.uniform3fv(this.addr,e)}function fm(i,t){const e=ys(t,this.size,4);i.uniform4fv(this.addr,e)}function dm(i,t){const e=ys(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function pm(i,t){const e=ys(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function mm(i,t){const e=ys(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function gm(i,t){i.uniform1iv(this.addr,t)}function _m(i,t){i.uniform2iv(this.addr,t)}function xm(i,t){i.uniform3iv(this.addr,t)}function vm(i,t){i.uniform4iv(this.addr,t)}function Mm(i,t){i.uniform1uiv(this.addr,t)}function Sm(i,t){i.uniform2uiv(this.addr,t)}function ym(i,t){i.uniform3uiv(this.addr,t)}function bm(i,t){i.uniform4uiv(this.addr,t)}function Tm(i,t,e){const n=this.cache,s=t.length,a=lr(e,s);Xe(n,a)||(i.uniform1iv(this.addr,a),qe(n,a));let r;this.type===i.SAMPLER_2D_SHADOW?r=cr(Oh):r=Fh;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||r,a[o])}function wm(i,t,e){const n=this.cache,s=t.length,a=lr(e,s);Xe(n,a)||(i.uniform1iv(this.addr,a),qe(n,a));for(let r=0;r!==s;++r)e.setTexture3D(t[r]||zh,a[r])}function Em(i,t,e){const n=this.cache,s=t.length,a=lr(e,s);Xe(n,a)||(i.uniform1iv(this.addr,a),qe(n,a));let r;this.type===i.SAMPLER_CUBE_SHADOW?r=cr(Bh):r=Gh;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||r,a[o])}function Am(i,t,e){const n=this.cache,s=t.length,a=lr(e,s);Xe(n,a)||(i.uniform1iv(this.addr,a),qe(n,a));for(let r=0;r!==s;++r)e.setTexture2DArray(t[r]||kh,a[r])}function Rm(i){switch(i){case 5126:return cm;case 35664:return hm;case 35665:return um;case 35666:return fm;case 35674:return dm;case 35675:return pm;case 35676:return mm;case 5124:case 35670:return gm;case 35667:case 35671:return _m;case 35668:case 35672:return xm;case 35669:case 35673:return vm;case 5125:return Mm;case 36294:return Sm;case 36295:return ym;case 36296:return bm;case 35678:case 36198:case 36298:case 36306:case 35682:return Tm;case 35679:case 36299:case 36307:return wm;case 35680:case 36300:case 36308:case 36293:return Em;case 36289:case 36303:case 36311:case 36292:return Am}}class Cm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=lm(e.type)}}class Pm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Rm(e.type)}}class Lm{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let a=0,r=s.length;a!==r;++a){const o=s[a];o.setValue(t,e[o.id],n)}}}const Hr=/(\w+)(\])?(\[|\.)?/g;function Ac(i,t){i.seq.push(t),i.map[t.id]=t}function Dm(i,t,e){const n=i.name,s=n.length;for(Hr.lastIndex=0;;){const a=Hr.exec(n),r=Hr.lastIndex;let o=a[1];const l=a[2]==="]",c=a[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===s){Ac(e,c===void 0?new Cm(o,i,t):new Pm(o,i,t));break}else{let f=e.map[o];f===void 0&&(f=new Lm(o),Ac(e,f)),e=f}}}class Ha{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){const o=t.getActiveUniform(e,r),l=t.getUniformLocation(e,o.name);Dm(o,l,this)}const s=[],a=[];for(const r of this.seq)r.type===t.SAMPLER_2D_SHADOW||r.type===t.SAMPLER_CUBE_SHADOW||r.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(r):a.push(r);s.length>0&&(this.seq=s.concat(a))}setValue(t,e,n,s){const a=this.map[e];a!==void 0&&a.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let a=0,r=e.length;a!==r;++a){const o=e[a],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,a=t.length;s!==a;++s){const r=t[s];r.id in e&&n.push(r)}return n}}function Rc(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Im=37297;let Um=0;function Nm(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),a=Math.min(t+6,e.length);for(let r=s;r<a;r++){const o=r+1;n.push(`${o===t?">":" "} ${o}: ${e[r]}`)}return n.join(`
`)}const Cc=new Xt;function Fm(i){ae._getMatrix(Cc,ae.workingColorSpace,i);const t=`mat3( ${Cc.elements.map(e=>e.toFixed(4))} )`;switch(ae.getTransfer(i)){case $a:return[t,"LinearTransferOETF"];case _e:return[t,"sRGBTransferOETF"];default:return Vt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Pc(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),a=(i.getShaderInfoLog(t)||"").trim();if(n&&a==="")return"";const r=/ERROR: 0:(\d+)/.exec(a);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+a+`

`+Nm(i.getShaderSource(t),o)}else return a}function Om(i,t){const e=Fm(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Bm={[Yo]:"Linear",[Ko]:"Reinhard",[$o]:"Cineon",[sr]:"ACESFilmic",[Jo]:"AgX",[Qo]:"Neutral",[Zo]:"Custom"};function km(i,t){const e=Bm[t];return e===void 0?(Vt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ia=new N;function zm(){ae.getLuminanceCoefficients(Ia);const i=Ia.x.toFixed(4),t=Ia.y.toFixed(4),e=Ia.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Gm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ks).join(`
`)}function Hm(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Vm(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const a=i.getActiveAttrib(t,s),r=a.name;let o=1;a.type===i.FLOAT_MAT2&&(o=2),a.type===i.FLOAT_MAT3&&(o=3),a.type===i.FLOAT_MAT4&&(o=4),e[r]={type:a.type,location:i.getAttribLocation(t,r),locationSize:o}}return e}function ks(i){return i!==""}function Lc(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Dc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Wm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ho(i){return i.replace(Wm,Xm)}function Xm(i,t){const e=$t[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Ho(e)}const qm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ic(i){return i.replace(qm,Ym)}function Ym(i,t,e,n){let s="";for(let a=parseInt(t);a<parseInt(e);a++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return s}function Uc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const Km={[Gs]:"SHADOWMAP_TYPE_PCF",[Bs]:"SHADOWMAP_TYPE_VSM"};function $m(i){return Km[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Zm={[Ui]:"ENVMAP_MODE_REFRACTION"};function Jm(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Zm[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Qm={[jc]:"ENVMAP_BLENDING_MULTIPLY",[Eu]:"ENVMAP_BLENDING_MIX",[Au]:"ENVMAP_BLENDING_ADD"};function jm(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Qm[i.combine]||"ENVMAP_BLENDING_NONE"}function tg(i,t,e,n){const s=i.getContext(),a=e.defines;let r=e.vertexShader,o=e.fragmentShader;const l=$m(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Jm(e),f=jm(e),u=Gm(e),p=Hm(a),g=s.createProgram();let x,d,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(ks).join(`
`),x.length>0&&(x+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(ks).join(`
`),d.length>0&&(d+=`
`)):(x=[Uc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ks).join(`
`),d=[Uc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==oi?"#define TONE_MAPPING":"",e.toneMapping!==oi?$t.tonemapping_pars_fragment:"",e.toneMapping!==oi?km("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,Om("linearToOutputTexel",e.outputColorSpace),zm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ks).join(`
`)),r=Ho(r),r=Lc(r,e),r=Dc(r,e),o=Ho(o),o=Lc(o,e),o=Dc(o,e),r=Ic(r),o=Ic(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,d=["#define varying in",e.glslVersion===Nl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Nl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const v=m+x+r,M=m+d+o,b=Rc(s,s.VERTEX_SHADER,v),E=Rc(s,s.FRAGMENT_SHADER,M);s.attachShader(g,b),s.attachShader(g,E),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function T(y){if(i.debug.checkShaderErrors){const L=s.getProgramInfoLog(g)||"",D=s.getShaderInfoLog(b)||"",C=s.getShaderInfoLog(E)||"",I=L.trim(),F=D.trim(),G=C.trim();let k=!0,V=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,b,E);else{const B=Pc(s,b,"vertex"),H=Pc(s,E,"fragment");he("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+y.name+`
Material Type: `+y.type+`

Program Info Log: `+I+`
`+B+`
`+H)}else I!==""?Vt("WebGLProgram: Program Info Log:",I):(F===""||G==="")&&(V=!1);V&&(y.diagnostics={runnable:k,programLog:I,vertexShader:{log:F,prefix:x},fragmentShader:{log:G,prefix:d}})}s.deleteShader(b),s.deleteShader(E),_=new Ha(s,g),S=Vm(s,g)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(g,Im)),R},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Um++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=b,this.fragmentShader=E,this}let eg=0;class ng{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){const s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new ig(t),e.set(t,n)),n}}class ig{constructor(t){this.id=eg++,this.code=t,this.usedTimes=0}}function sg(i){return i===Fi||i===Ya||i===Ka}function ag(i,t,e,n,s,a){const r=new mh,o=new ng,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,S,R,y,L,D){const C=y.fog,I=L.geometry,F=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?y.environment:null,G=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,k=t.get(_.envMap||F,G),V=u[_.type];let B=n.precision;_.precision!==null&&(B=n.getMaxPrecision(_.precision),B!==_.precision&&Vt("WebGLProgram.getParameters:",_.precision,"not supported, using",B,"instead."));const H=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,tt=H!==void 0?H.length:0;let nt=0;I.morphAttributes.position!==void 0&&(nt=1),I.morphAttributes.normal!==void 0&&(nt=2),I.morphAttributes.color!==void 0&&(nt=3);let ut,Y,it,ct;if(V){const bt=Xn[V];ut=bt.vertexShader,Y=bt.fragmentShader}else{ut=_.vertexShader,Y=_.fragmentShader;const bt=o.getVertexShaderStage(_),Kt=o.getFragmentShaderStage(_);o.update(_,bt,Kt),it=bt.id,ct=Kt.id}const Tt=i.getRenderTarget(),dt=i.state.buffers.depth.getReversed(),Ot=L.isInstancedMesh===!0,le=L.isBatchedMesh===!0,Ct=!!_.map,ne=!!_.matcap,Jt=!!k,Gt=Jt&&k.isPMREMTexture===!0,oe=!!_.aoMap,ve=!!_.lightMap,Ye=!!_.bumpMap&&_.wireframe===!1,ge=!!_.normalMap,Oe=!!_.displacementMap,Re=!!_.emissiveMap,je=!!_.metalnessMap,tn=!!_.roughnessMap,gn=_.anisotropy>0,z=_.clearcoat>0,hn=_.diffuseRoughness>0,be=_.dispersion>0,Te=_.retroreflectivity>0,mt=_.iridescence>0,Be=_.sheen>0,ft=_.transmission>0,Pt=gn&&!!_.anisotropyMap,P=z&&!!_.clearcoatMap,w=z&&!!_.clearcoatNormalMap,W=z&&!!_.clearcoatRoughnessMap,st=hn&&!!_.diffuseRoughnessMap,et=mt&&!!_.iridescenceMap,pt=mt&&!!_.iridescenceThicknessMap,_t=Be&&!!_.sheenColorMap,J=Be&&!!_.sheenRoughnessMap,j=!!_.specularMap,gt=!!_.specularColorMap,Lt=!!_.specularIntensityMap,U=ft&&!!_.transmissionMap,$=ft&&!!_.thicknessMap,at=!!_.gradientMap,ht=!!_.alphaMap,St=_.alphaTest>0,yt=!!_.alphaHash,zt=!!_.extensions;let rt=oi;_.toneMapped&&(Tt===null||Tt.isXRRenderTarget===!0)&&(rt=i.toneMapping);const qt=Gt?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,Ft={shaderID:V,shaderType:_.type,shaderName:_.name,vertexShader:ut,fragmentShader:Y,defines:_.defines,customVertexShaderID:it,customFragmentShaderID:ct,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:B,batching:le,batchingColor:le&&L._colorsTexture!==null,instancing:Ot,instancingColor:Ot&&L.instanceColor!==null,instancingMorph:Ot&&L.morphTexture!==null,outputColorSpace:Tt===null?i.outputColorSpace:Tt.isXRRenderTarget===!0?Tt.texture.colorSpace:ae.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ct,matcap:ne,envMap:Jt,envMapMode:Jt&&k.mapping,envMapPMREM:Gt,envMapMaxLod:Gt?qt.length-1:null,envMapSize:Gt?qt[0].width:null,aoMap:oe,lightMap:ve,bumpMap:Ye,normalMap:ge,displacementMap:Oe,emissiveMap:Re,normalMapObjectSpace:ge&&_.normalMapType===Pu,normalMapTangentSpace:ge&&_.normalMapType===ko,packedNormalMap:ge&&_.normalMapType===ko&&sg(_.normalMap.format),metalnessMap:je,roughnessMap:tn,anisotropy:gn,anisotropyMap:Pt,clearcoat:z,clearcoatMap:P,clearcoatNormalMap:w,clearcoatRoughnessMap:W,diffuseRoughness:hn,diffuseRoughnessMap:st,dispersion:be,retroreflection:Te,iridescence:mt,iridescenceMap:et,iridescenceThicknessMap:pt,sheen:Be,sheenColorMap:_t,sheenRoughnessMap:J,specularMap:j,specularColorMap:gt,specularIntensityMap:Lt,transmission:ft,transmissionMap:U,thicknessMap:$,gradientMap:at,opaque:_.transparent===!1&&_.blending===Mi&&_.alphaToCoverage===!1,alphaMap:ht,alphaTest:St,alphaHash:yt,combine:_.combine,mapUv:Ct&&p(_.map.channel),aoMapUv:oe&&p(_.aoMap.channel),lightMapUv:ve&&p(_.lightMap.channel),bumpMapUv:Ye&&p(_.bumpMap.channel),normalMapUv:ge&&p(_.normalMap.channel),displacementMapUv:Oe&&p(_.displacementMap.channel),emissiveMapUv:Re&&p(_.emissiveMap.channel),metalnessMapUv:je&&p(_.metalnessMap.channel),roughnessMapUv:tn&&p(_.roughnessMap.channel),anisotropyMapUv:Pt&&p(_.anisotropyMap.channel),clearcoatMapUv:P&&p(_.clearcoatMap.channel),clearcoatNormalMapUv:w&&p(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&p(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:st&&p(_.diffuseRoughnessMap.channel),iridescenceMapUv:et&&p(_.iridescenceMap.channel),iridescenceThicknessMapUv:pt&&p(_.iridescenceThicknessMap.channel),sheenColorMapUv:_t&&p(_.sheenColorMap.channel),sheenRoughnessMapUv:J&&p(_.sheenRoughnessMap.channel),specularMapUv:j&&p(_.specularMap.channel),specularColorMapUv:gt&&p(_.specularColorMap.channel),specularIntensityMapUv:Lt&&p(_.specularIntensityMap.channel),transmissionMapUv:U&&p(_.transmissionMap.channel),thicknessMapUv:$&&p(_.thicknessMap.channel),alphaMapUv:ht&&p(_.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(ge||gn),vertexNormals:!!I.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!I.attributes.uv&&(Ct||ht),fog:!!C,useFog:_.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||I.attributes.normal===void 0&&ge===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:dt,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:tt,morphTextureStride:nt,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:D.filter(bt=>bt.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:rt,decodeVideoTexture:Ct&&_.map.isVideoTexture===!0&&ae.getTransfer(_.map.colorSpace)===_e,decodeVideoTextureEmissive:Re&&_.emissiveMap.isVideoTexture===!0&&ae.getTransfer(_.emissiveMap.colorSpace)===_e,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Ie,flipSided:_.side===vn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:zt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(zt&&_.extensions.multiDraw===!0||le)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Ft.vertexUv1s=l.has(1),Ft.vertexUv2s=l.has(2),Ft.vertexUv3s=l.has(3),l.clear(),Ft}function x(_){const S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(const R in _.defines)S.push(R),S.push(_.defines[R]);return _.isRawShaderMaterial===!1&&(d(S,_),m(S,_)),S.push(_.customProgramCacheKey),S.join()}function d(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function m(_,S){r.disableAll(),S.instancing&&r.enable(0),S.instancingColor&&r.enable(1),S.instancingMorph&&r.enable(2),S.matcap&&r.enable(3),S.envMap&&r.enable(4),S.normalMapObjectSpace&&r.enable(5),S.normalMapTangentSpace&&r.enable(6),S.clearcoat&&r.enable(7),S.iridescence&&r.enable(8),S.alphaTest&&r.enable(9),S.vertexColors&&r.enable(10),S.vertexAlphas&&r.enable(11),S.vertexUv1s&&r.enable(12),S.vertexUv2s&&r.enable(13),S.vertexUv3s&&r.enable(14),S.vertexTangents&&r.enable(15),S.anisotropy&&r.enable(16),S.alphaHash&&r.enable(17),S.batching&&r.enable(18),S.dispersion&&r.enable(19),S.retroreflection&&r.enable(24),S.diffuseRoughness&&r.enable(25),S.batchingColor&&r.enable(20),S.gradientMap&&r.enable(21),S.packedNormalMap&&r.enable(22),S.vertexNormals&&r.enable(23),_.push(r.mask),r.disableAll(),S.fog&&r.enable(0),S.useFog&&r.enable(1),S.flatShading&&r.enable(2),S.logarithmicDepthBuffer&&r.enable(3),S.reversedDepthBuffer&&r.enable(4),S.skinning&&r.enable(5),S.morphTargets&&r.enable(6),S.morphNormals&&r.enable(7),S.morphColors&&r.enable(8),S.premultipliedAlpha&&r.enable(9),S.shadowMapEnabled&&r.enable(10),S.doubleSided&&r.enable(11),S.flipSided&&r.enable(12),S.useDepthPacking&&r.enable(13),S.dithering&&r.enable(14),S.transmission&&r.enable(15),S.sheen&&r.enable(16),S.opaque&&r.enable(17),S.pointsUvs&&r.enable(18),S.decodeVideoTexture&&r.enable(19),S.decodeVideoTextureEmissive&&r.enable(20),S.alphaToCoverage&&r.enable(21),S.numLightProbeGrids>0&&r.enable(22),S.hasPositionAttribute&&r.enable(23),_.push(r.mask)}function v(_){const S=u[_.type];let R;if(S){const y=Xn[S];R=Ys.clone(y.uniforms)}else R=_.uniforms;return R}function M(_,S){let R=h.get(S);return R!==void 0?++R.usedTimes:(R=new tg(i,S,_,s),c.push(R),h.set(S,R)),R}function b(_){if(--_.usedTimes===0){const S=c.indexOf(_);c[S]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function E(_){o.remove(_)}function T(){o.dispose()}return{getParameters:g,getProgramCacheKey:x,getUniforms:v,acquireProgram:M,releaseProgram:b,releaseShaderCache:E,programs:c,dispose:T}}function rg(){let i=new WeakMap;function t(r){return i.has(r)}function e(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function n(r){i.delete(r)}function s(r,o,l){i.get(r)[o]=l}function a(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:a}}function og(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Nc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Fc(){const i=[];let t=0;const e=[],n=[],s=[];function a(){t=0,e.length=0,n.length=0,s.length=0}function r(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function o(u,p,g,x,d,m){let v=i[t];return v===void 0?(v={id:u.id,object:u,geometry:p,material:g,materialVariant:r(u),groupOrder:x,renderOrder:u.renderOrder,z:d,group:m},i[t]=v):(v.id=u.id,v.object=u,v.geometry=p,v.material=g,v.materialVariant=r(u),v.groupOrder=x,v.renderOrder=u.renderOrder,v.z=d,v.group=m),t++,v}function l(u,p,g,x,d,m,v){v.reversedDepth===!0&&(d=-d);const M=o(u,p,g,x,d,m);g.transmission>0?n.push(M):g.transparent===!0?s.push(M):e.push(M)}function c(u,p,g,x,d,m){const v=o(u,p,g,x,d,m);g.transmission>0?n.unshift(v):g.transparent===!0?s.unshift(v):e.unshift(v)}function h(u,p){e.length>1&&e.sort(u||og),n.length>1&&n.sort(p||Nc),s.length>1&&s.sort(p||Nc)}function f(){for(let u=t,p=i.length;u<p;u++){const g=i[u];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:n,transparent:s,init:a,push:l,unshift:c,finish:f,sort:h}}function lg(){let i=new WeakMap;function t(n,s){const a=i.get(n);let r;return a===void 0?(r=new Fc,i.set(n,[r])):s>=a.length?(r=new Fc,a.push(r)):r=a[s],r}function e(){i=new WeakMap}return{get:t,dispose:e}}function cg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new N,color:new Mt};break;case"SpotLight":e={position:new N,direction:new N,color:new Mt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Mt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Mt,groundColor:new Mt};break;case"RectAreaLight":e={color:new Mt,position:new N,halfWidth:new N,halfHeight:new N};break}return i[t.id]=e,e}}}function hg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Et};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Et};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Et,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let ug=0;function fg(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function dg(i){const t=new cg,e=hg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new N,a=new Wt,r=new Wt;function o(c){let h=0,f=0,u=0,p=0,g=0,x=0,d=0,m=0,v=0,M=0,b=0,E=0,T=0,_=0,S=0,R=0;c.sort(fg);for(let L=0,D=c.length;L<D;L++){const C=c[L],I=C.color,F=C.intensity,G=C.distance;let k=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Fi?k=C.shadow.map.texture:k=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=I.r*F,f+=I.g*F,u+=I.b*F;else if(C.isSunLight){const V=t.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const B=C.shadow,H=e.get(C);H.shadowIntensity=B.intensity,H.shadowBias=B.bias,H.shadowNormalBias=B.normalBias,H.shadowRadius=B.radius,H.shadowMapSize.copy(B.mapSize).multiply(B.getFrameExtents()),n.sunShadow[g]=H,n.sunShadowMap[g]=k;const tt=B.getViewportCount();for(let nt=0;nt<tt;nt++)n.sunShadowMatrix[x+nt]=B.getMatrix(nt),n.sunShadowCascade[x+nt]=B._cascadeData[nt];x+=tt,g++}n.sun[p]=V,p++}else if(C.isDirectionalLight){const V=t.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const B=C.shadow,H=e.get(C);H.shadowIntensity=B.intensity,H.shadowBias=B.bias,H.shadowNormalBias=B.normalBias,H.shadowRadius=B.radius,H.shadowMapSize=B.mapSize,n.directionalShadow[d]=H,n.directionalShadowMap[d]=k,n.directionalShadowMatrix[d]=C.shadow.matrix,E++}n.directional[d]=V,d++}else if(C.isSpotLight){const V=t.get(C);V.position.setFromMatrixPosition(C.matrixWorld),V.color.copy(I).multiplyScalar(F),V.distance=G,V.coneCos=Math.cos(C.angle),V.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),V.decay=C.decay,n.spot[v]=V;const B=C.shadow;if(C.map&&(n.spotLightMap[S]=C.map,S++,B.updateMatrices(C),C.castShadow&&R++),n.spotLightMatrix[v]=B.matrix,C.castShadow){const H=e.get(C);H.shadowIntensity=B.intensity,H.shadowBias=B.bias,H.shadowNormalBias=B.normalBias,H.shadowRadius=B.radius,H.shadowMapSize=B.mapSize,n.spotShadow[v]=H,n.spotShadowMap[v]=k,_++}v++}else if(C.isRectAreaLight){const V=t.get(C);V.color.copy(I).multiplyScalar(F),V.halfWidth.set(C.width*.5,0,0),V.halfHeight.set(0,C.height*.5,0),n.rectArea[M]=V,M++}else if(C.isPointLight){const V=t.get(C);if(V.color.copy(C.color).multiplyScalar(C.intensity),V.distance=C.distance,V.decay=C.decay,C.castShadow){const B=C.shadow,H=e.get(C);H.shadowIntensity=B.intensity,H.shadowBias=B.bias,H.shadowNormalBias=B.normalBias,H.shadowRadius=B.radius,H.shadowMapSize=B.mapSize,H.shadowCameraNear=B.camera.near,H.shadowCameraFar=B.camera.far,n.pointShadow[m]=H,n.pointShadowMap[m]=k,n.pointShadowMatrix[m]=C.shadow.matrix,T++}n.point[m]=V,m++}else if(C.isHemisphereLight){const V=t.get(C);V.skyColor.copy(C.color).multiplyScalar(F),V.groundColor.copy(C.groundColor).multiplyScalar(F),n.hemi[b]=V,b++}}M>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=wt.LTC_FLOAT_1,n.rectAreaLTC2=wt.LTC_FLOAT_2):(n.rectAreaLTC1=wt.LTC_HALF_1,n.rectAreaLTC2=wt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;const y=n.hash;(y.sunLength!==p||y.directionalLength!==d||y.pointLength!==m||y.spotLength!==v||y.rectAreaLength!==M||y.hemiLength!==b||y.numSunShadows!==g||y.numDirectionalShadows!==E||y.numPointShadows!==T||y.numSpotShadows!==_||y.numSpotMaps!==S)&&(n.sun.length=p,n.directional.length=d,n.spot.length=v,n.rectArea.length=M,n.point.length=m,n.hemi.length=b,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+S-R,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=R,y.sunLength=p,y.directionalLength=d,y.pointLength=m,y.spotLength=v,y.rectAreaLength=M,y.hemiLength=b,y.numSunShadows=g,y.numDirectionalShadows=E,y.numPointShadows=T,y.numSpotShadows=_,y.numSpotMaps=S,n.version=ug++)}function l(c,h){let f=0,u=0,p=0,g=0,x=0,d=0;const m=h.matrixWorldInverse;for(let v=0,M=c.length;v<M;v++){const b=c[v];if(b.isSunLight){const E=n.sun[f];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(m),f++}else if(b.isDirectionalLight){const E=n.directional[u];E.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(m),u++}else if(b.isSpotLight){const E=n.spot[g];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),E.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(m),g++}else if(b.isRectAreaLight){const E=n.rectArea[x];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),r.identity(),a.copy(b.matrixWorld),a.premultiply(m),r.extractRotation(a),E.halfWidth.set(b.width*.5,0,0),E.halfHeight.set(0,b.height*.5,0),E.halfWidth.applyMatrix4(r),E.halfHeight.applyMatrix4(r),x++}else if(b.isPointLight){const E=n.point[p];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),p++}else if(b.isHemisphereLight){const E=n.hemi[d];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(m),d++}}}return{setup:o,setupView:l,state:n}}function Oc(i){const t=new dg(i),e=[],n=[],s=[];function a(f){h.camera=f,e.length=0,n.length=0,s.length=0}function r(f){f.isLightProbeGrid?s.push(f):e.push(f)}function o(f){n.push(f)}function l(){t.setup(e),s.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){t.setupView(e,f)}const h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:h,setupLights:l,setupLightsView:c,pushLight:r,pushShadow:o}}function pg(i){let t=new WeakMap;function e(s,a=0){const r=t.get(s);let o;return r===void 0?(o=new Oc(i),t.set(s,[o])):a>=r.length?(o=new Oc(i),r.push(o)):o=r[a],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const mg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,_g=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],xg=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],Bc=new Wt,Us=new N,Vr=new N;function vg(i,t,e){let n=new qs;const s=new Et,a=new Et,r=new Le,o=new xf,l=new vf,c={},h=e.maxTextureSize,f={[Ii]:vn,[vn]:Ii,[Ie]:Ie},u=new Qe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Et},radius:{value:4}},vertexShader:mg,fragmentShader:gg}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const g=new Ue;g.setAttribute("position",new Je(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Rt(g,u),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Gs;let m=this.type;this.render=function(T,_,S){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||T.length===0)return;this.type===ou&&(Vt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Gs);const R=i.getRenderTarget(),y=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),D=i.state;D.setBlending(Li),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);const C=m!==this.type;C&&_.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(F=>F.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,F=T.length;I<F;I++){const G=T[I],k=G.shadow;if(k===void 0){Vt("WebGLShadowMap:",G,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);const V=k.getFrameExtents();s.multiply(V),a.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(a.x=Math.floor(h/V.x),s.x=a.x*V.x,k.mapSize.x=a.x),s.y>h&&(a.y=Math.floor(h/V.y),s.y=a.y*V.y,k.mapSize.y=a.y));const B=i.state.buffers.depth.getReversed();if(k.camera._reversedDepth=B,k.map===null||C===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===Bs){if(G.isPointLight){Vt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new cn(s.x,s.y,{format:Fi,type:We,minFilter:Me,magFilter:Me,generateMipmaps:!1}),k.map.texture.name=G.name+".shadowMap",k.map.depthTexture=new Bi(s.x,s.y,on),k.map.depthTexture.name=G.name+".shadowMapDepth",k.map.depthTexture.format=Yn,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=Pe,k.map.depthTexture.magFilter=Pe}else G.isPointLight?(k.map=new pl(s.x),k.map.depthTexture=new wh(s.x,kn)):(k.map=new cn(s.x,s.y),k.map.depthTexture=new Bi(s.x,s.y,kn)),k.map.depthTexture.name=G.name+".shadowMap",k.map.depthTexture.format=Yn,this.type===Gs?(k.map.depthTexture.compareFunction=B?lh:oh,k.map.depthTexture.minFilter=Me,k.map.depthTexture.magFilter=Me):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=Pe,k.map.depthTexture.magFilter=Pe);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==s.x||k.map.height!==s.y)&&k.map.setSize(s.x,s.y);const H=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();G.isPointLight!==!0&&k.updateMatrices(G,S);const tt=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:S.layers;for(let nt=0;nt<H;nt++){const ut=k.getCamera(nt);if(G.isPointLight){const Y=k.camera,it=k.matrix,ct=G.distance||Y.far;ct!==Y.far&&(Y.far=ct,Y.updateProjectionMatrix()),Us.setFromMatrixPosition(G.matrixWorld),Y.position.copy(Us),Vr.copy(Y.position),Vr.add(_g[nt]),Y.up.copy(xg[nt]),Y.lookAt(Vr),Y.updateMatrixWorld(),it.makeTranslation(-Us.x,-Us.y,-Us.z),Bc.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),k._frustum.setFromProjectionMatrix(Bc,Y.coordinateSystem,Y.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)i.setRenderTarget(k.map,nt),i.clear();else{nt===0&&(i.setRenderTarget(k.map),i.clear());const Y=k.getViewport(nt);r.set(a.x*Y.x,a.y*Y.y,a.x*Y.z,a.y*Y.w),D.viewport(r)}n=k.getFrustum(nt),b(_,S,ut,G,tt,this.type)}k.isPointLightShadow!==!0&&this.type===Bs&&v(k,S),k.needsUpdate=!1}m=this.type,d.needsUpdate=!1,i.setRenderTarget(R,y,L)};function v(T,_){const S=t.update(x);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null?T.mapPass=new cn(s.x,s.y,{format:Fi,type:We}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),u.uniforms.shadow_pass.value=T.map.depthTexture,u.uniforms.resolution.value.set(T.map.width,T.map.height),u.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(_,null,S,u,x,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value.set(T.map.width,T.map.height),p.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(_,null,S,p,x,null)}function M(T,_,S,R){let y=null;const L=S.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(L!==void 0)y=L;else if(y=S.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){const D=y.uuid,C=_.uuid;let I=c[D];I===void 0&&(I={},c[D]=I);let F=I[C];F===void 0&&(F=y.clone(),I[C]=F,_.addEventListener("dispose",E)),y=F}if(y.visible=_.visible,y.wireframe=_.wireframe,R===Bs?y.side=_.shadowSide!==null?_.shadowSide:_.side:y.side=_.shadowSide!==null?_.shadowSide:f[_.side],y.alphaMap=_.alphaMap,y.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,y.map=_.map,y.clipShadows=_.clipShadows,y.clippingPlanes=_.clippingPlanes,y.clipIntersection=_.clipIntersection,y.displacementMap=_.displacementMap,y.displacementScale=_.displacementScale,y.displacementBias=_.displacementBias,y.wireframeLinewidth=_.wireframeLinewidth,y.linewidth=_.linewidth,S.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const D=i.properties.get(y);D.light=S}return y}function b(T,_,S,R,y,L){if(T.visible===!1)return;if(T.layers.test(y)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&L===Bs)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,T.matrixWorld);const I=t.update(T),F=T.material;if(Array.isArray(F)){const G=I.groups;for(let k=0,V=G.length;k<V;k++){const B=G[k],H=F[B.materialIndex];if(H&&H.visible){const tt=M(T,H,R,L);T.onBeforeShadow(i,T,_,S,I,tt,B),i.renderBufferDirect(S,null,I,tt,T,B),T.onAfterShadow(i,T,_,S,I,tt,B)}}}else if(F.visible){const G=M(T,F,R,L);T.onBeforeShadow(i,T,_,S,I,G,null),i.renderBufferDirect(S,null,I,G,T,null),T.onAfterShadow(i,T,_,S,I,G,null)}}const C=T.children;for(let I=0,F=C.length;I<F;I++)b(C[I],_,S,R,y,L)}function E(T){T.target.removeEventListener("dispose",E);for(const S in c){const R=c[S],y=T.target.uuid;y in R&&(R[y].dispose(),delete R[y])}}}function Mg(i,t){function e(){let U=!1;const $=new Le;let at=null;const ht=new Le(0,0,0,0);return{setMask:function(St){at!==St&&!U&&(i.colorMask(St,St,St,St),at=St)},setLocked:function(St){U=St},setClear:function(St,yt,zt,rt,qt){qt===!0&&(St*=rt,yt*=rt,zt*=rt),$.set(St,yt,zt,rt),ht.equals($)===!1&&(i.clearColor(St,yt,zt,rt),ht.copy($))},reset:function(){U=!1,at=null,ht.set(-1,0,0,0)}}}function n(){let U=!1,$=!1,at=null,ht=null,St=null;return{setReversed:function(yt){if($!==yt){const zt=t.get("EXT_clip_control");yt?zt.clipControlEXT(zt.LOWER_LEFT_EXT,zt.ZERO_TO_ONE_EXT):zt.clipControlEXT(zt.LOWER_LEFT_EXT,zt.NEGATIVE_ONE_TO_ONE_EXT),$=yt;const rt=St;St=null,this.setClear(rt)}},getReversed:function(){return $},setTest:function(yt){yt?dt(i.DEPTH_TEST):Ot(i.DEPTH_TEST)},setMask:function(yt){at!==yt&&!U&&(i.depthMask(yt),at=yt)},setFunc:function(yt){if($&&(yt=zu[yt]),ht!==yt){switch(yt){case to:i.depthFunc(i.NEVER);break;case eo:i.depthFunc(i.ALWAYS);break;case no:i.depthFunc(i.LESS);break;case Vs:i.depthFunc(i.LEQUAL);break;case io:i.depthFunc(i.EQUAL);break;case so:i.depthFunc(i.GEQUAL);break;case ao:i.depthFunc(i.GREATER);break;case ro:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ht=yt}},setLocked:function(yt){U=yt},setClear:function(yt){St!==yt&&(St=yt,$&&(yt=1-yt),i.clearDepth(yt))},reset:function(){U=!1,at=null,ht=null,St=null,$=!1}}}function s(){let U=!1,$=null,at=null,ht=null,St=null,yt=null,zt=null,rt=null,qt=null;return{setTest:function(Ft){U||(Ft?dt(i.STENCIL_TEST):Ot(i.STENCIL_TEST))},setMask:function(Ft){$!==Ft&&!U&&(i.stencilMask(Ft),$=Ft)},setFunc:function(Ft,bt,Kt){(at!==Ft||ht!==bt||St!==Kt)&&(i.stencilFunc(Ft,bt,Kt),at=Ft,ht=bt,St=Kt)},setOp:function(Ft,bt,Kt){(yt!==Ft||zt!==bt||rt!==Kt)&&(i.stencilOp(Ft,bt,Kt),yt=Ft,zt=bt,rt=Kt)},setLocked:function(Ft){U=Ft},setClear:function(Ft){qt!==Ft&&(i.clearStencil(Ft),qt=Ft)},reset:function(){U=!1,$=null,at=null,ht=null,St=null,yt=null,zt=null,rt=null,qt=null}}}const a=new e,r=new n,o=new s;let l={};const c=new WeakMap;let h={},f={},u={},p=new WeakMap,g=[],x=null,d=!1,m=null,v=null,M=null,b=null,E=null,T=null,_=null,S=new Mt(0,0,0),R=0,y=!1,L=null,D=null,C=null,I=null,F=null;const G=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,V=0;const B=i.getParameter(i.VERSION);B.indexOf("WebGL")!==-1?(V=parseFloat(/^WebGL (\d)/.exec(B)[1]),k=V>=1):B.indexOf("OpenGL ES")!==-1&&(V=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),k=V>=2);let H=null,tt={};const nt=i.getParameter(i.SCISSOR_BOX),ut=i.getParameter(i.VIEWPORT),Y=new Le().fromArray(nt),it=new Le().fromArray(ut);function ct(U,$,at,ht){const St=new Uint8Array(4),yt=i.createTexture();i.bindTexture(U,yt),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let zt=0;zt<at;zt++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D($,0,i.RGBA,1,1,ht,0,i.RGBA,i.UNSIGNED_BYTE,St):i.texImage2D($+zt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,St);return yt}const Tt={};Tt[i.TEXTURE_2D]=ct(i.TEXTURE_2D,i.TEXTURE_2D,1),Tt[i.TEXTURE_CUBE_MAP]=ct(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Tt[i.TEXTURE_2D_ARRAY]=ct(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Tt[i.TEXTURE_3D]=ct(i.TEXTURE_3D,i.TEXTURE_3D,1,1),a.setClear(0,0,0,1),r.setClear(1),o.setClear(0),dt(i.DEPTH_TEST),r.setFunc(Vs),ge(!1),Oe(Ll),dt(i.CULL_FACE),ve(Li);function dt(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function Ot(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function le(U,$){return U===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===$&&u[i.READ_FRAMEBUFFER]===$?!1:(i.bindFramebuffer(i.FRAMEBUFFER,$),u[i.DRAW_FRAMEBUFFER]=$,u[i.READ_FRAMEBUFFER]=$,!0):u[U]===$?!1:(i.bindFramebuffer(U,$),u[U]=$,!0)}function Ct(U){return U===i.FRAMEBUFFER&&(U=i.DRAW_FRAMEBUFFER),u[U]||null}function ne(U,$){let at=g,ht=!1;if(U){at=p.get($),at===void 0&&(at=[],p.set($,at));const St=U.textures;if(at.length!==St.length||at[0]!==i.COLOR_ATTACHMENT0){for(let yt=0,zt=St.length;yt<zt;yt++)at[yt]=i.COLOR_ATTACHMENT0+yt;at.length=St.length,ht=!0}}else at[0]!==i.BACK&&(at[0]=i.BACK,ht=!0);ht&&i.drawBuffers(at)}function Jt(U){return x!==U?(i.useProgram(U),x=U,!0):!1}const Gt={[fs]:i.FUNC_ADD,[cu]:i.FUNC_SUBTRACT,[hu]:i.FUNC_REVERSE_SUBTRACT};Gt[uu]=i.MIN,Gt[fu]=i.MAX;const oe={[du]:i.ZERO,[pu]:i.ONE,[mu]:i.SRC_COLOR,[Jc]:i.SRC_ALPHA,[Su]:i.SRC_ALPHA_SATURATE,[vu]:i.DST_COLOR,[_u]:i.DST_ALPHA,[gu]:i.ONE_MINUS_SRC_COLOR,[Qc]:i.ONE_MINUS_SRC_ALPHA,[Mu]:i.ONE_MINUS_DST_COLOR,[xu]:i.ONE_MINUS_DST_ALPHA,[yu]:i.CONSTANT_COLOR,[bu]:i.ONE_MINUS_CONSTANT_COLOR,[Tu]:i.CONSTANT_ALPHA,[wu]:i.ONE_MINUS_CONSTANT_ALPHA};function ve(U,$,at,ht,St,yt,zt,rt,qt,Ft){if(U===Li){d===!0&&(Ot(i.BLEND),d=!1);return}if(d===!1&&(dt(i.BLEND),d=!0),U!==lu){if(U!==m||Ft!==y){if((v!==fs||E!==fs)&&(i.blendEquation(i.FUNC_ADD),v=fs,E=fs),Ft)switch(U){case Mi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Bn:i.blendFunc(i.ONE,i.ONE);break;case Dl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Il:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:he("WebGLState: Invalid blending: ",U);break}else switch(U){case Mi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Bn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Dl:he("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Il:he("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:he("WebGLState: Invalid blending: ",U);break}M=null,b=null,T=null,_=null,S.set(0,0,0),R=0,m=U,y=Ft}return}St=St||$,yt=yt||at,zt=zt||ht,($!==v||St!==E)&&(i.blendEquationSeparate(Gt[$],Gt[St]),v=$,E=St),(at!==M||ht!==b||yt!==T||zt!==_)&&(i.blendFuncSeparate(oe[at],oe[ht],oe[yt],oe[zt]),M=at,b=ht,T=yt,_=zt),(rt.equals(S)===!1||qt!==R)&&(i.blendColor(rt.r,rt.g,rt.b,qt),S.copy(rt),R=qt),m=U,y=!1}function Ye(U,$){U.side===Ie?Ot(i.CULL_FACE):dt(i.CULL_FACE);let at=U.side===vn;$&&(at=!at),ge(at),U.blending===Mi&&U.transparent===!1?ve(Li):ve(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),r.setFunc(U.depthFunc),r.setTest(U.depthTest),r.setMask(U.depthWrite),a.setMask(U.colorWrite);const ht=U.stencilWrite;o.setTest(ht),ht&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),je(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?dt(i.SAMPLE_ALPHA_TO_COVERAGE):Ot(i.SAMPLE_ALPHA_TO_COVERAGE)}function ge(U){L!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),L=U)}function Oe(U){U!==au?(dt(i.CULL_FACE),U!==D&&(U===Ll?i.cullFace(i.BACK):U===ru?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ot(i.CULL_FACE),D=U}function Re(U){U!==C&&(k&&i.lineWidth(U),C=U)}function je(U,$,at){U?(dt(i.POLYGON_OFFSET_FILL),(I!==$||F!==at)&&(I=$,F=at,r.getReversed()&&($=-$,at=-at),i.polygonOffset($,at))):Ot(i.POLYGON_OFFSET_FILL)}function tn(U){U?dt(i.SCISSOR_TEST):Ot(i.SCISSOR_TEST)}function gn(U){U===void 0&&(U=i.TEXTURE0+G-1),H!==U&&(i.activeTexture(U),H=U)}function z(U,$,at){at===void 0&&(H===null?at=i.TEXTURE0+G-1:at=H);let ht=tt[at];ht===void 0&&(ht={type:void 0,texture:void 0},tt[at]=ht),(ht.type!==U||ht.texture!==$)&&(H!==at&&(i.activeTexture(at),H=at),i.bindTexture(U,$||Tt[U]),ht.type=U,ht.texture=$)}function hn(){const U=tt[H];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function be(){try{i.compressedTexImage2D(...arguments)}catch(U){he("WebGLState:",U)}}function Te(){try{i.compressedTexImage3D(...arguments)}catch(U){he("WebGLState:",U)}}function mt(){try{i.texSubImage2D(...arguments)}catch(U){he("WebGLState:",U)}}function Be(){try{i.texSubImage3D(...arguments)}catch(U){he("WebGLState:",U)}}function ft(){try{i.compressedTexSubImage2D(...arguments)}catch(U){he("WebGLState:",U)}}function Pt(){try{i.compressedTexSubImage3D(...arguments)}catch(U){he("WebGLState:",U)}}function P(){try{i.texStorage2D(...arguments)}catch(U){he("WebGLState:",U)}}function w(){try{i.texStorage3D(...arguments)}catch(U){he("WebGLState:",U)}}function W(){try{i.texImage2D(...arguments)}catch(U){he("WebGLState:",U)}}function st(){try{i.texImage3D(...arguments)}catch(U){he("WebGLState:",U)}}function et(U){return f[U]!==void 0?f[U]:i.getParameter(U)}function pt(U,$){f[U]!==$&&(i.pixelStorei(U,$),f[U]=$)}function _t(U){Y.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),Y.copy(U))}function J(U){it.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),it.copy(U))}function j(U,$){let at=c.get($);at===void 0&&(at=new WeakMap,c.set($,at));let ht=at.get(U);ht===void 0&&(ht=i.getUniformBlockIndex($,U.name),i.uniformBlockBinding($,ht,ht),at.set(U,ht))}function gt(U,$,at){const St=c.get($).get(U);l[St]!==at&&(i.bindBufferBase(i.UNIFORM_BUFFER,St,at),l[St]=at)}function Lt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},H=null,tt={},u={},l={},p=new WeakMap,g=[],x=null,d=!1,m=null,v=null,M=null,b=null,E=null,T=null,_=null,S=new Mt(0,0,0),R=0,y=!1,L=null,D=null,C=null,I=null,F=null,Y.set(0,0,i.canvas.width,i.canvas.height),it.set(0,0,i.canvas.width,i.canvas.height),a.reset(),r.reset(),o.reset()}return{buffers:{color:a,depth:r,stencil:o},enable:dt,disable:Ot,bindFramebuffer:le,getBoundFramebuffer:Ct,drawBuffers:ne,useProgram:Jt,setBlending:ve,setMaterial:Ye,setFlipSided:ge,setCullFace:Oe,setLineWidth:Re,setPolygonOffset:je,setScissorTest:tn,activeTexture:gn,bindTexture:z,unbindTexture:hn,compressedTexImage2D:be,compressedTexImage3D:Te,texImage2D:W,texImage3D:st,pixelStorei:pt,getParameter:et,updateUBOMapping:j,uniformBlockBinding:gt,texStorage2D:P,texStorage3D:w,texSubImage2D:mt,texSubImage3D:Be,compressedTexSubImage2D:ft,compressedTexSubImage3D:Pt,scissor:_t,viewport:J,reset:Lt}}function Sg(i,t,e,n,s,a,r){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Et,h=new WeakMap,f=new Set;let u;const p=new WeakMap,g=new Set,x=new FinalizationRegistry(P=>g.delete(P));let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,w){return d?new OffscreenCanvas(P,w):Za("canvas")}function v(P,w,W){let st=1;const et=Pt(P);if((et.width>W||et.height>W)&&(st=W/Math.max(et.width,et.height)),st<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const pt=Math.floor(st*et.width),_t=Math.floor(st*et.height);u===void 0&&(u=m(pt,_t));const J=w?m(pt,_t):u;return J.width=pt,J.height=_t,J.getContext("2d").drawImage(P,0,0,pt,_t),Vt("WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+pt+"x"+_t+")."),J}else return"data"in P&&Vt("WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),P;return P}function M(P){return P.type===on&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:P.generateMipmaps}function b(P){i.generateMipmap(P)}function E(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(P,w,W,st,et,pt=!1){if(P!==null){if(i[P]!==void 0)return i[P];Vt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let _t;st&&(_t=t.get("EXT_texture_norm16"),_t||Vt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=w;if(w===i.RED&&(W===i.FLOAT&&(J=i.R32F),W===i.HALF_FLOAT&&(J=i.R16F),W===i.UNSIGNED_BYTE&&(J=i.R8),W===i.UNSIGNED_SHORT&&_t&&(J=_t.R16_EXT),W===i.SHORT&&_t&&(J=_t.R16_SNORM_EXT)),w===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&(J=i.R8UI),W===i.UNSIGNED_SHORT&&(J=i.R16UI),W===i.UNSIGNED_INT&&(J=i.R32UI),W===i.BYTE&&(J=i.R8I),W===i.SHORT&&(J=i.R16I),W===i.INT&&(J=i.R32I)),w===i.RG&&(W===i.FLOAT&&(J=i.RG32F),W===i.HALF_FLOAT&&(J=i.RG16F),W===i.UNSIGNED_BYTE&&(J=i.RG8),W===i.UNSIGNED_SHORT&&_t&&(J=_t.RG16_EXT),W===i.SHORT&&_t&&(J=_t.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&(J=i.RG8UI),W===i.UNSIGNED_SHORT&&(J=i.RG16UI),W===i.UNSIGNED_INT&&(J=i.RG32UI),W===i.BYTE&&(J=i.RG8I),W===i.SHORT&&(J=i.RG16I),W===i.INT&&(J=i.RG32I)),w===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&(J=i.RGB8UI),W===i.UNSIGNED_SHORT&&(J=i.RGB16UI),W===i.UNSIGNED_INT&&(J=i.RGB32UI),W===i.BYTE&&(J=i.RGB8I),W===i.SHORT&&(J=i.RGB16I),W===i.INT&&(J=i.RGB32I)),w===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),W===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),W===i.UNSIGNED_INT&&(J=i.RGBA32UI),W===i.BYTE&&(J=i.RGBA8I),W===i.SHORT&&(J=i.RGBA16I),W===i.INT&&(J=i.RGBA32I)),w===i.RGB&&(W===i.UNSIGNED_SHORT&&_t&&(J=_t.RGB16_EXT),W===i.SHORT&&_t&&(J=_t.RGB16_SNORM_EXT),W===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),W===i.UNSIGNED_INT_10F_11F_11F_REV&&(J=i.R11F_G11F_B10F)),w===i.RGBA){const j=pt?$a:ae.getTransfer(et);W===i.FLOAT&&(J=i.RGBA32F),W===i.HALF_FLOAT&&(J=i.RGBA16F),W===i.UNSIGNED_BYTE&&(J=j===_e?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT&&_t&&(J=_t.RGBA16_EXT),W===i.SHORT&&_t&&(J=_t.RGBA16_SNORM_EXT),W===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function _(P,w){let W;return P?w===null||w===kn||w===gs?W=i.DEPTH24_STENCIL8:w===on?W=i.DEPTH32F_STENCIL8:w===Ws&&(W=i.DEPTH24_STENCIL8,Vt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===kn||w===gs?W=i.DEPTH_COMPONENT24:w===on?W=i.DEPTH_COMPONENT32F:w===Ws&&(W=i.DEPTH_COMPONENT16),W}function S(P,w){return M(P)===!0||P.isFramebufferTexture&&P.minFilter!==Pe&&P.minFilter!==Me?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function R(P){const w=new WeakRef(P);n.get(P).__ref=w,g.add(w),x.register(P,w,w)}function y(P){const w=n.get(P).__ref;w!==void 0&&(g.delete(w),x.unregister(w))}function L(P){C(P.target)}function D(P){I(P.target)}function C(P){P.removeEventListener("dispose",L),y(P),G(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&f.delete(P)}function I(P){P.removeEventListener("dispose",D),y(P),V(P)}function F(){for(const P of g){const w=P.deref();w!==void 0&&(w.isRenderTarget===!0?I(w):C(w))}g.clear(),f.clear()}function G(P){const w=n.get(P);if(w.__webglInit===void 0)return;const W=P.source,st=p.get(W);if(st){const et=st[w.__cacheKey];et.usedTimes--,et.usedTimes===0&&k(P),Object.keys(st).length===0&&p.delete(W)}n.remove(P)}function k(P){const w=n.get(P);i.deleteTexture(w.__webglTexture);const W=P.source,st=p.get(W);delete st[w.__cacheKey],r.memory.textures--}function V(P){const w=n.get(P);w.__depthDisposeCallback&&w.__depthDisposeCallback();const W=P.depthTexture;if(W&&W.renderTarget===P&&C(W),P.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(w.__webglFramebuffer[et]))for(let pt=0;pt<w.__webglFramebuffer[et].length;pt++)i.deleteFramebuffer(w.__webglFramebuffer[et][pt]);else i.deleteFramebuffer(w.__webglFramebuffer[et]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[et])}else{if(Array.isArray(w.__webglFramebuffer))for(let et=0;et<w.__webglFramebuffer.length;et++)i.deleteFramebuffer(w.__webglFramebuffer[et]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let et=0;et<w.__webglColorRenderbuffer.length;et++)w.__webglColorRenderbuffer[et]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[et]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}const st=P.textures;for(let et=0,pt=st.length;et<pt;et++){const _t=n.get(st[et]);_t.__webglTexture&&(i.deleteTexture(_t.__webglTexture),r.memory.textures--),n.remove(st[et])}n.remove(P)}let B=0;function H(){B=0}function tt(){return B}function nt(P){B=P}function ut(){const P=B;return P>=s.maxTextures&&Vt("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),B+=1,P}function Y(P){const w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.mipmapsAutoUpdate),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function it(P,w){const W=n.get(P);if(P.isVideoTexture&&Be(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&W.__version!==P.version){const st=P.image;if(st===null)Vt("WebGLRenderer: Texture marked for update but no image data found.");else if(st.complete===!1)Vt("WebGLRenderer: Texture marked for update but image is incomplete");else{ve(W,P,w);return}}else P.isExternalTexture&&(W.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+w)}function ct(P,w){const W=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&W.__version!==P.version){ve(W,P,w);return}else P.isExternalTexture&&(W.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+w)}function Tt(P,w){const W=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&W.__version!==P.version){ve(W,P,w);return}e.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+w)}function dt(P,w){const W=n.get(P);if(P.version>0&&W.__version!==P.version){Ye(W,P,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+w)}const Ot={[ms]:i.REPEAT,[xn]:i.CLAMP_TO_EDGE,[oo]:i.MIRRORED_REPEAT},le={[Pe]:i.NEAREST,[pr]:i.NEAREST_MIPMAP_NEAREST,[Ul]:i.NEAREST_MIPMAP_LINEAR,[Me]:i.LINEAR,[Ru]:i.LINEAR_MIPMAP_NEAREST,[Ni]:i.LINEAR_MIPMAP_LINEAR},Ct={[Du]:i.NEVER,[ch]:i.ALWAYS,[Iu]:i.LESS,[oh]:i.LEQUAL,[Uu]:i.EQUAL,[lh]:i.GEQUAL,[Nu]:i.GREATER,[Fu]:i.NOTEQUAL};function ne(P,w){let W=w.magFilter,st=w.minFilter;if(w.type===on&&w.format!==Yn&&w.format!==ii&&t.has("OES_texture_float_linear")===!1&&((W!==Pe||st!==Pe&&st!==pr)&&On("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),W=Pe,st=st!==Pe&&st!==Me&&w.mipmaps.length>0?pr:Pe),i.texParameteri(P,i.TEXTURE_WRAP_S,Ot[w.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,Ot[w.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,Ot[w.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,le[W]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,le[st]),w.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,Ct[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Pe||w.minFilter!==Ul&&w.minFilter!==Ni||w.type===on&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){const et=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,et.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Jt(P,w){let W=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",L),R(w));const st=w.source;let et=p.get(st);et===void 0&&(et={},p.set(st,et));const pt=Y(w);if(pt!==P.__cacheKey){et[pt]===void 0&&(et[pt]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,W=!0),et[pt].usedTimes++;const _t=et[P.__cacheKey];_t!==void 0&&(et[P.__cacheKey].usedTimes--,_t.usedTimes===0&&k(w)),P.__cacheKey=pt,P.__webglTexture=et[pt].texture}return W}function Gt(P,w,W){return Math.floor(Math.floor(P/W)/w)}function oe(P,w,W,st){const pt=P.updateRanges;if(pt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,W,st,w.data);else{pt.sort((Lt,U)=>Lt.start-U.start);let _t=0;for(let Lt=1;Lt<pt.length;Lt++){const U=pt[_t],$=pt[Lt],at=U.start+U.count,ht=Gt($.start,w.width,4),St=Gt(U.start,w.width,4);$.start<=at+1&&ht===St&&Gt($.start+$.count-1,w.width,4)===ht?U.count=Math.max(U.count,$.start+$.count-U.start):(++_t,pt[_t]=$)}pt.length=_t+1;const J=e.getParameter(i.UNPACK_ROW_LENGTH),j=e.getParameter(i.UNPACK_SKIP_PIXELS),gt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let Lt=0,U=pt.length;Lt<U;Lt++){const $=pt[Lt],at=Math.floor($.start/4),ht=Math.ceil($.count/4),St=at%w.width,yt=Math.floor(at/w.width),zt=ht,rt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,St),e.pixelStorei(i.UNPACK_SKIP_ROWS,yt),e.texSubImage2D(i.TEXTURE_2D,0,St,yt,zt,rt,W,st,w.data)}P.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,J),e.pixelStorei(i.UNPACK_SKIP_PIXELS,j),e.pixelStorei(i.UNPACK_SKIP_ROWS,gt)}}function ve(P,w,W){let st=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(st=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(st=i.TEXTURE_3D);const et=Jt(P,w),pt=w.source;e.bindTexture(st,P.__webglTexture,i.TEXTURE0+W);const _t=n.get(pt);if(pt.version!==_t.__version||et===!0){if(e.activeTexture(i.TEXTURE0+W),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){const rt=ae.getPrimaries(ae.workingColorSpace),qt=w.colorSpace===si?null:ae.getPrimaries(w.colorSpace),Ft=w.colorSpace===si||rt===qt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ft)}e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let j=v(w.image,!1,s.maxTextureSize);j=ft(w,j);const gt=a.convert(w.format,w.colorSpace),Lt=a.convert(w.type);let U=T(w.internalFormat,gt,Lt,w.normalized,w.colorSpace,w.isVideoTexture);ne(st,w);let $;const at=w.mipmaps,ht=w.isVideoTexture!==!0,St=_t.__version===void 0||et===!0,yt=pt.dataReady,zt=S(w,j);if(w.isDepthTexture)U=_(w.format===ii,w.type),St&&(ht?e.texStorage2D(i.TEXTURE_2D,1,U,j.width,j.height):e.texImage2D(i.TEXTURE_2D,0,U,j.width,j.height,0,gt,Lt,null));else if(w.isDataTexture)if(at.length>0){ht&&St&&e.texStorage2D(i.TEXTURE_2D,zt,U,at[0].width,at[0].height);for(let rt=0,qt=at.length;rt<qt;rt++)$=at[rt],ht?yt&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,$.width,$.height,gt,Lt,$.data):e.texImage2D(i.TEXTURE_2D,rt,U,$.width,$.height,0,gt,Lt,$.data);w.generateMipmaps=!1}else ht?(St&&e.texStorage2D(i.TEXTURE_2D,zt,U,j.width,j.height),yt&&oe(w,j,gt,Lt)):e.texImage2D(i.TEXTURE_2D,0,U,j.width,j.height,0,gt,Lt,j.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){ht&&St&&e.texStorage3D(i.TEXTURE_2D_ARRAY,zt,U,at[0].width,at[0].height,j.depth);for(let rt=0,qt=at.length;rt<qt;rt++)if($=at[rt],w.format!==An)if(gt!==null)if(ht){if(yt)if(w.layerUpdates.size>0){const Ft=_c($.width,$.height,w.format,w.type);for(const bt of w.layerUpdates){const Kt=$.data.subarray(bt*Ft/$.data.BYTES_PER_ELEMENT,(bt+1)*Ft/$.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,bt,$.width,$.height,1,gt,Kt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,$.width,$.height,j.depth,gt,$.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,rt,U,$.width,$.height,j.depth,0,$.data,0,0);else Vt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ht?yt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,$.width,$.height,j.depth,gt,Lt,$.data):e.texImage3D(i.TEXTURE_2D_ARRAY,rt,U,$.width,$.height,j.depth,0,gt,Lt,$.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{ht&&St&&e.texStorage2D(i.TEXTURE_2D,zt,U,at[0].width,at[0].height);for(let rt=0,qt=at.length;rt<qt;rt++)$=at[rt],w.format!==An?gt!==null?ht?yt&&e.compressedTexSubImage2D(i.TEXTURE_2D,rt,0,0,$.width,$.height,gt,$.data):e.compressedTexImage2D(i.TEXTURE_2D,rt,U,$.width,$.height,0,$.data):Vt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ht?yt&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,$.width,$.height,gt,Lt,$.data):e.texImage2D(i.TEXTURE_2D,rt,U,$.width,$.height,0,gt,Lt,$.data)}else if(w.isDataArrayTexture)if(ht){if(St&&e.texStorage3D(i.TEXTURE_2D_ARRAY,zt,U,j.width,j.height,j.depth),yt)if(w.layerUpdates.size>0){const rt=_c(j.width,j.height,w.format,w.type);for(const qt of w.layerUpdates){const Ft=j.data.subarray(qt*rt/j.data.BYTES_PER_ELEMENT,(qt+1)*rt/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,qt,j.width,j.height,1,gt,Lt,Ft)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,gt,Lt,j.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,U,j.width,j.height,j.depth,0,gt,Lt,j.data);else if(w.isData3DTexture)ht?(St&&e.texStorage3D(i.TEXTURE_3D,zt,U,j.width,j.height,j.depth),yt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,gt,Lt,j.data)):e.texImage3D(i.TEXTURE_3D,0,U,j.width,j.height,j.depth,0,gt,Lt,j.data);else if(w.isFramebufferTexture){if(St)if(ht)e.texStorage2D(i.TEXTURE_2D,zt,U,j.width,j.height);else{let rt=j.width,qt=j.height;for(let Ft=0;Ft<zt;Ft++)e.texImage2D(i.TEXTURE_2D,Ft,U,rt,qt,0,gt,Lt,null),rt>>=1,qt>>=1}}else if(w.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const rt=i.canvas;if(rt.getAttribute("content")!=="drawable"&&rt.setAttribute("content","drawable"),j.hasAttribute("drawable")||j.setAttribute("drawable",""),j.parentNode!==rt){rt.appendChild(j),f.add(w),rt.onpaint=Kt=>{const ke=Kt.changedElements;for(const Pn of f)ke.includes(Pn.image)&&(Pn.needsUpdate=!0)},rt.requestPaint();return}let qt;try{qt=rt.getElementImageDefaultSize(j)}catch(Kt){if(Kt.name!=="InvalidStateError")throw Kt;rt.requestPaint();return}const Ft=Math.ceil(qt.width),bt=Math.ceil(qt.height);if(Ft===0||bt===0)return;(St||P.__width!==Ft||P.__height!==bt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ft,bt,0,i.RGBA,i.UNSIGNED_BYTE,null),P.__width=Ft,P.__height=bt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,j,{width:Ft,height:bt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(at.length>0){if(ht&&St){const rt=Pt(at[0]);e.texStorage2D(i.TEXTURE_2D,zt,U,rt.width,rt.height)}for(let rt=0,qt=at.length;rt<qt;rt++)$=at[rt],ht?yt&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,gt,Lt,$):e.texImage2D(i.TEXTURE_2D,rt,U,gt,Lt,$);w.generateMipmaps=!1}else if(ht){if(St){const rt=Pt(j);e.texStorage2D(i.TEXTURE_2D,zt,U,rt.width,rt.height)}yt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,gt,Lt,j)}else e.texImage2D(i.TEXTURE_2D,0,U,gt,Lt,j);M(w)&&w.mipmapsAutoUpdate===!0&&b(st),_t.__version=pt.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function Ye(P,w,W){if(w.image.length!==6)return;const st=Jt(P,w),et=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+W);const pt=n.get(et);if(et.version!==pt.__version||st===!0){e.activeTexture(i.TEXTURE0+W);const _t=ae.getPrimaries(ae.workingColorSpace),J=w.colorSpace===si?null:ae.getPrimaries(w.colorSpace),j=w.colorSpace===si||_t===J?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);const gt=w.isCompressedTexture||w.image[0].isCompressedTexture,Lt=w.image[0]&&w.image[0].isDataTexture,U=[];for(let bt=0;bt<6;bt++)!gt&&!Lt?U[bt]=v(w.image[bt],!0,s.maxCubemapSize):U[bt]=Lt?w.image[bt].image:w.image[bt],U[bt]=ft(w,U[bt]);const $=U[0],at=a.convert(w.format,w.colorSpace),ht=a.convert(w.type);let St=T(w.internalFormat,at,ht,w.normalized,w.colorSpace);const yt=w.isVideoTexture!==!0,zt=pt.__version===void 0||st===!0,rt=et.dataReady;let qt=S(w,$);ne(i.TEXTURE_CUBE_MAP,w);let Ft;if(w.isDepthTexture){if(St=_(w.format===ii,w.type),zt)if(yt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,St,$.width,$.height);else for(let bt=0;bt<6;bt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,St,$.width,$.height,0,at,ht,null)}else if(gt){yt&&zt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,qt,St,$.width,$.height);for(let bt=0;bt<6;bt++){Ft=U[bt].mipmaps;for(let Kt=0;Kt<Ft.length;Kt++){const ke=Ft[Kt];w.format!==An?at!==null?yt?rt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Kt,0,0,ke.width,ke.height,at,ke.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Kt,St,ke.width,ke.height,0,ke.data):Vt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):yt?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Kt,0,0,ke.width,ke.height,at,ht,ke.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Kt,St,ke.width,ke.height,0,at,ht,ke.data)}}}else{if(Ft=w.mipmaps,yt&&zt){Ft.length>0&&qt++;const bt=Pt(U[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,qt,St,bt.width,bt.height)}for(let bt=0;bt<6;bt++)if(Lt){yt?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,0,0,U[bt].width,U[bt].height,at,ht,U[bt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,St,U[bt].width,U[bt].height,0,at,ht,U[bt].data);for(let Kt=0;Kt<Ft.length;Kt++){const Pn=Ft[Kt].image[bt].image;yt?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Kt+1,0,0,Pn.width,Pn.height,at,ht,Pn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Kt+1,St,Pn.width,Pn.height,0,at,ht,Pn.data)}}else{yt?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,0,0,at,ht,U[bt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,St,at,ht,U[bt]);for(let Kt=0;Kt<Ft.length;Kt++){const ke=Ft[Kt];yt?rt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Kt+1,0,0,at,ht,ke.image[bt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Kt+1,St,at,ht,ke.image[bt])}}}M(w)&&w.mipmapsAutoUpdate===!0&&b(i.TEXTURE_CUBE_MAP),pt.__version=et.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function ge(P,w,W,st,et,pt){const _t=a.convert(W.format,W.colorSpace),J=a.convert(W.type),j=T(W.internalFormat,_t,J,W.normalized,W.colorSpace),gt=n.get(w),Lt=n.get(W);if(Lt.__renderTarget=w,!gt.__hasExternalTextures){const U=Math.max(1,w.width>>pt),$=Math.max(1,w.height>>pt);et===i.TEXTURE_3D||et===i.TEXTURE_2D_ARRAY?e.texImage3D(et,pt,j,U,$,w.depth,0,_t,J,null):e.texImage2D(et,pt,j,U,$,0,_t,J,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),mt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,st,et,Lt.__webglTexture,0,Te(w)):(et===i.TEXTURE_2D||et>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,st,et,Lt.__webglTexture,pt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Oe(P,w,W){if(i.bindRenderbuffer(i.RENDERBUFFER,P),w.depthBuffer){const st=w.depthTexture,et=st&&st.isDepthTexture?st.type:null,pt=_(w.stencilBuffer,et),_t=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;mt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Te(w),pt,w.width,w.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,Te(w),pt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,pt,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_t,i.RENDERBUFFER,P)}else{const st=w.textures;for(let et=0;et<st.length;et++){const pt=st[et],_t=a.convert(pt.format,pt.colorSpace),J=a.convert(pt.type),j=T(pt.internalFormat,_t,J,pt.normalized,pt.colorSpace);mt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Te(w),j,w.width,w.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,Te(w),j,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,j,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Re(P,w,W){const st=w.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const et=n.get(w.depthTexture);et.__renderTarget=w;const pt=st?w.depthTexture.image[0]:w.depthTexture.image;(!et.__webglTexture||pt.width!==w.width||pt.height!==w.height)&&(pt.width=w.width,pt.height=w.height,w.depthTexture.needsUpdate=!0),st?dt(w.depthTexture,0):it(w.depthTexture,0);const _t=et.__webglTexture,J=Te(w),j=st?i.TEXTURE_CUBE_MAP_POSITIVE_X+W:i.TEXTURE_2D,gt=w.depthTexture.format===ii?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===Yn)mt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,gt,j,_t,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,gt,j,_t,0);else if(w.depthTexture.format===ii)mt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,gt,j,_t,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,gt,j,_t,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function je(P){const w=n.get(P),W=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){const st=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),st){const et=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,st.removeEventListener("dispose",et)};st.addEventListener("dispose",et),w.__depthDisposeCallback=et}w.__boundDepthTexture=st}if(P.depthTexture&&!w.__autoAllocateDepthBuffer)if(W)for(let st=0;st<6;st++)Re(w.__webglFramebuffer[st],P,st);else P.texture.mipmaps.length>0?Re(w.__webglFramebuffer[0],P,0):Re(w.__webglFramebuffer,P,0);else if(W){w.__webglDepthbuffer=[];for(let st=0;st<6;st++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[st]),w.__webglDepthbuffer[st]===void 0)w.__webglDepthbuffer[st]=i.createRenderbuffer(),Oe(w.__webglDepthbuffer[st],P,!1);else{const et=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=w.__webglDepthbuffer[st];i.bindRenderbuffer(i.RENDERBUFFER,pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,pt)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),Oe(w.__webglDepthbuffer,P,!1);else{const et=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,pt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function tn(P,w,W){const st=n.get(P);w!==void 0&&ge(st.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&je(P)}function gn(P){const w=P.texture,W=n.get(P),st=n.get(w);P.addEventListener("dispose",D),R(P);const et=P.textures,pt=P.isWebGLCubeRenderTarget===!0,_t=et.length>1;if(_t||(st.__webglTexture===void 0&&(st.__webglTexture=i.createTexture()),st.__version=w.version,r.memory.textures++),pt){W.__webglFramebuffer=[];for(let J=0;J<6;J++)if(w.mipmaps.length>0){W.__webglFramebuffer[J]=[];for(let j=0;j<w.mipmaps.length;j++)W.__webglFramebuffer[J][j]=i.createFramebuffer()}else W.__webglFramebuffer[J]=i.createFramebuffer()}else{if(w.mipmaps.length>0){W.__webglFramebuffer=[];for(let J=0;J<w.mipmaps.length;J++)W.__webglFramebuffer[J]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(_t)for(let J=0,j=et.length;J<j;J++){const gt=n.get(et[J]);gt.__webglTexture===void 0&&(gt.__webglTexture=i.createTexture(),r.memory.textures++)}if(P.samples>0&&mt(P)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let J=0;J<et.length;J++){const j=et[J];W.__webglColorRenderbuffer[J]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[J]);const gt=a.convert(j.format,j.colorSpace),Lt=a.convert(j.type),U=T(j.internalFormat,gt,Lt,j.normalized,j.colorSpace,P.isXRRenderTarget===!0),$=Te(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,U,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.RENDERBUFFER,W.__webglColorRenderbuffer[J])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),Oe(W.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(pt){e.bindTexture(i.TEXTURE_CUBE_MAP,st.__webglTexture),ne(i.TEXTURE_CUBE_MAP,w);for(let J=0;J<6;J++)if(w.mipmaps.length>0)for(let j=0;j<w.mipmaps.length;j++)ge(W.__webglFramebuffer[J][j],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else ge(W.__webglFramebuffer[J],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);M(w)?b(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}else if(_t){for(let J=0,j=et.length;J<j;J++){const gt=et[J],Lt=n.get(gt);let U=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(U=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(U,Lt.__webglTexture),ne(U,gt),ge(W.__webglFramebuffer,P,gt,i.COLOR_ATTACHMENT0+J,U,0),M(gt)&&b(U)}e.unbindTexture()}else{let J=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(J=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(J,st.__webglTexture),ne(J,w),w.mipmaps.length>0)for(let j=0;j<w.mipmaps.length;j++)ge(W.__webglFramebuffer[j],P,w,i.COLOR_ATTACHMENT0,J,j);else ge(W.__webglFramebuffer,P,w,i.COLOR_ATTACHMENT0,J,0);M(w)?b(J):w.mipmaps.length>0&&i.texParameteri(J,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&je(P)}function z(P){const w=P.textures;for(let W=0,st=w.length;W<st;W++){const et=w[W];if(M(et)&&et.mipmapsAutoUpdate===!0){const pt=E(P),_t=n.get(et).__webglTexture;e.bindTexture(pt,_t),b(pt),e.unbindTexture()}}}const hn=[];function be(P){if(P.samples>0){if(mt(P)===!1){const w=P.textures,W=P.width,st=P.height;let et=i.COLOR_BUFFER_BIT;const pt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(P),J=w.length>1;if(J)for(let gt=0;gt<w.length;gt++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let gt=0;gt<w.length;gt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(et|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(et|=i.STENCIL_BUFFER_BIT)),J){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[gt]);const Lt=n.get(w[gt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Lt,0)}i.blitFramebuffer(0,0,W,st,0,0,W,st,et,i.NEAREST),l===!0&&(hn.length=0,hn.push(i.COLOR_ATTACHMENT0+gt),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&hn.push(pt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,hn))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),J)for(let gt=0;gt<w.length;gt++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.RENDERBUFFER,_t.__webglColorRenderbuffer[gt]);const Lt=n.get(w[gt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.TEXTURE_2D,Lt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){const w=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Te(P){return Math.min(s.maxSamples,P.samples)}function mt(P){const w=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Be(P){const w=r.render.frame;h.get(P)!==w&&(h.set(P,w),P.update())}function ft(P,w){const W=P.colorSpace,st=P.format,et=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||W!==Oi&&W!==si&&(ae.getTransfer(W)===_e?(st!==An||et!==Tn)&&Vt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):he("WebGLTextures: Unsupported texture color space:",W)),w}function Pt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=ut,this.resetTextureUnits=H,this.getTextureUnits=tt,this.setTextureUnits=nt,this.setTexture2D=it,this.setTexture2DArray=ct,this.setTexture3D=Tt,this.setTextureCube=dt,this.rebindTextures=tn,this.setupRenderTarget=gn,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=be,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=mt,this.dispose=F}function yg(i,t){function e(n,s=si){let a;const r=ae.getTransfer(s);if(n===Tn)return i.UNSIGNED_BYTE;if(n===tl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===el)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ih)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===sh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===eh)return i.BYTE;if(n===nh)return i.SHORT;if(n===Ws)return i.UNSIGNED_SHORT;if(n===jo)return i.INT;if(n===kn)return i.UNSIGNED_INT;if(n===on)return i.FLOAT;if(n===We)return i.HALF_FLOAT;if(n===ah)return i.ALPHA;if(n===rh)return i.RGB;if(n===An)return i.RGBA;if(n===Yn)return i.DEPTH_COMPONENT;if(n===ii)return i.DEPTH_STENCIL;if(n===nl)return i.RED;if(n===il)return i.RED_INTEGER;if(n===Fi)return i.RG;if(n===sl)return i.RG_INTEGER;if(n===al)return i.RGBA_INTEGER;if(n===Oa||n===Ba||n===ka||n===za)if(r===_e)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(n===Oa)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ba)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ka)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===za)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(n===Oa)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ba)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ka)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===za)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===lo||n===co||n===ho||n===uo)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(n===lo)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===co)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ho)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===uo)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===fo||n===po||n===mo||n===go||n===_o||n===Ya||n===xo)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(n===fo||n===po)return r===_e?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===mo)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC;if(n===go)return a.COMPRESSED_R11_EAC;if(n===_o)return a.COMPRESSED_SIGNED_R11_EAC;if(n===Ya)return a.COMPRESSED_RG11_EAC;if(n===xo)return a.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===vo||n===Mo||n===So||n===yo||n===bo||n===To||n===wo||n===Eo||n===Ao||n===Ro||n===Co||n===Po||n===Lo||n===Do)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(n===vo)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Mo)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===So)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===yo)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===bo)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===To)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===wo)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Eo)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ao)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ro)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Co)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Po)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Lo)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Do)return r===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Io||n===Uo||n===No)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(n===Io)return r===_e?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Uo)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===No)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Fo||n===Oo||n===Ka||n===Bo)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(n===Fo)return a.COMPRESSED_RED_RGTC1_EXT;if(n===Oo)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ka)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Bo)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===gs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const bg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Tg=`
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

}`;class wg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new Eh(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Qe({vertexShader:bg,fragmentShader:Tg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Rt(new Ee(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Eg extends zi{constructor(t,e){super();const n=this;let s=null,a=1,r=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,p=null,g=null;const x=typeof XRWebGLBinding<"u",d=new wg,m={},v=e.getContextAttributes();let M=null,b=null;const E=[],T=[],_=new Et;let S=null,R=null;const y=new bn;y.viewport=new Le;const L=new bn;L.viewport=new Le;const D=[y,L],C=new Cf;let I=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let it=E[Y];return it===void 0&&(it=new wr,E[Y]=it),it.getTargetRaySpace()},this.getControllerGrip=function(Y){let it=E[Y];return it===void 0&&(it=new wr,E[Y]=it),it.getGripSpace()},this.getHand=function(Y){let it=E[Y];return it===void 0&&(it=new wr,E[Y]=it),it.getHandSpace()};function G(Y){const it=T.indexOf(Y.inputSource);if(it===-1)return;const ct=E[it];ct!==void 0&&(ct.update(Y.inputSource,Y.frame,c||r),ct.dispatchEvent({type:Y.type,data:Y.inputSource}))}function k(){s.removeEventListener("select",G),s.removeEventListener("selectstart",G),s.removeEventListener("selectend",G),s.removeEventListener("squeeze",G),s.removeEventListener("squeezestart",G),s.removeEventListener("squeezeend",G),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",V);for(let Y=0;Y<E.length;Y++){const it=T[Y];it!==null&&(T[Y]=null,E[Y].disconnect(it))}I=null,F=null,d.reset();for(const Y in m)delete m[Y];if(t.setRenderTarget(M),p=null,u=null,f=null,s=null,b=null,ut.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(_.width,_.height,!1),R!==null){const Y=R.camera;Y.fov=R.fov,Y.zoom=R.zoom,Y.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){a=Y,n.isPresenting===!0&&Vt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&Vt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(M=t.getRenderTarget(),s.addEventListener("select",G),s.addEventListener("selectstart",G),s.addEventListener("selectend",G),s.addEventListener("squeeze",G),s.addEventListener("squeezestart",G),s.addEventListener("squeezeend",G),s.addEventListener("end",k),s.addEventListener("inputsourceschange",V),v.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let ct=null,Tt=null,dt=null;v.depth&&(dt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ct=v.stencil?ii:Yn,Tt=v.stencil?gs:kn);const Ot={colorFormat:e.RGBA8,depthFormat:dt,scaleFactor:a};f=this.getBinding(),u=f.createProjectionLayer(Ot),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),b=new cn(u.textureWidth,u.textureHeight,{format:An,type:Tn,depthTexture:new Bi(u.textureWidth,u.textureHeight,Tt,void 0,void 0,void 0,void 0,void 0,void 0,ct),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{const ct={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:a};p=new XRWebGLLayer(s,e,ct),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new cn(p.framebufferWidth,p.framebufferHeight,{format:An,type:Tn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await s.requestReferenceSpace(o),ut.setContext(s),ut.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return d.getDepthTexture()};function V(Y){for(let it=0;it<Y.removed.length;it++){const ct=Y.removed[it],Tt=T.indexOf(ct);Tt>=0&&(T[Tt]=null,E[Tt].disconnect(ct))}for(let it=0;it<Y.added.length;it++){const ct=Y.added[it];let Tt=T.indexOf(ct);if(Tt===-1){for(let Ot=0;Ot<E.length;Ot++)if(Ot>=T.length){T.push(ct),Tt=Ot;break}else if(T[Ot]===null){T[Ot]=ct,Tt=Ot;break}if(Tt===-1)break}const dt=E[Tt];dt&&dt.connect(ct)}}function B(Y,it){it===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(it.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let it=Y.near,ct=Y.far;d.texture!==null&&(d.depthNear>0&&(it=d.depthNear),d.depthFar>0&&(ct=d.depthFar)),C.near=L.near=y.near=it,C.far=L.far=y.far=ct,(I!==C.near||F!==C.far)&&(s.updateRenderState({depthNear:C.near,depthFar:C.far}),I=C.near,F=C.far),C.layers.mask=Y.layers.mask|6,y.layers.mask=C.layers.mask&-5,L.layers.mask=C.layers.mask&-3;const Tt=Y.parent,dt=C.cameras;B(C,Tt);for(let Ot=0;Ot<dt.length;Ot++)B(dt[Ot],Tt);C.projectionMatrix.copy(y.projectionMatrix),C.projectionMatrixInverse.copy(y.projectionMatrixInverse),R===null&&Y.isPerspectiveCamera&&(R={camera:Y,fov:Y.fov,zoom:Y.zoom}),H(Y,C,Tt)};function H(Y,it,ct){ct===null?Y.matrix.copy(it.matrixWorld):(Y.matrix.copy(ct.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(it.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(it.projectionMatrix),Y.projectionMatrixInverse.copy(it.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Qa*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(Y){l=Y,u!==null&&(u.fixedFoveation=Y),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Y)},this.hasDepthSensing=function(){return d.texture!==null},this.getDepthSensingMesh=function(){return d.getMesh(C)},this.getCameraTexture=function(Y){return m[Y]};let tt=null;function nt(Y,it){if(h=it.getViewerPose(c||r),g=it,h!==null){const ct=h.views;p!==null&&(t.setRenderTargetFramebuffer(b,p.framebuffer),t.setRenderTarget(b));let Tt=!1;ct.length!==C.cameras.length&&(C.cameras.length=0,Tt=!0);for(let Ct=0;Ct<ct.length;Ct++){const ne=ct[Ct];let Jt=null;if(p!==null)Jt=p.getViewport(ne);else{const oe=f.getViewSubImage(u,ne);Jt=oe.viewport,Ct===0&&(t.setRenderTargetTextures(b,oe.colorTexture,oe.depthStencilTexture),t.setRenderTarget(b))}let Gt=D[Ct];Gt===void 0&&(Gt=new bn,Gt.layers.enable(Ct),Gt.viewport=new Le,D[Ct]=Gt),Gt.matrix.fromArray(ne.transform.matrix),Gt.matrix.decompose(Gt.position,Gt.quaternion,Gt.scale),Gt.projectionMatrix.fromArray(ne.projectionMatrix),Gt.projectionMatrixInverse.copy(Gt.projectionMatrix).invert(),Gt.viewport.set(Jt.x,Jt.y,Jt.width,Jt.height),Ct===0&&(C.matrix.copy(Gt.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),Tt===!0&&C.cameras.push(Gt)}const dt=s.enabledFeatures;if(dt&&dt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){f=n.getBinding();const Ct=f.getDepthInformation(ct[0]);Ct&&Ct.isValid&&Ct.texture&&d.init(Ct,s.renderState)}if(dt&&dt.includes("camera-access")&&x){t.state.unbindTexture(),f=n.getBinding();for(let Ct=0;Ct<ct.length;Ct++){const ne=ct[Ct].camera;if(ne){let Jt=m[ne];Jt||(Jt=new Eh,m[ne]=Jt);const Gt=f.getCameraImage(ne);Jt.sourceTexture=Gt}}}}for(let ct=0;ct<E.length;ct++){const Tt=T[ct],dt=E[ct];Tt!==null&&dt!==void 0&&dt.update(Tt,it,c||r)}tt&&tt(Y,it),it.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:it}),g=null}const ut=new Lh;ut.setAnimationLoop(nt),this.setAnimationLoop=function(Y){tt=Y},this.dispose=function(){}}}const Ag=new Wt,Hh=new Xt;Hh.set(-1,0,0,0,1,0,0,0,1);function Rg(i,t){function e(d,m){d.matrixAutoUpdate===!0&&d.updateMatrix(),m.value.copy(d.matrix)}function n(d,m){m.color.getRGB(d.fogColor.value,Ah(i)),m.isFog?(d.fogNear.value=m.near,d.fogFar.value=m.far):m.isFogExp2&&(d.fogDensity.value=m.density)}function s(d,m,v,M,b){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?a(d,m):m.isMeshLambertMaterial?(a(d,m),m.envMap&&(d.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(a(d,m),f(d,m)):m.isMeshPhongMaterial?(a(d,m),h(d,m),m.envMap&&(d.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(a(d,m),u(d,m),m.isMeshPhysicalMaterial&&p(d,m,b)):m.isMeshMatcapMaterial?(a(d,m),g(d,m)):m.isMeshDepthMaterial?a(d,m):m.isMeshDistanceMaterial?(a(d,m),x(d,m)):m.isMeshNormalMaterial?a(d,m):m.isLineBasicMaterial?(r(d,m),m.isLineDashedMaterial&&o(d,m)):m.isPointsMaterial?l(d,m,v,M):m.isSpriteMaterial?c(d,m):m.isShadowMaterial?(d.color.value.copy(m.color),d.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function a(d,m){d.opacity.value=m.opacity,m.color&&d.diffuse.value.copy(m.color),m.emissive&&d.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(d.map.value=m.map,e(m.map,d.mapTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,e(m.alphaMap,d.alphaMapTransform)),m.bumpMap&&(d.bumpMap.value=m.bumpMap,e(m.bumpMap,d.bumpMapTransform),d.bumpScale.value=m.bumpScale,m.side===vn&&(d.bumpScale.value*=-1)),m.normalMap&&(d.normalMap.value=m.normalMap,e(m.normalMap,d.normalMapTransform),d.normalScale.value.copy(m.normalScale),m.side===vn&&d.normalScale.value.negate()),m.displacementMap&&(d.displacementMap.value=m.displacementMap,e(m.displacementMap,d.displacementMapTransform),d.displacementScale.value=m.displacementScale,d.displacementBias.value=m.displacementBias),m.emissiveMap&&(d.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,d.emissiveMapTransform)),m.specularMap&&(d.specularMap.value=m.specularMap,e(m.specularMap,d.specularMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest);const v=t.get(m),M=v.envMap,b=v.envMapRotation;M&&(d.envMap.value=M,d.envMapRotation.value.setFromMatrix4(Ag.makeRotationFromEuler(b)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&d.envMapRotation.value.premultiply(Hh),d.reflectivity.value=m.reflectivity,d.ior.value=m.ior,d.refractionRatio.value=m.refractionRatio),m.lightMap&&(d.lightMap.value=m.lightMap,d.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,d.lightMapTransform)),m.aoMap&&(d.aoMap.value=m.aoMap,d.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,d.aoMapTransform))}function r(d,m){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,m.map&&(d.map.value=m.map,e(m.map,d.mapTransform))}function o(d,m){d.dashSize.value=m.dashSize,d.totalSize.value=m.dashSize+m.gapSize,d.scale.value=m.scale}function l(d,m,v,M){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,d.size.value=m.size*v,d.scale.value=M*.5,m.map&&(d.map.value=m.map,e(m.map,d.uvTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,e(m.alphaMap,d.alphaMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest)}function c(d,m){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,d.rotation.value=m.rotation,m.map&&(d.map.value=m.map,e(m.map,d.mapTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,e(m.alphaMap,d.alphaMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest)}function h(d,m){d.specular.value.copy(m.specular),d.shininess.value=Math.max(m.shininess,1e-4)}function f(d,m){m.gradientMap&&(d.gradientMap.value=m.gradientMap)}function u(d,m){d.metalness.value=m.metalness,m.metalnessMap&&(d.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,d.metalnessMapTransform)),d.roughness.value=m.roughness,m.roughnessMap&&(d.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,d.roughnessMapTransform)),m.envMap&&(d.envMapIntensity.value=m.envMapIntensity)}function p(d,m,v){d.ior.value=m.ior,m.diffuseRoughness>0&&(d.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(d.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,d.diffuseRoughnessMapTransform))),m.sheen>0&&(d.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),d.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(d.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,d.sheenColorMapTransform)),m.sheenRoughnessMap&&(d.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,d.sheenRoughnessMapTransform))),m.clearcoat>0&&(d.clearcoat.value=m.clearcoat,d.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(d.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,d.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(d.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===vn&&d.clearcoatNormalScale.value.negate())),m.dispersion>0&&(d.dispersion.value=m.dispersion),m.retroreflectivity>0&&(d.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(d.iridescence.value=m.iridescence,d.iridescenceIOR.value=m.iridescenceIOR,d.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,d.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(d.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,d.iridescenceMapTransform)),m.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),m.transmission>0&&(d.transmission.value=m.transmission,d.transmissionSamplerMap.value=v.texture,d.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(d.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,d.transmissionMapTransform)),d.thickness.value=m.thickness,m.thicknessMap&&(d.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=m.attenuationDistance,d.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(d.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(d.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=m.specularIntensity,d.specularColor.value.copy(m.specularColor),m.specularColorMap&&(d.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,d.specularColorMapTransform)),m.specularIntensityMap&&(d.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,d.specularIntensityMapTransform))}function g(d,m){m.matcap&&(d.matcap.value=m.matcap)}function x(d,m){const v=t.get(m).light;d.referencePosition.value.setFromMatrixPosition(v.matrixWorld),d.nearDistance.value=v.shadow.camera.near,d.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Cg(i,t,e,n){let s={},a={};function r(v,M){const b=M.program;n.uniformBlockBinding(v,b,s[v.id])}function o(v,M){let b=s[v.id];b===void 0&&(g(v),b=l(v),s[v.id]=b,v.addEventListener("dispose",d));const E=M.program;n.updateUBOMapping(v,E);const T=t.render.frame;a[v.id]!==T&&(c(v),a[v.id]=T)}function l(v){const M=i.createBuffer(),b=v.__size,E=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,b,E),i.bindBuffer(i.UNIFORM_BUFFER,null),M}function c(v){const M=s[v.id],b=v.uniforms,E=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let T=0,_=b.length;T<_;T++){const S=b[T];if(Array.isArray(S))for(let R=0,y=S.length;R<y;R++)h(S[R],T,R,E);else h(S,T,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,M,b,E){if(u(v,M,b,E)===!0){const T=v.__offset,_=v.value;if(Array.isArray(_)){let S=0;for(let R=0;R<_.length;R++){const y=_[R],L=x(y,!0);f(y,v.__data,S),S+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else f(_,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,T,v.__data)}}function f(v,M,b){typeof v=="number"||typeof v=="boolean"?M[b]=v:v.isMatrix3?(M[b]=v.elements[0],M[b+1]=v.elements[1],M[b+2]=v.elements[2],M[b+3]=0,M[b+4]=v.elements[3],M[b+5]=v.elements[4],M[b+6]=v.elements[5],M[b+7]=0,M[b+8]=v.elements[6],M[b+9]=v.elements[7],M[b+10]=v.elements[8],M[b+11]=0):ArrayBuffer.isView(v)?M.set(v.subarray(0,M.length-b),b):v.toArray(M,b)}function u(v,M,b,E){const T=v.value,_=M+"_"+b;if(Array.isArray(T)){E[_]===void 0&&(E[_]=[]);const S=E[_];let R=!1;for(let y=0;y<T.length;y++)p(T[y],S,y)===!0&&(R=!0);return R}return p(T,E,_)}function p(v,M,b){if(M[b]===void 0)return typeof v=="number"||typeof v=="boolean"?M[b]=v:ArrayBuffer.isView(v)?M[b]=v.slice():M[b]=v.clone(),!0;{const E=M[b];if(typeof v=="number"||typeof v=="boolean"){if(E!==v)return M[b]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(E.equals(v)===!1)return E.copy(v),!0}}return!1}function g(v){const M=v.uniforms;let b=0;const E=16;for(let _=0,S=M.length;_<S;_++){const R=Array.isArray(M[_])?M[_]:[M[_]];for(let y=0,L=R.length;y<L;y++){const D=R[y],C=Array.isArray(D.value)?D.value:[D.value],I=Array.isArray(M[_])||Array.isArray(D.value);let F=b;for(let k=0,V=C.length;k<V;k++){const B=C[k],H=x(B,I),tt=b%E,nt=tt%H.boundary,ut=tt+nt;b+=nt,ut!==0&&E-ut<H.storage&&(b+=E-ut),k===0&&(F=b),b+=H.storage}const G=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new G((b-F)/Float32Array.BYTES_PER_ELEMENT),D.__offset=F}}const T=b%E;return T>0&&(b+=E-T),v.__size=b,v.__cache={},this}function x(v,M){const b={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(b.boundary=4,b.storage=4):v.isVector2?(b.boundary=8,b.storage=8):v.isVector3||v.isColor?(b.boundary=16,b.storage=12):v.isVector4?(b.boundary=16,b.storage=16):v.isMatrix3?(b.boundary=16,b.storage=48):v.isMatrix4?(b.boundary=16,b.storage=64):v.isTexture?Vt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(b.boundary=16,b.storage=v.byteLength):Vt("WebGLRenderer: Unsupported uniform value type.",v),M===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function d(v){const M=v.target;M.removeEventListener("dispose",d),i.deleteBuffer(s[M.id]),delete s[M.id],delete a[M.id]}function m(){for(const v in s)i.deleteBuffer(s[v]);s={},a={}}return{bind:r,update:o,dispose:m}}const Pg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Wn=null;function Lg(){return Wn===null&&(Wn=new _s(Pg,16,16,Fi,We),Wn.name="DFG_LUT",Wn.minFilter=Me,Wn.magFilter=Me,Wn.wrapS=xn,Wn.wrapT=xn,Wn.generateMipmaps=!1,Wn.needsUpdate=!0),Wn}class Dg{constructor(t={}){const{canvas:e=Bu(),context:n=null,depth:s=!0,stencil:a=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:p=Tn}=t;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=r;const x=p,d=new Set([al,sl,il]),m=new Set([Tn,kn,Ws,gs,tl,el]),v=new Uint32Array(4),M=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]};let E=null,T=null;const _=[],S=[];let R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=oi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const y=this;let L=!1,D=null,C=null,I=null,F=null;this._outputColorSpace=mn;let G=0,k=0,V=null,B=-1,H=null;const tt=new Le,nt=new Le;let ut=null;const Y=new Mt(0);let it=0,ct=e.width,Tt=e.height,dt=1,Ot=null,le=null;const Ct=new Le(0,0,ct,Tt),ne=new Le(0,0,ct,Tt);let Jt=!1;const Gt=new qs,oe=new ll;let ve=!1,Ye=!1;const ge=new Wt,Oe=new N,Re=new Le,je={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let tn=!1;function gn(){return V===null?dt:1}let z=n;function hn(A,O){return e.getContext(A,O)}let be,Te,mt,Be,ft,Pt,P,w,W,st,et,pt,_t,J,j,gt,Lt,U,$,at,ht,St,yt;try{const A={alpha:!0,depth:s,stencil:a,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${qo}`),e.addEventListener("webglcontextlost",qt,!1),e.addEventListener("webglcontextrestored",Ft,!1),e.addEventListener("webglcontextcreationerror",bt,!1),z===null){const O="webgl2";if(z=hn(O,A),z===null)throw hn(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}zt()}catch(A){throw e.removeEventListener("webglcontextlost",qt,!1),e.removeEventListener("webglcontextrestored",Ft,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),he("WebGLRenderer: "+A.message),A}function zt(){be=new N0(z),be.init(),ht=new yg(z,be),Te=new T0(z,be,t,ht),mt=new Mg(z,be),Te.reversedDepthBuffer&&u&&mt.buffers.depth.setReversed(!0),C=z.createFramebuffer(),I=z.createFramebuffer(),F=z.createFramebuffer(),Be=new B0(z),ft=new rg,Pt=new Sg(z,be,mt,ft,Te,ht,Be),P=new U0(y),w=new Ff(z),St=new y0(z,w),W=new F0(z,w,Be,St),st=new z0(z,W,w,St,Be),U=new k0(z,Te,Pt),j=new w0(ft),et=new ag(y,P,be,Te,St,j),pt=new Rg(y,ft),_t=new lg,J=new pg(be),Lt=new S0(y,P,mt,st,g,l),gt=new vg(y,st,Te),yt=new Cg(z,Be,Te,mt),$=new b0(z,be,Be),at=new O0(z,be,Be),Be.programs=et.programs,y.capabilities=Te,y.extensions=be,y.properties=ft,y.renderLists=_t,y.shadowMap=gt,y.state=mt,y.info=Be}x!==Tn&&(R=new H0(x,e.width,e.height,o,s,a));const rt=new Eg(y,z);this.xr=rt,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){const A=be.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=be.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return dt},this.setPixelRatio=function(A){A===void 0||A===dt||(dt=A,this.setSize(ct,Tt,!1))},this.getSize=function(A){return A.set(ct,Tt)},this.setSize=function(A,O,K=!0){if(rt.isPresenting){Vt("WebGLRenderer: Can't change size while VR device is presenting.");return}ct=A,Tt=O,e.width=Math.floor(A*dt),e.height=Math.floor(O*dt),K===!0&&(e.style.width=A+"px",e.style.height=O+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,A,O)},this.getDrawingBufferSize=function(A){return A.set(ct*dt,Tt*dt).floor()},this.setDrawingBufferSize=function(A,O,K){ct=A,Tt=O,dt=K,e.width=Math.floor(A*K),e.height=Math.floor(O*K),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,A,O)},this.setEffects=function(A){if(x===Tn){he("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let O=0;O<A.length;O++)if(A[O].isOutputPass===!0){Vt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(tt)},this.getViewport=function(A){return A.copy(Ct)},this.setViewport=function(A,O,K,X){A.isVector4?Ct.set(A.x,A.y,A.z,A.w):Ct.set(A,O,K,X),mt.viewport(tt.copy(Ct).multiplyScalar(gn()).round())},this.getScissor=function(A){return A.copy(ne)},this.setScissor=function(A,O,K,X){A.isVector4?ne.set(A.x,A.y,A.z,A.w):ne.set(A,O,K,X),mt.scissor(nt.copy(ne).multiplyScalar(gn()).round())},this.getScissorTest=function(){return Jt},this.setScissorTest=function(A){mt.setScissorTest(Jt=A)},this.setOpaqueSort=function(A){Ot=A},this.setTransparentSort=function(A){le=A},this.getClearColor=function(A){return A.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor(...arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha(...arguments)},this.clear=function(A=!0,O=!0,K=!0){let X=0;if(A){let q=!1;if(V!==null){const xt=V.texture.format;q=d.has(xt)}if(q){const xt=V.texture.type,Dt=m.has(xt),vt=Lt.getClearColor(),At=Lt.getClearAlpha(),kt=vt.r,Ht=vt.g,se=vt.b;Dt?(v[0]=kt,v[1]=Ht,v[2]=se,v[3]=At,z.clearBufferuiv(z.COLOR,0,v)):(M[0]=kt,M[1]=Ht,M[2]=se,M[3]=At,z.clearBufferiv(z.COLOR,0,M))}else X|=z.COLOR_BUFFER_BIT}O&&(X|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(X|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&z.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){e.removeEventListener("webglcontextlost",qt,!1),e.removeEventListener("webglcontextrestored",Ft,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),R!==null&&R.dispose(),Lt.dispose(),_t.dispose(),J.dispose(),Pt.dispose(),ft.dispose(),P.dispose(),st.dispose(),W.dispose(),St.dispose(),yt.dispose(),et.dispose(),rt.dispose(),rt.removeEventListener("sessionstart",Sl),rt.removeEventListener("sessionend",yl),yi.stop()};function qt(A){A.preventDefault(),Ja("WebGLRenderer: Context Lost."),L=!0}function Ft(){Ja("WebGLRenderer: Context Restored."),L=!1;const A=Be.autoReset,O=gt.enabled,K=gt.autoUpdate,X=gt.needsUpdate,q=gt.type;zt(),Be.autoReset=A,gt.enabled=O,gt.autoUpdate=K,gt.needsUpdate=X,gt.type=q}function bt(A){he("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Kt(A){const O=A.target;O.removeEventListener("dispose",Kt),ke(O)}function ke(A){Pn(A),ft.remove(A)}function Pn(A){const O=ft.get(A).programs;O!==void 0&&(O.forEach(function(K){et.releaseProgram(K)}),(A.isShaderMaterial||A.isNodeMaterial)&&et.releaseShaderCache(A))}this.renderBufferDirect=function(A,O,K,X,q,xt){O===null&&(O=je);const Dt=q.isMesh&&q.matrixWorld.determinantAffine()<0,vt=nu(A,O,K,X,q);mt.setMaterial(X,Dt);let At=K.index,kt=1;if(X.wireframe===!0){if(At=W.getWireframeAttribute(K),At===void 0)return;kt=2}const Ht=K.drawRange,se=K.attributes.position;let Nt=Ht.start*kt,jt=(Ht.start+Ht.count)*kt;xt!==null&&(Nt=Math.max(Nt,xt.start*kt),jt=Math.min(jt,(xt.start+xt.count)*kt)),At!==null?(Nt=Math.max(Nt,0),jt=Math.min(jt,At.count)):se!=null&&(Nt=Math.max(Nt,0),jt=Math.min(jt,se.count));const Ne=jt-Nt;if(Ne<0||Ne===1/0)return;St.setup(q,X,vt,K,At);let we,Se=$;if(At!==null&&(we=w.get(At),Se=at,Se.setIndex(we)),q.isMesh)X.wireframe===!0?(mt.setLineWidth(X.wireframeLinewidth*gn()),Se.setMode(z.LINES)):Se.setMode(z.TRIANGLES);else if(q.isLine){let en=X.linewidth;en===void 0&&(en=1),mt.setLineWidth(en*gn()),q.isLineSegments?Se.setMode(z.LINES):q.isLineLoop?Se.setMode(z.LINE_LOOP):Se.setMode(z.LINE_STRIP)}else q.isPoints?Se.setMode(z.POINTS):q.isSprite&&Se.setMode(z.TRIANGLES);if(q.isBatchedMesh)if(be.get("WEBGL_multi_draw"))Se.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{const en=q._multiDrawStarts,It=q._multiDrawCounts,un=q._multiDrawCount,pe=At?w.get(At).bytesPerElement:1,bi=ft.get(X).currentProgram.getUniforms();for(let nn=0;nn<un;nn++)bi.setValue(z,"_gl_DrawID",nn),Se.render(en[nn]/pe,It[nn])}else if(q.isInstancedMesh)Se.renderInstances(Nt,Ne,q.count);else if(K.isInstancedBufferGeometry){const en=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,It=Math.min(K.instanceCount,en);Se.renderInstances(Nt,Ne,It)}else Se.render(Nt,Ne)};function Ml(A,O,K,X){D!==null&&A.isNodeMaterial&&D.setObject(X,A),ve===!0&&j.setState(A,K,!1),A.transparent===!0&&A.side===Ie&&A.forceSinglePass===!1?(A.side=vn,A.needsUpdate=!0,Ts(A,O,X),A.side=Ii,A.needsUpdate=!0,Ts(A,O,X),A.side=Ie):Ts(A,O,X)}this.compile=function(A,O,K=null){K===null&&(K=A),D!==null&&D.renderStart(A,O,K),T=J.get(K),T.init(O),S.push(T),K.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(T.pushLight(q),q.castShadow&&T.pushShadow(q))}),A!==K&&A.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(T.pushLight(q),q.castShadow&&T.pushShadow(q))}),T.setupLights(),D!==null&&D.updateLights(T.state.lightsArray),Ye=this.localClippingEnabled,ve=j.init(this.clippingPlanes,Ye),ve===!0&&j.setGlobalState(this.clippingPlanes,O),D!==null&&gt.render(T.state.shadowsArray,K,O);const X=new Set;return A.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;const xt=q.material;if(xt)if(Array.isArray(xt))for(let Dt=0;Dt<xt.length;Dt++){const vt=xt[Dt];Ml(vt,K,O,q),X.add(vt)}else Ml(xt,K,O,q),X.add(xt)}),T=S.pop(),D!==null&&D.renderEnd(),X},this.compileAsync=function(A,O,K=null){const X=this.compile(A,O,K);return new Promise(q=>{function xt(){if(X.forEach(function(Dt){const At=ft.get(Dt).currentProgram;(At===void 0||At.isReady())&&X.delete(Dt)}),X.size===0){q(A);return}setTimeout(xt,10)}be.get("KHR_parallel_shader_compile")!==null?xt():setTimeout(xt,10)})};let fr=null;function tu(A){fr&&fr(A)}function Sl(){yi.stop()}function yl(){yi.start()}const yi=new Lh;yi.setAnimationLoop(tu),typeof self<"u"&&yi.setContext(self),this.setAnimationLoop=function(A){fr=A,rt.setAnimationLoop(A),A===null?yi.stop():yi.start()},rt.addEventListener("sessionstart",Sl),rt.addEventListener("sessionend",yl),this.render=function(A,O){if(O!==void 0&&O.isCamera!==!0){he("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;D!==null&&D.renderStart(A,O);const K=rt.enabled===!0&&rt.isPresenting===!0,X=R!==null&&(V===null||K)&&R.begin(y,V);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(O),O=rt.getCamera()),A.isScene===!0&&A.onBeforeRender(y,A,O,V),T=J.get(A,S.length),T.init(O),T.state.textureUnits=Pt.getTextureUnits(),S.push(T),ge.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?oe.setFromArrayCamera(O):Gt.setFromProjectionMatrix(ge,Fn,O.reversedDepth),Ye=this.localClippingEnabled,ve=j.init(this.clippingPlanes,Ye),E=_t.get(A,_.length),E.init(),_.push(E),this.info.render.frame++,rt.enabled===!0&&rt.isPresenting===!0){const Dt=y.xr.getDepthSensingMesh();Dt!==null&&dr(Dt,O,-1/0,y.sortObjects)}dr(A,O,0,y.sortObjects),E.finish(),D!==null&&D.updateLights(T.state.lightsArray),y.sortObjects===!0&&E.sort(Ot,le),tn=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,tn&&Lt.addToRenderList(E,A),this.info.autoReset===!0&&this.info.reset(),ve===!0&&j.beginShadows();const q=T.state.shadowsArray;if(gt.render(q,A,O),ve===!0&&j.endShadows(),(X&&R.hasRenderPass())===!1){const Dt=E.opaque,vt=E.transmissive;if(T.setupLights(),O.isArrayCamera){const At=O.cameras;if(vt.length>0)for(let kt=0,Ht=At.length;kt<Ht;kt++){const se=At[kt];Tl(Dt,vt,A,se)}tn&&Lt.render(A);for(let kt=0,Ht=At.length;kt<Ht;kt++){const se=At[kt];bl(E,A,se,se.viewport)}}else vt.length>0&&Tl(Dt,vt,A,O),tn&&Lt.render(A),bl(E,A,O)}V!==null&&k===0&&(Pt.updateMultisampleRenderTarget(V),Pt.updateRenderTargetMipmap(V)),X&&R.end(y),A.isScene===!0&&A.onAfterRender(y,A,O),St.resetDefaultState(),B=-1,H=null,S.pop(),S.length>0?(T=S[S.length-1],Pt.setTextureUnits(T.state.textureUnits),ve===!0&&j.setGlobalState(y.clippingPlanes,T.state.camera)):T=null,_.pop(),_.length>0?E=_[_.length-1]:E=null,D!==null&&D.renderEnd()};function dr(A,O,K,X){if(A.visible===!1)return;if(A.layers.test(O.layers)){if(A.isGroup)K=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(O);else if(A.isLight)T.pushLight(A),A.castShadow&&T.pushShadow(A);else if(A.isSprite){const Dt=O.isArrayCamera?oe:Gt;if(!A.frustumCulled||A.intersectsFrustum(Dt)){X&&Re.setFromMatrixPosition(A.matrixWorld).applyMatrix4(ge);const vt=st.update(A),At=A.material;At.visible&&E.push(A,vt,At,K,Re.z,null,O)}}else if(A.isMesh||A.isLine||A.isPoints){const Dt=O.isArrayCamera?oe:Gt;if(!A.frustumCulled||A.intersectsFrustum(Dt)){const vt=st.update(A),At=A.material;if(X&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Re.copy(A.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),Re.copy(vt.boundingSphere.center)),Re.applyMatrix4(A.matrixWorld).applyMatrix4(ge)),Array.isArray(At)){const kt=vt.groups;for(let Ht=0,se=kt.length;Ht<se;Ht++){const Nt=kt[Ht],jt=At[Nt.materialIndex];jt&&jt.visible&&E.push(A,vt,jt,K,Re.z,Nt,O)}}else At.visible&&E.push(A,vt,At,K,Re.z,null,O)}}}const xt=A.children;for(let Dt=0,vt=xt.length;Dt<vt;Dt++)dr(xt[Dt],O,K,X)}function bl(A,O,K,X){const{opaque:q,transmissive:xt,transparent:Dt}=A;T.setupLightsView(K),ve===!0&&j.setGlobalState(y.clippingPlanes,K),X&&mt.viewport(tt.copy(X)),q.length>0&&ta(q,O,K),xt.length>0&&ta(xt,O,K),Dt.length>0&&ta(Dt,O,K),mt.buffers.depth.setTest(!0),mt.buffers.depth.setMask(!0),mt.buffers.color.setMask(!0),mt.setPolygonOffset(!1)}function Tl(A,O,K,X){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[X.id]===void 0){const Nt=be.has("EXT_color_buffer_half_float")||be.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[X.id]=new cn(1,1,{generateMipmaps:!0,type:Nt?We:Tn,minFilter:Ni,samples:Math.max(4,Te.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ae.workingColorSpace})}const xt=T.state.transmissionRenderTarget[X.id],Dt=X.viewport||tt;xt.setSize(Dt.z*y.transmissionResolutionScale,Dt.w*y.transmissionResolutionScale);const vt=y.getRenderTarget(),At=y.getActiveCubeFace(),kt=y.getActiveMipmapLevel();y.setRenderTarget(xt),y.getClearColor(Y),it=y.getClearAlpha(),it<1&&y.setClearColor(16777215,.5),y.clear(),tn&&Lt.render(K);const Ht=y.toneMapping;y.toneMapping=oi;const se=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),T.setupLightsView(X),ve===!0&&j.setGlobalState(y.clippingPlanes,X),ta(A,K,X),Pt.updateMultisampleRenderTarget(xt),Pt.updateRenderTargetMipmap(xt),be.has("WEBGL_multisampled_render_to_texture")===!1){let Nt=!1;for(let jt=0,Ne=O.length;jt<Ne;jt++){const we=O[jt],{object:Se,geometry:en,material:It,group:un}=we;if(It.side===Ie&&Se.layers.test(X.layers)){const pe=It.side;It.side=vn,It.needsUpdate=!0,wl(Se,K,X,en,It,un),It.side=pe,It.needsUpdate=!0,Nt=!0}}Nt===!0&&(Pt.updateMultisampleRenderTarget(xt),Pt.updateRenderTargetMipmap(xt))}y.setRenderTarget(vt,At,kt),y.setClearColor(Y,it),se!==void 0&&(X.viewport=se),y.toneMapping=Ht}function ta(A,O,K){const X=O.isScene===!0?O.overrideMaterial:null;for(let q=0,xt=A.length;q<xt;q++){const Dt=A[q],{object:vt,geometry:At,group:kt}=Dt;let Ht=Dt.material;Ht.allowOverride===!0&&X!==null&&(Ht=X),vt.layers.test(K.layers)&&wl(vt,O,K,At,Ht,kt)}}function wl(A,O,K,X,q,xt){D!==null&&q.isNodeMaterial&&D.setObject(A,q),A.onBeforeRender(y,O,K,X,q,xt),A.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),q.onBeforeRender(y,O,K,X,A,xt),q.transparent===!0&&q.side===Ie&&q.forceSinglePass===!1?(q.side=vn,q.needsUpdate=!0,y.renderBufferDirect(K,O,X,q,A,xt),q.side=Ii,q.needsUpdate=!0,y.renderBufferDirect(K,O,X,q,A,xt),q.side=Ie):y.renderBufferDirect(K,O,X,q,A,xt),A.onAfterRender(y,O,K,X,q,xt)}function El(A){let O=0;for(const K of A)K.texture!==null&&O++;return O}function Ts(A,O,K){O.isScene!==!0&&(O=je);const X=ft.get(A),q=T.state.lights,xt=T.state.shadowsArray,Dt=q.state.version,vt=et.getParameters(A,q.state,xt,O,K,T.state.lightProbeGridArray),At=et.getProgramCacheKey(vt);let kt=X.programs;X.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?O.environment:null,X.fog=O.fog;const Ht=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;X.envMap=P.get(A.envMap||X.environment,Ht),X.envMapRotation=X.environment!==null&&A.envMap===null?O.environmentRotation:A.envMapRotation,kt===void 0&&(A.addEventListener("dispose",Kt),kt=new Map,X.programs=kt,X.programVariants=new Map);let se=kt.get(At);if(se!==void 0){if(X.currentProgram===se&&X.lightsStateVersion===Dt)return Rl(A,vt),se}else vt.uniforms=et.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,K,vt),A.onBeforeCompile(vt,y),se=et.acquireProgram(vt,At),kt.set(At,se),X.uniforms=vt.uniforms;const Nt=X.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Nt.clippingPlanes=j.uniform),Rl(A,vt),X.needsLights=su(A),X.lightsStateVersion=Dt,X.needsLights&&(Nt.ambientLightColor.value=q.state.ambient,Nt.sunLights.value=q.state.sun,Nt.sunLightShadows.value=q.state.sunShadow,Nt.directionalLights.value=q.state.directional,Nt.directionalLightShadows.value=q.state.directionalShadow,Nt.spotLights.value=q.state.spot,Nt.spotLightShadows.value=q.state.spotShadow,Nt.rectAreaLights.value=q.state.rectArea,Nt.ltc_1.value=q.state.rectAreaLTC1,Nt.ltc_2.value=q.state.rectAreaLTC2,Nt.pointLights.value=q.state.point,Nt.pointLightShadows.value=q.state.pointShadow,Nt.hemisphereLights.value=q.state.hemi,Nt.sunShadowMatrix.value=q.state.sunShadowMatrix,Nt.sunShadowCascade.value=q.state.sunShadowCascade,Nt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Nt.spotLightMatrix.value=q.state.spotLightMatrix,Nt.spotLightMap.value=q.state.spotLightMap,Nt.pointShadowMatrix.value=q.state.pointShadowMatrix),X.numLightProbeGrids=El(T.state.lightProbeGridArray),X.currentProgram=se,X.uniformsList=null,se}function eu(A,O,K,X,q){const xt=ft.get(A),Dt=xt.currentProgram.id+","+X+","+q;let vt=xt.programVariants.get(Dt);return vt===void 0?(vt=Ts(A,O,K),xt.programVariants.set(Dt,vt)):(xt.currentProgram=vt,xt.uniformsList=null,xt.outputColorSpace=X,xt.toneMapping=q),vt}function Al(A){if(A.uniformsList===null){const O=A.currentProgram.getUniforms();A.uniformsList=Ha.seqWithValue(O.seq,A.uniforms)}return A.uniformsList}function Rl(A,O){const K=ft.get(A);K.outputColorSpace=O.outputColorSpace,K.batching=O.batching,K.batchingColor=O.batchingColor,K.instancing=O.instancing,K.instancingColor=O.instancingColor,K.instancingMorph=O.instancingMorph,K.skinning=O.skinning,K.morphTargets=O.morphTargets,K.morphNormals=O.morphNormals,K.morphColors=O.morphColors,K.morphTargetsCount=O.morphTargetsCount,K.numClippingPlanes=O.numClippingPlanes,K.numIntersection=O.numClipIntersection,K.vertexAlphas=O.vertexAlphas,K.vertexTangents=O.vertexTangents,K.toneMapping=O.toneMapping}function nu(A,O,K,X,q){O.isScene!==!0&&(O=je),Pt.resetTextureUnits();const xt=O.fog,Dt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?O.environment:null,vt=V===null?y.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:ae.workingColorSpace,At=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,kt=P.get(X.envMap||Dt,At),Ht=X.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,se=!!K.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Nt=!!K.morphAttributes.position,jt=!!K.morphAttributes.normal,Ne=!!K.morphAttributes.color;let we=oi;X.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(we=y.toneMapping);const Se=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,en=Se!==void 0?Se.length:0,It=ft.get(X),un=T.state.lights;if(ve===!0&&(Ye===!0||A!==H)){const Ae=A===H&&X.id===B;j.setState(X,A,Ae)}let pe=!1,bi=!1;X.version===It.__version?It.needsLights&&It.lightsStateVersion!==un.state.version||q.isBatchedMesh&&It.batching===!1||!q.isBatchedMesh&&It.batching===!0||q.isBatchedMesh&&It.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&It.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&It.instancing===!1||!q.isInstancedMesh&&It.instancing===!0||q.isSkinnedMesh&&It.skinning===!1||!q.isSkinnedMesh&&It.skinning===!0||q.isInstancedMesh&&It.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&It.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&It.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&It.instancingMorph===!1&&q.morphTexture!==null||It.envMap!==kt||X.fog===!0&&It.fog!==xt||It.numClippingPlanes!==void 0&&(It.numClippingPlanes!==j.numPlanes||It.numIntersection!==j.numIntersection)||It.vertexAlphas!==Ht||It.vertexTangents!==se||It.morphTargets!==Nt||It.morphNormals!==jt||It.morphColors!==Ne||It.morphTargetsCount!==en||It.numLightProbeGrids!==El(T.state.lightProbeGridArray)?pe=!0:(It.outputColorSpace!==vt||It.toneMapping!==we)&&(bi=!0):(pe=!0,It.__version=X.version);let nn=It.currentProgram;(pe===!0||bi===!0)&&(nn=bi===!0?eu(X,O,q,vt,we):Ts(X,O,q),D&&X.isNodeMaterial&&D.onUpdateProgram(X,nn,It));let ea=!1,fi=!1,Ti=!1;const ce=nn.getUniforms(),Ke=It.uniforms;if(mt.useProgram(nn.program)&&(ea=!0,fi=!0,Ti=!0),X.id!==B&&(B=X.id,fi=!0),ea||H!==A){mt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),ce.setValue(z,"projectionMatrix",A.projectionMatrix),ce.setValue(z,"viewMatrix",A.matrixWorldInverse);const He=ce.map.cameraPosition;He!==void 0&&He.setValue(z,Oe.setFromMatrixPosition(A.matrixWorld)),Te.logarithmicDepthBuffer&&ce.setValue(z,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&ce.setValue(z,"isOrthographic",A.isOrthographicCamera===!0),H!==A&&(H=A,fi=!0,Ti=!0)}if(It.needsLights&&(un.state.sunShadowMap.length>0&&ce.setValue(z,"sunShadowMap",un.state.sunShadowMap,Pt),un.state.directionalShadowMap.length>0&&ce.setValue(z,"directionalShadowMap",un.state.directionalShadowMap,Pt),un.state.spotShadowMap.length>0&&ce.setValue(z,"spotShadowMap",un.state.spotShadowMap,Pt),un.state.pointShadowMap.length>0&&ce.setValue(z,"pointShadowMap",un.state.pointShadowMap,Pt)),q.isSkinnedMesh){ce.setOptional(z,q,"bindMatrix"),ce.setOptional(z,q,"bindMatrixInverse");const Ae=q.skeleton;Ae&&(Ae.boneTexture===null&&Ae.computeBoneTexture(),ce.setValue(z,"boneTexture",Ae.boneTexture,Pt))}q.isBatchedMesh&&(ce.setOptional(z,q,"batchingTexture"),ce.setValue(z,"batchingTexture",q._matricesTexture,Pt),ce.setOptional(z,q,"batchingIdTexture"),ce.setValue(z,"batchingIdTexture",q._indirectTexture,Pt),ce.setOptional(z,q,"batchingColorTexture"),q._colorsTexture!==null&&ce.setValue(z,"batchingColorTexture",q._colorsTexture,Pt));const Ln=K.morphAttributes;if((Ln.position!==void 0||Ln.normal!==void 0||Ln.color!==void 0)&&U.update(q,K,nn),(fi||It.receiveShadow!==q.receiveShadow)&&(It.receiveShadow=q.receiveShadow,ce.setValue(z,"receiveShadow",q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&O.environment!==null&&(Ke.envMapIntensity.value=O.environmentIntensity),Ke.dfgLUT!==void 0&&(Ke.dfgLUT.value=Lg()),fi){if(ce.setValue(z,"toneMappingExposure",y.toneMappingExposure),It.needsLights&&iu(Ke,Ti),xt&&X.fog===!0&&pt.refreshFogUniforms(Ke,xt),pt.refreshMaterialUniforms(Ke,X,dt,Tt,T.state.transmissionRenderTarget[A.id]),It.needsLights&&It.numLightProbeGrids>0){const Ae=b;let He=0;for(const Gn of T.state.lightProbeGridArray)Gn.texture!==null&&(Ae.textures[He]=Gn.texture,Ae.min[He]=Gn.boundingBox.min,Ae.max[He]=Gn.boundingBox.max,Ae.resolution[He]=Gn.resolution,Ae.intensity[He]=Gn.intensity,He++);for(const Gn in Ae)Ae[Gn].length=He;Ke.probesSH.value=Ae.textures,Ke.probesMin.value=Ae.min,Ke.probesMax.value=Ae.max,Ke.probesResolution.value=Ae.resolution,Ke.probesIntensity.value=Ae.intensity}Ha.upload(z,Al(It),Ke,Pt)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Ha.upload(z,Al(It),Ke,Pt),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&ce.setValue(z,"center",q.center),ce.setValue(z,"modelViewMatrix",q.modelViewMatrix),ce.setValue(z,"normalMatrix",q.normalMatrix),ce.setValue(z,"modelMatrix",q.matrixWorld),X.uniformsGroups!==void 0){const Ae=X.uniformsGroups;for(let He=0,Gn=Ae.length;He<Gn;He++){const Pl=Ae[He];yt.update(Pl,nn),yt.bind(Pl,nn)}}return nn}function iu(A,O){A.ambientLightColor.needsUpdate=O,A.sunLights.needsUpdate=O,A.sunLightShadows.needsUpdate=O,A.directionalLights.needsUpdate=O,A.directionalLightShadows.needsUpdate=O,A.pointLights.needsUpdate=O,A.pointLightShadows.needsUpdate=O,A.spotLights.needsUpdate=O,A.spotLightShadows.needsUpdate=O,A.rectAreaLights.needsUpdate=O,A.hemisphereLights.needsUpdate=O}function su(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return V},this.setRenderTargetTextures=function(A,O,K){const X=ft.get(A);X.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),ft.get(A.texture).__webglTexture=O,ft.get(A.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:K,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,O){const K=ft.get(A);K.__webglFramebuffer=O,K.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(A,O=0,K=0){V=A,G=O,k=K;let X=null,q=!1,xt=!1;if(A){const vt=ft.get(A);if(vt.__useDefaultFramebuffer!==void 0){mt.bindFramebuffer(z.FRAMEBUFFER,vt.__webglFramebuffer),tt.copy(A.viewport),nt.copy(A.scissor),ut=A.scissorTest,mt.viewport(tt),mt.scissor(nt),mt.setScissorTest(ut),B=-1;return}else if(vt.__webglFramebuffer===void 0)Pt.setupRenderTarget(A);else if(vt.__hasExternalTextures)Pt.rebindTextures(A,ft.get(A.texture).__webglTexture,ft.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const Ht=A.depthTexture;if(vt.__boundDepthTexture!==Ht){if(Ht!==null&&ft.has(Ht)&&(A.width!==Ht.image.width||A.height!==Ht.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Pt.setupDepthRenderbuffer(A)}}const At=A.texture;(At.isData3DTexture||At.isDataArrayTexture||At.isCompressedArrayTexture)&&(xt=!0);const kt=ft.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(kt[O])?X=kt[O][K]:X=kt[O],q=!0):A.samples>0&&Pt.useMultisampledRTT(A)===!1?X=ft.get(A).__webglMultisampledFramebuffer:Array.isArray(kt)?X=kt[K]:X=kt,tt.copy(A.viewport),nt.copy(A.scissor),ut=A.scissorTest}else tt.copy(Ct).multiplyScalar(dt).round(),nt.copy(ne).multiplyScalar(dt).round(),ut=Jt;if(K!==0&&(X=C),mt.bindFramebuffer(z.FRAMEBUFFER,X)&&mt.drawBuffers(A,X),mt.viewport(tt),mt.scissor(nt),mt.setScissorTest(ut),q){const vt=ft.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+O,vt.__webglTexture,K)}else if(xt){const vt=O;for(let At=0;At<A.textures.length;At++){const kt=ft.get(A.textures[At]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+At,kt.__webglTexture,K,vt)}}else if(A!==null&&K!==0){const vt=ft.get(A.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,vt.__webglTexture,K)}B=-1};function Cl(A){const O=ft.get(A);return(O.__readFormat!==A.format||O.__readType!==A.type)&&(O.__readFormat=A.format,O.__readType=A.type,O.__formatReadable=Te.textureFormatReadable(A.format),O.__typeReadable=Te.textureTypeReadable(A.type)),O}this.readRenderTargetPixels=function(A,O,K,X,q,xt,Dt,vt=0){if(!(A&&A.isWebGLRenderTarget)){he("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=ft.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Dt!==void 0&&(At=At[Dt]),Array.isArray(At)&&(At=At[0]),At){const kt=mt.getBoundFramebuffer(z.READ_FRAMEBUFFER);mt.bindFramebuffer(z.READ_FRAMEBUFFER,At);try{const Ht=A.textures[vt],se=Ht.format,Nt=Ht.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+vt);const jt=Cl(Ht);if(jt.__formatReadable===!1){he("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(jt.__typeReadable===!1){he("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=A.width-X&&K>=0&&K<=A.height-q&&z.readPixels(O,K,X,q,ht.convert(se),ht.convert(Nt),xt)}finally{mt.bindFramebuffer(z.READ_FRAMEBUFFER,kt)}}},this.readRenderTargetPixelsAsync=async function(A,O,K,X,q,xt,Dt,vt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=ft.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Dt!==void 0&&(At=At[Dt]),Array.isArray(At)&&(At=At[0]),At)if(O>=0&&O<=A.width-X&&K>=0&&K<=A.height-q){const kt=mt.getBoundFramebuffer(z.READ_FRAMEBUFFER);mt.bindFramebuffer(z.READ_FRAMEBUFFER,At);const Ht=A.textures[vt],se=Ht.format,Nt=Ht.type;A.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+vt);const jt=Cl(Ht);if(jt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(jt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ne=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Ne),z.bufferData(z.PIXEL_PACK_BUFFER,xt.byteLength,z.STREAM_READ),z.readPixels(O,K,X,q,ht.convert(se),ht.convert(Nt),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),mt.bindFramebuffer(z.READ_FRAMEBUFFER,kt);const we=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await ku(z,we,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Ne),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,xt),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(Ne),z.deleteSync(we),xt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,O=null,K=0){const X=Math.pow(2,-K),q=Math.floor(A.image.width*X),xt=Math.floor(A.image.height*X),Dt=O!==null?O.x:0,vt=O!==null?O.y:0;Pt.setTexture2D(A,0),mt.activeTexture(z.TEXTURE0),z.copyTexSubImage2D(z.TEXTURE_2D,K,0,0,Dt,vt,q,xt),mt.unbindTexture()},this.copyTextureToTexture=function(A,O,K=null,X=null,q=0,xt=0){let Dt,vt,At,kt,Ht,se,Nt,jt,Ne;const we=A.isCompressedTexture?A.mipmaps[xt]:A.image;if(K!==null)Dt=K.max.x-K.min.x,vt=K.max.y-K.min.y,At=K.isBox3?K.max.z-K.min.z:1,kt=K.min.x,Ht=K.min.y,se=K.isBox3?K.min.z:0;else{const ce=Math.pow(2,-q);Dt=Math.floor(A.width*ce),vt=Math.floor(A.height*ce),A.isDataArrayTexture?At=we.depth:A.isData3DTexture?At=Math.floor(we.depth*ce):At=1,kt=0,Ht=0,se=0}X!==null?(Nt=X.x,jt=X.y,Ne=X.z):(Nt=0,jt=0,Ne=0);const Se=ht.convert(O.format),en=ht.convert(O.type);let It;O.isData3DTexture?(Pt.setTexture3D(O,0),It=z.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Pt.setTexture2DArray(O,0),It=z.TEXTURE_2D_ARRAY):(Pt.setTexture2D(O,0),It=z.TEXTURE_2D),mt.activeTexture(z.TEXTURE0),mt.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,O.flipY),mt.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),mt.pixelStorei(z.UNPACK_ALIGNMENT,O.unpackAlignment);const un=mt.getParameter(z.UNPACK_ROW_LENGTH),pe=mt.getParameter(z.UNPACK_IMAGE_HEIGHT),bi=mt.getParameter(z.UNPACK_SKIP_PIXELS),nn=mt.getParameter(z.UNPACK_SKIP_ROWS),ea=mt.getParameter(z.UNPACK_SKIP_IMAGES);mt.pixelStorei(z.UNPACK_ROW_LENGTH,we.width),mt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,we.height),mt.pixelStorei(z.UNPACK_SKIP_PIXELS,kt),mt.pixelStorei(z.UNPACK_SKIP_ROWS,Ht),mt.pixelStorei(z.UNPACK_SKIP_IMAGES,se);const fi=A.isDataArrayTexture||A.isData3DTexture,Ti=O.isDataArrayTexture||O.isData3DTexture;if(A.isDepthTexture){const ce=ft.get(A),Ke=ft.get(O),Ln=ft.get(ce.__renderTarget),Ae=ft.get(Ke.__renderTarget);mt.bindFramebuffer(z.READ_FRAMEBUFFER,Ln.__webglFramebuffer),mt.bindFramebuffer(z.DRAW_FRAMEBUFFER,Ae.__webglFramebuffer);for(let He=0;He<At;He++)fi&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,ft.get(A).__webglTexture,q,se+He),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,ft.get(O).__webglTexture,xt,Ne+He)),z.blitFramebuffer(kt,Ht,kt+Dt,Ht+vt,Nt,jt,Nt+Dt,jt+vt,z.DEPTH_BUFFER_BIT,z.NEAREST);mt.bindFramebuffer(z.READ_FRAMEBUFFER,null),mt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(q!==0||A.isRenderTargetTexture||ft.has(A)){const ce=ft.get(A),Ke=ft.get(O);mt.bindFramebuffer(z.READ_FRAMEBUFFER,I),mt.bindFramebuffer(z.DRAW_FRAMEBUFFER,F);for(let Ln=0;Ln<At;Ln++)fi?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,ce.__webglTexture,q,se+Ln):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,ce.__webglTexture,q),Ti?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Ke.__webglTexture,xt,Ne+Ln):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Ke.__webglTexture,xt),q!==0?z.blitFramebuffer(kt,Ht,kt+Dt,Ht+vt,Nt,jt,Nt+Dt,jt+vt,z.COLOR_BUFFER_BIT,z.NEAREST):Ti?z.copyTexSubImage3D(It,xt,Nt,jt,Ne+Ln,kt,Ht,Dt,vt):z.copyTexSubImage2D(It,xt,Nt,jt,kt,Ht,Dt,vt);mt.bindFramebuffer(z.READ_FRAMEBUFFER,null),mt.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Ti?A.isDataTexture||A.isData3DTexture?z.texSubImage3D(It,xt,Nt,jt,Ne,Dt,vt,At,Se,en,we.data):O.isCompressedArrayTexture?z.compressedTexSubImage3D(It,xt,Nt,jt,Ne,we.width,we.height,At,Se,we.data):z.texSubImage3D(It,xt,Nt,jt,Ne,Dt,vt,At,Se,en,we):A.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,xt,Nt,jt,Dt,vt,Se,en,we.data):A.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,xt,Nt,jt,we.width,we.height,Se,we.data):z.texSubImage2D(z.TEXTURE_2D,xt,Nt,jt,Dt,vt,Se,en,we);mt.pixelStorei(z.UNPACK_ROW_LENGTH,un),mt.pixelStorei(z.UNPACK_IMAGE_HEIGHT,pe),mt.pixelStorei(z.UNPACK_SKIP_PIXELS,bi),mt.pixelStorei(z.UNPACK_SKIP_ROWS,nn),mt.pixelStorei(z.UNPACK_SKIP_IMAGES,ea),xt===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&z.generateMipmap(It),mt.unbindTexture()},this.initRenderTarget=function(A){ft.get(A).__webglFramebuffer===void 0&&Pt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Pt.setTextureCube(A,0):A.isData3DTexture?Pt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Pt.setTexture2DArray(A,0):Pt.setTexture2D(A,0),mt.unbindTexture()},this.resetState=function(){G=0,k=0,V=null,mt.reset(),St.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Fn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ae._getDrawingBufferColorSpace(t),e.unpackColorSpace=ae._getUnpackColorSpace()}}const pn={halfL:36,halfW:24,length:72,width:48,lineW:.13,boxDepth:9.5,boxHalfW:13,sixDepth:4.2,sixHalfW:6.6,centerR:6.4,spotDist:7.2},rn={halfW:3.05,height:2.38,depth:1.9,postR:.085},ki=[[.7,2.55,4,1.7],[-10,15,5,2.35],[-25,-12.5,4,2.1],[14,-17.4,5.8,2.7],[25.5,7.8,4.3,2.5],[-18,-20.6,5.4,1.95],[20.5,19.6,4.6,2.05],[10.5,-4.5,2.3,1.4],[-4,-8,2.5,1.55],[-29,5.5,2.6,1.7]],Qt=[{id:0,name:"AMBRE FC",short:"AMBRE",city:"Les Halles",primary:"#f5a623",primaryDark:"#b56a0a",secondary:"#131b2f",accent:"#fff0d2",numberColor:"#111a30",gk:"#d8ef38",gkSecondary:"#182012",crest:"flame",motto:"La rage de l’ouest"},{id:1,name:"MARÉE FC",short:"MARÉE",city:"Quai Nord",primary:"#17b5b2",primaryDark:"#0c6d72",secondary:"#f1ead9",accent:"#0a2633",numberColor:"#fff6e4",gk:"#ff6a45",gkSecondary:"#2a1110",crest:"wave",motto:"Le ressac ne s’arrête jamais"}],Ig={3:{order:["GK","DEF","FWD"],spots:{GK:{x:-34.2,z:0},DEF:{x:-20,z:0},FWD:{x:2,z:0}}},5:{order:["GK","DEF_L","DEF_R","MID","FWD"],spots:{GK:{x:-34.2,z:0},DEF_L:{x:-23,z:-9.5},DEF_R:{x:-23,z:9.5},MID:{x:-10,z:.5},FWD:{x:2.5,z:0}}}},Ug=[[{name:"Nolan",number:1,skin:4,hair:1,gk:!0},{name:"Malik",number:4,skin:5,hair:0},{name:"Sofiane",number:5,skin:3,hair:2},{name:"Théo",number:8,skin:1,hair:3},{name:"Yanis",number:10,skin:2,hair:4,user:!0}],[{name:"Marius",number:1,skin:1,hair:2,gk:!0},{name:"Ravel",number:3,skin:5,hair:1},{name:"Noé",number:6,skin:2,hair:0},{name:"Ilyes",number:8,skin:4,hair:3},{name:"Luca",number:11,skin:3,hair:4}]],Hs={easy:{label:"Amateur",aiSpeed:.9,reaction:.34,tackle:.5,passErr:.075,shotErr:.1,keeper:.72},normal:{label:"Pro",aiSpeed:.97,reaction:.22,tackle:.68,passErr:.05,shotErr:.07,keeper:.84},hard:{label:"Légende",aiSpeed:1.025,reaction:.13,tackle:.8,passErr:.032,shotErr:.045,keeper:.93}},ds=180,Wr={x:-1.35,z:0},Va=Math.PI*2,Z=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),Ng=i=>Z(i,0,1),lt=(i,t,e)=>i+(t-i)*e,de=(i,t,e)=>{const n=Ng((e-i)/(t-i));return n*n*(3-2*n)},En=(i,t,e,n)=>i+(t-i)*(1-Math.exp(-e*n));function Ns(i,t,e,n){let s=((t-i+Math.PI)%Va+Va)%Va-Math.PI;return i+s*(1-Math.exp(-e*n))}function zn(i=1337){let t=i>>>0;return function(){t|=0,t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function Xr(i=Math.random){let t=0,e=0;for(;t===0;)t=i();for(;e===0;)e=i();return Math.sqrt(-2*Math.log(t))*Math.cos(Va*e)}function Vh(i){const t=Math.max(0,Math.ceil(i)),e=Math.floor(t/60),n=t%60;return`${String(e).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function Wh(i,t,e,n=1){let s=0;for(let a=0;a<e.length;a++){const r=e[a],o=(i-r[0])/(r[2]*n),l=(t-r[1])/(r[3]*n),c=Math.hypot(o,l);c<1&&(s=Math.max(s,1-c))}return s}class Fg extends Tf{constructor(t){super(t),this.type=We}parse(t){const r=function(S,R){switch(S){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(R||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(R||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(R||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(R||""))}},f=function(S,R,y){R=R||1024;let D=S.pos,C=-1,I=0,F="",G=String.fromCharCode.apply(null,new Uint16Array(S.subarray(D,D+128)));for(;0>(C=G.indexOf(`
`))&&I<R&&D<S.byteLength;)F+=G,I+=G.length,D+=128,G=String.fromCharCode.apply(null,new Uint16Array(S.subarray(D,D+128)));return-1<C?(S.pos+=I+C+1,F+G.slice(0,C)):!1},u=function(S){const R=/^#\?(\S+)/,y=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,L=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,D=/^\s*FORMAT=(\S+)\s*$/,C=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,I={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0};let F,G;for((S.pos>=S.byteLength||!(F=f(S)))&&r(1,"no header found"),(G=F.match(R))||r(3,"bad initial token"),I.valid|=1,I.programtype=G[1],I.string+=F+`
`;F=f(S),F!==!1;){if(I.string+=F+`
`,F.charAt(0)==="#"){I.comments+=F+`
`;continue}if((G=F.match(y))&&(I.gamma=parseFloat(G[1])),(G=F.match(L))&&(I.exposure=parseFloat(G[1])),(G=F.match(D))&&(I.valid|=2,I.format=G[1]),(G=F.match(C))&&(I.valid|=4,I.height=parseInt(G[1],10),I.width=parseInt(G[2],10)),I.valid&2&&I.valid&4)break}return I.valid&2||r(3,"missing format specifier"),I.valid&4||r(3,"missing image size specifier"),I},p=function(S,R,y){const L=R;if(L<8||L>32767||S[0]!==2||S[1]!==2||S[2]&128)return new Uint8Array(S);L!==(S[2]<<8|S[3])&&r(3,"wrong scanline width");const D=new Uint8Array(4*R*y);D.length||r(4,"unable to allocate buffer space");let C=0,I=0;const F=4*L,G=new Uint8Array(4),k=new Uint8Array(F);let V=y;for(;V>0&&I<S.byteLength;){I+4>S.byteLength&&r(1),G[0]=S[I++],G[1]=S[I++],G[2]=S[I++],G[3]=S[I++],(G[0]!=2||G[1]!=2||(G[2]<<8|G[3])!=L)&&r(3,"bad rgbe scanline format");let B=0,H;for(;B<F&&I<S.byteLength;){H=S[I++];const nt=H>128;if(nt&&(H-=128),(H===0||B+H>F)&&r(3,"bad scanline data"),nt){const ut=S[I++];for(let Y=0;Y<H;Y++)k[B++]=ut}else k.set(S.subarray(I,I+H),B),B+=H,I+=H}const tt=L;for(let nt=0;nt<tt;nt++){let ut=0;D[C]=k[nt+ut],ut+=L,D[C+1]=k[nt+ut],ut+=L,D[C+2]=k[nt+ut],ut+=L,D[C+3]=k[nt+ut],C+=4}V--}return D},g=function(S,R,y,L){const D=S[R+3],C=Math.pow(2,D-128)/255;y[L+0]=S[R+0]*C,y[L+1]=S[R+1]*C,y[L+2]=S[R+2]*C,y[L+3]=1},x=function(S,R,y,L){const D=S[R+3],C=Math.pow(2,D-128)/255;y[L+0]=La.toHalfFloat(Math.min(S[R+0]*C,65504)),y[L+1]=La.toHalfFloat(Math.min(S[R+1]*C,65504)),y[L+2]=La.toHalfFloat(Math.min(S[R+2]*C,65504)),y[L+3]=La.toHalfFloat(1)},d=new Uint8Array(t);d.pos=0;const m=u(d),v=m.width,M=m.height,b=p(d.subarray(d.pos),v,M);let E,T,_;switch(this.type){case on:_=b.length/4;const S=new Float32Array(_*4);for(let y=0;y<_;y++)g(b,y*4,S,y*4);E=S,T=on;break;case We:_=b.length/4;const R=new Uint16Array(_*4);for(let y=0;y<_;y++)x(b,y*4,R,y*4);E=R,T=We;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:v,height:M,data:E,header:m.string,gamma:m.gamma,exposure:m.exposure,type:T,colorSpace:Oi,minFilter:Me,magFilter:Me,generateMipmaps:!1,flipY:!0}}setDataType(t){return this.type=t,this}}class Og extends Fg{constructor(t){console.warn("RGBELoader has been deprecated. Please use HDRLoader instead."),super(t)}}async function Bg(i){const t="./hdri/belfast_sunset_puresky_1k.hdr",e=new Og;let n;try{n=await e.loadAsync(t)}catch(r){console.warn("[RAFALE] HDRI indisponible, ciel procédural de secours.",r),n=Gg()}n.mapping=Di,n.colorSpace=Oi;const s=new Ks(i);s.compileEquirectangularShader();const a=s.fromEquirectangular(n);return s.dispose(),{background:zg(),environment:a.texture,sunDir:new N(.857,.388,.347).normalize(),sunLightDir:new N(.84,.38,.34).normalize()}}function kg(i){let t=i>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function zg(){const e=document.createElement("canvas");e.width=1024,e.height=512;const n=e.getContext("2d"),s=1024*.5625,a=512*.462,r=kg(90417),o=n.createLinearGradient(0,0,0,512);o.addColorStop(0,"#070d26"),o.addColorStop(.2,"#182454"),o.addColorStop(.34,"#44316d"),o.addColorStop(.43,"#86416d"),o.addColorStop(.485,"#d8674c"),o.addColorStop(.512,"#ffac57"),o.addColorStop(.542,"#c2644a"),o.addColorStop(.62,"#3d2438"),o.addColorStop(.8,"#18131f"),o.addColorStop(1,"#090a11"),n.fillStyle=o,n.fillRect(0,0,1024,512);for(let g=0;g<110;g++){const x=r()*1024,d=r()*r()*512*.27,m=.12+r()*.42,v=.5+r()*.9;n.fillStyle=`rgba(235,240,255,${m.toFixed(3)})`,n.beginPath(),n.arc(x,d,v,0,Math.PI*2),n.fill()}n.save(),n.globalCompositeOperation="lighter",n.translate(s,a+10),n.scale(1,.36);const l=420,c=n.createRadialGradient(0,0,0,0,0,l);c.addColorStop(0,"rgba(255,238,190,0.95)"),c.addColorStop(.08,"rgba(255,205,120,0.8)"),c.addColorStop(.24,"rgba(255,150,78,0.46)"),c.addColorStop(.55,"rgba(226,92,86,0.2)"),c.addColorStop(1,"rgba(120,60,120,0)"),n.fillStyle=c,n.beginPath(),n.arc(0,0,l,0,Math.PI*2),n.fill(),n.restore();const h=34;for(let g=0;g<h;g++){const x=r()*1024,d=512*(.2+Math.pow(r(),.85)*.31),m=70+r()*170,v=m*(.12+r()*.12),M=(r()-.5)*.09,b=Math.max(0,1-Math.abs(x-s)/380)*Math.max(0,1-Math.abs(d-a)/190),E=Math.min(1,.25+b*.9+r()*.2);for(const T of[-1024,0,1024]){n.save(),n.translate(x+T,d),n.rotate(M),n.scale(1,v/m);const _=n.createRadialGradient(0,0,m*.05,0,0,m),S=Math.round(70+E*180),R=Math.round(42+E*92),y=Math.round(96+E*30);_.addColorStop(0,`rgba(${S},${R},${y},${(.16+E*.26).toFixed(3)})`),_.addColorStop(.55,`rgba(${S},${R},${y},${(.07+E*.12).toFixed(3)})`),_.addColorStop(1,"rgba(60,36,84,0)"),n.fillStyle=_,n.beginPath(),n.arc(0,0,m,0,Math.PI*2),n.fill(),n.scale(1,.55);const L=n.createRadialGradient(0,m*.28,0,0,m*.28,m*.8);L.addColorStop(0,`rgba(40,26,58,${(.15+r()*.12).toFixed(3)})`),L.addColorStop(1,"rgba(40,26,58,0)"),n.fillStyle=L,n.beginPath(),n.arc(0,m*.28,m*.8,0,Math.PI*2),n.fill(),n.restore()}}n.save(),n.globalCompositeOperation="lighter";const f=n.createRadialGradient(s,a,4,s,a,120);f.addColorStop(0,"rgba(255,252,236,1)"),f.addColorStop(.16,"rgba(255,236,178,0.95)"),f.addColorStop(.34,"rgba(255,184,96,0.55)"),f.addColorStop(.68,"rgba(255,120,70,0.18)"),f.addColorStop(1,"rgba(255,90,60,0)"),n.fillStyle=f,n.beginPath(),n.arc(s,a,120,0,Math.PI*2),n.fill(),n.fillStyle="rgba(255,252,240,0.98)",n.beginPath(),n.arc(s,a,17,0,Math.PI*2),n.fill(),n.restore(),n.save(),n.globalCompositeOperation="lighter";const u=n.createLinearGradient(0,512*.46,0,512*.54);u.addColorStop(0,"rgba(255,150,90,0)"),u.addColorStop(.48,"rgba(255,190,112,0.34)"),u.addColorStop(.62,"rgba(255,135,80,0.12)"),u.addColorStop(1,"rgba(255,110,70,0)"),n.fillStyle=u,n.fillRect(0,512*.46,1024,512*.08),n.restore();const p=new Th(e);return p.mapping=Di,p.colorSpace=mn,p.wrapS=ms,p.minFilter=Me,p.magFilter=Me,p.generateMipmaps=!1,p.needsUpdate=!0,p}function Gg(){const e=new Float32Array(524288);for(let s=0;s<256;s++){const a=1-s/256;for(let r=0;r<512;r++){const o=r/512,l=Math.exp(-Math.abs(a-.5)*14),c=Math.exp(-((o-.604)**2*140+(a-.512)**2*900)),h=(s*512+r)*4;e[h]=.16+.65*l+5*c,e[h+1]=.2+.38*l+3.7*c,e[h+2]=.36+.2*l+2*c,e[h+3]=1}}const n=new _s(e,512,256,An,on);return n.mapping=Di,n.colorSpace=Oi,n.needsUpdate=!0,n}function Cn(i,t,e=1){let n=Math.imul(i|0,374761393)+Math.imul(t|0,668265263)+Math.imul(e|0,362437);return n=Math.imul(n^n>>>13,1274126177),n^=n>>>16,(n>>>0)/4294967295}function hr(i,t,e=0,n=0,s=1){const a=Math.floor(i),r=Math.floor(t),o=i-a,l=t-r,c=o*o*(3-2*o),h=l*l*(3-2*l);let f=a,u=a+1,p=r,g=r+1;e>0&&(f=(f%e+e)%e,u=(u%e+e)%e),n>0&&(p=(p%n+n)%n,g=(g%n+n)%n);const x=Cn(f,p,s),d=Cn(u,p,s),m=Cn(f,g,s),v=Cn(u,g,s);return lt(lt(x,d,c),lt(m,v,c),h)}function _i(i,t,e=4,n=1,s=.5,a=2){let r=.5,o=0,l=0,c=i,h=t;for(let f=0;f<e;f++)o+=hr(c,h,0,0,n+f*17)*r,l+=r,r*=s,c*=a,h*=a;return o/l}function Fe(i,t,e,n,s=4,a=1,r=.5){let o=.5,l=0,c=0,h=e,f=n;for(let u=0;u<s;u++)l+=hr(i*h,t*f,h,f,a+u*19)*o,c+=o,o*=r,h*=2,f*=2;return l/c}function re(i,t){const e=document.createElement("canvas");return e.width=i,e.height=t,e}function me(i,t={}){const{srgb:e=!0,repeat:n=null,wrap:s=!0,anisotropy:a=8}=t,r=new Th(i);return r.colorSpace=e?mn:si,r.wrapS=r.wrapT=s?ms:xn,n&&r.repeat.set(n[0],n[1]),r.anisotropy=a,r.needsUpdate=!0,r}function Js(i,t,e,n=2,s=!0){const a=new Uint8ClampedArray(t*e*4),r=(o,l)=>(s?(o=(o%t+t)%t,l=(l%e+e)%e):(o=Math.min(t-1,Math.max(0,o)),l=Math.min(e-1,Math.max(0,l))),i[l*t+o]);for(let o=0;o<e;o++)for(let l=0;l<t;l++){const c=(r(l+1,o)-r(l-1,o))*n,h=(r(l,o+1)-r(l,o-1))*n;let f=-c,u=h,p=1;const g=1/Math.hypot(f,u,p);f*=g,u*=g,p*=g;const x=(o*t+l)*4;a[x]=(f*.5+.5)*255,a[x+1]=(u*.5+.5)*255,a[x+2]=(p*.5+.5)*255,a[x+3]=255}return new Uint8ClampedArray(a)}function ml(i,t,e=!1){const n=i.getContext("2d",{willReadFrequently:!0}),s=i.width,a=i.height,r=n.getImageData(0,0,s,a).data,o=new Float32Array(s*a);for(let h=0;h<s*a;h++)o[h]=r[h*4]/255;const l=Js(o,s,a,t,!0),c=re(s,a);return c.getContext("2d").putImageData(new ImageData(l,s,a),0,0),me(c,{srgb:e,wrap:!0})}function Hg(){const e=re(1024,1024),n=e.getContext("2d"),s=n.createImageData(1024,1024),a=re(1024,1024),r=a.getContext("2d"),o=r.createImageData(1024,1024),l=s.data,c=o.data,{halfL:h,halfW:f}=pn;for(let g=0;g<1024;g++){const d=(g/1023-.5)*2*f;for(let m=0;m<1024;m++){const M=(m/1023-.5)*2*h,b=(g*1024+m)*4,E=_i(M*.05+3.1,d*.05-2.4,4,11),T=_i(M*.24-7,d*.24+9,3,37),_=_i(M*1.25+2,d*1.25-6,2,71),S=_i(M*4.6,d*4.6,2,113),R=Cn(m,g,9),y=.5+.5*Math.sin((M+h)/8*Math.PI*2+.4),L=.91+.15*y;let D=Z(E*.58+T*.3+_*.12,0,1),C=lt(24,81,D),I=lt(57,127,D),F=lt(29,47,D);C*=L,I*=L,F*=L;const G=(R-.5)*26+(S-.5)*24;C+=G*.85,I+=G,F+=G*.55;const k=_i(M*.075+31,d*.075+13,3,211),V=_i(M*.26-8,d*.26+4,2,223);let B=de(.5,.72,k)*.72+de(.6,.82,V)*.24;const H=_i(M*.045-13,d*.045+22,3,307),tt=Math.exp(-((M-17)**2+(d-11)**2)/150),nt=Math.exp(-((M+23)**2+(d+16)**2)/190);let ut=de(.55,.78,H)*.55+(tt+nt)*.55;ut=Z(ut*(.65+.6*V),0,.92),B=Z(B,0,.9),C=lt(C,143,B*.6),I=lt(I,126,B*.55),F=lt(F,61,B*.6),C=lt(C,124,ut*.5),I=lt(I,98,ut*.55),F=lt(F,56,ut*.5);const Y=Math.hypot((M+34.2)/10.2,d/7.2),it=Math.hypot((M-34.2)/10.2,d/7.2),ct=de(1.04,.22,Math.min(Y,it)+(T-.5)*.36),Tt=de(1.02,.12,Math.hypot(M/4.8,d/3.8)+(T-.5)*.34),dt=Math.max(de(.95,.08,Math.hypot((M+28.8)/1.9,d/1.9)),de(.95,.08,Math.hypot((M-28.8)/1.9,d/1.9))),Ot=de(2.4,.1,f-Math.abs(d))*(.28+.34*E),le=de(.62,.8,_i(M*.13+40,Math.abs(d)*.55+2,3,409))*.4;let Ct=Z(Math.max(ct*.88,Tt*.62,dt*.66)+Ot*.5+le+(T-.55)*.32*ct,0,.96);const ne=lt(101,70,_),Jt=lt(80,57,_),Gt=lt(50,38,_);if(C=lt(C,ne,Ct*.88),I=lt(I,Jt,Ct*.88),F=lt(F,Gt,Ct*.88),Ct>.25){const Oe=(R-.5)*34*Ct;C+=Oe,I+=Oe,F+=Oe*.8}let oe=0;for(let Oe=0;Oe<ki.length;Oe++){const Re=ki[Oe],je=Math.hypot((M-Re[0])/Re[2],(d-Re[1])/Re[3]);oe=Math.max(oe,de(1.32,.72,je+(T-.5)*.14))}oe*=.92;const ve=1-.1*(1-S);C=(C*(1-.42*oe)+4*oe)*ve,I=(I*(1-.37*oe)+8*oe)*ve,F=(F*(1-.3*oe)+12*oe)*ve,l[b]=Z(C,0,255),l[b+1]=Z(I,0,255),l[b+2]=Z(F,0,255),l[b+3]=255;let Ye=.86-.06*y+.08*_-.05*T+(R-.5)*.07+Ct*.03;Ye=lt(Ye,.16,oe);const ge=Z(Ye,.12,.98)*255;c[b]=ge,c[b+1]=ge,c[b+2]=ge,c[b+3]=255}}n.putImageData(s,0,0),r.putImageData(o,0,0);const u=me(e,{srgb:!0,wrap:!1}),p=me(a,{srgb:!1,wrap:!1});return u.wrapS=u.wrapT=xn,p.wrapS=p.wrapT=xn,{map:u,roughnessMap:p}}function Vg(i=512){const t=new Float32Array(i*i);for(let s=0;s<i;s++){const a=s/i;for(let r=0;r<i;r++){const o=r/i,l=Fe(o,a,18,18,4,501),c=Fe(o,a,168,22,3,517),h=Fe(o,a,72,72,2,529);t[s*i+r]=l*.46+c*.38+h*.16}}const e=Js(t,i,i,5.2,!0),n=re(i,i);return n.getContext("2d").putImageData(new ImageData(e,i,i),0,0),me(n,{srgb:!1,wrap:!0})}function Wg(i=1024){const t=re(i,i),e=t.getContext("2d"),n=e.createImageData(i,i),s=re(i,i),a=s.getContext("2d"),r=a.createImageData(i,i),o=re(i,i),l=o.getContext("2d"),c=l.createImageData(i,i),h=n.data,f=r.data,u=c.data;for(let m=0;m<i;m++){const v=m/i;for(let M=0;M<i;M++){const b=M/i,E=(m*i+M)*4,T=Fe(b,v,4,4,4,701),_=Fe(b,v,18,18,3,719),S=Fe(b,v,96,96,2,733),R=b+(T-.5)*.09,y=Fe(R,v,26,2,4,743),L=Fe(R+.13,v,52,3,3,757),D=Cn(M,m,83),C=Cn(M*3+1,m*3+7,91);let I=Z(T*.48+_*.34+S*.18,0,1),F=lt(96,148,I),G=lt(95,145,I),k=lt(91,137,I);F+=(T-.5)*12,G+=(_-.5)*5;const V=de(.5,.74,y)*.52+de(.56,.8,L)*.25;F=lt(F,65,V*.75),G=lt(G,68,V*.75),k=lt(k,67,V*.72);const B=de(.53,.7,T)*.4;F=lt(F,70,B),G=lt(G,76,B),k=lt(k,80,B);const H=de(.58,.8,_*.55+S*.45)*.35;F=lt(F,58,H),G=lt(G,70,H),k=lt(k,52,H),D>.94?(F+=24,G+=23,k+=20):C>.955&&(F-=30,G-=30,k-=28),F+=(D-.5)*13,G+=(D-.5)*13,k+=(D-.5)*13,h[E]=Z(F,0,255),h[E+1]=Z(G,0,255),h[E+2]=Z(k,0,255),h[E+3]=255;let tt=.9+(S-.5)*.12-V*.18-B*.38-H*.06;f[E]=f[E+1]=f[E+2]=Z(tt,.3,.99)*255,f[E+3]=255;let nt=.5+(_-.5)*.26+(S-.5)*.34+(D-.5)*.22;C>.955&&(nt-=.28),D>.94&&(nt+=.12),nt-=V*.05,u[E]=u[E+1]=u[E+2]=Z(nt,0,1)*255,u[E+3]=255}}e.putImageData(n,0,0),a.putImageData(r,0,0),l.putImageData(c,0,0);const p=zn(4471);e.lineCap="round",l.lineCap="round";for(let m=0;m<2;m++){const v=m===0?0:i/2;e.strokeStyle="rgba(24,25,27,0.55)",e.lineWidth=4,e.beginPath(),e.moveTo(0,v+2),e.lineTo(i,v+2),e.stroke(),e.strokeStyle="rgba(225,220,210,0.18)",e.lineWidth=2,e.beginPath(),e.moveTo(0,v+6),e.lineTo(i,v+6),e.stroke(),l.strokeStyle="rgba(0,0,0,0.85)",l.lineWidth=6,l.beginPath(),l.moveTo(0,v+2),l.lineTo(i,v+2),l.stroke()}for(let m=0;m<4;m++)for(let v=0;v<2;v++){const M=v*(i/2)+i/4+(p()-.5)*20,b=m*(i/4)+i/8+(p()-.5)*14;e.fillStyle="rgba(30,30,32,0.55)",e.beginPath(),e.arc(M,b,6,0,Math.PI*2),e.fill(),l.fillStyle="rgba(0,0,0,0.9)",l.beginPath(),l.arc(M,b,7,0,Math.PI*2),l.fill();const E=e.createRadialGradient(M,b,2,M,b+42,12);E.addColorStop(0,"rgba(55,45,38,0.32)"),E.addColorStop(1,"rgba(55,45,38,0)"),e.fillStyle=E,e.fillRect(M-14,b,28,62)}for(let m=0;m<16;m++){let v=p()*i,M=p()*i;const b=40+p()*190,E=p()*Math.PI*2,T=[[v,M]];for(let S=0;S<b;S+=9+p()*9)v+=Math.cos(E)*11+(p()-.5)*14,M+=Math.sin(E)*11+(p()-.5)*14,T.push([v,M]);const _=(S,R,y,L=0)=>{S.strokeStyle=R,S.lineWidth=y,S.beginPath(),T.forEach((D,C)=>C===0?S.moveTo(D[0],D[1]+L):S.lineTo(D[0],D[1]+L)),S.stroke()};if(_(e,"rgba(218,212,198,0.16)",1.2,1.6),_(e,"rgba(28,29,31,0.62)",1.8+p()*1.6),_(l,"rgba(0,0,0,0.85)",3.5),p()>.45){const S=T[Math.floor(T.length*(.3+p()*.4))];e.strokeStyle="rgba(32,33,34,0.48)",e.lineWidth=1.2,e.beginPath(),e.moveTo(S[0],S[1]),e.lineTo(S[0]+(p()-.5)*90,S[1]+(p()-.5)*90),e.stroke()}}const g=me(t,{srgb:!0}),x=me(s,{srgb:!1}),d=ml(o,3.6,!1);return{map:g,roughnessMap:x,normalMap:d}}function Xg(i=512){const t=re(i,i),e=t.getContext("2d"),n=e.createImageData(i,i),s=re(i,i),a=s.getContext("2d"),r=a.createImageData(i,i),o=re(i,i),l=o.getContext("2d"),c=l.createImageData(i,i),h=n.data,f=r.data,u=c.data;for(let d=0;d<i;d++){const m=d/i;for(let v=0;v<i;v++){const M=v/i,b=(d*i+v)*4,E=Fe(M,m,5,5,4,811),T=Fe(M,m,22,22,3,823),_=Fe(M,m,110,110,2,839),S=Cn(v,d,57),R=Cn(v*5+3,d*5+1,61);let y=lt(28,55,E*.5+T*.3+_*.2),L=lt(32,58,E*.5+T*.3+_*.2),D=lt(39,66,E*.5+T*.3+_*.2);const C=de(.48,.66,Fe(M+.2,m,6,3,3,853));y=lt(y,21,C*.72),L=lt(L,26,C*.72),D=lt(D,34,C*.72),R>.93&&(y+=24,L+=24,D+=25);const I=(S-.5)*18;h[b]=Z(y+I,0,255),h[b+1]=Z(L+I,0,255),h[b+2]=Z(D+I,0,255),h[b+3]=255;let F=lt(.74-(_-.5)*.16,.12,C);F=Z(F+(S-.5)*.08,.06,.95),f[b]=f[b+1]=f[b+2]=F*255,f[b+3]=255;const G=Z(.5+(_-.5)*.35+(S-.5)*.35-C*.15+(R>.93?.22:0),0,1);u[b]=u[b+1]=u[b+2]=G*255,u[b+3]=255}}e.putImageData(n,0,0),a.putImageData(r,0,0),l.putImageData(c,0,0);const p=me(t,{srgb:!0}),g=me(s,{srgb:!1}),x=ml(o,2.2,!1);return{map:p,roughnessMap:g,normalMap:x}}function qg(i=512){const t=re(i,i),e=t.getContext("2d"),n=e.createImageData(i,i),s=re(i,i),a=s.getContext("2d"),r=a.createImageData(i,i),o=re(i,i),l=o.getContext("2d"),c=l.createImageData(i,i),h=n.data,f=r.data,u=c.data;for(let p=0;p<i;p++){const g=p/i;for(let x=0;x<i;x++){const d=x/i,m=(p*i+x)*4,v=Fe(d,g,4,4,4,907),M=Fe(d+.08*(v-.5),g,14,14,4,919),b=Fe(d,g,70,70,3,929),E=Cn(x,p,97),T=v*.55+M*.35+b*.1,_=de(.43,.6,T),S=de(.58,.75,T);let R=lt(42,61,M),y=lt(53,71,M),L=lt(58,76,M),D=lt(120,188,M),C=lt(55,96,M*.9+b*.1),I=lt(23,39,M);D=lt(D,68,S*.55),C=lt(C,35,S*.55),I=lt(I,22,S*.55);const F=lt(R,D,_),G=lt(y,C,_),k=lt(L,I,_),V=(E-.5)*14;h[m]=Z(F+V,0,255),h[m+1]=Z(G+V,0,255),h[m+2]=Z(k+V,0,255),h[m+3]=255;const B=Z(lt(.36+(b-.5)*.2,.9,_)+(E-.5)*.05,.18,.99);f[m]=f[m+1]=f[m+2]=B*255,f[m+3]=255;const H=Z(.5+(1-_)*.08*(M-.5)+_*((b-.5)*.38+(S-.5)*.3)+(E-.5)*.14,0,1);u[m]=u[m+1]=u[m+2]=H*255,u[m+3]=255}}return e.putImageData(n,0,0),a.putImageData(r,0,0),l.putImageData(c,0,0),{map:me(t,{srgb:!0}),roughnessMap:me(s,{srgb:!1}),normalMap:ml(o,3.2,!1)}}function Yg(i=512){const t=re(i,i),e=t.getContext("2d");e.fillStyle="rgb(236, 228, 208)",e.fillRect(0,0,i,i);const n=zn(1187),s=e.createImageData(i,i),a=s.data,r=e.getImageData(0,0,i,i).data;for(let x=0;x<i;x++){const d=x/i;for(let m=0;m<i;m++){const v=m/i,M=(x*i+m)*4,b=Fe(v,d,12,12,4,1201),E=Fe(v,d,70,70,2,1213);a[M]=Z(r[M]*(.8+b*.22)+(E-.5)*14,0,255),a[M+1]=Z(r[M+1]*(.78+b*.22)+(E-.5)*14,0,255),a[M+2]=Z(r[M+2]*(.72+b*.24)+(E-.5)*12,0,255),a[M+3]=255}}e.putImageData(s,0,0),e.globalCompositeOperation="destination-out";for(let x=0;x<90;x++){const d=n()*i,m=n()*i,v=2+n()*n()*26;e.fillStyle=`rgba(0,0,0,${.55+n()*.45})`,e.beginPath();const M=5+Math.floor(n()*5);for(let b=0;b<M;b++){const E=b/M*Math.PI*2,T=v*(.55+n()*.65),_=d+Math.cos(E)*T*1.45,S=m+Math.sin(E)*T*.72;b===0?e.moveTo(_,S):e.lineTo(_,S)}e.closePath(),e.fill()}for(let x=0;x<8;x++){e.beginPath();let d=n()*i,m=n()*i;e.moveTo(d,m);for(let v=0;v<20;v++)d+=(n()-.5)*28+8,m+=(n()-.5)*18,e.lineTo(d,m);e.strokeStyle=`rgba(0,0,0,${.7+n()*.25})`,e.lineWidth=1.5+n()*3.4,e.stroke()}for(let x=0;x<70;x++){e.strokeStyle=`rgba(0,0,0,${.25+n()*.5})`,e.lineWidth=1+n()*3,e.beginPath();const d=n()*i,m=n()*i;e.moveTo(d,m),e.lineTo(d+(n()-.5)*60,m+(n()-.5)*16),e.stroke()}e.globalCompositeOperation="source-over";const o=me(t,{srgb:!0}),l=e.getImageData(0,0,i,i).data,c=new Float32Array(i*i),h=re(i,i),f=h.getContext("2d"),u=f.createImageData(i,i);for(let x=0;x<i*i;x++){const d=l[x*4+3]/255,m=hr(x%i*.11,Math.floor(x/i)*.11,0,0,1277);c[x]=d*(.68+m*.28);const v=lt(.9,.62+m*.2,d)*255;u.data[x*4]=u.data[x*4+1]=u.data[x*4+2]=v,u.data[x*4+3]=255}f.putImageData(u,0,0);const p=Js(c,i,i,3,!0),g=re(i,i);return g.getContext("2d").putImageData(new ImageData(p,i,i),0,0),{map:o,roughnessMap:me(h,{srgb:!1}),normalMap:me(g,{srgb:!1})}}function Kg(){const e=re(1024,512),n=e.getContext("2d");n.fillStyle="rgb(238, 234, 222)",n.fillRect(0,0,1024,512),n.fillStyle="#13233a";const s=R=>{if(n.beginPath(),R){n.moveTo(0,0),n.lineTo(1024,0),n.lineTo(1024,58);for(let y=1024;y>=0;y-=64)n.quadraticCurveTo(y-32,88,y-64,58);n.closePath()}else{n.moveTo(0,512),n.lineTo(1024,512),n.lineTo(1024,454);for(let y=1024;y>=0;y-=64)n.quadraticCurveTo(y-32,424,y-64,454);n.closePath()}n.fill()};s(!0),s(!1);for(let R=-1;R<9;R++){const y=R*128+28;n.fillStyle="#e9a020",n.beginPath(),n.moveTo(y+22,128),n.lineTo(y+88,256),n.lineTo(y+22,384),n.lineTo(y+46,384),n.lineTo(y+112,256),n.lineTo(y+46,128),n.closePath(),n.fill(),n.fillStyle="#13243d",n.beginPath(),n.moveTo(y,128),n.lineTo(y+64,256),n.lineTo(y,384),n.lineTo(y+22,384),n.lineTo(y+86,256),n.lineTo(y+22,128),n.closePath(),n.fill(),n.strokeStyle="#1ba6a4",n.lineWidth=5,n.beginPath(),n.moveTo(y+34,162),n.lineTo(y+81,256),n.lineTo(y+34,350),n.stroke(),n.fillStyle="#e9a020",n.beginPath(),n.moveTo(y+104,256),n.lineTo(y+117,236),n.lineTo(y+130,256),n.lineTo(y+117,276),n.closePath(),n.fill()}const a=R=>{n.fillStyle="#12233b",n.beginPath(),n.moveTo(0,R);for(let y=0;y<=1024;y+=32)n.lineTo(y,R+Math.sin(y/1024*Math.PI*2*8)*7);for(let y=1024;y>=0;y-=32)n.lineTo(y,R+18+Math.sin(y/1024*Math.PI*2*8+.6)*7);n.closePath(),n.fill()};a(88),a(408),n.strokeStyle="rgba(18, 20, 24, 0.82)",n.lineWidth=5;for(let R=0;R<8;R++){const y=R*128+92;n.beginPath(),n.moveTo(y,106),n.quadraticCurveTo(y+12,256,y,406),n.stroke()}n.lineWidth=4;for(const R of[106,406]){n.beginPath();for(let y=0;y<=1024;y+=16){const L=R+Math.sin(y/1024*Math.PI*2*8)*6;y===0?n.moveTo(y,L):n.lineTo(y,L)}n.stroke()}n.strokeStyle="rgba(245, 235, 206, 0.75)",n.lineWidth=2,n.setLineDash([4,7]);for(let R=0;R<8;R++){const y=R*128+85;n.beginPath(),n.moveTo(y,112),n.quadraticCurveTo(y+12,256,y,400),n.stroke()}n.setLineDash([]),n.fillStyle="rgba(19, 36, 61, 0.9)";for(let R=0;R<4;R++){const y=R*256+172;for(const L of[52,460])n.beginPath(),n.moveTo(y,L-13),n.lineTo(y+17,L),n.lineTo(y,L+13),n.lineTo(y-17,L),n.closePath(),n.fill()}const o=re(1024,512).getContext("2d");o.fillStyle="#a8a8a8",o.fillRect(0,0,1024,512),o.strokeStyle="#303030",o.lineWidth=9;for(let R=0;R<8;R++){const y=R*128+92;o.beginPath(),o.moveTo(y,106),o.quadraticCurveTo(y+12,256,y,406),o.stroke()}for(const R of[106,406]){o.beginPath();for(let y=0;y<=1024;y+=16){const L=R+Math.sin(y/1024*Math.PI*2*8)*6;y===0?o.moveTo(y,L):o.lineTo(y,L)}o.lineWidth=7,o.stroke()}o.fillStyle="#e8e8e8";for(let R=0;R<8;R++)for(let y=122;y<400;y+=11){const L=R*128+86+12*Math.sin((y-106)/300*Math.PI);o.beginPath(),o.arc(L,y,2.1,0,Math.PI*2),o.fill()}const l=n,c=l.getImageData(0,0,1024,512),h=c.data,p=o.getImageData(0,0,1024,512).data,g=re(1024,512),x=g.getContext("2d"),d=x.createImageData(1024,512),m=d.data,v=re(1024,512),M=v.getContext("2d"),b=M.createImageData(1024,512),E=b.data,T=new Float32Array(1024*512);for(let R=0;R<512;R++){const y=R/512;for(let L=0;L<1024;L++){const D=L/1024,C=(R*1024+L)*4,I=p[C]/255,F=Z(1-I,0,1),G=Fe(D,y,90,46,3,1301),k=hr(D*180,y*90,180,90,1311),V=Fe(D,y,6,3,3,1327),B=Cn(L,R,1331),H=de(.52,.8,V*.6+G*.4),tt=.84+G*.16+(k-.5)*.08;h[C]=Z(h[C]*tt*(1-F*.48)*(1-H*.13)+B*6,0,255),h[C+1]=Z(h[C+1]*tt*(1-F*.48)*(1-H*.12)+B*6,0,255),h[C+2]=Z(h[C+2]*tt*(1-F*.46)*(1-H*.16)+B*5,0,255),h[C+3]=255;let nt=.52+(G-.5)*.26+(k-.5)*.32-F*.38;T[R*1024+L]=Z(nt,0,1);const ut=de(.52,.78,Fe(D,y,5,3,3,1347));let Y=.46+(G-.5)*.16-ut*.18+F*.4+H*.08;Y=Z(Y,.16,.95)*255,m[C]=m[C+1]=m[C+2]=Y,m[C+3]=255;const it=Z(1-F*.55-H*.1,.3,1)*255;E[C]=E[C+1]=E[C+2]=it,E[C+3]=255,h[C]*=.94+.06*it/255,h[C+1]*=.94+.06*it/255,h[C+2]*=.94+.06*it/255}}l.putImageData(c,0,0),x.putImageData(d,0,0),M.putImageData(b,0,0);const _=Js(T,1024,512,7.5,!0),S=re(1024,512);return S.getContext("2d").putImageData(new ImageData(_,1024,512),0,0),{map:me(e,{srgb:!0}),roughnessMap:me(g,{srgb:!1}),aoMap:me(v,{srgb:!1}),normalMap:me(S,{srgb:!1})}}function os(i="home",t="#f5a623",e="#131b2f",n="#fff0d2"){const a=re(512,512),r=a.getContext("2d"),o=r.createImageData(512,512),l=o.data,c=re(512,512),h=c.getContext("2d"),f=h.createImageData(512,512),u=f.data,p=new Float32Array(512*512),x=re(512,512).getContext("2d"),d=x.createImageData(512,512),m=d.data,v=new Mt(t),M=new Mt(e),b=new Mt(n),E=[v.r*255,v.g*255,v.b*255],T=[M.r*255,M.g*255,M.b*255],_=[b.r*255,b.g*255,b.b*255];for(let y=0;y<512;y++){const L=y/512;for(let D=0;D<512;D++){const C=D/512,I=(y*512+D)*4,F=Math.sin(D/6*Math.PI),G=Math.sin(y/6*Math.PI),k=.5+.25*F*G+.25*(G*.5+.5),V=(D%12+12)%12,B=(y%12+12)%12,H=V>=5&&V<=6&&B>=5&&B<=6?1:0,tt=Fe(C,L,96,30,2,1409+i.length*7),nt=Fe(C,L,5,5,3,1423),ut=Cn(D,y,1433);let Y,it,ct,Tt=0;if(i==="home"){Tt=(y%128<40?1:0)*.34,Y=lt(E[0],_[0],Tt*.3),it=lt(E[1],_[1],Tt*.3),ct=lt(E[2],_[2],Tt*.3);const Gt=(D+y*.35)%64<3?.22:0;Y=lt(Y,T[0],Gt),it=lt(it,T[1],Gt),ct=lt(ct,T[2],Gt)}else if(i==="away"){const Jt=y%128,Gt=Jt>60&&Jt<74?1:0,oe=Jt>102&&Jt<107?.55:0;Y=lt(E[0],_[0],Gt*.86),it=lt(E[1],_[1],Gt*.86),ct=lt(E[2],_[2],Gt*.86),Y=lt(Y,T[0],oe),it=lt(it,T[1],oe),ct=lt(ct,T[2],oe)}else{Y=E[0],it=E[1],ct=E[2];const Jt=y%96<10?.16:0;Y=lt(Y,T[0],Jt),it=lt(it,T[1],Jt),ct=lt(ct,T[2],Jt)}const dt=.78+k*.2+(nt-.5)*.16-H*.18+(tt-.5)*.07,Ot=.94+.06*Math.sin((C*2.2+L*1.35)*Math.PI*2+nt*2),le=dt*Ot;l[I]=Z(Y*le+(ut-.5)*5,0,255),l[I+1]=Z(it*le+(ut-.5)*5,0,255),l[I+2]=Z(ct*le+(ut-.5)*5,0,255),l[I+3]=255;const Ct=Z(.82+(1-k)*.1+(tt-.5)*.12+H*.1-Tt*.05,.55,.98);u[I]=u[I+1]=u[I+2]=Ct*255,u[I+3]=255;let ne=.35+k*.24+(F*.5+.5)*.06+(G*.5+.5)*.06+(tt-.5)*.18-H*.34;p[y*512+D]=Z(ne,0,1),m[I]=m[I+1]=m[I+2]=Z(ne,0,1)*255,m[I+3]=255}}r.putImageData(o,0,0),h.putImageData(f,0,0),x.putImageData(d,0,0);const S=Js(p,512,512,2.6,!0),R=re(512,512);return R.getContext("2d").putImageData(new ImageData(S,512,512),0,0),{map:me(a,{srgb:!0}),roughnessMap:me(c,{srgb:!1}),normalMap:me(R,{srgb:!1})}}function $g(){const t=re(256,256),e=t.getContext("2d");e.clearRect(0,0,256,256),e.lineCap="round";const n=64;for(let s=0;s<4;s++){const a=s*n+n/2;e.strokeStyle="rgba(54, 52, 48, 0.9)",e.lineWidth=7,e.beginPath(),e.moveTo(a,0),e.lineTo(a,256),e.moveTo(0,a),e.lineTo(256,a),e.stroke(),e.strokeStyle="rgba(214, 208, 188, 1)",e.lineWidth=3.6,e.beginPath(),e.moveTo(a,0),e.lineTo(a,256),e.moveTo(0,a),e.lineTo(256,a),e.stroke(),e.strokeStyle="rgba(250, 242, 219, 0.8)",e.lineWidth=1.2,e.beginPath(),e.moveTo(a-.8,0),e.lineTo(a-.8,256),e.moveTo(0,a-.8),e.lineTo(256,a-.8),e.stroke()}for(let s=0;s<4;s++)for(let a=0;a<4;a++){const r=a*n+n/2,o=s*n+n/2;e.fillStyle="rgba(78, 72, 60, 0.95)",e.beginPath(),e.arc(r+1,o+1,6,0,Math.PI*2),e.fill(),e.fillStyle="rgba(218, 210, 188, 1)",e.beginPath(),e.arc(r,o,4,0,Math.PI*2),e.fill()}return me(t,{srgb:!0})}function Fs({bg:i="#0d1a2b",fg:t="#fff0d2",accent:e="#f5a623",label:n="RAFALE 360",sub:s="FOOTBALL DU SOIR",align:a="left"}){const l=re(768,160),c=l.getContext("2d"),h=c.createLinearGradient(0,0,768,160);h.addColorStop(0,i),h.addColorStop(1,"#060c15"),c.fillStyle=h,c.fillRect(0,0,768,160),c.save(),c.globalAlpha=.95,c.fillStyle=e,a==="left"?(c.beginPath(),c.moveTo(0,0),c.lineTo(150,0),c.lineTo(104,160),c.lineTo(0,160),c.closePath(),c.fill()):(c.beginPath(),c.moveTo(768,0),c.lineTo(618,0),c.lineTo(664,160),c.lineTo(768,160),c.closePath(),c.fill()),c.restore(),c.save(),c.globalAlpha=.12,c.fillStyle=t;for(let g=0;g<9;g++)c.fillRect(200+g*56,0,16,160);c.restore(),c.textBaseline="middle",c.fillStyle=t,c.font='400 92px "Bebas Neue", "Arial Narrow", sans-serif',c.textAlign=a==="left"?"left":"right";const f=a==="left"?180:588;c.fillText(n,f,160/2+4),c.font='700 21px "Barlow Condensed", sans-serif',c.fillStyle=e,c.textAlign=a==="left"?"right":"left",c.fillText(s,a==="left"?744:24,160/2+2);const u=zn(n.length*97+13);for(let g=0;g<70;g++)c.fillStyle=`rgba(0,0,0,${u()*.13})`,c.fillRect(u()*768,u()*160,20+u()*90,2+u()*12);const p=c.createLinearGradient(0,0,0,160);return p.addColorStop(0,"rgba(255,255,255,0.08)"),p.addColorStop(.5,"rgba(255,255,255,0)"),p.addColorStop(1,"rgba(0,0,0,0.35)"),c.fillStyle=p,c.fillRect(0,0,768,160),c.strokeStyle="rgba(255,255,255,0.1)",c.lineWidth=4,c.strokeRect(2,2,764,156),me(l,{srgb:!0,wrap:!1})}function Zg(i="YANIS",t=10,e="#111a30",n=!1){const r=re(512,640),o=r.getContext("2d");return o.clearRect(0,0,512,640),o.textAlign="center",o.fillStyle=e,o.font='700 92px "Barlow Condensed", "Arial Narrow", sans-serif',o.fillText(i.toUpperCase(),512/2,132),o.font='400 372px "Bebas Neue", "Arial Narrow", Impact, sans-serif',o.fillText(String(t),512/2,478),o.font='700 30px "Barlow Condensed", sans-serif',o.globalAlpha=.78,o.fillText(n?"GARDIEN":"RAFALE 360",512/2,590),me(r,{srgb:!0,wrap:!1})}function Jg(i){const e=re(256,256),n=e.getContext("2d");if(n.clearRect(0,0,256,256),n.beginPath(),n.moveTo(30,24),n.lineTo(226,24),n.lineTo(226,150),n.quadraticCurveTo(218,214,128,242),n.quadraticCurveTo(38,214,30,150),n.closePath(),n.fillStyle=i.secondary,n.fill(),n.lineWidth=12,n.strokeStyle=i.primary,n.stroke(),i.crest==="flame"){n.save(),n.clip(),n.fillStyle=i.primary;for(let s=0;s<4;s++)n.fillRect(30,42+s*48,200,18);n.restore(),n.beginPath(),n.moveTo(128,62),n.quadraticCurveTo(190,112,166,158),n.quadraticCurveTo(158,190,128,208),n.quadraticCurveTo(86,190,88,150),n.quadraticCurveTo(96,170,112,164),n.quadraticCurveTo(92,112,128,62),n.closePath(),n.fillStyle=i.accent,n.fill(),n.beginPath(),n.moveTo(128,112),n.quadraticCurveTo(155,146,140,172),n.quadraticCurveTo(132,190,122,190),n.quadraticCurveTo(102,172,112,150),n.quadraticCurveTo(118,158,124,146),n.quadraticCurveTo(122,130,128,112),n.fillStyle=i.primary,n.fill()}else{n.save(),n.clip(),n.fillStyle=i.primary,n.fillRect(30,24,200,230),n.strokeStyle=i.secondary,n.lineWidth=16;for(let s=0;s<4;s++){n.beginPath();for(let a=20;a<=240;a+=8){const r=92+s*44+Math.sin(a*.055+s)*14;a===20?n.moveTo(a,r):n.lineTo(a,r)}n.stroke()}n.restore(),n.fillStyle=i.secondary,n.beginPath(),n.arc(128,82,27,0,Math.PI*2),n.fill()}return me(e,{srgb:!0,wrap:!1})}function Qg(){const t=re(128,128),e=t.getContext("2d"),n=e.createRadialGradient(128/2,128/2,2,128/2,128/2,128/2);return n.addColorStop(0,"rgba(0,0,0,0.86)"),n.addColorStop(.32,"rgba(0,0,0,0.62)"),n.addColorStop(.68,"rgba(0,0,0,0.2)"),n.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=n,e.fillRect(0,0,128,128),me(t,{srgb:!0,wrap:!1})}function jg(){const e=re(512,128),n=e.getContext("2d");n.clearRect(0,0,512,128),n.lineCap="round",n.lineJoin="round";for(let s=0;s<4;s++){const a=68+s*128,r=.95-s*.17;n.strokeStyle=`rgba(255,255,255,${r})`,n.lineWidth=16,n.beginPath(),n.moveTo(a-30,26),n.lineTo(a+28,128/2),n.lineTo(a-30,102),n.stroke()}return me(e,{srgb:!0,wrap:!0})}function t_(){const t=re(128,128),e=t.getContext("2d"),n=e.createRadialGradient(128/2,128/2,0,128/2,128/2,128/2);return n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.18,"rgba(255,245,220,0.75)"),n.addColorStop(.45,"rgba(255,230,180,0.22)"),n.addColorStop(1,"rgba(255,220,160,0)"),e.fillStyle=n,e.fillRect(0,0,128,128),me(t,{srgb:!0,wrap:!1})}function e_(){const t=re(128,128),e=t.getContext("2d");return e.clearRect(0,0,128,128),e.strokeStyle="rgba(255,255,255,0.95)",e.lineWidth=7,e.beginPath(),e.arc(128/2,128/2,128/2-12,0,Math.PI*2),e.stroke(),e.strokeStyle="rgba(255,255,255,0.35)",e.lineWidth=18,e.beginPath(),e.arc(128/2,128/2,128/2-24,0,Math.PI*2),e.stroke(),me(t,{srgb:!0,wrap:!1})}function n_(){const t=new Uint8Array(65536),e=zn(9911);for(let s=0;s<16384;s++){const a=Math.floor(e()*255);t[s*4]=a,t[s*4+1]=a,t[s*4+2]=a,t[s*4+3]=255}const n=new _s(t,128,128,An);return n.wrapS=n.wrapT=ms,n.magFilter=n.minFilter=Me,n.needsUpdate=!0,n}function i_(){const t=re(64,64),e=t.getContext("2d");return e.clearRect(0,0,64,64),e.fillStyle="#fff",e.beginPath(),e.moveTo(10,6),e.lineTo(56,14),e.lineTo(48,58),e.lineTo(8,46),e.closePath(),e.fill(),me(t,{srgb:!0,wrap:!1})}function Os(i,{color:t="#ffb35e",strength:e=.35,sunDir:n,key:s="default"}={}){const a={uBackDir:{value:n.clone().normalize()},uBackColor:{value:new Mt(t)},uBackStrength:{value:e}};return i.userData.backlit=a,i.onBeforeCompile=r=>{r.uniforms.uBackDir=a.uBackDir,r.uniforms.uBackColor=a.uBackColor,r.uniforms.uBackStrength=a.uBackStrength,r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uBackDir;
        uniform vec3 uBackColor;
        uniform float uBackStrength;`).replace("#include <opaque_fragment>",`
        {
          vec3 blV = normalize(vViewPosition);
          vec3 blL = normalize((viewMatrix * vec4(uBackDir, 0.0)).xyz);
          float blAim = pow(saturate(dot(-blL, blV)), 2.2);
          float blThin = 1.0 - abs(dot(normalize(normal), blV));
          outgoingLight += diffuseColor.rgb * uBackColor * uBackStrength * (0.15 + 0.85 * blAim) * (0.45 + 0.55 * blThin);
        }
        #include <opaque_fragment>`)},i.customProgramCacheKey=()=>`rafale-backlit-${s}`,i}function s_(i,t){const e=Math.min(8,t.capabilities.getMaxAnisotropy?.()||8),n=ft=>(ft&&(ft.anisotropy=e,ft.needsUpdate=!0),ft),s=Hg();n(s.map),n(s.roughnessMap);const a=Vg(512);a.repeat.set(34,23),a.anisotropy=e;const r=Wg(1024);Object.values(r).forEach(n);const o=Xg(512);Object.values(o).forEach(n);const l=qg(512);Object.values(l).forEach(n);const c=Yg(512);Object.values(c).forEach(n);const h=Kg();Object.values(h).forEach(n);const f=$g();f.anisotropy=e;const u=os("home",Qt[0].primary,Qt[0].secondary,Qt[0].accent),p=os("away",Qt[1].primary,Qt[1].secondary,Qt[1].accent),g=os("gk",Qt[0].gk,Qt[0].gkSecondary,"#ffffff"),x=os("gk",Qt[1].gk,Qt[1].gkSecondary,"#ffffff"),d=os("gk",Qt[0].secondary,"#24304a",Qt[0].primary),m=os("gk",Qt[1].secondary,Qt[1].primary,Qt[1].accent),v=(ft,Pt=2.1,P=2.3)=>{for(const w of["map","normalMap","roughnessMap"]){const W=ft[w];W&&(W.repeat.set(Pt,P),W.anisotropy=e)}return ft};v(u,2.2,2.4),v(p,2.2,2.4),v(g,2,2.2),v(x,2,2.2),v(d,2.6,1.5),v(m,2.6,1.5);const M=Qg(),b=jg(),E=t_(),T=e_(),_=i_(),S=n_(),R=new ue({map:s.map,roughnessMap:s.roughnessMap,roughness:1,metalness:0,normalMap:a,normalScale:new Et(1.05,1.05),envMapIntensity:.7}),y=new ue({map:o.map,normalMap:o.normalMap,normalScale:new Et(.65,.65),roughnessMap:o.roughnessMap,roughness:1,metalness:.08,color:12174029,envMapIntensity:1.15});for(const ft of["map","normalMap","roughnessMap"]){const Pt=y[ft];Pt.repeat.set(20,20),Pt.anisotropy=e}const L=new ue({map:r.map,normalMap:r.normalMap,normalScale:new Et(1.15,1.15),roughnessMap:r.roughnessMap,roughness:1,metalness:0,vertexColors:!0,envMapIntensity:.72}),D=new ue({map:r.map,normalMap:r.normalMap,normalScale:new Et(.85,.85),roughnessMap:r.roughnessMap,roughness:1,metalness:0,color:11841703,envMapIntensity:.72}),C=new ue({map:l.map,normalMap:l.normalMap,normalScale:new Et(.95,.95),roughnessMap:l.roughnessMap,roughness:1,metalness:.42,envMapIntensity:1});for(const ft of["map","normalMap","roughnessMap"])l[ft].repeat.set(2,2);const I=new ue({map:l.map,normalMap:l.normalMap,normalScale:new Et(.8,.8),roughnessMap:l.roughnessMap,roughness:.95,metalness:.55,color:9148582,envMapIntensity:1.2,side:Ie});for(const ft of["map","normalMap","roughnessMap"])I[ft].repeat.set(5,2);const F={map:c.map,alphaTest:.42,roughnessMap:c.roughnessMap,normalMap:c.normalMap,normalScale:new Et(.9,.9),roughness:1,metalness:0,color:16775658,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:Ie},G=C,k=new ue({map:f,transparent:!1,alphaTest:.32,side:Ie,roughness:.94,metalness:0,vertexColors:!0,color:14933191,envMapIntensity:.5}),V=new _n({map:h.map,normalMap:h.normalMap,normalScale:new Et(1.25,1.25),roughnessMap:h.roughnessMap,aoMap:h.aoMap,aoMapIntensity:.85,roughness:1,metalness:0,clearcoat:.34,clearcoatRoughness:.38,envMapIntensity:1.25});Os(V,{color:"#ffb266",strength:.04,sunDir:i.sunDir,key:"ball"});const B=(ft,Pt,P,w={})=>{const W=new _n({map:ft.map,normalMap:ft.normalMap,normalScale:new Et(.85,.85),roughnessMap:ft.roughnessMap,roughness:1,metalness:0,sheen:.65,sheenRoughness:.72,sheenColor:new Mt(w.sheen||Pt.accent),envMapIntensity:.85});return Os(W,{color:w.backColor||"#ffc174",strength:w.strength??.3,sunDir:i.sunDir,key:`jersey-${P}`}),W},H=B(u,Qt[0],"home",{sheen:"#ffe4aa",strength:.34}),tt=B(p,Qt[1],"away",{sheen:"#e8fffb",strength:.34}),nt=B(g,Qt[0],"gk-home",{sheen:"#f8ffd0",strength:.28}),ut=B(x,Qt[1],"gk-away",{sheen:"#ffd9c8",strength:.28}),Y=(ft,Pt,P)=>{const w=new _n({map:ft.map,normalMap:ft.normalMap,normalScale:new Et(.8,.8),roughnessMap:ft.roughnessMap,roughness:1,sheen:.45,sheenRoughness:.8,sheenColor:new Mt(Pt.accent),envMapIntensity:.75});return Os(w,{color:"#ffc174",strength:.16,sunDir:i.sunDir,key:`shorts-${P}`}),w},it=Y(d,Qt[0],"home"),ct=Y(m,Qt[1],"away"),Tt=Y(g,Qt[0],"gk-home"),dt=Y(x,Qt[1],"gk-away"),Ot=new _n({color:new Mt(Qt[0].primary).multiplyScalar(.92),normalMap:u.normalMap,normalScale:new Et(.7,.7),roughness:.86,metalness:0,sheen:.5,sheenColor:new Mt("#ffd592"),envMapIntensity:.7}),le=new _n({color:new Mt(Qt[1].primary).multiplyScalar(.95),normalMap:p.normalMap,normalScale:new Et(.7,.7),roughness:.86,metalness:0,sheen:.5,sheenColor:new Mt("#d8fffb"),envMapIntensity:.7}),Ct=Ot.clone();Ct.color=new Mt(Qt[0].gk);const ne=le.clone();ne.color=new Mt(Qt[1].gk);const Jt=[{color:"#f4c9a4",rough:.58,sss:"#c2542f"},{color:"#e8b088",rough:.58,sss:"#b84a2b"},{color:"#cf9366",rough:.56,sss:"#a53f25"},{color:"#a76b43",rough:.55,sss:"#84301f"},{color:"#7a4a2d",rough:.52,sss:"#622114"},{color:"#55321f",rough:.5,sss:"#48170e"}].map((ft,Pt)=>{const P=new _n({color:ft.color,roughness:ft.rough,metalness:0,sheen:.35,sheenRoughness:.6,sheenColor:new Mt(ft.sss),envMapIntensity:.75});return Os(P,{color:"#ff7a45",strength:.1,sunDir:i.sunDir,key:`skin-${Pt}`}),P}),Gt=Jt.map((ft,Pt)=>{const P=["#f0a780","#e08f6c","#c97852","#9f532f","#723f24","#4a2818"][Pt],w=new _n({color:P,roughness:.48,metalness:0,sheen:.8,sheenRoughness:.5,sheenColor:new Mt("#ff8a5c"),envMapIntensity:.8});return Os(w,{color:"#ff7b45",strength:.85,sunDir:i.sunDir,key:`ears-${Pt}`}),w}),oe=[{color:"#17120f",rough:.52},{color:"#2b1c13",rough:.5},{color:"#56351f",rough:.5},{color:"#c9a15c",rough:.46},{color:"#0d0d10",rough:.44},{color:"#5c3a24",rough:.5}].map(ft=>new _n({color:ft.color,roughness:ft.rough,metalness:0,sheen:.3,sheenRoughness:.4,sheenColor:new Mt("#d9a66a"),envMapIntensity:.65})),ve=new _n({color:1185052,roughness:.42,metalness:.08,clearcoat:.5,clearcoatRoughness:.28,normalMap:r.normalMap,normalScale:new Et(.2,.2),envMapIntensity:1.1});ve.normalMap=u.normalMap;const Ye=new _n({color:16229663,roughness:.28,metalness:.35,clearcoat:.65,clearcoatRoughness:.2,envMapIntensity:1.5}),ge=new _n({color:1623232,roughness:.28,metalness:.35,clearcoat:.65,clearcoatRoughness:.2,envMapIntensity:1.5}),Oe=new _n({color:15269704,roughness:.3,metalness:.3,clearcoat:.6,clearcoatRoughness:.22,envMapIntensity:1.4}),Re=new ue({color:789776,roughness:.34,metalness:.5,envMapIntensity:1.2}),je=new _n({color:15921384,roughness:.72,sheen:.5,sheenColor:new Mt("#ffe2b0"),normalMap:u.normalMap,normalScale:new Et(.6,.6),envMapIntensity:.7}),tn=new Map,gn=ft=>{const Pt=`crest-${ft.id}`;return tn.has(Pt)||tn.set(Pt,new ue({map:Jg(ft),transparent:!0,alphaTest:.15,roughness:.7,metalness:0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),tn.get(Pt)},z=[Fs({bg:"#0e1b2f",fg:"#fff0d2",accent:"#f5a623",label:"RAFALE 360",sub:"LE DERBY DU SOIR",align:"left"}),Fs({bg:"#f0a11c",fg:"#131b2f",accent:"#131b2f",label:"AMBRE FC",sub:"FIERTÉ DE L’OUEST",align:"right"}),Fs({bg:"#0c2f38",fg:"#f6f0df",accent:"#19b8b6",label:"MARÉE FC",sub:"LE RESSAC MONTE",align:"left"}),Fs({bg:"#11151f",fg:"#f8eedb",accent:"#ff5f45",label:"NUIT DE MATCH",sub:"EN DIRECT · 18:42",align:"right"}),Fs({bg:"#efe6d5",fg:"#101827",accent:"#f5a623",label:"STADE 360",sub:"TOUT LE TERRAIN VOUS REGARDE",align:"left"})].map(ft=>(ft.anisotropy=e,new ue({map:ft,roughness:.42,metalness:.15,envMapIntensity:1,emissive:16777215,emissiveMap:ft,emissiveIntensity:.12}))),hn=new _n({color:12180456,transparent:!0,opacity:.28,roughness:.06,metalness:0,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:2.4,side:Ie,depthWrite:!1,normalMap:g.normalMap,normalScale:new Et(.08,.08)}),be=[new ue({color:1910328,roughness:.58,metalness:.1,envMapIntensity:.8}),new ue({color:13797916,roughness:.6,metalness:.1,envMapIntensity:.8}),new ue({color:1149579,roughness:.6,metalness:.1,envMapIntensity:.8}),new ue({color:14078146,roughness:.65,metalness:.05,envMapIntensity:.76})],Te=new hi({map:M,color:0,transparent:!0,opacity:.86,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),mt={darkMetal:new ue({color:1119774,roughness:.42,metalness:.65,envMapIntensity:1.1}),rubber:new ue({color:658448,roughness:.85,metalness:.05}),seat:new ue({color:1712432,roughness:.62,metalness:.05,envMapIntensity:.7}),glass:hn},Be=[new ue({color:16098851,roughness:.78,side:Ie}),new ue({color:1553842,roughness:.78,side:Ie}),new ue({color:15919832,roughness:.78,side:Ie})];return{aniso:e,setAniso:n,textures:{pitchTex:s,grassNormal:a,concrete:r,asphalt:o,rust:l,linePaint:c,ball:h,contactShadowMap:M,aimMap:b,glowMap:E,ringMap:T,confettiMap:_,screenNoise:S,netTex:f,adBoards:z,fabHome:u,fabAway:p},pitch:R,apron:y,concreteMat:L,concretePlain:D,rustMat:C,goalFrame:G,roofMetal:I,lineBase:F,netMat:k,ballMat:V,jerseys:{home:H,away:tt,gkHome:nt,gkAway:ut},shorts:{home:it,away:ct,gkHome:Tt,gkAway:dt},socks:{home:Ot,away:le,gkHome:Ct,gkAway:ne},skin:Jt,earMats:Gt,hair:oe,boots:{main:ve,home:Ye,away:ge,gk:Oe,sole:Re},glove:je,getCrestMat:gn,adBoards:z,glass:hn,seatMats:be,shadowBlob:Te,bench:mt,flagMats:Be}}const Wa={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class bs{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const a_=new fl(-1,1,1,-1,0,1);class r_ extends Ue{constructor(){super(),this.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ee([0,2,0,0,2,0],2))}}const o_=new r_;class gl{constructor(t){this._mesh=new Rt(o_,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,a_)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class er extends bs{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof Qe?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ys.clone(t.uniforms),this.material=new Qe({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new gl(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class kc extends bs{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const s=t.getContext(),a=t.state;a.buffers.color.setMask(!1),a.buffers.depth.setMask(!1),a.buffers.color.setLocked(!0),a.buffers.depth.setLocked(!0);let r,o;this.inverse?(r=0,o=1):(r=1,o=0),a.buffers.stencil.setTest(!0),a.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),a.buffers.stencil.setFunc(s.ALWAYS,r,4294967295),a.buffers.stencil.setClear(o),a.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),a.buffers.color.setLocked(!1),a.buffers.depth.setLocked(!1),a.buffers.color.setMask(!0),a.buffers.depth.setMask(!0),a.buffers.stencil.setLocked(!1),a.buffers.stencil.setFunc(s.EQUAL,1,4294967295),a.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),a.buffers.stencil.setLocked(!0)}}class l_ extends bs{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class c_{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new Et);this._width=n.width,this._height=n.height,e=new cn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:We}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new er(Wa),this.copyPass.material.blending=Li,this.timer=new Pf}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let s=0,a=this.passes.length;s<a;s++){const r=this.passes[s];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),r.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),r.needsSwap){if(n){const o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}kc!==void 0&&(r instanceof kc?n=!0:r instanceof l_&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new Et);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let a=0;a<this.passes.length;a++)this.passes[a].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class h_ extends bs{constructor(t,e,n=null,s=null,a=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=a,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Mt}render(t,e,n){const s=t.autoClear;t.autoClear=!1;let a,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(a=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(a),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),t.autoClear=s}}const u_={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Mt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class vs extends bs{constructor(t,e=1,n,s){super(),this.strength=e,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new Et(t.x,t.y):new Et(256,256),this.clearColor=new Mt(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let a=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new cn(a,r,{type:We,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){const f=new cn(a,r,{type:We,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+h,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);const u=new cn(a,r,{type:We,depthBuffer:!1});u.texture.name="UnrealBloomPass.v"+h,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),a=Math.round(a/2),r=Math.round(r/2)}const o=u_;this.highPassUniforms=Ys.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Qe({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const l=[6,10,14,18,22];a=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new Et(1/a,1/r),a=Math.round(a/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new N(1,1,1),new N(1,1,1),new N(1,1,1),new N(1,1,1),new N(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ys.clone(Wa.uniforms),this.blendMaterial=new Qe({uniforms:this.copyUniforms,vertexShader:Wa.vertexShader,fragmentShader:Wa.fragmentShader,premultipliedAlpha:!0,blending:Bn,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Mt,this._oldClearAlpha=1,this._basic=new hi,this._fsQuad=new gl(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let a=0;a<this.nMips;a++)this.renderTargetsHorizontal[a].setSize(n,s),this.renderTargetsVertical[a].setSize(n,s),this.separableBlurMaterials[a].uniforms.invSize.value=new Et(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();const r=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=vs.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=vs.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=r}_getSeparableBlurMaterial(t){const e=[],n=t/3;for(let r=0;r<t;r++)e.push(.39894*Math.exp(-.5*r*r/(n*n))/n);const s=[],a=[];for(let r=1;r<t;r+=2){const o=e[r],l=r+1<t?e[r+1]:0,c=o+l;s.push((r*o+(r+1)*l)/c),a.push(c)}return new Qe({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new Et(.5,.5)},direction:{value:new Et(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:s},gaussianWeights:{value:a}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new Qe({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}}vs.BlurDirectionX=new Et(1,0);vs.BlurDirectionY=new Et(0,1);const f_={name:"FXAAShader",uniforms:{tDiffuse:{value:null},resolution:{value:new Et(1/1024,1/512)}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec2 resolution;
		varying vec2 vUv;

		#define EDGE_STEP_COUNT 6
		#define EDGE_GUESS 8.0
		#define EDGE_STEPS 1.0, 1.5, 2.0, 2.0, 2.0, 4.0
		const float edgeSteps[ EDGE_STEP_COUNT ] = float[ EDGE_STEP_COUNT ]( EDGE_STEPS );

		float _ContrastThreshold = 0.0312;
		float _RelativeThreshold = 0.063;
		float _SubpixelBlending = 1.0;

		vec4 Sample( sampler2D tex2D, vec2 uv ) {

			return textureLod( tex2D, uv, 0.0 );

		}

		float SampleLuminance( sampler2D tex2D, vec2 uv ) {

			return dot( Sample( tex2D, uv ).rgb, vec3( 0.3, 0.59, 0.11 ) );

		}

		float SampleLuminance( sampler2D tex2D, vec2 texSize, vec2 uv, float uOffset, float vOffset ) {

			uv += texSize * vec2( uOffset, vOffset );
			return SampleLuminance( tex2D, uv );

		}

		struct LuminanceData {

			float m, n, e, s, w;
			float ne, nw, se, sw;
			float highest, lowest, contrast;

		};

		LuminanceData SampleLuminanceNeighborhood( sampler2D tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData l;
			l.m = SampleLuminance( tex2D, uv );
			l.n = SampleLuminance( tex2D, texSize, uv, 0.0, 1.0 );
			l.e = SampleLuminance( tex2D, texSize, uv, 1.0, 0.0 );
			l.s = SampleLuminance( tex2D, texSize, uv, 0.0, - 1.0 );
			l.w = SampleLuminance( tex2D, texSize, uv, - 1.0, 0.0 );

			l.ne = SampleLuminance( tex2D, texSize, uv, 1.0, 1.0 );
			l.nw = SampleLuminance( tex2D, texSize, uv, - 1.0, 1.0 );
			l.se = SampleLuminance( tex2D, texSize, uv, 1.0, - 1.0 );
			l.sw = SampleLuminance( tex2D, texSize, uv, - 1.0, - 1.0 );

			l.highest = max( max( max( max( l.n, l.e ), l.s ), l.w ), l.m );
			l.lowest = min( min( min( min( l.n, l.e ), l.s ), l.w ), l.m );
			l.contrast = l.highest - l.lowest;
			return l;

		}

		bool ShouldSkipPixel( LuminanceData l ) {

			float threshold = max( _ContrastThreshold, _RelativeThreshold * l.highest );
			return l.contrast < threshold;

		}

		float DeterminePixelBlendFactor( LuminanceData l ) {

			float f = 2.0 * ( l.n + l.e + l.s + l.w );
			f += l.ne + l.nw + l.se + l.sw;
			f *= 1.0 / 12.0;
			f = abs( f - l.m );
			f = clamp( f / l.contrast, 0.0, 1.0 );

			float blendFactor = smoothstep( 0.0, 1.0, f );
			return blendFactor * blendFactor * _SubpixelBlending;

		}

		struct EdgeData {

			bool isHorizontal;
			float pixelStep;
			float oppositeLuminance, gradient;

		};

		EdgeData DetermineEdge( vec2 texSize, LuminanceData l ) {

			EdgeData e;
			float horizontal =
				abs( l.n + l.s - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.se - 2.0 * l.e ) +
				abs( l.nw + l.sw - 2.0 * l.w );
			float vertical =
				abs( l.e + l.w - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.nw - 2.0 * l.n ) +
				abs( l.se + l.sw - 2.0 * l.s );
			e.isHorizontal = horizontal >= vertical;

			float pLuminance = e.isHorizontal ? l.n : l.e;
			float nLuminance = e.isHorizontal ? l.s : l.w;
			float pGradient = abs( pLuminance - l.m );
			float nGradient = abs( nLuminance - l.m );

			e.pixelStep = e.isHorizontal ? texSize.y : texSize.x;

			if ( pGradient < nGradient ) {

				e.pixelStep = - e.pixelStep;
				e.oppositeLuminance = nLuminance;
				e.gradient = nGradient;

			} else {

				e.oppositeLuminance = pLuminance;
				e.gradient = pGradient;

			}

			return e;

		}

		float DetermineEdgeBlendFactor( sampler2D tex2D, vec2 texSize, LuminanceData l, EdgeData e, vec2 uv ) {

			vec2 uvEdge = uv;
			vec2 edgeStep;
			if ( e.isHorizontal ) {

				uvEdge.y += e.pixelStep * 0.5;
				edgeStep = vec2( texSize.x, 0.0 );

			} else {

				uvEdge.x += e.pixelStep * 0.5;
				edgeStep = vec2( 0.0, texSize.y );

			}

			float edgeLuminance = ( l.m + e.oppositeLuminance ) * 0.5;
			float gradientThreshold = e.gradient * 0.25;

			vec2 puv = uvEdge + edgeStep * edgeSteps[ 0 ];
			float pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
			bool pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && ! pAtEnd; i++ ) {

				puv += edgeStep * edgeSteps[ i ];
				pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
				pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			}

			if ( ! pAtEnd ) {

				puv += edgeStep * EDGE_GUESS;

			}

			vec2 nuv = uvEdge - edgeStep * edgeSteps[ 0 ];
			float nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
			bool nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && ! nAtEnd; i++ ) {

				nuv -= edgeStep * edgeSteps[ i ];
				nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
				nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			}

			if ( ! nAtEnd ) {

				nuv -= edgeStep * EDGE_GUESS;

			}

			float pDistance, nDistance;
			if ( e.isHorizontal ) {

				pDistance = puv.x - uv.x;
				nDistance = uv.x - nuv.x;

			} else {

				pDistance = puv.y - uv.y;
				nDistance = uv.y - nuv.y;

			}

			float shortestDistance;
			bool deltaSign;
			if ( pDistance <= nDistance ) {

				shortestDistance = pDistance;
				deltaSign = pLuminanceDelta >= 0.0;

			} else {

				shortestDistance = nDistance;
				deltaSign = nLuminanceDelta >= 0.0;

			}

			if ( deltaSign == ( l.m - edgeLuminance >= 0.0 ) ) {

				return 0.0;

			}

			return 0.5 - shortestDistance / ( pDistance + nDistance );

		}

		vec4 ApplyFXAA( sampler2D tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData luminance = SampleLuminanceNeighborhood( tex2D, texSize, uv );

			if ( ! ShouldSkipPixel( luminance ) ) {

				float pixelBlend = DeterminePixelBlendFactor( luminance );
				EdgeData edge = DetermineEdge( texSize, luminance );
				float edgeBlend = DetermineEdgeBlendFactor( tex2D, texSize, luminance, edge, uv );
				float finalBlend = max( pixelBlend, edgeBlend );

				if ( edge.isHorizontal ) {

					uv.y += edge.pixelStep * finalBlend;

				} else {

					uv.x += edge.pixelStep * finalBlend;

				}

			}

			return Sample( tex2D, uv );

		}

		void main() {

			gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );

		}`};class d_ extends er{constructor(){super(f_)}setSize(t,e){this.material.uniforms.resolution.value.set(1/t,1/e)}}const Ua={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class p_ extends bs{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ys.clone(Ua.uniforms),this.material=new Rh({name:Ua.name,uniforms:this.uniforms,vertexShader:Ua.vertexShader,fragmentShader:Ua.fragmentShader}),this._fsQuad=new gl(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},ae.getTransfer(this._outputColorSpace)===_e&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Yo?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ko?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===$o?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===sr?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Jo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Qo?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Zo&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const m_={name:"RafaleMotionBlur",uniforms:{tDiffuse:{value:null},tDepth:{value:null},uInvViewProj:{value:new Wt},uPrevViewProj:{value:new Wt},uStrength:{value:.42},uMaxBlur:{value:.014},uEnabled:{value:1}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform sampler2D tDepth;
    uniform mat4 uInvViewProj;
    uniform mat4 uPrevViewProj;
    uniform float uStrength;
    uniform float uMaxBlur;
    uniform float uEnabled;
    varying vec2 vUv;

    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      if (uEnabled < 0.5) { gl_FragColor = base; return; }

      float depth = texture2D(tDepth, vUv).x;
      vec4 world = uInvViewProj * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
      world /= max(abs(world.w), 1e-5) * sign(world.w + 1e-9);
      vec4 prev = uPrevViewProj * vec4(world.xyz, 1.0);
      vec2 prevUv = prev.xy / max(abs(prev.w), 1e-5) * sign(prev.w + 1e-9) * 0.5 + 0.5;
      vec2 vel = vUv - prevUv;

      // A point behind the previous camera or a discontinuous jump: skip blur.
      float valid = step(0.0001, prev.w) * step(depth, 0.99995);
      float len = length(vel);
      if (len > uMaxBlur) vel *= uMaxBlur / len;
      vel *= uStrength * valid;
      if (length(vel) < 0.00035) { gl_FragColor = base; return; }

      vec3 acc = base.rgb;
      float jitter = fract(sin(dot(vUv * 1024.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      float wsum = 1.0;
      const int TAPS = 8;
      for (int i = 1; i <= TAPS; i++) {
        float t = (float(i) + jitter) / float(TAPS);
        vec2 uv = clamp(vUv - vel * t, vec2(0.001), vec2(0.999));
        float w = 1.0 - t * 0.55;
        acc += texture2D(tDiffuse, uv).rgb * w;
        wsum += w;
      }
      gl_FragColor = vec4(acc / wsum, base.a);
    }
  `},g_={name:"RafaleGrade",uniforms:{tDiffuse:{value:null},uTime:{value:0},uVignette:{value:.34},uGrain:{value:.028},uCA:{value:.0075},uSat:{value:1.08},uContrast:{value:1.045},uLift:{value:new N(.006,.008,.016)},uWarm:{value:.035},uCool:{value:.03},uHit:{value:0}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uCA;
    uniform float uSat;
    uniform float uContrast;
    uniform vec3 uLift;
    uniform float uWarm;
    uniform float uCool;
    uniform float uHit;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 dir = vUv - 0.5;
      float r2 = dot(dir, dir);
      // radial chromatic aberration
      vec2 fringe = dir * r2 * uCA;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + fringe).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - fringe).b;

      // luminance + contrast around mid grey
      col = max(col, vec3(0.0));
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, uSat);
      col = (col - 0.18) * uContrast + 0.18;

      // split toning: cool shadows, warm highlights (golden hour)
      float shadowW = smoothstep(0.22, 0.0, luma);
      float highW = smoothstep(0.35, 1.15, luma);
      col += vec3(-0.010, 0.0, 0.030) * uCool * shadowW * 22.0;
      col += vec3(0.045, 0.018, -0.02) * uWarm * highW * 12.0;
      col += uLift;

      // warm hit flash (goals / impacts)
      col += vec3(1.0, 0.62, 0.25) * uHit * (0.25 + 0.75 * r2 * 2.0);

      // vignette
      float vig = smoothstep(0.18, 0.92, r2 * 1.9);
      col *= 1.0 - uVignette * vig;

      // fine film grain, scaled so it stays subtle in highlights
      float n = hash(vUv * 900.0 + fract(uTime) * 73.13) - 0.5;
      col += n * uGrain * (0.35 + 0.65 * (1.0 - clamp(luma, 0.0, 1.0)));

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `},qr={low:{bloom:0,fxaa:!1,motion:!1,bloomRes:.35},medium:{bloom:.026,fxaa:!0,motion:!0,bloomRes:.42},high:{bloom:.03,fxaa:!0,motion:!0,bloomRes:.5}};class __{constructor(t,e,n,{quality:s="high"}={}){this.renderer=t,this.scene=e,this.camera=n,this.quality=s,this.time=0,this.gradeAmount=1,this.skipMotionFrames=0,this._size=new Et,this._prevViewProj=new Wt,this._prevWorldInv=new Wt,this._prevProj=new Wt,this._curViewProjInv=new Wt,this._motion=0,this._build(s)}_build(t){const e=qr[t]||qr.high;this.config=e,this._disposeComposer();const n=this.renderer;n.getSize(this._size);const s=n.getPixelRatio(),a=new Bi(this._size.x*s,this._size.y*s);a.type=kn,a.format=Yn,a.minFilter=Pe,a.magFilter=Pe;const r=new cn(this._size.x*s,this._size.y*s,{type:We,depthBuffer:!0,stencilBuffer:!1,depthTexture:a});r.texture.name="RafaleSceneColor",r.texture.minFilter=Me,r.texture.magFilter=Me;const o=new c_(n,r),l=a.clone();l.image={width:a.image.width,height:a.image.height},l.needsUpdate=!0,o.renderTarget2.depthTexture=l,o.renderTarget2.texture.minFilter=Me,o.renderTarget2.texture.magFilter=Me,this.depthTextures=[o.renderTarget1.depthTexture,o.renderTarget2.depthTexture];const c=new h_(this.scene,this.camera);o.addPass(c);let h=null;e.motion&&(h=new er(m_),h.material.uniforms.tDepth.value=a,h.material.uniforms.uEnabled.value=0,o.addPass(h));let f=null;e.bloom>0&&(f=new vs(new Et(this._size.x,this._size.y),e.bloom,.28,1.78),f.threshold=1.78,f.strength=e.bloom,f.radius=.28,o.addPass(f));const u=new er(g_);o.addPass(u);let p=null;e.fxaa&&(p=new d_,o.addPass(p));const g=new p_;o.addPass(g),this.composer=o,this.renderPass=c,this.motionPass=h,this.bloomPass=f,this.gradePass=u,this.fxaaPass=p,this.outputPass=g,this.setSize(this._size.x,this._size.y)}_disposeComposer(){this.composer&&(this.composer.passes.forEach(t=>t.dispose?.()),this.composer.renderTarget1?.dispose(),this.composer.renderTarget2?.dispose(),this.depthTextures?.forEach(t=>t?.dispose?.()),this.composer=null)}setQuality(t){!qr[t]||t===this.quality||(this.quality=t,this._build(t))}setSize(t,e){const s=this.renderer.getPixelRatio();if(this.composer){this.composer.setPixelRatio(s),this.composer.setSize(t,e);for(const a of this.depthTextures)a&&(a.image.width=Math.max(1,Math.round(t*s)),a.image.height=Math.max(1,Math.round(e*s)),a.needsUpdate=!0);this.fxaaPass&&this.fxaaPass.setSize(t*s,e*s)}}snapHistory(){this.skipMotionFrames=2}render(t,e){this.time+=t,this.camera;const n=this.gradePass.material.uniforms;if(n.uTime.value=this.time,this.motionPass){const s=this.motionPass.material.uniforms,a=e?.cur,r=e?.prev,o=e?.mode==="menu"||(e?.introT??1)>=1;if(a?.valid&&r?.valid&&this.skipMotionFrames<=0&&o){this._curViewProjInv.copy(a.matrixWorld).multiply(a.projInverse),this._prevProj.copy(r.projInverse).invert(),this._prevWorldInv.copy(r.matrixWorld).invert(),this._prevViewProj.copy(this._prevProj).multiply(this._prevWorldInv),s.uInvViewProj.value.copy(this._curViewProjInv),s.uPrevViewProj.value.copy(this._prevViewProj),s.tDepth.value=this.composer.readBuffer.depthTexture;const c=1;this._motion+=(c-this._motion)*Math.min(1,t*6),s.uStrength.value=.42*this._motion,s.uEnabled.value=1}else this._motion=0,s.uEnabled.value=0;this.skipMotionFrames>0&&this.skipMotionFrames--}this.composer.render(t)}setBloom(t){this.bloomPass&&(this.bloomPass.strength=t)}setHit(t){this.gradePass.material.uniforms.uHit.value=t}}function x_(i,t=!1){const e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),a={},r={},o=i[0].morphTargetsRelative,l=new Ue;l.morphTargetsRelative=o;let c=0;for(let h=0;h<i.length;++h){const f=i[h];let u=0,p=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const g in f.attributes){if(!n.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;a[g]===void 0&&(a[g]=[]),a[g].push(f.attributes[g]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const g in f.morphAttributes){if(!s.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[g].length!==i[0].morphAttributes[g].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+g+'" morph attribute.'),null;r[g]===void 0&&(r[g]=[]),r[g].push(f.morphAttributes[g]),p++}if(p!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let g;if(e)g=f.index.count;else if(f.attributes.position!==void 0)g=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,g,h),c+=g}}if(e){let h=0;const f=[];for(let u=0;u<i.length;++u){const p=i[u].index;for(let g=0;g<p.count;++g)f.push(p.getX(g)+h);h+=i[u].attributes.position.count}l.setIndex(f)}for(const h in a){const f=zc(a[h]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,f)}for(const h in r){const f=r[h][0].length;if(f!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<f;++u){const p=[];for(let x=0;x<r[h].length;++x)p.push(r[h][x][u]);const g=zc(p);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}}return l}function zc(i){let t,e,n,s=-1,a=0;for(let c=0;c<i.length;++c){const h=i[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const f=h.isInterleavedBufferAttribute?on:h.gpuType;if(s===-1&&(s=f),s!==f)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;a+=h.count*e}const r=new t(a),o=new Je(r,e,n);let l=0;for(let c=0;c<i.length;++c){const h=i[c];if(h.isInterleavedBufferAttribute){const f=l/e;for(let u=0,p=h.count;u<p;u++)for(let g=0;g<e;g++){const x=h.getComponent(u,g);o.setComponent(u+f,g,x)}}else r.set(h.array,l);l+=h.count*e}return s!==void 0&&(o.gpuType=s),o}const v_=new Float64Array(1);new Int32Array(v_.buffer);function M_(){const i=[{t:0,w:.042,bend:0},{t:.34,w:.036,bend:.035},{t:.68,w:.025,bend:.09},{t:1,w:.004,bend:.16}],t=[],e=[],n=[],s=[];i.forEach((r,o)=>{const l=r.bend;t.push(-r.w/2,r.t,l,0,r.t,l+.012,r.w/2,r.t,l);const c=-.25*r.t;if(e.push(-.3,c,1,0,c,1,.3,c,1),n.push(0,r.t,.5,r.t,1,r.t),o<i.length-1){const h=o*3,f=h+3;s.push(h,f,h+1,h+1,f,f+1,h+1,f+1,h+2,h+2,f+1,f+2)}});const a=new Ue;return a.setAttribute("position",new ee(t,3)),a.setAttribute("normal",new ee(e,3)),a.setAttribute("uv",new ee(n,2)),a.setIndex(s),a.computeBoundingSphere(),a}function S_(i,{count:t=32e3,fogColor:e="#5e6780",fogDensity:n=.006}={}){const s=M_(),a={uTime:{value:0},uSunDir:{value:i.sunDir.clone()},uSunColor:{value:new Mt(1,.64,.36).multiplyScalar(.92)},uAmbientSky:{value:new Mt(.17,.27,.42)},uAmbientGround:{value:new Mt(.04,.06,.048)},uFogColor:{value:new Mt(e)},uFogDensity:{value:n},uTranslucency:{value:.24},uWind:{value:1}},r=new Qe({uniforms:a,vertexShader:`
      uniform float uTime;
      uniform float uWind;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec2 vUv;
      varying vec3 vTint;

      void main() {
        vec3 p = position;
        vec4 base = modelMatrix * instanceMatrix * vec4(p, 1.0);
        float phase = instanceMatrix[3].x * 0.62 + instanceMatrix[3].z * 0.47;
        float h = uv.y;
        float gust = sin(uTime * 1.45 + phase) * 0.07 + sin(uTime * 3.1 + phase * 1.9) * 0.028;
        base.x += gust * h * h * (0.6 + 0.4 * uWind);
        base.z += gust * h * h * 0.55;
        base.y -= abs(gust) * h * 0.08;
        vWorldPos = base.xyz;
        vUv = uv;
        vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #ifdef USE_INSTANCING_COLOR
          vTint = instanceColor;
        #else
          vTint = vec3(0.25, 0.42, 0.16);
        #endif
        gl_Position = projectionMatrix * viewMatrix * base;
      }
    `,fragmentShader:`
      precision highp float;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uAmbientSky;
      uniform vec3 uAmbientGround;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uTranslucency;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec2 vUv;
      varying vec3 vTint;

      void main() {
        vec3 N = normalize(vNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        float h = vUv.y;

        // Ambient occlusion: roots are dark, tips catch the sky.
        float rootAO = smoothstep(0.0, 0.46, h);

        // Sunlight (wrapped diffuse) + sky/ground hemisphere ambient.
        float ndl = dot(N, L);
        float wrap = max((ndl + 0.42) / 1.42, 0.0);
        vec3 ambient = mix(uAmbientGround, uAmbientSky, clamp(N.y * 0.5 + 0.55, 0.0, 1.0));

        // Thin-surface translucency: when the low sun sits behind the grass,
        // blades glow warm yellow-green even though their camera-facing side is shaded.
        float towardSun = pow(clamp(dot(-L, V), 0.0, 1.0), 1.8);
        float thin = 0.5 + 0.5 * (1.0 - abs(dot(N, V)));
        float back = towardSun * thin * (0.35 + 0.85 * smoothstep(0.15, 0.95, h));
        vec3 through = (vTint * 0.9 + vec3(0.13, 0.16, 0.04)) * uSunColor * uTranslucency * back;

        vec3 lit = vTint * (ambient * 1.18 + uSunColor * (wrap * 0.8 + 0.06));
        vec3 col = lit + through;
        // Darken the root zone, lift and warm the tips.
        col *= mix(0.26, 1.06, rootAO);
        col += vTint * uSunColor * 0.035 * h;

        // Soft atmospheric haze.
        float d = distance(cameraPosition, vWorldPos);
        float fog = 1.0 - exp(-uFogDensity * uFogDensity * d * d);
        col = mix(col, uFogColor * 0.8, fog * 0.55);

        gl_FragColor = vec4(col, 1.0);
      }
    `,side:Ie}),o=new Ga(s,r,t);o.name="grass-blades",o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=2;const l=zn(20261),c=new Ge,h=new Mt,{halfL:f,halfW:u}=pn;let p=0,g=0;for(;p<t&&g<t*8;){g++;const x=(l()*2-1)*(f+1.4),d=(l()*2-1)*(u+1.2);if(Wh(x,d,ki,1.04)>.02&&l()<.94)continue;const v=Math.min(Math.hypot((x+34.2)/8.5,d/5.8),Math.hypot((x-34.2)/8.5,d/5.8)),M=Math.hypot(x/4.2,d/3.4);let b=1;v<.95&&(b*=lt(.22,1,de(.15,.95,v))),M<.95&&(b*=lt(.5,1,de(.1,.95,M)));const E=u-Math.abs(d);if(E<2&&(b*=lt(.45,1,E/2)),l()>b)continue;const T=l()*Math.PI*2,_=lt(.06,.165,Math.pow(l(),1.35))*(b<.7?.7:1),S=lt(.65,1.35,l());c.position.set(x,.008,d),c.rotation.set(0,T,0),c.scale.set(S,_,lt(.7,1.2,l())),c.updateMatrix(),o.setMatrixAt(p,c.matrix);const R=l();let y,L,D;R<.035?(y=lt(.105,.135,l()),L=lt(.34,.5,l()),D=lt(.22,.34,l())):R<.075?(y=lt(.085,.105,l()),L=lt(.3,.44,l()),D=lt(.14,.22,l())):(y=lt(.245,.325,l()),L=lt(.4,.62,l()),D=lt(.13,.27,l()));const C=Math.exp(-((x-17)**2+(d-11)**2)/150)+Math.exp(-((x+23)**2+(d+16)**2)/190);l()<C*.16&&(y=.11,L=.42,D=.27),h.setHSL(y,L,D),o.setColorAt(p,h),p++}for(;p<t;)c.position.set(0,-10,0),c.scale.set(.001,.001,.001),c.updateMatrix(),o.setMatrixAt(p,c.matrix),o.setColorAt(p,h.setHSL(.26,.5,.3)),p++;return o.instanceMatrix.needsUpdate=!0,o.instanceColor&&(o.instanceColor.needsUpdate=!0),o.count=t,{mesh:o,material:r,uniforms:a,update(x){a.uTime.value=x}}}const y_=`
  varying vec3 vWorldPos;
  varying vec4 vReflectCoord;

  uniform mat4 uTextureMatrix;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vReflectCoord = uTextureMatrix * wp;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,b_=`
  precision highp float;

  uniform sampler2D tReflection;
  uniform float uTime;
  uniform vec4 uPuddles[${ki.length}];
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uStrength;

  varying vec3 vWorldPos;
  varying vec4 vReflectCoord;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      s += a * vnoise(p);
      p = p * 2.03 + vec2(13.7, 7.1);
      a *= 0.5;
    }
    return s;
  }

  float puddleMask(vec2 p) {
    float mask = 0.0;
    float warp = (fbm(p * 0.62 + 3.0) - 0.5);
    float warp2 = (fbm(p * 1.45 - 8.0) - 0.5);
    for (int i = 0; i < ${ki.length}; i++) {
      vec4 b = uPuddles[i];
      vec2 q = (p - b.xy) / b.zw;
      float d = length(q) + warp * 0.36 + warp2 * 0.15;
      mask = max(mask, smoothstep(1.03, 0.86, d));
    }
    return mask;
  }

  void main() {
    vec2 p = vWorldPos.xz;
    float mask = puddleMask(p);
    if (mask < 0.015) discard;

    // Slow wind ripples + tiny rain-drop rings.
    float t = uTime;
    float n1 = fbm(p * 1.35 + vec2(t * 0.09, -t * 0.055));
    float n2 = fbm(p * 1.55 + vec2(31.0, -12.0) - vec2(t * 0.06, -t * 0.08));
    vec2 ripple = (vec2(n1, n2) - 0.5) * 2.0;
    vec2 micro = vec2(
      vnoise(p * 6.5 + vec2(t * 0.6, 0.0)) - 0.5,
      vnoise(p * 6.5 + vec2(0.0, t * 0.55) + 17.0) - 0.5
    );
    ripple += micro * 0.35;

    // Two gentle expanding rings inside the biggest puddles.
    vec2 rd = p - vec2(0.7, 2.55);
    float rr = length(rd);
    float ringA = sin(rr * 6.5 - t * 2.2) * exp(-rr * 0.42) * 0.5;
    vec2 rd2 = p - vec2(14.0, -17.4);
    float rr2 = length(rd2);
    float ringB = sin(rr2 * 5.2 - t * 1.7 + 1.4) * exp(-rr2 * 0.36) * 0.5;
    vec2 rad = normalize(rd + 1e-4) * ringA + normalize(rd2 + 1e-4) * ringB;
    ripple += rad;

    // Project the planar reflection (already linear HDR from the half-float RT).
    vec2 baseUv = vReflectCoord.xy / max(vReflectCoord.w, 0.0001);
    vec2 distort = ripple * vec2(0.021, 0.03);
    vec2 uvA = clamp(baseUv + distort, vec2(0.002), vec2(0.998));
    vec2 uvB = clamp(baseUv + distort * 0.58 + vec2(0.0035, 0.0), vec2(0.002), vec2(0.998));
    vec3 refl = (texture2D(tReflection, uvA).rgb * 0.62 + texture2D(tReflection, uvB).rgb * 0.38) * vec3(0.5, 0.47, 0.5);

    vec3 V = normalize(cameraPosition - vWorldPos);
    float fres = 0.045 + 0.955 * pow(1.0 - clamp(V.y, 0.0, 1.0), 4.0);

    // Dark, tea-coloured standing water over the sodden turf.
    vec3 waterBase = vec3(0.012, 0.024, 0.031) + vec3(0.012, 0.02, 0.014) * fbm(p * 0.8);
    vec3 col = mix(waterBase, refl, clamp(0.27 + 0.42 * fres, 0.0, 0.8));

    // Fine specular glints where the low sun skims the ripples.
    vec3 N = normalize(vec3(-ripple.x * 0.14, 1.0, -ripple.y * 0.14));
    vec3 H = normalize(normalize(uSunDir) + V);
    float spec = pow(max(dot(N, H), 0.0), 260.0) * 2.8;
    float wide = pow(max(dot(N, H), 0.0), 24.0) * 0.1;
    col += uSunColor * (spec + wide) * (0.35 + 0.65 * mask);

    // Subtle warm bounce at the puddle rim.
    float edge = smoothstep(0.015, 0.28, mask) * (1.0 - smoothstep(0.28, 0.9, mask));
    col += vec3(0.045, 0.034, 0.02) * edge;

    float alpha = mask * mix(0.78, 0.97, fres) * uStrength;
    gl_FragColor = vec4(col, alpha);
  }
`;function T_(i){const t=new Ee(pn.length+2,pn.width+2,1,1);t.rotateX(-Math.PI/2);const e=new Qe({uniforms:{tReflection:{value:null},uTextureMatrix:{value:new Wt},uTime:{value:0},uPuddles:{value:ki.map(s=>new Le(s[0],s[1],s[2],s[3]))},uSunDir:{value:i.sunDir.clone()},uSunColor:{value:new Mt("#ffc78a")},uFogColor:{value:new Mt("#7a5568")},uFogDensity:{value:.0036},uStrength:{value:1}},vertexShader:y_,fragmentShader:b_,transparent:!0,depthWrite:!1,blending:Mi,polygonOffset:!0,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),n=new Rt(t,e);return n.position.y=.033,n.renderOrder=4,n.frustumCulled=!1,n.name="puddles",{mesh:n,material:e}}const w_=`
  uniform float uLength;
  uniform float uStartWidth;
  uniform float uEndWidth;
  varying vec2 vUv;
  varying float vAcross;

  void main() {
    vUv = uv;
    float t = uv.y;
    float w = mix(uStartWidth, uEndWidth, t);
    vec3 p = position;
    p.x = (uv.x - 0.5) * w;
    p.y = t * uLength;
    vAcross = (uv.x - 0.5) * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`,E_=`
  precision highp float;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  uniform float uSeed;
  uniform float uFadeIn;
  uniform float uFadeOut;
  uniform float uStreak;
  varying vec2 vUv;
  varying float vAcross;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      s += a * vnoise(p);
      p = p * 2.07 + vec2(5.2, 1.3);
      a *= 0.5;
    }
    return s;
  }

  void main() {
    float across = abs(vAcross);
    // Soft feathered beam edges, slightly brighter along the core.
    float edge = pow(max(1.0 - across, 0.0), 2.4);
    float along = smoothstep(0.0, uFadeIn, vUv.y) * (1.0 - smoothstep(uFadeOut, 1.0, vUv.y));
    // Shafts of dusty / misty air drifting slowly through the beam.
    float drift = uTime * 0.045;
    float n = fbm(vec2(vUv.x * 3.6 + uSeed, vUv.y * 2.6 - drift + uSeed * 1.31));
    float streak = fbm(vec2(vUv.x * (18.0 + uStreak * 28.0) + uSeed * 3.0, vUv.y * 1.4 - drift * 0.6));
    float density = 0.48 + 0.52 * n;
    density *= mix(0.72, 1.18, streak);
    float alpha = edge * along * density * uIntensity;
    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`;class A_{constructor({start:t,end:e,startWidth:n=.5,endWidth:s=5,color:a="#ffd9a8",intensity:r=.16,seed:o=1,fadeIn:l=.06,fadeOut:c=.75,streak:h=.5,roll:f=70,planes:u=2}){this.start=t.clone(),this.end=e.clone(),this.dir=new N().subVectors(e,t),this.length=this.dir.length(),this.dir.normalize(),this.group=new Ce,this.group.frustumCulled=!1,this.materials=[];const p=new Ee(1,1,1,1);for(let g=0;g<u;g++){const x=new Qe({uniforms:{uLength:{value:this.length},uStartWidth:{value:n},uEndWidth:{value:s},uColor:{value:new Mt(a)},uIntensity:{value:r*.62/Math.sqrt(u)},uTime:{value:0},uSeed:{value:o+g*3.17},uFadeIn:{value:l},uFadeOut:{value:c},uStreak:{value:h}},vertexShader:w_,fragmentShader:E_,transparent:!0,depthWrite:!1,depthTest:!0,blending:Bn,side:Ie}),d=new Rt(p,x);d.frustumCulled=!1,d.renderOrder=8,d.rotation.y=g*Math.PI/u+(g>0?.35:0),this.materials.push(x),this.group.add(d)}}update(t,e){const n=new N().subVectors(t.position,this.start),s=n.sub(this.dir.clone().multiplyScalar(n.dot(this.dir)));s.lengthSq()<1e-8&&s.set(0,0,1),s.normalize();const a=new N().crossVectors(this.dir,s).normalize(),r=new Wt().makeBasis(a,this.dir,s);this.group.position.copy(this.start),this.group.quaternion.setFromRotationMatrix(r);for(const o of this.materials)o.uniforms.uTime.value=e}}class R_{constructor(){this.beams=[],this.group=new Ce}add(t){const e=new A_(t);return this.beams.push(e),this.group.add(e.group),e}update(t,e){for(const n of this.beams)n.update(t,e)}}function C_(i,{count:t=500}={}){const e=zn(5531),n=new Float32Array(t*3),s=new Float32Array(t),a=new Float32Array(t);for(let c=0;c<t;c++)n[c*3]=(e()*2-1)*46,n[c*3+1]=.4+e()*11,n[c*3+2]=(e()*2-1)*34,s[c]=e()*100,a[c]=.6+e()*2.4;const r=new Ue;r.setAttribute("position",new Je(n,3)),r.setAttribute("aSeed",new Je(s,1)),r.setAttribute("aSize",new Je(a,1));const o=new Qe({uniforms:{uTime:{value:0},uColor:{value:new Mt(1,.72,.46)},uPixelRatio:{value:Math.min(1.5,window.devicePixelRatio||1)}},vertexShader:`
      attribute float aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.11 + aSeed * 1.7) * 2.6 + sin(uTime * 0.37 + aSeed) * 0.5;
        p.y += sin(uTime * 0.23 + aSeed * 2.3) * 0.9;
        p.z += cos(uTime * 0.09 + aSeed * 1.3) * 2.1;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float twinkle = 0.55 + 0.45 * sin(uTime * 0.8 + aSeed * 5.0);
        gl_PointSize = clamp(aSize * uPixelRatio * (90.0 / max(-mv.z, 1.0)), 1.0, 7.0);
        vAlpha = twinkle * smoothstep(1.5, 8.0, -mv.z) * smoothstep(65.0, 30.0, -mv.z);
      }
    `,fragmentShader:`
      precision highp float;
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.05, length(c)) * vAlpha;
        gl_FragColor = vec4(uColor * a * 0.6, a * 0.45);
      }
    `,transparent:!0,depthWrite:!1,blending:Bn}),l=new cl(r,o);return l.frustumCulled=!1,l.renderOrder=7,l.name="dust-motes",{points:l,material:o,update(c){o.uniforms.uTime.value=c}}}class P_{constructor(t,{height:e=.032,resolutionScale:n=.55,maxWidth:s=1024,hidden:a=[]}={}){this.renderer=t,this.height=e,this.resolutionScale=n,this.maxWidth=s,this.hidden=a,this.virtualCamera=new bn,this.virtualCamera.layers.set(0),this.textureMatrix=new Wt,this.clipPlane=new ni(new N(0,1,0),-e+.002),this.biasMatrix=new Wt().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),this.target=new cn(512,288,{type:We,minFilter:Me,magFilter:Me,depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),this.target.texture.name="PlanarReflection",this._v=new N,this._look=new N,this._up=new N,this._fwd=new N,this._camPos=new N,this._quat=new Rn,this._size=new Et}setSize(t,e){const n=Math.max(256,Math.min(this.maxWidth,Math.round(t*this.resolutionScale))),s=Math.max(144,Math.round(n*e/t));this.target.setSize(n,s)}update(t,e){const n=this.renderer;n.getDrawingBufferSize(this._size);const s=this.target.width,a=this.target.height;if(s===0||a===0)return;e.updateMatrixWorld(),this._camPos.setFromMatrixPosition(e.matrixWorld),this._quat.setFromRotationMatrix(e.matrixWorld),this._fwd.set(0,0,-1).applyQuaternion(this._quat),this._up.set(0,1,0).applyQuaternion(this._quat);const r=this.height;this.virtualCamera.position.set(this._camPos.x,2*r-this._camPos.y,this._camPos.z),this._look.set(this._camPos.x+this._fwd.x,2*r-(this._camPos.y+this._fwd.y),this._camPos.z+this._fwd.z),this.virtualCamera.up.set(this._up.x,-this._up.y,this._up.z),this.virtualCamera.lookAt(this._look),this.virtualCamera.near=e.near,this.virtualCamera.far=e.far,this.virtualCamera.projectionMatrix.copy(e.projectionMatrix),this.virtualCamera.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.virtualCamera.updateMatrixWorld(),this.virtualCamera.matrixWorldInverse.copy(this.virtualCamera.matrixWorld).invert(),this.textureMatrix.copy(this.biasMatrix).multiply(this.virtualCamera.projectionMatrix).multiply(this.virtualCamera.matrixWorldInverse);const o=n.getRenderTarget(),l=n.clippingPlanes,c=n.shadowMap.autoUpdate,h=n.xr.enabled,f=n.autoClear;for(const u of this.hidden)u&&(u.visible=!1);n.xr.enabled=!1,n.shadowMap.autoUpdate=!1,n.clippingPlanes=[this.clipPlane],n.autoClear=!0,n.setRenderTarget(this.target),n.clear(),n.render(t,this.virtualCamera),n.setRenderTarget(o),n.clippingPlanes=l,n.shadowMap.autoUpdate=c,n.xr.enabled=h,n.autoClear=f;for(const u of this.hidden)u&&(u.visible=!0)}}class L_{constructor(t=3.3){this.pos=[],this.nrm=[],this.uv=[],this.col=[],this.idx=[],this.tile=t}quad(t,e,n,s,a,r,o,l,c,h,f,u){const p=new N().subVectors(e,t),g=new N().subVectors(s,t),x=new N().crossVectors(p,g).normalize(),d=this.pos.length/3;for(const m of[t,e,n,s])this.pos.push(m.x,m.y,m.z);for(let m=0;m<4;m++)this.nrm.push(x.x,x.y,x.z);for(const m of[a,r,o,l])this.uv.push(m[0],m[1]);for(const m of[c,h,f,u])this.col.push(m,m,m);this.idx.push(d,d+1,d+2,d,d+2,d+3)}build(){const t=new Ue;return t.setAttribute("position",new ee(this.pos,3)),t.setAttribute("normal",new ee(this.nrm,3)),t.setAttribute("uv",new ee(this.uv,2)),t.setAttribute("color",new ee(this.col,3)),t.setIndex(this.idx),t.computeBoundingSphere(),t}}function D_(i,t,e,n,s=1,a=1){const r=new Ue,o=[i,t,e,n].flatMap(p=>[p.x,p.y,p.z]),l=new N().subVectors(t,i),c=new N().subVectors(n,i),h=new N().crossVectors(l,c).normalize(),f=[h.x,h.y,h.z,h.x,h.y,h.z,h.x,h.y,h.z,h.x,h.y,h.z],u=[0,0,s,0,s,a,0,a];return r.setAttribute("position",new ee(o,3)),r.setAttribute("normal",new ee(f,3)),r.setAttribute("uv",new ee(u,2)),r.setIndex([0,1,2,0,2,3]),r}function ls(i,t,e,n,s){const a=i.distanceTo(t),r=new fe(a,e,n),o=new Rt(r,s);return o.position.copy(i).add(t).multiplyScalar(.5),o.quaternion.setFromUnitVectors(new N(1,0,0),new N().subVectors(t,i).normalize()),o.castShadow=!1,o.receiveShadow=!1,o}function I_(){const i=new fe(.46,.07,.42);i.translate(0,.43,.03);const t=new fe(.46,.12,.05);t.translate(0,.38,.24);const e=new fe(.46,.4,.06);return e.translate(0,.68,-.19),x_([i,e,t],!1)}function Yr(i,t,e,n,s,a=.56){const r=new Ee(i,t,e,n),o=r.attributes.position,l=r.attributes.uv,c=new Float32Array(o.count*3),h=i/4/a,f=t/4/a;for(let u=0;u<o.count;u++){let p=o.getX(u),g=o.getY(u),x=o.getZ(u);const d=(p+i/2)/i,m=(g+t/2)/t;let v=.82;s==="back"?(x+=.34*Math.sin(Math.PI*d)*Math.sin(Math.PI*m)+.04*Math.sin(d*9),v=.36+.45*Math.sin(Math.PI*d)*(.55+.45*(1-m))-.12*(1-m)):s==="left"||s==="right"?(x+=(s==="left"?-1:1)*.12*Math.sin(Math.PI*d)*Math.sin(Math.PI*m),v=.95-.52*d-.08*(1-m)):s==="top"&&(x-=.16*Math.sin(Math.PI*d)*Math.sin(Math.PI*m),v=.36+.24*(1-Math.abs(d-.5)*2)*.4),o.setXYZ(u,p,g,x),l.setXY(u,d*h,m*f),c[u*3]=v,c[u*3+1]=v,c[u*3+2]=v}return r.setAttribute("color",new Je(c,3)),r.computeVertexNormals(),r}function U_(i,t,e,n,s){const o=re(1024,256),l=o.getContext("2d"),c=l.createLinearGradient(0,0,0,256);c.addColorStop(0,e),c.addColorStop(1,"#080d16"),l.fillStyle=c,l.fillRect(0,0,1024,256),l.fillStyle=s,l.fillRect(0,0,26,256),l.fillRect(998,0,26,256);for(let u=0;u<8;u++)l.fillStyle=`rgba(255,255,255,${.03+u%2*.02})`,l.fillRect(40+u*124,0,42,256);l.fillStyle=n,l.textAlign="center",l.textBaseline="middle",l.font='400 176px "Bebas Neue", "Arial Narrow", Impact, sans-serif',l.fillText(i,1024/2,256/2-12),l.font='700 30px "Barlow Condensed", sans-serif',l.fillStyle=s,l.fillText(t,1024/2,222);const h=zn(i.length*77+3);for(let u=0;u<40;u++)l.fillStyle=`rgba(0,0,0,${h()*.14})`,l.fillRect(h()*1024,h()*256,40+h()*120,2+h()*14);const f=l.createLinearGradient(0,0,1024,0);for(let u=0;u<8;u++)f.addColorStop(u/7,u%2?"rgba(0,0,0,0.16)":"rgba(255,255,255,0.06)");return l.fillStyle=f,l.fillRect(0,0,1024,256),me(o,{srgb:!0,wrap:!1})}class N_{constructor(t,e,n,s,a="high"){this.renderer=t,this.scene=e,this.mats=n,this.sky=s,this.quality=a,this.time=0,this.group=new Ce,this.group.name="stadium",e.add(this.group),this.scoreboardState={home:0,away:0,clock:"03:00",note:"COUP D’ENVOI"},this.lastScoreboardDraw=0,this.grass=null,this.puddles=null,this.beams=new R_,this.dust=null,this.planar=null,this.lamps=[],this._setupAtmosphere(),this._buildGroundAndPitch(),this._buildLines(),this._buildGoals(),this._buildStands(),this._buildRoofs(),this._buildAdBoards(),this._buildDugouts(),this._buildFloodlights(),this._buildScoreboard(),this._buildBackdrop(),this._setupGrassAndWater(),this._setupLightShafts()}_setupAtmosphere(){const{scene:t,sky:e}=this;t.background=e.background,t.backgroundIntensity=1,t.environment=e.environment,t.environmentIntensity=.58,t.fog=new ol(8017256,.0036);const n=new wf(10335464,3943466,.5);t.add(n),this.hemi=n;const s=new gc(16756838,2.6);s.position.copy(e.sunLightDir).multiplyScalar(95),s.target.position.set(0,0,0),s.castShadow=!0;const a=this.quality==="low"?1024:2048;s.shadow.mapSize.set(a,a),s.shadow.camera.left=-49,s.shadow.camera.right=49,s.shadow.camera.top=46,s.shadow.camera.bottom=-46,s.shadow.camera.near=25,s.shadow.camera.far=190,s.shadow.bias=-35e-5,s.shadow.normalBias=.045,s.shadow.radius=3.5,t.add(s),t.add(s.target),this.sun=s;const r=new gc(8299240,.4);r.position.set(-35,28,-30),t.add(r),this.fill=r}_buildGroundAndPitch(){const{group:t,mats:e}=this,{length:n,width:s}=pn,a=new Ee(220,220,1,1);a.rotateX(-Math.PI/2);const r=e.apron.clone();r.map=e.apron.map.clone(),r.normalMap=e.apron.normalMap.clone(),r.roughnessMap=e.apron.roughnessMap.clone();for(const p of[r.map,r.normalMap,r.roughnessMap])p.repeat.set(46,46),p.needsUpdate=!0;const o=new Rt(a,r);o.position.y=-.035,o.receiveShadow=!0,o.name="apron",t.add(o);const l=new Ee(n+8.5,s+8.5,1,1);l.rotateX(-Math.PI/2);const c=e.apron.clone();c.map=e.apron.map.clone(),c.normalMap=e.apron.normalMap.clone(),c.roughnessMap=e.apron.roughnessMap.clone();for(const p of[c.map,c.normalMap,c.roughnessMap])p.repeat.set(14,10),p.needsUpdate=!0;const h=new Rt(l,c);h.position.y=-.018,h.receiveShadow=!0,t.add(h);const f=new Ee(n,s,28,20);f.rotateX(-Math.PI/2);const u=new Rt(f,e.pitch);u.receiveShadow=!0,u.name="pitch",t.add(u)}_buildLines(){const{group:t,mats:e}=this,{halfL:n,halfW:s,lineW:a,boxDepth:r,boxHalfW:o,sixDepth:l,sixHalfW:c,centerR:h,spotDist:f}=pn,u=.016,p=new ue({...e.lineBase,side:Ie});this.lineMat=p;const g=(d,m,v,M,b=a,E=u)=>{const T=v-d,_=M-m,S=Math.hypot(T,_),R=new Ee(S,b,1,1),y=R.attributes.uv;for(let D=0;D<y.count;D++)y.setXY(D,y.getX(D)*(S/2.3),y.getY(D)*.42+.3);R.rotateX(-Math.PI/2),R.rotateY(-Math.atan2(_,T));const L=new Rt(R,p);L.position.set((d+v)/2,E,(m+M)/2),L.receiveShadow=!0,t.add(L)},x=(d,m,v,M,b,E,T=u)=>{const _=new or(v-M/2,v+M/2,Math.max(24,Math.round(E*22)),1,b,E),S=_.attributes.position,R=_.attributes.uv;for(let L=0;L<S.count;L++){const D=Math.atan2(S.getY(L),S.getX(L)),C=(Math.hypot(S.getX(L),S.getY(L))-(v-M/2))/M;R.setXY(L,D/(Math.PI*2)*26+10,.28+Z(C,0,1)*.44)}_.rotateX(-Math.PI/2);const y=new Rt(_,p);y.position.set(d,T,m),y.receiveShadow=!0,t.add(y)};g(-n,-s,n,-s),g(-n,s,n,s),g(-n,-s,-n,s),g(n,-s,n,s),g(0,-s,0,s),x(0,0,h,a,0,Math.PI*2,u+.002);for(const d of[-1,1]){const m=d*n,v=d*(n-r),M=d*(n-l);g(v,-o,v,o),g(m,-o,v,-o),g(m,o,v,o),g(M,-c,M,c),g(m,-c,M,-c),g(m,c,M,c);const b=d*(n-f);x(b,0,.17,.17,0,Math.PI*2,u+.002);const E=6.2,T=(r-f)/E,_=Math.acos(Z(T,-1,1));d<0?x(b,0,E,a,-_,_*2,u+.001):x(b,0,E,a,Math.PI-_,_*2,u+.001),x(d*n,-s,1,a,d>0?Math.PI*.5:-Math.PI*.5,Math.PI*.5,u+.001),x(d*n,s,1,a,d>0?Math.PI:Math.PI*1.5,Math.PI*.5,u+.001)}x(0,0,.19,.19,0,Math.PI*2,u+.002);for(const d of[-1,1])for(const m of[-1,1]){const v=new Rt(new yn(.022,.025,1.55,8),e.rustMat);v.position.set(d*n,.775,m*s),v.castShadow=!0,t.add(v);const M=new Ue;M.setAttribute("position",new ee([0,0,0,.48,-.14,.06,0,-.32,0],3)),M.setIndex([0,1,2]),M.computeVertexNormals();const b=new Rt(M,e.flagMats[d*m>0?0:1]);b.position.set(d*n,1.5,m*s),b.rotation.y=d>0?Math.PI*.85:-Math.PI*.15,t.add(b)}}_buildGoals(){const{group:t,mats:e}=this,{halfL:n}=pn,{halfW:s,height:a,depth:r,postR:o}=rn;for(const l of[-1,1]){const c=new Ce;c.position.set(l*n,0,0),l<0&&(c.rotation.y=Math.PI);const h=new yn(o,o,a,14,1);for(const x of[-s,s]){const d=new Rt(h,e.goalFrame);d.position.set(0,a/2,x),d.castShadow=!0,d.receiveShadow=!0,c.add(d);const m=new Rt(new yn(o*.62,o*.62,a,10),e.goalFrame);m.position.set(r,a/2,x),m.castShadow=!0,c.add(m);const v=new Rt(new yn(o*.58,o*.58,r,10),e.goalFrame);v.rotation.z=Math.PI/2,v.position.set(r/2,a,x),c.add(v);const M=new Rt(new yn(o*.5,o*.5,r,8),e.goalFrame);M.rotation.z=Math.PI/2,M.position.set(r/2,.08,x),c.add(M);const b=ls(new N(r*.72,a,x),new N(r,.08,x),o*1.1,o*1.1,e.goalFrame);c.add(b)}const f=new Rt(new yn(o,o,s*2+o*2,14,1),e.goalFrame);f.rotation.x=Math.PI/2,f.position.set(0,a,0),f.castShadow=!0,c.add(f);const u=new Rt(Yr(s*2,a,16,10,"back"),e.netMat);u.geometry.rotateY(Math.PI/2),u.position.set(r,a/2,0),c.add(u);const p=new Rt(Yr(s*2,r,16,8,"top"),e.netMat);p.geometry.rotateX(-Math.PI/2),p.position.set(r/2,a,0),c.add(p);for(const x of[-1,1]){const d=new Rt(Yr(r,a,10,10,x<0?"left":"right"),e.netMat);d.position.set(r/2,a/2,x*s),d.rotation.y=Math.PI,c.add(d)}const g=new Rt(new Ee(s*2.5,r+.7),e.shadowBlob);g.rotation.x=-Math.PI/2,g.position.set(r*.64,.026,0),g.material=e.shadowBlob.clone(),g.material.opacity=.62,g.renderOrder=3,c.add(g),t.add(c)}}_buildStands(){const{group:t,mats:e}=this,n=zn(8801),s=[{key:"north",frontCenter:new N(0,0,pn.halfW+6.2),dir:new N(0,0,1),along:new N(1,0,0),halfSpan:41.5,rows:9,tread:1.02,rise:.7,y0:1.12,backHeight:2.5,roofed:!0,side:1,aisles:[-27.6,-9.4,9.4,27.6],aisleHalf:.72},{key:"south",frontCenter:new N(0,0,-30.2),dir:new N(0,0,-1),along:new N(1,0,0),halfSpan:41.5,rows:9,tread:1.02,rise:.7,y0:1.12,backHeight:2.5,roofed:!0,side:-1,aisles:[-27.6,-9.4,9.4,27.6],aisleHalf:.72},{key:"east",frontCenter:new N(pn.halfL+6.2,0,0),dir:new N(1,0,0),along:new N(0,0,1),halfSpan:28.6,rows:8,tread:.96,rise:.66,y0:.98,backHeight:1.15,roofed:!1,side:2,aisles:[-15.2,0,15.2],aisleHalf:.72},{key:"west",frontCenter:new N(-42.2,0,0),dir:new N(-1,0,0),along:new N(0,0,1),halfSpan:28.6,rows:8,tread:.96,rise:.66,y0:.98,backHeight:1.15,roofed:!1,side:-2,aisles:[-15.2,0,15.2],aisleHalf:.72}];this.standSpecs=s;const a=[],r=[];for(const f of s){const u=new L_(3.3),{frontCenter:p,dir:g,along:x,halfSpan:d,rows:m,tread:v,rise:M,y0:b,backHeight:E}=f,T=(B,H,tt)=>new N(p.x+g.x*B+x.x*H,tt,p.z+g.z*B+x.z*H),_=3.3,S=B=>{const H=de(0,2.8,d-Math.abs(B));let tt=lt(.62,1,H);for(const nt of f.aisles){const ut=Math.abs(B-nt);ut<f.aisleHalf?tt*=.72:ut<f.aisleHalf+.8&&(tt*=lt(.74,1,de(f.aisleHalf,f.aisleHalf+.8,ut)))}return tt*(.92+.1*Math.abs(Math.sin(B*.37+f.side)))},R=b+(m-1)*M;for(let B=0;B<m;B++){const H=B*v,tt=(B+1)*v,nt=B===0?0:b+(B-1)*M,ut=b+B*M,Y=[-d,-d/2,0,d/2,d];for(let it=0;it<Y.length-1;it++){const ct=Y[it],Tt=Y[it+1],dt=S(ct),Ot=S(Tt),le=(ct+Tt)/2,Ct=S(le);u.quad(T(H,ct,nt),T(H,Tt,nt),T(H,Tt,ut),T(H,ct,ut),[(ct+d)/_,(H+nt)/_],[(Tt+d)/_,(H+nt)/_],[(Tt+d)/_,(H+ut)/_],[(ct+d)/_,(H+ut)/_],.3*Math.max(dt,.72),.3*Math.max(Ot,.72),.78*Ct,.78*Ct),u.quad(T(H,ct,ut),T(H,Tt,ut),T(tt,Tt,ut),T(tt,ct,ut),[(ct+d)/_,(H+ut)/_],[(Tt+d)/_,(H+ut)/_],[(Tt+d)/_,(tt+ut)/_],[(ct+d)/_,(tt+ut)/_],.74*Math.max(dt,.72),.74*Math.max(Ot,.72),1*Ct,1*Ct)}}const y=m*v,L=R+E;u.quad(T(y,-d,R-.3),T(y,d,R-.3),T(y,d,L),T(y,-d,L),[0,(y+R)/_],[2*d/_,(y+R)/_],[2*d/_,(y+L)/_],[0,(y+L)/_],.48,.48,.3,.3);for(const B of[-d,d])u.quad(T(0,B,0),T(y,B,0),T(y,B,L),T(0,B,L),[0,0],[y/_,0],[y/_,L/_],[0,L/_],.42,.58,.4,.34);const D=new Rt(u.build(),e.concreteMat);D.receiveShadow=!0,D.castShadow=!1,D.name=`stand-${f.key}`,t.add(D),f.topRowY=R,f.roofBaseY=L,f.sBack=y,f.P=T;const C=new Rn().setFromUnitVectors(new N(0,0,1),g.clone().negate()),I=new Wt,F=new Ge,G=new Mt,k=f.key==="east"?.34:f.key==="west"?.12:.22,V=f.key==="west"?.34:f.key==="east"?.12:.2;for(let B=0;B<m;B++){const H=b+B*M,tt=(B+.54)*v;for(let nt=-d+.85;nt<=d-.85;nt+=.63){if(f.aisles.some(le=>Math.abs(nt-le)<f.aisleHalf+.15)||n()<.055)continue;const Y=T(tt,nt,H);F.position.copy(Y),F.quaternion.copy(C),F.scale.setScalar(.97+n()*.06),F.updateMatrix(),I.copy(F.matrix),a.push(I.clone());const it=n(),ct=it<k+n()*.08,Tt=!ct&&it<k+V+.08,dt=!ct&&!Tt&&it<k+V+.13;ct?G.set("#b97d1f"):Tt?G.set("#128b8a"):dt?G.set("#bdb7a8"):G.set("#222c40");const Ot=.72+n()*.36;G.multiplyScalar(Ot),n()<.18&&G.lerp(new Mt("#8d8c88"),.22),r.push(G.clone())}}}const o=I_(),l=new ue({color:16777215,roughness:.56,metalness:.12,envMapIntensity:.8,normalMap:e.textures.concrete.normalMap,normalScale:new Et(.18,.18)}),c=new Ga(o,l,a.length);c.name="stadium-seats";for(let f=0;f<a.length;f++)c.setMatrixAt(f,a[f]),c.setColorAt(f,r[f]);c.instanceMatrix.needsUpdate=!0,c.instanceColor&&(c.instanceColor.needsUpdate=!0),c.receiveShadow=!0,c.castShadow=!1,c.frustumCulled=!1,t.add(c);const h=[{text:"ALLEZ L’AMBRE",sub:"FIERTÉ DE L’OUEST · DEPUIS 1924",bg:"#9a5b09",fg:"#fff3da",accent:"#ffc24a",x:-19,z:28.15,ry:Math.PI,side:1},{text:"MARÉE UN JOUR",sub:"LE RESSAC NE S’ARRÊTE JAMAIS",bg:"#0b5259",fg:"#f6f2e7",accent:"#23d4cf",x:19,z:28.15,ry:Math.PI,side:1},{text:"NUIT DE DERBY",sub:"STADE MUNICIPAL · 18:42",bg:"#141b2e",fg:"#f4e7cd",accent:"#f5a623",x:-19,z:-28.15,ry:0,side:-1},{text:"TOUS ENSEMBLE",sub:"RAFALE 360 · FOOTBALL DU SOIR",bg:"#222b3e",fg:"#f5eedf",accent:"#1fc2bf",x:19,z:-28.15,ry:0,side:-1}];for(const f of h){const u=U_(f.text,f.sub,f.bg,f.fg,f.accent);u.anisotropy=e.aniso;const p=new ue({map:u,roughness:.82,metalness:0,side:Ie,envMapIntensity:.6}),g=new Rt(new Ee(5.6,1.15,12,2),p),x=g.geometry.attributes.position;for(let d=0;d<x.count;d++){const m=x.getX(d),v=x.getY(d);x.setZ(d,Math.sin(m*1.35+f.side)*.09+Math.cos(v*5)*.03)}g.geometry.computeVertexNormals(),g.position.set(f.x,8.86,f.z),g.rotation.y=f.ry,t.add(g)}}_buildRoofs(){const{group:t,mats:e}=this,n=[-30,-15,0,15,30],s=11.4,a=-1.75,r=10.55,o=9.32,l=10.42,c=e.roofMetal;for(const h of this.standSpecs){if(!h.roofed)continue;const{frontCenter:f,dir:u,P:p,sBack:g,roofBaseY:x}=h,d=(M,b,E)=>new N(f.x+u.x*M+b,E,f.z+u.z*M);for(const M of n){const b=d(a,M-s/2,o),E=d(a,M+s/2,o),T=d(r,M+s/2,l),_=d(r,M-s/2,l),S=new Rt(D_(b,E,T,_,3.4,4),c);S.name="roof-bay",t.add(S);for(const C of[-s/2+.25,0,s/2-.25]){const I=d(a-.1,M+C,o-.13),F=d(r+.1,M+C,l-.13);t.add(ls(I,F,.12,.16,e.rustMat))}const R=d(a,M-s/2,o-.16),y=d(a,M+s/2,o-.16);t.add(ls(R,y,.2,.26,e.rustMat));const L=d(r,M-s/2,l-.16),D=d(r,M+s/2,l-.16);t.add(ls(L,D,.2,.26,e.rustMat));for(const C of[-s/2+.25,s/2-.25]){const I=d(g-.2,M+C,x-.1),F=d(r-.2,M+C,l-.2);t.add(ls(I,F,.17,.2,e.rustMat))}}const m=d(a-.04,-41.5,o-.05),v=d(a-.04,41.5,o-.05);t.add(ls(m,v,.26,.34,e.rustMat))}}_buildAdBoards(){const{group:t,mats:e}=this,{halfL:n,halfW:s}=pn,a=(o,l,c,h,f=4.05,u=.92)=>{const p=e.adBoards[h%e.adBoards.length],g=new Rt(new Ee(f,u),p);g.position.set(o,.62,l),g.rotation.y=c,t.add(g);const x=new Rt(new fe(f+.06,u+.08,.09),e.bench.darkMetal);x.position.set(o-Math.sin(c)*.055,.62,l-Math.cos(c)*.055),x.rotation.y=c,x.castShadow=!1,t.add(x);for(const d of[-f/2+.35,f/2-.35]){const m=new Rt(new fe(.12,.2,.44),e.bench.darkMetal);m.position.set(o+Math.cos(c)*d,.1,l-Math.sin(c)*d),m.rotation.y=c,t.add(m)}};for(const o of[-1,1]){let l=o>0?0:2;for(let c=-31.5;c<=31.51;c+=4.3)a(c,o*(s+2.35),o>0?Math.PI:0,l++)}for(const o of[-1,1]){let l=o>0?1:3;for(let c=-10.5;c<=10.51;c+=4.3)a(o*(n+4.45),c,o>0?-Math.PI/2:Math.PI/2,l++,4,.92)}const r=e.shadowBlob.clone();r.opacity=.4;for(const o of[-1,1]){const l=new Rt(new Ee(66,1.8),r);l.rotation.x=-Math.PI/2,l.position.set(0,.021,o*(s+2.15)),l.renderOrder=3,t.add(l)}}_buildDugouts(){const{group:t,mats:e}=this,{halfW:n}=pn,{bench:s}=e,a=e.shadowBlob.clone();for(const r of[-1,1]){const o=new Ce;o.position.set(-2,0,r*(n+4.15)),o.rotation.y=r>0?Math.PI:0;const l=new Rt(new fe(10.4,.12,2.5),e.concretePlain);l.position.y=.06,l.receiveShadow=!0,o.add(l);const c=new Rt(new Ee(11.2,3.2),a);c.material=a.clone(),c.material.opacity=.55,c.rotation.x=-Math.PI/2,c.position.set(0,.132,.08),o.add(c);const h=new Rt(new fe(9.2,.34,.72),s.rubber);h.position.set(0,.34,.42),o.add(h);const f=s.seat;for(let v=0;v<7;v++){const M=new Rt(new fe(1.08,.08,.56),f);M.position.set(-3.96+v*1.32,.55,.4),M.castShadow=!0,M.receiveShadow=!0,o.add(M);const b=new Rt(new fe(1.08,.56,.07),f);b.position.set(-3.96+v*1.32,.85,.68),b.castShadow=!0,o.add(b)}const u=new Rt(new Ee(9.3,1),e.shadowBlob.clone());u.material.opacity=.82,u.rotation.x=-Math.PI/2,u.position.set(0,.136,.44),o.add(u);const p=s.darkMetal,g=new Rt(new fe(10.6,.13,2.75),p);g.position.set(0,2.46,-.02),g.rotation.x=-.055,g.castShadow=!0,o.add(g);const x=new Rt(new fe(10.64,.06,.1),e.rustMat);x.position.set(0,2.42,1.34),o.add(x);for(const v of[-5.15,-1.72,1.72,5.15]){const M=new Rt(new fe(.11,2.42,.11),p);M.position.set(v,1.26,-1.2),M.castShadow=!0,o.add(M)}for(const v of[-5.15,5.15]){const M=new Rt(new fe(.11,2.4,.11),p);M.position.set(v,1.25,1.1),M.castShadow=!0,o.add(M)}const d=new Rt(new Ee(10,1.92,8,2),e.glass);d.position.set(0,1.42,-1.2),d.renderOrder=5,o.add(d);for(const v of[-5.15,5.15]){const M=new Rt(new Ee(2.1,1.35),e.glass);M.position.set(v,1.3,-.1),M.rotation.y=Math.PI/2,M.renderOrder=5,o.add(M)}const m=new Rt(new fe(.9,.42,.48),new ue({color:15196884,roughness:.45,metalness:.1}));m.position.set(4.2,.32,-.82),m.castShadow=!0,o.add(m),t.add(o),o.updateMatrixWorld(!0)}}_buildFloodlights(){const{group:t,mats:e}=this,n=new hi({color:new Mt(6.5,5.6,4.1)});this.lampMat=n;const s=e.bench.darkMetal,a=[[-1,-1],[1,-1],[-1,1],[1,1]],r=a.map(([o,l])=>new N(o*44.5,0,l*33.2));this.mastPositions=r,a.forEach(([o,l],c)=>{const h=r[c],f=new Ce;f.position.copy(h);for(let E=0;E<3;E++){const T=E/3*Math.PI*2,_=new Rt(new yn(.1,.16,20,8),e.rustMat);_.position.set(Math.cos(T)*.34,10,Math.sin(T)*.34),_.castShadow=!0,f.add(_)}for(let E=.8;E<19.5;E+=1.55){new N(h.x*0,E,0);const T=new Rt(new vi(.4,.035,5,10),e.rustMat);T.rotation.x=Math.PI/2,T.position.y=E,f.add(T)}const u=new Rt(new fe(1.5,.55,1.5),e.concretePlain);u.position.y=.27,u.receiveShadow=!0,f.add(u),t.add(f);const p=new N(h.x,19.4,h.z),g=new N(-o*8,0,-l*3),x=new Ce;x.position.copy(p),x.lookAt(g);const d=new Rt(new fe(4.9,2.45,.36),s);d.position.z=-.2,d.castShadow=!0,x.add(d);const m=new fe(.62,.46,.12);for(let E=0;E<3;E++)for(let T=0;T<6;T++){const _=new Rt(m,n);_.position.set(-2.02+T*.808,-.78+E*.78,.05),x.add(_);const S=new Rt(new fe(.72,.56,.06),s);S.position.set(-2.02+T*.808,-.78+E*.78+.29,.02),x.add(S)}const v=new vh({map:e.textures.glowMap,color:new Mt(1,.82,.58),transparent:!0,opacity:.7,blending:Bn,depthWrite:!1,depthTest:!0}),M=new uf(v);M.scale.set(10.5,8,1),M.position.z=.7,x.add(M),t.add(x);const b=new Af(16768176,1050,85,.58,.78,1.55);b.position.copy(p),b.target.position.copy(g),t.add(b),t.add(b.target),this.lamps.push(b)})}_buildScoreboard(){const{group:t,mats:e}=this,n=1024,s=416;this.screenCanvas=re(n,s),this.screenCtx=this.screenCanvas.getContext("2d"),this.screenTexture=me(this.screenCanvas,{srgb:!0,wrap:!1}),this.screenTexture.anisotropy=e.aniso;const a=new hi({map:this.screenTexture,color:new Mt(1.75,1.72,1.65),toneMapped:!0}),r=pn.halfL+5.6,o=10.15,l=new Ce;l.position.set(r,o,0);const c=new Rt(new Ee(11.4,4.65),a);c.rotation.y=-Math.PI/2,c.position.x=-.23,l.add(c);const h=new Rt(new fe(.46,5.15,12),e.bench.darkMetal);l.add(h);for(const p of[-4.5,4.5]){const g=new Rt(new fe(.34,8.2,.34),e.rustMat);g.position.set(.25,-6.2,p),g.castShadow=!0,l.add(g)}const f=new Rt(new fe(.52,.16,12.15),e.rustMat);f.position.set(-.02,2.6,0),l.add(f);const u=f.clone();u.position.y=-2.6,l.add(u),t.add(l),this.screenMesh=l,this._drawScoreboard(!0)}_drawScoreboard(){const t=this.screenCtx,e=this.screenCanvas.width,n=this.screenCanvas.height,s=this.scoreboardState,a=t.createLinearGradient(0,0,e,n);a.addColorStop(0,"#091120"),a.addColorStop(.55,"#101c30"),a.addColorStop(1,"#070c16"),t.fillStyle=a,t.fillRect(0,0,e,n),t.fillStyle="rgba(255,255,255,0.028)";for(let o=0;o<n;o+=8)t.fillRect(0,o,e,3);t.fillStyle="#f5a623",t.fillRect(0,0,e,46),t.fillStyle="#0b1220",t.font='400 36px "Bebas Neue", "Arial Narrow", sans-serif',t.textBaseline="middle",t.textAlign="left",t.fillText("STADE MUNICIPAL · DERBY DU SOIR",28,25),t.textAlign="right",t.fillText("RAFALE 360",e-28,25);const r=(o,l,c,h)=>{t.textAlign=h,t.fillStyle=l,t.font='400 96px "Bebas Neue", "Arial Narrow", sans-serif',t.fillText(o,c,176)};r(Qt[0].name,"#ffc257",318,"right"),r(Qt[1].name,"#5ae0db",e-318,"left"),t.fillStyle="rgba(255,255,255,0.14)",t.fillRect(330,112,2,170),t.fillRect(e-330,112,2,170),t.textAlign="center",t.fillStyle="#fff5e0",t.font='400 196px "Bebas Neue", "Arial Narrow", Impact, sans-serif',t.fillText(String(s.home),418,202),t.fillText(String(s.away),e-418,202),t.fillStyle="#f4ead5",t.beginPath(),t.roundRect(e/2-128,72,256,92,14),t.fill(),t.fillStyle="#0b1322",t.font='400 78px "Bebas Neue", "Arial Narrow", sans-serif',t.fillText(s.clock,e/2,120),t.fillStyle="#f5a623",t.font='700 24px "Barlow Condensed", sans-serif',t.fillText("MI-TEMPS UNIQUE",e/2,200),t.fillStyle="rgba(255,255,255,0.08)",t.fillRect(40,314,e-80,2),t.fillStyle="#f6e8cf",t.font='400 52px "Bebas Neue", "Arial Narrow", sans-serif',t.fillText(s.note,e/2,362),t.fillStyle="#f5a623",t.fillRect(0,n-18,300,6),t.fillStyle="#1cc1be",t.fillRect(e-300,n-18,300,6),this.screenTexture.needsUpdate=!0}setScoreboard(t){let e=!1;for(const n of Object.keys(t))this.scoreboardState[n]!==t[n]&&(this.scoreboardState[n]=t[n],e=!0);e&&this._drawScoreboard()}_buildBackdrop(){const{group:t}=this,e=zn(4477),n=46,s=new fe(1,1,1),a=new ue({color:1910072,roughness:.88,metalness:.05,envMapIntensity:.45,emissive:new Mt("#111a2e"),emissiveIntensity:.3}),r=new Ga(s,a,n),o=new Ge,l=new Mt;for(let m=0;m<n;m++){const v=m/n*Math.PI*2+e()*.12,M=72+e()*35,b=58+e()*30,E=Math.cos(v)*M,T=Math.sin(v)*b,_=5+e()*8,S=5+e()*8,R=7+e()*19+(Math.sin(v)>.3?4:0);o.position.set(E,R/2-.5,T),o.rotation.set(0,e()*.6,0),o.scale.set(_,R,S),o.updateMatrix(),r.setMatrixAt(m,o.matrix);const y=.6+e()*.6;l.setRGB(.07*y,.1*y,.17*y),r.setColorAt(m,l)}r.instanceMatrix.needsUpdate=!0,r.instanceColor&&(r.instanceColor.needsUpdate=!0),r.name="city-silhouette",t.add(r);const c=new Ue,h=[];for(let m=0;m<260;m++){const v=e()*Math.PI*2,M=74+e()*28,b=60+e()*24,E=Math.cos(v)*M,T=Math.sin(v)*b,_=3+e()*16;h.push(E,_,T)}c.setAttribute("position",new ee(h,3));const f=new yh({color:new Mt(1,.62,.28).multiplyScalar(1.5),size:.45,sizeAttenuation:!0,transparent:!0,opacity:.75,depthWrite:!1,blending:Bn}),u=new cl(c,f);u.frustumCulled=!1,t.add(u);const p=new rr(1,1,7);p.translate(0,.5,0);const g=new ue({color:991005,roughness:.95,metalness:0,envMapIntensity:.3}),x=38,d=new Ga(p,g,x);for(let m=0;m<x;m++){const v=m/x*Math.PI*2+e()*.2,M=Math.cos(v)*(57+e()*8),b=Math.sin(v)*(47+e()*7),E=4.5+e()*4.5;o.position.set(M,0,b),o.rotation.set(0,e()*6,0),o.scale.set(E*.3,E,E*.3),o.updateMatrix(),d.setMatrixAt(m,o.matrix)}d.instanceMatrix.needsUpdate=!0,t.add(d)}_setupGrassAndWater(){const{group:t,mats:e,sky:n,scene:s,renderer:a,quality:r}=this,o={high:3e4,medium:19e3,low:11e3},l=o[r]??o.high;this.grass=S_(n,{count:l,fogColor:s.fog.color.getHexString(),fogDensity:s.fog.density}),this.grass.uniforms.uFogColor.value.copy(s.fog.color),t.add(this.grass.mesh),this.puddles=T_(n),t.add(this.puddles.mesh),this.dust=C_(n,{count:r==="low"?300:520}),t.add(this.dust.points),this.planar=new P_(a,{height:.033,resolutionScale:r==="high"?.58:r==="medium"?.45:.36,maxWidth:r==="low"?640:1024,hidden:[this.puddles.mesh,r==="low"?this.grass.mesh:null]}),this.puddles.material.uniforms.tReflection.value=this.planar.target.texture,this.puddles.material.uniforms.uTextureMatrix.value=this.planar.textureMatrix}_setupLightShafts(){const{beams:t,mats:e}=this,n=this.sky.sunLightDir.clone().normalize();[22.5,7.5].forEach((a,r)=>{const o=new N(a-31,.12,19.900000000000002-r*2),l=o.clone().addScaledVector(n,31);l.x=a,t.add({start:l,end:o,startWidth:2.1,endWidth:5.8+r*.8,color:"#ffb56b",intensity:.115-r*.018,seed:3.7+r*5.9,fadeIn:.08,fadeOut:.86,streak:.85,roll:66,planes:2})}),this.mastPositions.forEach((a,r)=>{const o=Math.sign(a.x),l=Math.sign(a.z),c=new N(a.x-o*.6,19.3,a.z-l*.6),h=new N(-o*9.5,.15,-l*5);t.add({start:c,end:h,startWidth:2.6,endWidth:8,color:"#ffe0b6",intensity:this.quality==="low"?.085:.115,seed:11.3+r*4.7,fadeIn:.05,fadeOut:.93,streak:.35,roll:68,planes:2})}),this.beamsGroup=this.beams.group,this.scene.add(this.beamsGroup)}resize(t,e){this.planar?.setSize(t,e)}update(t,e,n){this.time=e,this.grass.update(e),this.dust.update(e),this.puddles.material.uniforms.uTime.value=e,this.beams.update(n,e),this.planar&&(this.planar.update(this.scene,n),this.puddles.material.uniforms.tReflection.value=this.planar.target.texture,this.puddles.material.uniforms.uTextureMatrix.value=this.planar.textureMatrix);const s=1+Math.sin(e*1.7)*.015+Math.sin(e*7.3+1.1)*.006;this.lamps.forEach((a,r)=>{a.intensity=(r%2?1010:1080)*s})}}const F_=`
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  uniform float uPixelScale;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uPixelScale / max(-mv.z, 0.2), 1.0, 220.0);
    vAlpha = aAlpha;
    vColor = aColor;
  }
`,O_=`
  precision highp float;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    // slightly irregular clod / leaf silhouette
    float d = length(c * vec2(1.0, 0.82) + vec2(0.06, 0.0) * sin(gl_PointCoord.y * 14.0));
    float a = smoothstep(0.52, 0.18, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * (0.82 + 0.3 * (0.5 - c.y)), a);
  }
`,B_=`
  precision highp float;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float glow = smoothstep(0.5, 0.02, d);
    float a = glow * glow * vAlpha;
    gl_FragColor = vec4(vColor * a, a);
  }
`;class Gc{constructor(t,{max:e=600,blending:n=Mi,mist:s=!1}={}){this.max=e,this.particles=[],this.cursor=0,this.mist=s,this.positions=new Float32Array(e*3),this.sizes=new Float32Array(e),this.alphas=new Float32Array(e),this.colors=new Float32Array(e*3);for(let o=0;o<e;o++)this.positions[o*3+1]=-100,this.sizes[o]=0,this.alphas[o]=0;const a=new Ue;a.setAttribute("position",new Je(this.positions,3)),a.setAttribute("aSize",new Je(this.sizes,1)),a.setAttribute("aAlpha",new Je(this.alphas,1)),a.setAttribute("aColor",new Je(this.colors,3)),this.uniforms={uPixelScale:{value:800}};const r=new Qe({uniforms:this.uniforms,vertexShader:F_,fragmentShader:s?B_:O_,transparent:!0,depthWrite:!1,depthTest:!0,blending:n});this.points=new cl(a,r),this.points.frustumCulled=!1,this.points.renderOrder=9,t.add(this.points),this.geo=a}spawn(t){let e=-1;for(let s=0;s<this.max;s++){const a=(this.cursor+s)%this.max;if(this.alphas[a]<=1e-4){e=a;break}}e<0&&(e=this.cursor),this.cursor=(e+1)%this.max;const n={slot:e,x:t.x,y:t.y,z:t.z,vx:t.vx||0,vy:t.vy||0,vz:t.vz||0,life:0,maxLife:t.life||.8,size0:t.size||.06,size1:t.sizeEnd??t.size??.06,color:t.color||[.4,.3,.2],alpha0:t.alpha??1,gravity:t.gravity??9.81,drag:t.drag??.5,bounce:t.bounce??.2,floor:t.floor??.03,grow:t.grow||0,swirl:t.swirl||0,seed:Math.random()*100};return this.particles.push(n),n}update(t){const e=this.particles;for(let s=e.length-1;s>=0;s--){const a=e[s];if(a.life+=t,a.life>=a.maxLife){this.alphas[a.slot]=0,this.sizes[a.slot]=0,this.positions[a.slot*3+1]=-100,e.splice(s,1);continue}a.vy-=a.gravity*t;const r=Math.exp(-a.drag*t);a.vx*=r,a.vz*=r,a.vy*=Math.exp(-a.drag*.35*t),a.swirl&&(a.vx+=Math.sin(a.life*3.1+a.seed)*a.swirl*t,a.vz+=Math.cos(a.life*2.7+a.seed*1.3)*a.swirl*t),a.x+=a.vx*t,a.y+=a.vy*t,a.z+=a.vz*t,a.y<a.floor&&(a.y=a.floor,a.bounce>.01&&Math.abs(a.vy)>.25?(a.vy=-a.vy*a.bounce,a.vx*=.62,a.vz*=.62):(a.vy=0,a.vx*=.8,a.vz*=.8));const o=Z(a.life/a.maxLife,0,1),l=a.size0+(a.size1-a.size0)*o,c=Math.min(1,o/.08)*(1-Math.pow(o,1.7)),h=a.slot;this.positions[h*3]=a.x,this.positions[h*3+1]=a.y,this.positions[h*3+2]=a.z,this.sizes[h]=l,this.alphas[h]=a.alpha0*c,this.colors[h*3]=a.color[0],this.colors[h*3+1]=a.color[1],this.colors[h*3+2]=a.color[2]}const n=this.geo.attributes;n.position.needsUpdate=!0,n.aSize.needsUpdate=!0,n.aAlpha.needsUpdate=!0,n.aColor.needsUpdate=!0}setViewport(t,e){this.uniforms.uPixelScale.value=t/(2*Math.tan(e*Math.PI/360))}}const Na={dirt:[[.22,.14,.075],[.3,.2,.11],[.16,.105,.06],[.36,.26,.16]],grass:[[.14,.28,.07],[.22,.36,.09],[.38,.34,.12],[.1,.2,.06]],confetti:[[.98,.55,.06],[.05,.62,.62],[.92,.86,.72],[.95,.3,.2]],water:[[.62,.81,1],[.8,.9,1],[.44,.68,.9],[1,.86,.66]]};class k_{constructor(t){this.debris=new Gc(t,{max:760,blending:Mi,mist:!1}),this.mist=new Gc(t,{max:620,blending:Bn,mist:!0}),this.rand=zn(7331),this.rng=()=>this.rand(),this._b=new N}setViewport(t,e){this.debris.setViewport(t,e),this.mist.setViewport(t,e)}_col(t){return t[Math.floor(this.rng()*t.length)]}inPuddle(t,e){return Wh(t,e,ki,1.05)>.04}emitTurf(t,e,{grass:n=12,dirt:s=10,power:a=1,dirX:r=0,dirZ:o=0,spread:l=1}={}){const c=this.rng;for(let h=0;h<n;h++){const f=c()*Math.PI*2,u=(.7+c()*2.8)*a*l;this.debris.spawn({x:t+(c()-.5)*.5,y:.04+c()*.12,z:e+(c()-.5)*.5,vx:Math.cos(f)*u+r*a*(.8+c()),vy:(1+c()*2.5)*a,vz:Math.sin(f)*u+o*a*(.8+c()),life:.65+c()*.6,size:.035+c()*.055,sizeEnd:.03+c()*.04,color:this._col(Na.grass),alpha:.95,gravity:9.5,drag:.9,bounce:.25})}for(let h=0;h<s;h++){const f=c()*Math.PI*2,u=(.6+c()*2.4)*a*l;this.debris.spawn({x:t+(c()-.5)*.45,y:.03+c()*.1,z:e+(c()-.5)*.45,vx:Math.cos(f)*u+r*a*(.7+c()),vy:(.8+c()*2.2)*a,vz:Math.sin(f)*u+o*a*(.7+c()),life:.55+c()*.65,size:.03+c()*.06,sizeEnd:.025+c()*.035,color:this._col(Na.dirt),alpha:.96,gravity:11.5,drag:.75,bounce:.22})}for(let h=0;h<Math.round(3*a);h++)this.mist.spawn({x:t+(c()-.5)*.6,y:.1+c()*.2,z:e+(c()-.5)*.6,vx:(c()-.5)*.7+r*.5,vy:.25+c()*.4,vz:(c()-.5)*.7+o*.5,life:.8+c()*.5,size:.25,sizeEnd:.8,color:[.48,.38,.27],alpha:.1,gravity:-.1,drag:1.8,bounce:0,floor:-10,swirl:.3})}emitSplash(t,e,n=1,s=0,a=0){const r=this.rng,o=Math.round(10+16*Math.min(1.5,n));for(let l=0;l<o;l++){const c=r()*Math.PI*2,h=(.8+r()*3.2)*n;this.mist.spawn({x:t+(r()-.5)*.3,y:.05+r()*.08,z:e+(r()-.5)*.3,vx:Math.cos(c)*h+s*1.5*n,vy:(1.2+r()*3.6)*n,vz:Math.sin(c)*h+a*1.5*n,life:.42+r()*.5,size:.035+r()*.075,sizeEnd:.02+r()*.04,color:this._col(Na.water),alpha:.85,gravity:11.5,drag:.55,bounce:.32,floor:.035})}for(let l=0;l<4;l++)this.mist.spawn({x:t+(r()-.5)*.5,y:.08+r()*.12,z:e+(r()-.5)*.5,vx:(r()-.5)*.8,vy:.3+r()*.5,vz:(r()-.5)*.8,life:.6+r()*.5,size:.28,sizeEnd:.95,color:[.55,.68,.8],alpha:.12,gravity:-.15,drag:2,bounce:0,floor:-10})}emitStrike(t,e,n=1,s=0,a=0,r=null){const o=r===null?this.inPuddle(t,e):r,l=Math.max(.35,Math.min(1.7,n));o?(this.emitSplash(t,e,l,s,a),this.emitTurf(t,e,{grass:Math.round(3*l),dirt:Math.round(4*l),power:l*.8,dirX:s,dirZ:a})):this.emitTurf(t,e,{grass:Math.round(9*l),dirt:Math.round(8*l),power:l,dirX:s,dirZ:a})}emitTackle(t,e,n=1,s=0,a=0){this.emitStrike(t,e,.9+n*.5,s,a),this.emitStrike(t-s*.55,e-a*.55,.5+n*.35,s,a)}emitBallBounce(t,e,n,s=0,a=0){const r=Z(n/9,.25,1.6);this.inPuddle(t,e)?this.emitSplash(t,e,.55+r*.85,s*.08,a*.08):this.emitTurf(t,e,{grass:Math.round(2+r*4),dirt:Math.round(2+r*4),power:.35+r*.6,dirX:s*.05,dirZ:a*.05})}emitShot(t,e,n,s,a){this.emitStrike(t,e,.55+n*.85,s,a)}emitLanding(t,e,n=1){this.emitStrike(t,e,n,0,0)}emitBreath(t,e,n,s,a){const r=this.rng;for(let o=0;o<3;o++)this.mist.spawn({x:t+s*.12+(r()-.5)*.08,y:e+(r()-.5)*.06,z:n+a*.12+(r()-.5)*.08,vx:s*(.55+r()*.35)+(r()-.5)*.15,vy:.22+r()*.16,vz:a*(.55+r()*.35)+(r()-.5)*.15,life:.75+r()*.35,size:.08,sizeEnd:.42+r()*.14,color:[.78,.82,.9],alpha:.085,gravity:-.12,drag:1.3,bounce:0,floor:-10,swirl:.15})}emitSprintSpray(t,e,n,s){const a=this.rng;for(let r=0;r<2;r++)this.mist.spawn({x:t-n*(.2+a()*.3)+(a()-.5)*.5,y:.08+a()*.15,z:e-s*(.2+a()*.3)+(a()-.5)*.5,vx:-n*(.4+a())+(a()-.5)*.9,vy:.5+a()*1.2,vz:-s*(.4+a())+(a()-.5)*.9,life:.35+a()*.35,size:.025+a()*.04,sizeEnd:.02,color:[.72,.82,.95],alpha:.5,gravity:8.5,drag:.7,bounce:.2,floor:.03})}emitConfetti(t,e,n=90){const s=this.rng;for(let a=0;a<n;a++)this.debris.spawn({x:t+(s()-.5)*5.5,y:1.2+s()*4.2,z:e+(s()-.5)*3.5,vx:(s()-.5)*4.5,vy:.5+s()*3,vz:(s()-.5)*4.5,life:1.7+s()*1.3,size:.06+s()*.07,sizeEnd:.055+s()*.04,color:this._col(Na.confetti),alpha:.95,gravity:4.2,drag:1.5,bounce:.15,floor:.04,swirl:1.6})}update(t){this.debris.update(t),this.mist.update(t)}}const z_=new Set(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"]),G_={shoot:"Space",pass:"KeyF",feint:"KeyC",sprint:"ShiftLeft"};class H_{constructor(t){this.canvas=t,this.enabled=!1,this.pointerLocked=!1,this.onLockChange=null,this.keys=new Set,this.pressed=new Set,this.released=new Set,this.mouse=[!1,!1,!1],this.mousePressed=[!1,!1,!1],this.mouseReleased=[!1,!1,!1],this.look={dx:0,dy:0,wheel:0},this.dragging=!1,this._lastPointer={x:0,y:0},this.touchAxes={x:0,y:0},this.hasTouch=!1,this._touchLookId=-1,this._touchLook={x:0,y:0},this._onKeyDown=e=>{this.enabled&&(z_.has(e.code)&&e.preventDefault(),!e.repeat&&(this.keys.add(e.code),this.pressed.add(e.code)))},this._onKeyUp=e=>{this.keys.has(e.code)&&(this.keys.delete(e.code),this.enabled&&this.released.add(e.code))},this._onBlur=()=>this._releaseAll(),this._onMouseMove=e=>{if(this.enabled){if(this.pointerLocked)this.look.dx+=e.movementX||0,this.look.dy+=e.movementY||0;else if(this.dragging){const n=e.clientX-this._lastPointer.x,s=e.clientY-this._lastPointer.y;this._lastPointer.x=e.clientX,this._lastPointer.y=e.clientY,this.look.dx+=n*1.25,this.look.dy+=s*1.25}}},this._onMouseDown=e=>{this.enabled&&e.target===this.canvas&&(this.pointerLocked?(e.button>=0&&e.button<=2&&!this.mouse[e.button]&&(this.mouse[e.button]=!0,this.mousePressed[e.button]=!0),e.preventDefault()):e.button===0&&(this.dragging=!0,this._lastPointer.x=e.clientX,this._lastPointer.y=e.clientY,e.preventDefault()))},this._onMouseUp=e=>{e.button===0&&(this.dragging=!1),e.button>=0&&e.button<=2&&this.mouse[e.button]&&(this.mouse[e.button]=!1,this.enabled&&(this.mouseReleased[e.button]=!0))},this._onWheel=e=>{this.enabled&&(e.target!==this.canvas&&!this.pointerLocked||(e.preventDefault(),this.look.wheel+=e.deltaY))},this._onContextMenu=e=>e.preventDefault(),this._onLockChange=()=>{const e=document.pointerLockElement===this.canvas;e!==this.pointerLocked&&(this.pointerLocked=e,e||(this.mouse[0]=this.mouse[1]=this.mouse[2]=!1,this.dragging=!1),this.onLockChange?.(e))},window.addEventListener("keydown",this._onKeyDown),window.addEventListener("keyup",this._onKeyUp),window.addEventListener("blur",this._onBlur),document.addEventListener("mousemove",this._onMouseMove),document.addEventListener("mousedown",this._onMouseDown),document.addEventListener("mouseup",this._onMouseUp),document.addEventListener("pointerlockchange",this._onLockChange),t.addEventListener("wheel",this._onWheel,{passive:!1}),t.addEventListener("contextmenu",this._onContextMenu),this._onTouchStart=e=>{if(this.enabled)for(const n of e.changedTouches)this._touchLookId===-1&&(this._touchLookId=n.identifier,this._touchLook.x=n.clientX,this._touchLook.y=n.clientY)},this._onTouchMove=e=>{if(!(!this.enabled||this._touchLookId===-1))for(const n of e.changedTouches)n.identifier===this._touchLookId&&(this.look.dx+=(n.clientX-this._touchLook.x)*1.5,this.look.dy+=(n.clientY-this._touchLook.y)*1.2,this._touchLook.x=n.clientX,this._touchLook.y=n.clientY)},this._onTouchEnd=e=>{for(const n of e.changedTouches)n.identifier===this._touchLookId&&(this._touchLookId=-1)},t.addEventListener("touchstart",this._onTouchStart,{passive:!0}),t.addEventListener("touchmove",this._onTouchMove,{passive:!0}),t.addEventListener("touchend",this._onTouchEnd,{passive:!0}),t.addEventListener("touchcancel",this._onTouchEnd,{passive:!0})}setEnabled(t){this.enabled=t,t?this.clearTransient():this._releaseAll()}clearTransient(){this.pressed.clear(),this.released.clear(),this.mousePressed=[!1,!1,!1],this.mouseReleased=[!1,!1,!1],this.look.dx=0,this.look.dy=0,this.look.wheel=0}_releaseAll(){this.keys.clear(),this.mouse=[!1,!1,!1],this.dragging=!1,this.touchAxes.x=0,this.touchAxes.y=0,this.mousePressed=[!1,!1,!1],this.mouseReleased=[!1,!1,!1]}requestLock(){if(!this.hasTouch)try{const t=this.canvas.requestPointerLock?.();t&&typeof t.catch=="function"&&t.catch(()=>{})}catch{}}exitLock(){document.pointerLockElement===this.canvas&&document.exitPointerLock?.()}isDown(t){return this.keys.has(t)}wasPressed(t){return this.pressed.has(t)}wasReleased(t){return this.released.has(t)}isMouseDown(t){return this.pointerLocked&&this.mouse[t]===!0}mouseWasPressed(t){return this.pointerLocked&&this.mousePressed[t]===!0}mouseWasReleased(t){return this.pointerLocked&&this.mouseReleased[t]===!0}consumeLook(){const t={dx:this.look.dx,dy:this.look.dy,wheel:this.look.wheel};return this.look.dx=0,this.look.dy=0,this.look.wheel=0,t}endFrame(){this.pressed.clear(),this.released.clear(),this.mousePressed=[!1,!1,!1],this.mouseReleased=[!1,!1,!1]}bindTouch({stick:t,knob:e,buttons:n}){if(!t||!n)return;const s=new Map;let a=-1;const r=46,o=(c,h)=>{e&&(e.style.transform=`translate(${c}px, ${h}px)`)};t.addEventListener("pointerdown",c=>{a===-1&&(a=c.pointerId,t.setPointerCapture?.(c.pointerId),this.hasTouch=!0,c.preventDefault())}),t.addEventListener("pointermove",c=>{if(c.pointerId!==a)return;const h=t.getBoundingClientRect();let f=c.clientX-(h.left+h.width/2),u=c.clientY-(h.top+h.height/2);const p=Math.hypot(f,u);p>r&&(f=f/p*r,u=u/p*r),o(f,u),this.touchAxes.x=f/r,this.touchAxes.y=-u/r});const l=c=>{c.pointerId===a&&(a=-1,this.touchAxes.x=0,this.touchAxes.y=0,o(0,0))};t.addEventListener("pointerup",l),t.addEventListener("pointercancel",l);for(const c of n){const h=c.dataset.touch,f=G_[h];if(!f)continue;c.addEventListener("pointerdown",p=>{p.preventDefault(),this.hasTouch=!0,this.pressed.add(f),this.keys.add(f),s.set(p.pointerId,f),c.classList.add("is-down"),c.setPointerCapture?.(p.pointerId)});const u=p=>{s.has(p.pointerId)&&(s.delete(p.pointerId),c.classList.remove("is-down"),[...s.values()].includes(f)||(this.keys.delete(f),this.released.add(f)))};c.addEventListener("pointerup",u),c.addEventListener("pointercancel",u)}}}const Hc=.00225,Vc=.055,Wc=1.02;class V_{constructor(t){this.camera=t,this.mode="menu",this.yaw=0,this.pitch=.24,this.zoom=6.5,this.targetZoom=6.5,this.menuTime=0,this.focus=new N(0,1.2,0),this.ball=new N,this.userPos=new N,this.shake=0,this.shakeTime=0,this.rollKick=0,this.forward=new N(1,0,0),this.right=new N(0,0,1),this.introT=1,this.introPos=new N,this.introQuat=new Rn,this._pos=new N,this._look=new N,this._euler=new ci(0,0,0,"YXZ"),this._q=new Rn,this._m=new Wt,this.prev={valid:!1,pos:new N,quat:new Rn,matrixWorld:new Wt,projInverse:new Wt},this.cur={pos:new N,quat:new Rn,matrixWorld:new Wt,projInverse:new Wt},this.aspect=16/9,this.autoFollow=!0,this.manualT=99,this.attackYaw=0,this.recenterRate=.9,this._menuPose(),this.camera.position.copy(this._pos),this.camera.lookAt(this._look)}setAspect(t){this.aspect=t,this.camera.fov=t<.82?66:56,this.camera.updateProjectionMatrix()}getForward(t=this.forward){return t.set(Math.cos(this.yaw),0,Math.sin(this.yaw))}getRight(t=this.right){return t.set(-Math.sin(this.yaw),0,Math.cos(this.yaw))}addShake(t){this.shake=Math.min(1.4,this.shake+t)}kickRoll(t){this.rollKick=t}enterPlay(t){this.introPos.copy(this.camera.position),this.introQuat.copy(this.camera.quaternion),this.introT=0,this.mode="play",this.yaw=0,this.pitch=.245,this.zoom=6.3,this.targetZoom=6.3,this.focus.set(t.x,1.2,t.z),this.shake=0,this.rollKick=0}enterMenu(){this.mode="menu"}_menuPose(){const t=this.menuTime,e=1.12+Math.sin(t*.055)*.34,n=29+Math.sin(t*.09)*2.5;this._pos.set(Math.cos(e)*n,8.4+Math.sin(t*.13)*1.1,Math.sin(e)*n*.82),this._look.set(.5+Math.sin(t*.07)*2,1.3,0)}update(t,e,n){if(this.prev.valid=this.cur.valid===!0,this.prev.valid&&(this.prev.pos.copy(this.cur.pos),this.prev.quat.copy(this.cur.quat),this.prev.matrixWorld.copy(this.cur.matrixWorld),this.prev.projInverse.copy(this.cur.projInverse)),this.mode==="menu"){this.menuTime+=t,this._menuPose(),this.camera.position.copy(this._pos),this.camera.up.set(0,1,0),this.camera.lookAt(this._look),this.camera.updateMatrixWorld(!0),this.cur.valid=!0,this.cur.pos.copy(this.camera.position),this.cur.quat.copy(this.camera.quaternion),this.cur.matrixWorld.copy(this.camera.matrixWorld),this.cur.projInverse.copy(this.camera.projectionMatrixInverse);return}const s=n?n.consumeLook():{dx:0,dy:0,wheel:0};if((s.dx!==0||s.dy!==0)&&(this.manualT=0),this._applyLook(s.dx,s.dy,s.wheel),this.pitch=Z(this.pitch,Vc,Wc),this.targetZoom=Z(this.targetZoom,4.4,9.6),this.zoom=En(this.zoom,this.targetZoom,6.5,t),this.manualT+=t,this.autoFollow&&this.manualT>2.6){const p=this._normalizeYaw(this.attackYaw-this.yaw);Math.abs(p)>.12&&(this.yaw=this._normalizeYaw(this.yaw+p*(1-Math.exp(-this.recenterRate*t))))}const a=this.getForward(),r=this.userPos.distanceTo(this.ball),o=de(9,26,r);this._farZoom=En(this._farZoom??0,o*1.9,3.2,t);const l=this.zoom+this._farZoom,c=this._tmpPivot||(this._tmpPivot=new N);c.set(this.userPos.x,1.2,this.userPos.z),this.focus.x=En(this.focus.x,c.x,13,t),this.focus.z=En(this.focus.z,c.z,13,t),this.focus.y=En(this.focus.y,1.2,6,t);const h=this.pitch,f=Math.cos(h)*l,u=Math.sin(h)*l+.5;if(this._pos.set(this.focus.x-a.x*f,this.focus.y+u,this.focus.z-a.z*f),this._pos.y<.72&&(this._pos.y=.72),this.shakeTime+=t,this.shake>5e-4){const p=(Math.sin(this.shakeTime*71)+Math.sin(this.shakeTime*113))*.5,g=(Math.sin(this.shakeTime*83+1.7)+Math.sin(this.shakeTime*127))*.5;this._pos.x+=p*this.shake*.16,this._pos.y+=g*this.shake*.13,this._pos.z+=g*this.shake*.09,this.shake*=Math.exp(-7.5*t)}else this.shake=0;if(this._look.set(this.focus.x+a.x*1.45,this.focus.y+.12,this.focus.z+a.z*1.45),this.rollKick=En(this.rollKick,0,8,t),this._euler.set(-h*.24,-Math.atan2(a.z,a.x)+Math.PI/2*0,0),this.camera.position.copy(this._pos),this.camera.up.set(0,1,0),this.camera.lookAt(this._look),Math.abs(this.rollKick)>5e-4){const p=new N().subVectors(this._look,this._pos).normalize();this._q.setFromAxisAngle(p,this.rollKick),this.camera.quaternion.premultiply(this._q)}if(this.introT<1){this.introT=Math.min(1,this.introT+t/1.15);const p=this.introT,g=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;this.camera.position.lerpVectors(this.introPos,this._pos,g),this.camera.quaternion.slerpQuaternions(this.introQuat,this.camera.quaternion.clone(),g)}this.camera.updateMatrixWorld(!0),this.cur.valid=!0,this.cur.pos.copy(this.camera.position),this.cur.quat.copy(this.camera.quaternion),this.cur.matrixWorld.copy(this.camera.matrixWorld),this.cur.projInverse.copy(this.camera.projectionMatrixInverse)}orbit(t,e){this.yaw=this._normalizeYaw(this.yaw+t*e),this.manualT=0}_applyLook(t,e,n){t&&(this.yaw=this._normalizeYaw(this.yaw+t*Hc)),e&&(this.pitch=Z(this.pitch-e*Hc*.8,Vc,Wc)),n&&(this.targetZoom=Z(this.targetZoom+n*.0026,4.4,9.6))}_normalizeYaw(t){const e=Math.PI*2;return((t+Math.PI)%e+e)%e-Math.PI}}const ei=.22,W_=16.5;class X_{constructor(t,e){this.radius=ei;const n=new Ve(ei,40,28);n.setAttribute("uv1",n.attributes.uv),this.mesh=new Rt(n,e.ballMat),this.mesh.castShadow=!0,this.mesh.receiveShadow=!1,this.mesh.name="match-ball",t.add(this.mesh),this.shadow=new Rt(new Ee(.78,.78),e.shadowBlob.clone()),this.shadow.material.opacity=.95,this.shadow.rotation.x=-Math.PI/2,this.shadow.position.y=.028,this.shadow.renderOrder=4,t.add(this.shadow),this.pos=this.mesh.position,this.vel=new N,this.events=[],this.inGoalNet=0,this.baseShadowScale=1,this.spinAxis=new N(1,0,0),this.lastBounceTime=-10,this.grounded=!0,this.possessor=null,this.lastTouchTeam=-1,this.lastTouchPlayer=null,this.lastKickTime=-10,this.reset(0,0)}reset(t=0,e=0){this.pos.set(t,this.radius,e),this.vel.set(0,0,0),this.mesh.quaternion.identity(),this.possessor=null,this.inGoalNet=0,this.grounded=!0,this.syncShadow()}giveTo(t,e,n,s=this.radius){this.possessor=t,this.lastTouchTeam=t?t.team:this.lastTouchTeam,this.lastTouchPlayer=t?t.id:this.lastTouchPlayer,this.vel.set(0,0,0),this.pos.set(e,s,n),this.inGoalNet=0,this.grounded=!0,this.syncShadow()}kick(t,e){this.possessor=null,this.vel.copy(t),this.lastTouchTeam=e?e.team:this.lastTouchTeam,this.lastTouchPlayer=e?e.id:null,this.lastKickTime=performance.now()/1e3,this.inGoalNet=0,Math.hypot(t.x,t.z)>.1&&this.spinAxis.set(t.z,0,-t.x).normalize()}applyImpulse(t,e,n,s=null){this.possessor=null,this.vel.x+=t,this.vel.y+=e,this.vel.z+=n,s&&(this.lastTouchTeam=s.team,this.lastTouchPlayer=s.id)}updateFree(t){this.possessor=null,this.mesh.quaternion,this.vel.y-=W_*t;const e=Math.exp(-.06*t);this.vel.x*=e,this.vel.z*=e,this.vel.y*=Math.exp(-.02*t),this.pos.x+=this.vel.x*t,this.pos.y+=this.vel.y*t,this.pos.z+=this.vel.z*t;let n=!1;if(this.pos.y<=this.radius){if(this.pos.y=this.radius,this.vel.y<-.55){const a=-this.vel.y;this.vel.y=a*.56,this.vel.x*=.9,this.vel.z*=.9,this.events.push({type:"bounce",impact:a,x:this.pos.x,z:this.pos.z,vx:this.vel.x,vz:this.vel.z})}else this.vel.y=0,n=!0;if(n){const a=Math.hypot(this.vel.x,this.vel.z);if(a>.001){const r=2.35+a*.08,l=Math.max(0,a-r*t)/a;this.vel.x*=l,this.vel.z*=l}a<.06&&(this.vel.x=0,this.vel.z=0)}}this.grounded=n;const s=Math.hypot(this.vel.x,this.vel.z);if(s>.05){const a=new N(this.vel.z,0,-this.vel.x).normalize();this.spinAxis.lerp(a,1-Math.exp(-10*t)).normalize();const r=s/this.radius*t*(n?1:.55);this.mesh.rotateOnWorldAxis(this.spinAxis,r)}this.mesh.position.copy(this.pos),this.syncShadow()}syncShadow(){const t=Math.max(0,this.pos.y-this.radius),e=Z(1-t/9,.35,1);this.shadow.position.set(this.pos.x,.03,this.pos.z);const n=e*1;this.shadow.scale.set(n,n,n),this.shadow.material.opacity=.92*e}collideGoals(){const t=this.radius,{halfL:e}=pn,{halfW:n,height:s,depth:a,postR:r}=rn;for(const o of[-1,1]){const l=o*e;for(const h of[-n,n]){const f=this.pos.x-l,u=this.pos.z-h,p=Math.hypot(f,u),g=t+r;if(p<g&&this.pos.y<s+r&&!(o*f>.2&&Math.abs(this.pos.z)<n)){const d=f/(p||1),m=u/(p||1),v=g-p;this.pos.x+=d*v,this.pos.z+=m*v;const M=this.vel.x*d+this.vel.z*m;M<0&&(this.vel.x-=1.72*M*d,this.vel.z-=1.72*M*m,this.vel.x*=.9,this.vel.z*=.9,this.vel.y=Math.min(this.vel.y,1.2),this.events.push({type:"post",x:this.pos.x,y:this.pos.y,z:this.pos.z,impact:Math.abs(M)}))}}if(Math.abs(this.pos.z)<n+.2){const h=this.pos.x-l,f=this.pos.y-s,u=Math.hypot(h,f),p=t+r;if(u<p&&!(o*h>.2&&this.pos.y<s-.1)){const x=h/(u||1),d=f/(u||1),m=p-u;this.pos.x+=x*m,this.pos.y+=d*m;const v=this.vel.x*x+this.vel.y*d;v<0&&(this.vel.x-=1.7*v*x,this.vel.y-=1.7*v*d,this.vel.x*=.9,this.vel.z*=.95,this.events.push({type:"post",x:this.pos.x,y:this.pos.y,z:this.pos.z,impact:Math.abs(v)}))}}const c=o*this.pos.x;if(c>e&&Math.abs(this.pos.z)<n+.25&&this.pos.y<s+.4){const h=a+.22,f=c-e;if(f>h&&(this.pos.x=o*(e+h),this.vel.x*o>0&&(this.vel.x*=-.18),this.vel.y*=.72,this.vel.z*=.72),f>.25){const u=n-.06;Math.abs(this.pos.z)>u&&(this.pos.z=Math.sign(this.pos.z)*u,this.vel.z*=-.25,this.vel.x*=.72),this.pos.y>s-.08&&(this.pos.y=s-.08,this.vel.y>0&&(this.vel.y*=-.22))}}}}get speed(){return this.vel.length()}}const Xh=.96;function ie(i,t,e,n=0,s=0,a=0,r={}){const o=new Rt(t,e);return o.position.set(n,s,a),r.scale&&o.scale.set(r.scale[0],r.scale[1],r.scale[2]),r.rot&&o.rotation.set(r.rot[0],r.rot[1],r.rot[2]),o.castShadow=r.castShadow!==!1,o.receiveShadow=r.receiveShadow!==!1,i.add(o),o}function q_(i,t){const{team:e,kit:n,skin:s=0,hair:a=0,number:r=10,name:o="JOUEUR",isGK:l=!1}=t,c=Qt[e],h=i.skin[s%i.skin.length],f=i.earMats[s%i.earMats.length],u=i.hair[(a+e*2+s)%i.hair.length],p=l?e===0?i.jerseys.gkHome:i.jerseys.gkAway:n===0?i.jerseys.home:i.jerseys.away,g=l?e===0?i.shorts.gkHome:i.shorts.gkAway:n===0?i.shorts.home:i.shorts.away,x=l?e===0?i.socks.gkHome:i.socks.gkAway:n===0?i.socks.home:i.socks.away,d=l?i.boots.gk:e===0?i.boots.home:i.boots.away,m=l?e===0?"#132007":"#2c0e09":c.numberColor,v=new ue({color:l?"#ffffff":c.accent,roughness:.8}),M=new Ce;M.name=`player-${o}`;const b=new Rt(new Ee(1.55,1.1),i.shadowBlob);b.rotation.x=-Math.PI/2,b.position.y=.024,b.renderOrder=3,M.add(b);const E=new Ce;M.add(E);const T=new Ce;T.position.y=Xh,E.add(T),ie(T,new Ve(.2,20,14),g,0,.02,0,{scale:[1.12,.9,.82]});const _=ie(T,new vi(.193,.022,8,24),l?v:new ue({color:c.accent,roughness:.82}),0,.1,0,{rot:[Math.PI/2,0,0],scale:[1.1,1,.82],castShadow:!1});_.receiveShadow=!1;const S=new Ce;S.position.y=.045,T.add(S);const R=ie(S,new ti(.2,.2,8,20),p,0,.275,0,{scale:[1.22,.95,.76]});R.name="jersey",ie(S,new vi(.086,.023,8,22),v,0,.505,.002,{rot:[Math.PI/2,0,0],scale:[1.12,1,.94],castShadow:!1});const y=new Rt(new Ee(.11,.135),i.getCrestMat(c));y.position.set(-.085,.385,.146),y.renderOrder=2,S.add(y);const L=new ue({map:Zg(o,r,m,l),transparent:!0,alphaTest:.12,roughness:.8,metalness:0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:Ie}),D=new Rt(new Ee(.34,.425),L);D.position.set(0,.29,-.154),D.rotation.y=Math.PI,D.renderOrder=2,S.add(D),ie(S,new yn(.055,.065,.11,12),h,0,.56,.005);const C=new Ce;C.position.set(0,.61,.012),S.add(C);const I=ie(C,new Ve(.112,24,18),h,0,.085,.008,{scale:[.88,1.06,.93]});I.name="head";for(const H of[-1,1])ie(C,new Ve(.03,12,10),f,H*.102,.088,-.004,{scale:[.52,1.12,.8],castShadow:!1});ie(C,new Ve(.028,12,10),h,0,.075,.108,{scale:[.72,1,1.05]});const F=new ue({color:1183244,roughness:.32});for(const H of[-1,1])ie(C,new Ve(.0125,8,8),F,H*.037,.105,.092,{scale:[1.05,.8,.6],castShadow:!1,receiveShadow:!1}),ie(C,new fe(.04,.009,.012),u,H*.039,.128,.089,{rot:[0,0,H*-.12],castShadow:!1,receiveShadow:!1});ie(C,new fe(.042,.009,.01),new ue({color:7223858,roughness:.6}),0,.035,.098,{castShadow:!1,receiveShadow:!1});const G=a%5,k=new Ve(.115,22,14,0,Math.PI*2,0,Math.PI*.62);if(G===0)ie(C,k,u,0,.1,0,{scale:[.93,1,.98],rot:[-.12,0,0]});else if(G===1)ie(C,k,u,0,.096,0,{scale:[.9,.82,.94]}),ie(C,new Ve(.085,14,10),u,0,.03,.045,{scale:[.9,.62,.72],castShadow:!1});else if(G===2){ie(C,new Ve(.125,18,12),u,0,.115,-.015,{scale:[1.02,.92,1]});for(let H=0;H<5;H++){const tt=H/5*Math.PI*1.5-.4;ie(C,new Ve(.05,10,8),u,Math.cos(tt)*.085,.185+Math.sin(tt)*.025,-.02+Math.sin(tt*1.7)*.045,{castShadow:!1})}}else G===3?(ie(C,new Ve(.121,20,14),u,.012,.115,.012,{scale:[1.02,.86,1.06],rot:[-.18,0,-.06]}),ie(C,new Ve(.06,12,8),u,.045,.18,.075,{scale:[1.25,.55,.9],rot:[.15,0,-.25],castShadow:!1})):(ie(C,k,u,0,.1,0,{scale:[.92,.98,.99],rot:[-.1,0,0]}),ie(C,new Ve(.045,12,10),u,0,.04,-.112,{scale:[1,.9,.85]}));const V=[];for(const H of[-1,1]){const tt=new Ce;tt.position.set(H*.25,.455,0),S.add(tt),ie(tt,new ti(.055,.17,6,12),h,0,-.125,0),ie(tt,new ti(.071,.07,6,14),p,0,-.074,0,{scale:[1,1,.96]}),ie(tt,new vi(.063,.014,6,14),v,0,-.16,0,{rot:[Math.PI/2,0,0],castShadow:!1});const nt=new Ce;nt.position.set(0,-.26,0),tt.add(nt),ie(nt,new ti(.047,.185,6,12),h,0,-.12,0),ie(nt,new vi(.044,.013,6,12),v,0,-.235,0,{rot:[Math.PI/2,0,0],castShadow:!1}),ie(nt,new Ve(l?.072:.055,12,10),l?i.glove:h,0,-.28,.005,{scale:[l?1.08:.84,1.14,l?1.1:.95]}),l&&ie(nt,new fe(.1,.11,.035),i.boots.sole,0,-.28,-.04,{castShadow:!1}),V.push({shoulder:tt,elbow:nt,side:H})}const B=[];for(const H of[-1,1]){const tt=new Ce;tt.position.set(H*.105,-.055,0),T.add(tt),ie(tt,new yn(.103,.112,.2,14,1,!0),g,0,-.075,0,{scale:[1,1,1]}),ie(tt,new ti(.081,.29,6,14),h,0,-.225,0);const nt=new Ce;nt.position.set(0,-.42,0),tt.add(nt),ie(nt,new ti(.062,.27,6,14),h,0,-.18,0),ie(nt,new ti(.067,.2,6,14),x,0,-.265,0,{scale:[1,1,1]}),ie(nt,new vi(.064,.016,6,14),v,0,-.175,0,{rot:[Math.PI/2,0,0],castShadow:!1});const ut=new Ce;ut.position.set(0,-.425,.025),nt.add(ut),ie(ut,new Ve(.064,16,12),i.boots.main,0,-.02,.06,{scale:[.95,.72,1.78]}),ie(ut,new Ve(.054,14,10),d,0,-.04,.145,{scale:[.95,.6,.9]}),ie(ut,new Ve(.05,12,8),d,0,0,.01,{scale:[.85,.5,.9]}),ie(ut,new fe(.112,.024,.29),i.boots.sole,0,-.066,.065,{castShadow:!1});const Y=new yn(.013,.017,.026,6);for(const it of[-.02,.065,.15])for(const ct of[-.036,.036])ie(ut,Y,d,ct,-.09,it,{castShadow:!1,receiveShadow:!1});B.push({thigh:tt,knee:nt,boot:ut,side:H})}return{root:M,model:E,hips:T,torso:S,head:C,arms:V,legs:B,shadow:b,jersey:p,torsoMesh:R,decal:D}}class Y_{constructor({team:t,role:e,index:n,name:s,number:a,skin:r,hair:o,isGK:l=!1,isUser:c=!1,mats:h,scene:f}){this.team=t,this.role=e,this.index=n,this.name=s,this.number=a,this.skin=r,this.hair=o,this.isGK=l,this.isUser=c,this.kit=t,this.pos=new N,this.vel=new N,this.vel.x=this.vel.y=this.vel.z=0,this.facing=t===0?0:Math.PI,this.speed=0,this.sprinting=!1,this.stamina=100,this.exhausted=!1,this.runPhase=Math.random()*Math.PI*2,this.kickT=-1,this.kickDuration=.34,this.tackleT=-1,this.tackleDuration=.58,this.feintT=-1,this.feintDir=1,this.stumbleT=0,this.celebrateT=0,this.charging=0,this.chaseCooldown=0,this.tackleCooldown=0,this.tackleWindow=0,this.tackleTargetId=-1,this.tackleResolved=!0,this.actionLock=0,this.ai={decisionT:.1+Math.random()*.2,holdT:0,targetX:0,targetZ:0,jitter:Math.random()*100,sprintT:0,passBias:Math.random(),feintCooldown:1+Math.random()*2,kickoffDelay:0},this.lastTouch=-1;const u=q_(h,{team:t,kit:t,skin:r,hair:o,number:a,name:s,isGK:l});this.model=u.root,this.visual=u,this.model.position.copy(this.pos),f.add(this.model),this.events=[],this.marker=new Ce;const p=new hi({color:new Mt(2.4,1.35,.25),transparent:!0,opacity:.92,depthWrite:!1,side:Ie,blending:Bn}),g=new Rt(new or(.58,.69,40),p);g.rotation.x=-Math.PI/2,g.position.y=.045,g.renderOrder=6,this.marker.add(g);const x=new rr(.18,.24,4,1);x.rotateX(Math.PI);const d=new Rt(x,new hi({color:new Mt(2.6,1.5,.3),toneMapped:!0}));d.position.y=2.22,d.rotation.y=Math.PI/4,this.marker.add(d),this.markerRing=g,this.markerChev=d,this.marker.visible=!1,f.add(this.marker)}place(t,e,n=this.facing){this.pos.set(t,0,e),this.vel.set(0,0,0),this.facing=n,this.speed=0,this.kickT=-1,this.tackleT=-1,this.feintT=-1,this.stumbleT=0,this.celebrateT=0,this.charging=0,this.tackleWindow=0,this.tackleResolved=!0,this.tackleTargetId=-1,this.actionLock=0,this.model.position.set(t,0,e),this.model.rotation.y=n}faceDir(t,e,n=!1){if(Math.abs(t)+Math.abs(e)<1e-5)return;const s=Math.atan2(t,e);n?this.facing=s:this.facing=this.facing+K_(this.facing,s)*.35}forward(t=new N){return t.set(Math.sin(this.facing),0,Math.cos(this.facing))}triggerKick(t=.34){this.kickT=0,this.kickDuration=t}triggerTackle(){this.tackleT=0,this.feintT=-1}triggerFeint(t){this.feintT=0,this.feintDir=t>=0?1:-1,this.kickT=-1}triggerStumble(t=.45){this.stumbleT=Math.max(this.stumbleT,t),this.kickT=-1,this.feintT=-1}triggerCelebrate(t=1.6){this.celebrateT=t}get busy(){return this.stumbleT>0||this.tackleT>=0}updateVisual(t,e){this.kickT>=0&&(this.kickT+=t,this.kickT>=this.kickDuration&&(this.kickT=-1)),this.tackleT>=0&&(this.tackleT+=t,this.tackleT>=this.tackleDuration&&(this.tackleT=-1)),this.feintT>=0&&(this.feintT+=t,this.feintT>=.32&&(this.feintT=-1)),this.stumbleT=Math.max(0,this.stumbleT-t),this.celebrateT=Math.max(0,this.celebrateT-t),this.tackleCooldown=Math.max(0,this.tackleCooldown-t),this.tackleWindow>0&&(this.tackleWindow-=t),this.ai.feintCooldown=Math.max(0,this.ai.feintCooldown-t),this.chaseCooldown=Math.max(0,this.chaseCooldown-t);const n=this.visual,s=Math.hypot(this.vel.x,this.vel.z);this.speed=s,this.model.position.set(this.pos.x,0,this.pos.z),this.model.rotation.y=this.facing;const a=Z(s/8,0,1);n.shadow.scale.setScalar(lt(1,1.22,a)),n.shadow.material=n.shadow.material,n.hips.position.set(0,Xh,0),n.hips.rotation.set(0,0,0),n.torso.position.set(0,.045,0),n.torso.rotation.set(0,0,0),n.head.rotation.set(0,0,0);for(const p of n.arms)p.shoulder.rotation.set(0,0,p.side*.13),p.elbow.rotation.set(-.32,0,0);for(const p of n.legs)p.thigh.rotation.set(0,0,0),p.knee.rotation.set(0,0,0),p.boot.rotation.set(0,0,0);const r=Z(s/6.6,0,1.28),o=s>.18;o&&(this.runPhase+=t*(5.6+s*1.52+(this.sprinting?1.1:0)));const l=this.runPhase,c=Math.sin(l),h=Math.cos(l),f=this.sprinting?1.25:1,u=Math.sin(e*1.9+this.index*1.3);if(n.torso.rotation.x+=.02+u*.012,n.hips.position.y+=u*.004,o){const p=.78*r*f,g=.78*r*f;n.legs[0].thigh.rotation.x=c*p,n.legs[1].thigh.rotation.x=-c*g;const x=(1.05+(this.sprinting?.25:0))*r;n.legs[0].knee.rotation.x=Math.max(0,c+.25)*x+.08,n.legs[1].knee.rotation.x=Math.max(0,-c+.25)*x+.08,n.legs[0].thigh.rotation.z=-.03,n.legs[1].thigh.rotation.z=.03,n.legs[0].boot.rotation.x=-n.legs[0].knee.rotation.x*.32-n.legs[0].thigh.rotation.x*.25,n.legs[1].boot.rotation.x=-n.legs[1].knee.rotation.x*.32-n.legs[1].thigh.rotation.x*.25,n.torso.rotation.x+=.05+.15*r*f,n.torso.rotation.y+=-c*.13*r,n.torso.rotation.z+=h*.035*r,n.hips.position.y+=Math.abs(h)*.038*r,n.hips.rotation.y+=c*.06*r;const d=.8*r;n.arms[0].shoulder.rotation.x=-c*d,n.arms[1].shoulder.rotation.x=c*d,n.arms[0].shoulder.rotation.z=-.13-(this.sprinting?.05:0),n.arms[1].shoulder.rotation.z=.13+(this.sprinting?.05:0),n.arms[0].elbow.rotation.x=-.62-.42*r-(this.sprinting?.25:0)-Math.max(0,-c)*.25*r,n.arms[1].elbow.rotation.x=-.62-.42*r-(this.sprinting?.25:0)-Math.max(0,c)*.25*r,n.head.rotation.x+=-.07*r*f}else n.arms[0].shoulder.rotation.x=.03+u*.02,n.arms[1].shoulder.rotation.x=-.02-u*.02,n.arms[0].shoulder.rotation.z=-.16,n.arms[1].shoulder.rotation.z=.16,n.arms[0].elbow.rotation.x=-.36,n.arms[1].elbow.rotation.x=-.32,n.legs[0].thigh.rotation.z=-.055,n.legs[1].thigh.rotation.z=.055,n.hips.rotation.z=u*.018,n.torso.rotation.z=-u*.018,n.head.rotation.y=Math.sin(e*.45+this.index*2.1)*.18;if(this.charging>.01){const p=Z(this.charging,0,1);n.hips.position.y-=.07*p,n.torso.rotation.x+=.12*p,n.legs[0].thigh.rotation.x+=.15*p,n.legs[0].knee.rotation.x+=.28*p,n.arms[0].shoulder.rotation.x-=.35*p,n.arms[1].shoulder.rotation.x+=.25*p}if(this.kickT>=0){const p=Z(this.kickT/this.kickDuration,0,1),g=de(0,.3,p)*(1-de(.3,.5,p)),x=de(.22,.48,p)*(1-de(.62,1,p)),d=de(.45,.62,p)*(1-de(.7,1,p));n.legs[1].thigh.rotation.x=lt(n.legs[1].thigh.rotation.x,.95,g)+-1.38*x-1.1*d,n.legs[1].knee.rotation.x=lt(n.legs[1].knee.rotation.x,1.35,g)*(1-.82*x-.7*d)+.16*x,n.legs[0].thigh.rotation.x=lt(n.legs[0].thigh.rotation.x,-.22,g+x),n.legs[0].knee.rotation.x=lt(n.legs[0].knee.rotation.x,.22,g+x),n.torso.rotation.x+=.06*g+.17*x-.1*d,n.torso.rotation.y+=.38*g-.5*x-.25*d,n.hips.rotation.y+=.1*g-.18*x,n.arms[0].shoulder.rotation.x=lt(n.arms[0].shoulder.rotation.x,-.55,g+x),n.arms[0].shoulder.rotation.z=-.13-.5*x,n.arms[1].shoulder.rotation.x=lt(n.arms[1].shoulder.rotation.x,.6,g+x),n.arms[1].shoulder.rotation.z=.13+.3*g,n.arms[0].elbow.rotation.x=-.75-.35*x,n.arms[1].elbow.rotation.x=-.95}if(this.feintT>=0){const p=Z(this.feintT/.32,0,1),g=Math.sin(p*Math.PI),x=this.feintDir;n.hips.position.x+=x*.19*g,n.hips.position.y-=.055*g,n.hips.rotation.z+=-x*.2*g,n.torso.rotation.z+=x*.28*g,n.torso.rotation.x+=.12*g,n.legs[0].thigh.rotation.z+=-x*.25*g,n.legs[1].thigh.rotation.z+=-x*.12*g,n.legs[0].thigh.rotation.x+=(x>0?-.55:.25)*g,n.legs[1].thigh.rotation.x+=(x>0?.2:-.55)*g,n.arms[0].shoulder.rotation.z+=x*.45*g,n.arms[1].shoulder.rotation.z+=x*.55*g,n.arms[0].shoulder.rotation.x+=-.4*g,n.arms[1].shoulder.rotation.x+=.4*g}if(this.tackleT>=0){const p=Z(this.tackleT/this.tackleDuration,0,1),g=de(0,.18,p)*(1-de(.7,1,p));n.hips.position.y-=.33*g,n.hips.rotation.z+=.34*g,n.hips.rotation.x-=.25*g,n.torso.rotation.x+=-.52*g,n.torso.rotation.z+=-.18*g,n.legs[0].thigh.rotation.x=-1.22*g+n.legs[0].thigh.rotation.x*(1-g),n.legs[0].knee.rotation.x=.12*g,n.legs[1].thigh.rotation.x=-.42*g,n.legs[1].knee.rotation.x=1.45*g,n.arms[0].shoulder.rotation.x=-.9*g,n.arms[0].shoulder.rotation.z=-.7*g,n.arms[1].shoulder.rotation.x=.55*g,n.arms[1].shoulder.rotation.z=.95*g,n.arms[0].elbow.rotation.x=-.3,n.arms[1].elbow.rotation.x=-.5}if(this.stumbleT>0){const p=Z(this.stumbleT/.45,0,1),g=Math.sin(e*22)*p;n.torso.rotation.x+=.32*p+g*.08,n.torso.rotation.z+=g*.15,n.arms[0].shoulder.rotation.z-=.55*p,n.arms[1].shoulder.rotation.z+=.55*p,n.arms[0].shoulder.rotation.x-=.3*p,n.arms[1].shoulder.rotation.x-=.2*p,n.hips.position.y-=.08*p}if(this.celebrateT>0){const p=Math.abs(Math.sin(e*8+this.index))*.11;n.hips.position.y+=p,n.arms[0].shoulder.rotation.x=-2.55+Math.sin(e*12)*.18,n.arms[1].shoulder.rotation.x=-2.55-Math.sin(e*12)*.18,n.arms[0].shoulder.rotation.z=-.35,n.arms[1].shoulder.rotation.z=.35,n.arms[0].elbow.rotation.x=-.25,n.arms[1].elbow.rotation.x=-.25,n.head.rotation.x-=.18,n.torso.rotation.x-=.08}if(this.marker.visible){this.marker.position.set(this.pos.x,0,this.pos.z);const p=1+Math.sin(e*4.2)*.06;this.markerRing.scale.setScalar(p),this.markerRing.material.opacity=.72+Math.sin(e*4.2)*.18,this.markerChev.position.y=2.2+Math.sin(e*3.1)*.06,this.markerChev.rotation.y=Math.PI/4+e*.8}}}function K_(i,t){return((t-i+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI}const cs=16.5,{halfL:Yt,halfW:$e}=pn,Xc=.98,$_=1.28,qc=.34,Kr=new N;function Yc(){return{possession:[0,0],shots:[0,0],onTarget:[0,0],passes:[0,0],passesCompleted:[0,0],tackles:[0,0],saves:[0,0]}}class Z_{constructor({scene:t,mats:e,effects:n,stadium:s,cameraRig:a,input:r,settings:o={},audio:l=null}){this.scene=t,this.mats=e,this.effects=n,this.stadium=s,this.cameraRig=a,this.input=r,this.audio=l,this.settings={mode:5,difficulty:"normal",autoCam:!0,...o},this.mode=this.settings.mode===3?3:5,this.rand=zn(20260430),this.players=[],this.teamPlayers=[[],[]],this.user=null,this.gk=[null,null],this.ball=new X_(t,e),this.state="menu",this.time=0,this.simTime=0,this.timeScale=1,this.slowmoT=0,this.freezeT=0,this.timeLeft=ds,this.score=[0,0],this.stats=Yc(),this.onEvent=null,this.chaser=[null,null],this.presser=[null,null],this.pressBoost=[0,0],this._lastKick={playerId:-1,time:-10},this._shot=null,this._pendingPass=null,this._passPreview=null,this._lastTouch={team:0,playerId:-1},this.cooldowns={feint:0},this.charge={shootActive:!1,shoot:0,passActive:!1,pass:0,autoRelease:0},this.goalT=0,this.goalInfo=null,this.kickoffTeam=0,this._scoreboardT=0,this._lastScore=[-1,-1],this._lastClockText="",this._buildTeams(this.mode),this._createAimIndicator(),this._placeKickoff(0,!0)}get diff(){return Hs[this.settings.difficulty]||Hs.normal}setMode(t){const e=t===3?3:5;e!==this.mode&&(this.mode=e,this.settings.mode=e,this._buildTeams(e),this._placeKickoff(0,!0),this.state="menu",this._emit("mode",{mode:e}))}setDifficulty(t){Hs[t]&&(this.settings.difficulty=t)}_buildTeams(t){for(const a of this.players)a.model.traverse(r=>r.geometry?.dispose?.()),a.marker.traverse(r=>{r.geometry?.dispose?.(),r.material?.dispose?.()}),a.model.removeFromParent(),a.marker.removeFromParent();this.players=[],this.teamPlayers=[[],[]],this.gk=[null,null];const e=Ig[t],n=t===5?[0,1,2,3,4]:[0,1,4];let s=0;for(const a of[0,1])e.order.forEach((r,o)=>{const l=Ug[a][n[o]],c=r==="GK",h=a===0&&l.user===!0,f=new Y_({team:a,role:r,index:o,name:l.name,number:l.number,skin:l.skin,hair:l.hair,isGK:c,isUser:h,mats:this.mats,scene:this.scene});f.id=s++,f.role=r,f.slot=o,f.attackDir=a===0?1:-1,f.isUser=h;const u=e.spots[r];f.baseX=a===0?u.x:-u.x,f.baseZ=a===0?u.z:-u.z,f.slideVx=0,f.slideVz=0,f.feintCd=0,f._fxT=this.rand()*.2,f._breathT=this.rand()*.4,f.ai.targetX=f.baseX,f.ai.targetZ=f.baseZ,f.ai.tackleDelay=0,f.ai.thinkT=this.rand()*.2,f.marker.visible=!1,this.players.push(f),this.teamPlayers[a].push(f),c&&(this.gk[a]=f)});this.user=this.teamPlayers[0].find(a=>a.isUser),this._pendingPass=null,this._shot=null,this._passPreview=null}_createAimIndicator(){const t=this.mats.textures.aimMap,e=new hi({map:t,color:new Mt(2.4,1.45,.35),transparent:!0,opacity:0,depthWrite:!1,blending:Bn,side:Ie,toneMapped:!1}),n=new Rt(new Ee(2.7,.74),e);n.rotation.x=-Math.PI/2,n.renderOrder=6;const s=new Ce;s.add(n),s.visible=!1,this.scene.add(s),this.aimGroup=s,this.aimMat=e;const a=new hi({map:this.mats.textures.ringMap,color:new Mt(.9,1.25,1.2),transparent:!0,opacity:.5,depthWrite:!1,blending:Bn,toneMapped:!1}),r=new Rt(new Ee(1.5,1.5),a);r.rotation.x=-Math.PI/2,r.position.y=.045,r.renderOrder=5,r.visible=!1,this.scene.add(r),this.carrierRing=r,this.carrierRingMat=a}_emit(t,e={}){this.onEvent?.(t,e)}toMenu(){this.state="menu",this.timeScale=1,this.slowmoT=0,this.freezeT=0,this.charge.shootActive=!1,this.charge.passActive=!1,this.charge.shoot=0,this.charge.pass=0,this.user.charging=0,this.timeLeft=ds,this._placeKickoff(0,!0),this.aimGroup.visible=!1,this.carrierRing.visible=!1}startMatch(){this.score=[0,0],this.stats=Yc(),this.timeLeft=ds,this.timeScale=1,this.slowmoT=0,this.goalT=0,this._lastScore=[-1,-1],this._lastClockText="",this.state="play",this._placeKickoff(0,!0),this.freezeT=.35,this._syncScoreboard(!0),this._emit("toast",{text:"COUP D’ENVOI",kicker:"MI-TEMPS UNIQUE · 3:00",tone:"info"}),this._emit("start")}pause(){this.state==="play"&&(this.state="paused",this.charge.shootActive=!1,this.charge.passActive=!1,this.user.charging=0,this._emit("pause"))}resume(){this.state==="paused"&&(this.state="play",this._emit("resume"))}_placeKickoff(t,e=!1){const n=this.ball;n.reset(0,0),this._shot=null,this._pendingPass=null,this._lastKick={playerId:-1,time:-10},this._passPreview=null,this.charge.shootActive=!1,this.charge.passActive=!1,this.charge.shoot=0,this.charge.pass=0;for(const a of this.players){const r=a.attackDir;let o=a.baseX;const l=a.baseZ;a.isGK||(o=r===1?Math.min(o,-1.8):Math.max(o,1.8)),a.place(o,l,r===1?Math.PI/2:-Math.PI/2),a.charging=0,a.ai.holdT=0,a.ai.decisionT=.14+this.rand()*.16,a.ai.targetX=o,a.ai.targetZ=l,a.ai.tackleDelay=t===0?a.team===1?1.35:.6:.9,a.feintCd=0,a.tackleCooldown=0,a.stumbleT=0,a.celebrateT=0,a.stamina=Math.max(a.stamina,78),a.exhausted=!1}const s=this.teamPlayers[t].find(a=>a.role==="FWD")||this.teamPlayers[t][0];t===0?(this.user.place(Wr.x,Wr.z,Math.PI/2),n.giveTo(this.user,Wr.x+.72,0,ei),this.user.facing=Math.PI/2):(s.place(1.35,0,-Math.PI/2),n.giveTo(s,1.35-.72,0,ei)),n.lastTouchTeam=t,n.lastTouchPlayer=s.id,this.kickoffTeam=t,this.user&&(this.user.marker.visible=this.state!=="menu",this.carrierRing.visible=!1,e||(this.freezeT=t===0?.3:.75),this._emit("kickoff",{team:t}))}_scoreGoal(t){this.score[t]++,this.state="goal",this.goalT=4.4,this.slowmoT=.95,this.timeScale=.32;const e=this.players.find(o=>o.id===this.ball.lastTouchPlayer),s=(e?e.team:t)!==t,a=Math.max(1,Math.min(90,Math.round((ds-this.timeLeft)/ds*90)));this.goalInfo={team:t,scorer:e?e.name:Qt[t].short,number:e?e.number:9,minute:a,ownGoal:s},this.charge.shootActive=!1,this.charge.passActive=!1,this.user.charging=0,this._shot=null,this._pendingPass=null,this.ball.possessor=null;for(const o of this.players)o.team===t?o.triggerCelebrate(4):o.stumbleT=Math.max(o.stumbleT,.2);const r=Math.sign(this.ball.pos.x||1)*(Yt-.6);this.effects.emitConfetti(r,0,110),this.cameraRig.addShake(.5),this.cameraRig.kickRoll(.02),this.audio?.goal(t),this._emit("goal",{...this.goalInfo,score:[...this.score]}),this._syncScoreboard(!0)}_afterGoal(){const t=1-this.goalInfo.team;this.goalInfo=null,this.timeScale=1,this.slowmoT=0,this.state="play",this._placeKickoff(t),this._emit("toast",{text:`COUP D’ENVOI · ${Qt[t].short}`,kicker:"LE MATCH REPREND",tone:"info"}),this.audio?.whistle(.12)}_fulltime(){this.timeLeft=0,this.state="fulltime",this.timeScale=1,this.slowmoT=0,this.goalT=0,this.charge.shootActive=!1,this.charge.passActive=!1,this.user.charging=0,this.aimGroup.visible=!1,this.carrierRing.visible=!1;const[t,e]=this.score,n=t===e?-1:t>e?0:1;if(n>=0){for(const s of this.players)s.team===n&&s.triggerCelebrate(8);this.effects.emitConfetti(n===0?Yt-4:-Yt+4,0,80)}this.audio?.whistle(.5),this._syncScoreboard(!0),this._emit("fulltime",{score:[...this.score],stats:this._statsSummary(),winner:n})}_statsSummary(){const t=this.stats,e=t.possession[0]+t.possession[1]||1;return{possession:[Math.round(t.possession[0]/e*100),Math.round(t.possession[1]/e*100)],shots:[...t.shots],onTarget:[...t.onTarget],passes:[...t.passes],passesCompleted:[...t.passesCompleted],tackles:[...t.tackles],saves:[...t.saves]}}debugEndMatch(){this.state==="play"&&this._fulltime()}update(t,e){this.time+=t;const n=Math.min(Math.max(t,0),.05);this.slowmoT>0&&(this.slowmoT-=t,this.slowmoT<=0?(this.slowmoT=0,this.timeScale=1):this.state!=="goal"&&(this.timeScale=.32));const s=n*this.timeScale;if(this.state==="menu"){for(const r of this.players)r.updateVisual(s,e);this._hideIndicators(),this._syncScoreboard(!1);return}if(this.state==="paused"||this.state==="fulltime"){for(const r of this.players)r.updateVisual(t,e);this._hideIndicators();return}if(this.state==="goal"){this.goalT-=t,this.ball.possessor=null;for(let r=0;r<2;r++)this.ball.updateFree(s/2),this.ball.collideGoals();this._drainBallEvents();for(const r of this.players)r.vel.x=En(r.vel.x,0,6,s),r.vel.z=En(r.vel.z,0,6,s),r.pos.x+=r.vel.x*s,r.pos.z+=r.vel.z*s,r.updateVisual(s,e);this.effects.update(s),this._hideIndicators(),this._syncScoreboard(!1),this.goalT<=0&&this._afterGoal();return}if(this.simTime+=s,this.freezeT>0&&(this.freezeT=Math.max(0,this.freezeT-n)),this.freezeT<=0&&(this.timeLeft=Math.max(0,this.timeLeft-s),this.timeLeft<=0)){this._fulltime();return}this.cooldowns.feint=Math.max(0,this.cooldowns.feint-s),this.pressBoost[0]=Math.max(0,this.pressBoost[0]-s),this.pressBoost[1]=Math.max(0,this.pressBoost[1]-s),this._computeTeamRoles(),this._updateUser(s,e);for(const r of this.players)r.isUser||this._updateAI(r,s,e);this._resolvePlayerCollisions(),this._updateBall(s),this.state==="play"&&this._resolvePickups(),this._updateFootfx(s);const a=this.ball.possessor;a&&(this.stats.possession[a.team]+=s);for(const r of this.players)r.updateVisual(s,e);this._updateIndicators(e),this.effects.update(s),this._syncScoreboard(!1)}_hideIndicators(){this.aimGroup.visible&&(this.aimGroup.visible=!1),this.carrierRing.visible&&(this.carrierRing.visible=!1)}_syncScoreboard(t){this._scoreboardT-=1/60;const e=Vh(this.timeLeft);if(!t&&this._scoreboardT>0)return;this._scoreboardT=.25;let n="COUP D’ENVOI";this.state==="goal"?n="BUT !":this.state==="fulltime"?n="TEMPS ÉCOULÉ":this.state==="paused"?n="PAUSE":this.state==="menu"||this.freezeT>0?n="COUP D’ENVOI":this.timeLeft<=15?n="DERNIÈRES SECONDES":n="MI-TEMPS UNIQUE",this.stadium.setScoreboard({home:this.score[0],away:this.score[1],clock:e,note:n})}_formationTarget(t){const e=this.ball,n=t.attackDir,s=Z(e.pos.x,-Yt,Yt),a=Z(e.pos.z,-$e,$e),r=s*n,o=e.possessor?e.possessor.team===t.team?1:-1:0;let l,c;return t.role.startsWith("DEF")?(l=Z(t.baseX*n*.55+r*.45-(o<0?2.2:0),-32.5,9),c=t.baseZ+a*.34):t.role==="MID"?(l=Z(t.baseX*n*.4+r*.62+(o>0?3.2:-1.5),-27,23),c=t.baseZ+a*.38):t.role==="FWD"?(l=Z(r*.72+5.2+(o>0?2.4:0),-10,Yt-6),c=t.baseZ+a*.22):(l=t.baseX*n,c=0),{x:n*l,z:Z(c,-$e+3,$e-3)}}_computeTeamRoles(){const t=this.ball,e=t.possessor,n=Math.hypot(t.vel.x,t.vel.z),s=Z(n*.028,0,.5);let a=Z(t.pos.x+t.vel.x*s,-Yt+1,Yt-1),r=Z(t.pos.z+t.vel.z*s,-$e+1,$e-1);for(const o of[0,1]){let l=null,c=1/0,h=null,f=1/0;for(const u of this.teamPlayers[o]){if(u.isGK||u.isUser)continue;const p=Math.hypot(u.pos.x-a,u.pos.z-r);if(p<c&&(c=p,l=u),e&&e.team!==o){const g=Math.hypot(u.pos.x-e.pos.x,u.pos.z-e.pos.z),x=this.pressBoost[o]>0&&u.pressBoosted?-6:0;g+x<f&&(f=g+x,h=u)}}this.chaser[o]=l,e&&e.team!==o?this.presser[o]=h:this.presser[o]=null}}_updateUser(t,e){const n=this.user,s=this.input,a=this.ball,r=this.freezeT>0,o=a.possessor===n;let l=0,c=0;r||((s.isDown("KeyD")||s.isDown("ArrowRight"))&&(l+=1),(s.isDown("KeyA")||s.isDown("ArrowLeft"))&&(l-=1),(s.isDown("KeyW")||s.isDown("ArrowUp"))&&(c+=1),(s.isDown("KeyS")||s.isDown("ArrowDown"))&&(c-=1),Math.abs(s.touchAxes.x)>.08&&(l+=s.touchAxes.x),Math.abs(s.touchAxes.y)>.08&&(c+=s.touchAxes.y));const h=Math.hypot(l,c);h>1&&(l/=h,c/=h);const f=this.cameraRig,u=Math.cos(f.yaw),p=Math.sin(f.yaw),g=-Math.sin(f.yaw),x=Math.cos(f.yaw);let d=u*c+g*l,m=p*c+x*l;const v=Math.hypot(d,m),M=v>.08;if(M&&(d/=v,m/=v),!r){const D=s.wasPressed("Space")||s.mouseWasPressed(2),C=s.wasReleased("Space")||s.mouseWasReleased(2),I=s.wasPressed("KeyF")||s.mouseWasPressed(0),F=s.wasReleased("KeyF")||s.mouseWasReleased(0),G=s.wasPressed("KeyC")||s.mouseWasPressed(1);if(D&&(o?(this.charge.shootActive=!0,this.charge.shoot=0,this.charge.passActive=!1):n.tackleCooldown<=0&&n.stumbleT<=0&&n.tackleT<0&&this._startTackle(n)),this.charge.shootActive&&(o?(this.charge.shoot=Math.min(1,this.charge.shoot+t/.85),C&&(this.charge.shootActive=!1,this._userShoot())):(this.charge.shootActive=!1,this.charge.shoot=0)),C&&(this.charge.shootActive=o?this.charge.shootActive:!1),I&&(o?(this.charge.passActive=!0,this.charge.pass=0,this.charge.shootActive=!1,this.charge.shoot=0,n.charging=0):this._callForPress()),this.charge.passActive&&(o?(this.charge.pass=Math.min(1,this.charge.pass+t/.75),F&&(this.charge.passActive=!1,this._userPass())):(this.charge.passActive=!1,this.charge.pass=0)),G&&o&&this.cooldowns.feint<=0&&n.stumbleT<=0){let k=l>=.25?1:l<=-.25?-1:1;const V=Math.cos(n.facing),B=-Math.sin(n.facing);l!==0&&(k=Math.sign(d*V+m*B)||k),this._startFeint(n,k),this.cooldowns.feint=.55}}n.charging=this.charge.shootActive?this.charge.shoot:0;const b=s.isDown("ShiftLeft")||s.isDown("ShiftRight");let E=6.45;o&&(E*=.94),this.charge.shootActive?E*=.68:this.charge.passActive&&(E*=.9);const T=b&&M&&!r&&!this.charge.shootActive&&n.stumbleT<=0;let _=!1;if(T&&!n.exhausted&&n.stamina>.5)_=!0,E*=o?1.27:1.34,n.stamina=Math.max(0,n.stamina-(o?8:8.8)*t),n.stamina<=.5&&(n.exhausted=!0,this._emit("toast",{text:"ESSOUFFLÉ",kicker:"RÉCUPÉREZ VOTRE ENDURANCE",tone:"danger",short:!0}),this.audio?.tired());else{const D=M?6.2:10.5;n.stamina=Math.min(100,n.stamina+D*t),n.exhausted&&n.stamina>28&&(n.exhausted=!1)}if(n.sprinting=_,n.stumbleT<=0&&n.tackleT<0)if(this.charge.shootActive){const D=this._userAim();n.facing=Ns(n.facing,Math.atan2(D.x,D.z),12,t)}else M?n.facing=Ns(n.facing,Math.atan2(d,m),o&&n.feintT>=0?6:13,t):o&&(n.facing=Ns(n.facing,Math.atan2(u,p),5.5,t));let S=0,R=0;if(n.feintT>=0){const D=Math.sin(Z(n.feintT/.32,0,1)*Math.PI),C=Math.cos(n.facing),I=-Math.sin(n.facing);S=C*n.feintDir*3.6*D,R=I*n.feintDir*3.6*D}const y=M?d*E+S:S,L=M?m*E+R:R;this._movePlayer(n,y,L,t,12.5),n.tackleT>=0&&n.tackleWindow>0&&!n.tackleResolved&&this._resolveTackle(n)}_userAim(){const t=this.cameraRig.yaw;return{x:Math.cos(t),z:Math.sin(t)}}_startFeint(t,e){t.stumbleT>0||t.tackleT>=0||(t.triggerFeint(e),this.effects.emitStrike(t.pos.x,t.pos.z,.32,Math.cos(t.facing)*e,-Math.sin(t.facing)*e),this.audio?.feint())}_callForPress(){const t=this.user.team,e=this.ball.possessor;if(!e||e.team===t)return;let n=null,s=1/0;for(const a of this.teamPlayers[t]){if(a.isGK||a.isUser)continue;const r=Math.hypot(a.pos.x-e.pos.x,a.pos.z-e.pos.z);r<s&&(s=r,n=a)}if(n){this.pressBoost[t]=2.6,this.presser[t]=n;for(const a of this.teamPlayers[t])a.pressBoosted=a===n;this.audio?.call(),this._emit("press",{team:t})}}_userShoot(){const t=this.user;if(this.ball.possessor!==t)return;const e=Z(.24+.76*this.charge.shoot,.24,1),n=this._userAim(),s=this._shotSolution(t,n.x,n.z,e,.014);t.triggerKick(.34),this._kickBall(t,s.vx,s.vy,s.vz,{shot:!0,onTarget:s.onTarget}),this.cameraRig.kickRoll(-.018*e),this.cameraRig.addShake(.12+.2*e),this._emit("shot",{power:e,team:t.team,byUser:!0,onTarget:s.onTarget}),this.charge.shoot=0}_shotSolution(t,e,n,s,a){const r=this.ball,o=t.attackDir*Yt,l=17.4+13.6*s;let c=e,h=n;const f=Math.hypot(c,h)||1;c/=f,h/=f;const u=Xr(this.rand)*a,p=Math.cos(u),g=Math.sin(u),x=c*p-h*g,d=c*g+h*p;c=x,h=d;const m=o-r.pos.x,v=Math.sign(m)||1;let M=null,b=.5+.85*s;if(c*v>.28){const _=m/c;if(_>0){const S=r.pos.z+h*_;if(Math.abs(S)<rn.halfW+2){const R=Z(S,-2.55,rn.halfW-.5);M=lt(S,R,.8)}}}if(M!==null){let _=o-r.pos.x,S=M-r.pos.z;const R=Math.hypot(_,S)||1;_/=R,S/=R;const y=Math.max(.12,R/l);let L=(b-r.pos.y)/y+.5*cs*y;L=Z(L,.6,9.8);const D=Math.abs(M)<rn.halfW-.1&&b<rn.height-.15;return{vx:_*l,vy:L,vz:S*l,onTarget:D,targetZ:M}}const E=15/l,T=Z((.55-r.pos.y)/E+.5*cs*E*.62,.5,5.2);return{vx:c*l,vy:T,vz:h*l,onTarget:!1,targetZ:null}}_userPass(){const t=this.user;if(this.ball.possessor!==t)return;const e=this._userAim(),n=this.charge.pass,s=this._choosePassTarget(t,e.x,e.z);s&&(this._executePass(t,s.mate,.22+.62*n,.012,{leader:s}),this.charge.pass=0,this._passPreview=null)}_choosePassTarget(t,e,n){let s=null,a=-1/0;for(const r of this.teamPlayers[t.team]){if(r===t)continue;const o=r.pos.x-t.pos.x,l=r.pos.z-t.pos.z,c=Math.hypot(o,l);if(c<2.6||c>42)continue;const h=o/c,f=l/c,u=h*e+f*n,p=Z(c/22,.1,.55)*.85,g=r.pos.x+r.vel.x*p,x=r.pos.z+r.vel.z*p,d=this._laneRisk(t.pos.x,t.pos.z,g,x,r),m=Z(this._nearestOppDist(r,2.6)/6.5,0,1),v=(r.pos.x-t.pos.x)*t.attackDir/18;let M=u*3.2+m*1.05+v*.85-d*2-Math.max(0,c-26)*.06;r.isGK&&(M-=2.2),r.isUser&&(M+=.1),r.stumbleT>0&&(M-=1.4),M>a&&(a=M,s=r)}return s?{mate:s,score:a}:null}_laneRisk(t,e,n,s,a){let r=0;const o=n-t,l=s-e,c=o*o+l*l||1;for(const h of this.players){if(h===a||h.isGK)continue;const f=Z(((h.pos.x-t)*o+(h.pos.z-e)*l)/c,.08,.92),u=t+o*f,p=e+l*f,g=Math.hypot(h.pos.x-u,h.pos.z-p);r=Math.max(r,Z(1-g/2.3,0,1))}return r}_nearestOppDist(t,e=7){let n=e;for(const s of this.players){if(s.team===t.team)continue;const a=Math.hypot(s.pos.x-t.pos.x,s.pos.z-t.pos.z);a<n&&(n=a)}return n}_executePass(t,e,n,s,a={}){const r=this.ball;if(r.possessor!==t)return;const o=a.leader?.lead??Z(.2+n*.45,.2,.65),l=e.pos.x+e.vel.x*o,c=e.pos.z+e.vel.z*o;let h=l-r.pos.x,f=c-r.pos.z,u=Math.hypot(h,f)||1;h/=u,f/=u;const p=Xr(this.rand)*s,g=Math.cos(p),x=Math.sin(p),d=h*g-f*x,m=h*x+f*g;h=d,f=m;const v=Z(u*(.82+.55*n)+4.2,9.2,26.5),M=Math.max(.1,u/v);let b=Z(((a.loft?2.6:.36)-qc)/M+.5*cs*M*(a.loft?.92:.42),.25,7.4);t.triggerKick(.27),this.stats.passes[t.team]++,this._kickBall(t,h*v,b,f*v,{pass:!0,mate:e}),this._pendingPass={team:t.team,playerId:t.id,mateId:e.id,time:this.simTime},this._emit("pass",{team:t.team,byUser:t.isUser,mateId:e.id,distance:u})}_kickBall(t,e,n,s,a={}){const r=this.ball;r.kick(Kr.set(e,n,s),t),this._lastKick={playerId:t.id,time:this.simTime};const o=Math.hypot(e,s);a.shot&&(this.stats.shots[t.team]++,a.onTarget&&this.stats.onTarget[t.team]++,this._shot={team:t.team,playerId:t.id,time:this.simTime,onTarget:!!a.onTarget},this._pendingPass=null),a.pass&&(this._shot=null);const l=o>1e-4?e/o:0,c=o>1e-4?s/o:0,h=Z(o/27,.25,1.3);this.effects.emitStrike(r.pos.x,r.pos.z,.45+h*.7,l,c),this.audio?.kick(h,a.shot===!0),a.shot&&this.cameraRig.addShake(t.isUser?.1+.12*h:.03)}_startTackle(t){t.tackleT>=0||t.stumbleT>0||t.tackleCooldown>0||(t.triggerTackle(),t.tackleCooldown=.95,t.tackleWindow=.44,t.tackleResolved=!1,t.tackleTargetId=-1,t.kickT=-1,t.feintT=-1,t.charging=0,t.slideVx=Math.sin(t.facing)*5.9+t.vel.x*.35,t.slideVz=Math.cos(t.facing)*5.9+t.vel.z*.35,t.stamina=Math.max(0,t.stamina-11),this.effects.emitTurf(t.pos.x,t.pos.z,{grass:5,dirt:4,power:.65,dirX:Math.sin(t.facing),dirZ:Math.cos(t.facing)}),this.audio?.slide())}_resolveTackle(t){const e=this.ball,n=Math.sin(t.facing),s=Math.cos(t.facing),a=e.possessor;if(!a){if(Math.hypot(e.pos.x-t.pos.x,e.pos.z-t.pos.z)<1.25&&e.pos.y<.95){if(this._lastKick.playerId===t.id&&this.simTime-this._lastKick.time<.3)return;const p=5.2+this.rand()*2.4;e.applyImpulse(n*p,.5+this.rand()*.7,s*p,t),this._lastKick={playerId:t.id,time:this.simTime},t.tackleResolved=!0,this.effects.emitStrike(e.pos.x,e.pos.z,.55,n,s),this.audio?.kick(.4,!1)}return}if(a===t)return;const r=a.pos.x-t.pos.x,o=a.pos.z-t.pos.z,l=Math.hypot(r,o);if(l>1.9||(r*n+o*s)/(l||1)<.1)return;if(t.tackleResolved=!0,a.isGK){t.stumbleT=Math.max(t.stumbleT,.28),this.audio?.miss();return}const h=this.diff;let f;if(t.isUser?f=.9:f=Z(h.tackle-(a.isUser?.14:0)+(t.pressBoosted&&this.pressBoost[t.team]>0?.06:0),.22,.92),this.rand()<f){if(this.stats.tackles[t.team]++,this._shot=null,this._pendingPass=null,a.stumbleT=Math.max(a.stumbleT,.55),a.charging=0,a.kickT=-1,a.feintT=-1,a===this.user&&(this.charge.shootActive=!1,this.charge.passActive=!1,this.charge.shoot=0,this.charge.pass=0),e.lastTouchTeam=t.team,e.lastTouchPlayer=t.id,e.possessor=null,t.isUser)t.tackleResolved=!0,e.giveTo(t,a.pos.x+n*.35,a.pos.z+s*.35,ei),t.ai.holdT=0,t.ai.decisionT=.25,this._lastKick={playerId:t.id,time:this.simTime};else{const u=t.facing+(this.rand()-.5)*.55,p=5.2+this.rand()*2.8;e.vel.set(Math.sin(u)*p,.5+this.rand()*.9,Math.cos(u)*p),this._lastKick={playerId:t.id,time:this.simTime}}this.effects.emitTackle((t.pos.x+a.pos.x)/2,(t.pos.z+a.pos.z)/2,.9,n,s),this.audio?.tackle(),this.cameraRig.addShake(t.isUser?.34:.14),this._emit("tackle",{team:t.team,byUser:t.isUser,won:!0,victim:a.name,onUser:a.isUser})}else t.stumbleT=Math.max(t.stumbleT,.5),a.vel.x+=n*1.3,a.vel.z+=s*1.3,this.audio?.miss(),this._emit("tackle",{team:t.team,byUser:t.isUser,won:!1})}_movePlayer(t,e,n,s,a=10){if(t.tackleT>=0){const r=Math.exp(-3.1*s);t.slideVx*=r,t.slideVz*=r,t.vel.set(t.slideVx,0,t.slideVz)}else t.stumbleT>0?(t.vel.x=En(t.vel.x,0,8,s),t.vel.z=En(t.vel.z,0,8,s)):(t.vel.x=En(t.vel.x,e,a,s),t.vel.z=En(t.vel.z,n,a,s));t.pos.x+=t.vel.x*s,t.pos.z+=t.vel.z*s,this._clampPlayer(t),t.tackleT<0&&t.stumbleT<=0&&Math.abs(t.vel.x)+Math.abs(t.vel.z)>.8}_clampPlayer(t){t.pos.x=Z(t.pos.x,-Yt-1.2,Yt+1.2),t.pos.z=Z(t.pos.z,-$e-1.2,$e+1.2),t.isGK&&(t.attackDir===1?t.pos.x=Z(t.pos.x,-Yt-.35,-Yt+15):t.pos.x=Z(t.pos.x,Yt-15,Yt+.35))}_face(t,e,n,s,a=10){Math.hypot(e,n)<1e-4||(t.facing=Ns(t.facing,Math.atan2(e,n),a,s))}_speedFor(t,e,n=1){const s=this.diff;let a=t.role.startsWith("DEF")?6.25:t.role==="MID"?6.45:t.role==="FWD"?6.65:6.2;return a*=s.aiSpeed*n,e&&(a*=1.27),a}_updateAI(t,e,n){if(t.isGK){this._updateGK(t,e,n);return}const s=this.ball,a=s.possessor;if(t.ai.decisionT-=e,t.ai.tackleDelay>0&&(t.ai.tackleDelay=Math.max(0,t.ai.tackleDelay-e)),t.tackleT>=0||t.stumbleT>0){this._movePlayer(t,0,0,e,9),t.tackleWindow>0&&!t.tackleResolved&&t.tackleT>=0&&this._resolveTackle(t);return}const r=a===t;if(t.ai.decisionT<=0){const o=this.diff,l=o.reaction;if(r)t.ai.decisionT=Math.max(.09,l*(.7+this.rand()*.55)),this._aiOnBallDecision(t);else if(t.ai.decisionT=Math.max(.07,l*(.75+this.rand()*.5)),a&&a.team!==t.team&&this.presser[t.team]===t&&!a.isGK&&Math.hypot(a.pos.x-t.pos.x,a.pos.z-t.pos.z)<1.85&&t.tackleCooldown<=0&&t.ai.tackleDelay<=0){const h=this.pressBoost[t.team]>0&&t.pressBoosted?.15:0;if(this.rand()<.42+o.tackle*.32+h){this._face(t,a.pos.x-t.pos.x,a.pos.z-t.pos.z,1,30),this._startTackle(t),this._movePlayer(t,0,0,e,9);return}}}if(s.possessor===t){this._aiDribble(t,e);return}this._aiOffBall(t,e)}_aiOnBallDecision(t){this.ball;const e=this.diff,s=t.attackDir*Yt-t.pos.x,a=0-t.pos.z,r=Math.hypot(s,a),o=this._nearestOppDist(t,9),l=o<2.4?.16:.34,c=t.role==="FWD"?22:t.role==="MID"?19:13;if(Math.abs(t.pos.z)<13&&r<c&&r>4.5){let u=.1+(1-r/c)*.85+(o<2.2?.25:.05);if(t.ai.holdT<.18&&(u*=.3),this.rand()<u*.42){this._aiShoot(t);return}}if(t.ai.holdT>=l){const f=o<2.2?.82:o<4?.42:.2;if(this.rand()<f){const u=this._bestAIPass(t);if(u&&u.score>.12){this._executePass(t,u.mate,.28+this.rand()*.34,e.passErr*(o<2?1.15:.9),{leader:{lead:u.lead}});return}}}if(o<2.5&&t.ai.feintCooldown<=0&&t.ai.holdT>.25&&this.rand()<.4){this._startFeint(t,this.rand()<.5?1:-1),t.ai.feintCooldown=1.7+this.rand()*2.2;return}}_bestAIPass(t,{maxDist:e=31,minDist:n=4.2}={}){let s=null,a=-1/0;const r=this._nearestOppDist(t,8);for(const o of this.teamPlayers[t.team]){if(o===t)continue;const l=o.pos.x-t.pos.x,c=o.pos.z-t.pos.z,h=Math.hypot(l,c);if(h<n||h>e)continue;const f=l*t.attackDir,u=Z(h/22,.15,.6),p=o.pos.x+o.vel.x*u,g=o.pos.z+o.vel.z*u,x=Z(this._nearestOppDist(o,8)/7,0,1),d=this._laneRisk(t.pos.x,t.pos.z,p,g,o);let m=0;const v=-t.attackDir*Yt;Math.abs(t.pos.x-v)<16&&f<-4&&(m+=.5);let M=Z(f/16,-1.2,1.25)*.82+x*.95-d*1.25-m;M+=t.role==="DEF"||t.role.startsWith("DEF")?f>0?.25:-.05:0,o.isGK&&(M-=r<2.6&&Math.abs(t.pos.x-v)<20?.2:1.4),o.role==="FWD"&&(M+=.24),o.isUser&&(M+=.16),o.stumbleT>0&&(M-=1.2),o.role.startsWith("DEF")&&f<0&&(M-=.35),J_(o,1.6)&&(M-=.3),M>a&&(a=M,s={mate:o,score:M,lead:u})}return s}_aiShoot(t){const e=this.diff,n=this.ball,s=t.attackDir*Yt,a=this.gk[1-t.team];let r=a&&a.pos.z>.25?-1:1;this.rand()<.22&&(r=-r);let o=r*(.95+this.rand()*(rn.halfW-1.35));const l=Math.hypot(s-n.pos.x,o-n.pos.z);s-n.pos.x,o-n.pos.z;const c=Z(.46+l/52+this.rand()*.22,.5,1),h=this._nearestOppDist(t,5),f=e.shotErr*(.8+l/34)*(h<2?1.35:1);o+=Xr(this.rand)*f*15;const u=17.4+13.6*c;let p=s-n.pos.x,g=o-n.pos.z;const x=Math.hypot(p,g)||1;p/=x,g/=x;const d=Math.max(.12,x/u),m=.45+.9*c+(this.rand()-.5)*.3,v=Z((m-n.pos.y)/d+.5*cs*d,.6,9.8),M=Math.abs(o)<rn.halfW-.1&&m<rn.height-.15;t.triggerKick(.34),this._kickBall(t,p*u,v,g*u,{shot:!0,onTarget:M})}_aiDribble(t,e){this.ball,this.diff,t.ai.holdT+=e;let s=t.attackDir*Yt-t.pos.x,a=0-t.pos.z;const r=Math.hypot(s,a)||1;s/=r,a/=r;let o=0,l=0,c=9;for(const d of this.players){if(d.team===t.team)continue;const m=t.pos.x-d.pos.x,v=t.pos.z-d.pos.z,M=Math.hypot(m,v);if(M<c&&(c=M),M<5.2&&M>.001){const b=(5.2-M)/5.2;o+=m/M*b,l+=v/M*b}}s+=o*1.55,a+=l*1.55,Math.abs(t.pos.z)>$e-5&&(a+=-Math.sign(t.pos.z)*.9*((Math.abs(t.pos.z)-($e-5))/5)),t.pos.x*t.attackDir>Yt-4.2&&(s*=.15,a+=(t.pos.z>0?-1:1)*.85);const f=Math.hypot(s,a)||1;s/=f,a/=f;const u=c<3.6&&t.stamina>8;u?(t.stamina=Math.max(0,t.stamina-6.5*e),t.stamina<=.5&&(t.exhausted=!0)):(t.stamina=Math.min(100,t.stamina+7*e),t.exhausted&&t.stamina>26&&(t.exhausted=!1)),t.sprinting=u&&!t.exhausted;const p=this._speedFor(t,t.sprinting);let g=0,x=0;if(t.feintT>=0){const d=Math.sin(Z(t.feintT/.32,0,1)*Math.PI);g=Math.cos(t.facing)*t.feintDir*3.4*d,x=-Math.sin(t.facing)*t.feintDir*3.4*d}this._movePlayer(t,s*p+g,a*p+x,e,9.5),this._face(t,s,a,e,t.feintT>=0?6:8.5)}_aiOffBall(t,e){const n=this.ball,s=n.possessor,a=t.team,r=t.attackDir,o=this._formationTarget(t);let l=o.x,c=o.z,h=!1,f=1;if(s)if(s.team===a)if(t.role==="FWD"){const v=Z(n.pos.x*r+9.5,-Yt+10,Yt-5.5);l=r*v;const M=n.pos.z>=0?-1:1;if(c=Z(n.pos.z*.3+M*5.4,-13,13),s===this.user){const b=Math.hypot(l-s.pos.x,c-s.pos.z);b<5.5&&(c+=M*(5.5-b))}h=Math.hypot(l-t.pos.x,c-t.pos.z)>8&&n.pos.x*r>-8,f=1}else if(t.role==="MID"){const v=Math.abs(n.pos.z)<1.5?t.index%2?1:-1:-Math.sign(n.pos.z);l=r*Z(n.pos.x*r-4.5,-Yt+12,Yt-9),c=Z(n.pos.z+v*6.8,-17,17),h=Math.hypot(l-t.pos.x,c-t.pos.z)>9}else{const v=t.slot===1?3.2:0;l=r*Z(n.pos.x*r-10-v,-Yt+12,Yt-10),c=lt(o.z,n.pos.z+t.baseZ*.55,.5)}else if(this.presser[a]===t)l=s.pos.x+s.vel.x*.16,c=s.pos.z+s.vel.z*.16,f=1.04,h=Math.hypot(l-t.pos.x,c-t.pos.z)>1.8;else{let v=null,M=1/0;for(const b of this.teamPlayers[1-a]){if(b.isGK||b===s)continue;const E=Math.hypot(b.pos.x-t.pos.x,b.pos.z-t.pos.z),T=(Yt-Math.abs(b.pos.x))*.12;E+T<M&&(M=E+T,v=b)}if(v){const b=-r*Yt,E=Math.sign(b-v.pos.x)||-r,T=v.pos.x+E*2.3,_=v.pos.z*.86;l=lt(o.x,T,.58),c=lt(o.z,_,.58)}h=Math.hypot(l-t.pos.x,c-t.pos.z)>11}else if(this.chaser[a]===t){const v=Z(Math.hypot(t.pos.x-n.pos.x,t.pos.z-n.pos.z)/9.5,.06,.55);l=Z(n.pos.x+n.vel.x*v,-Yt+.5,Yt-.5),c=Z(n.pos.z+n.vel.z*v,-$e+.5,$e-.5),h=!0,f=1.02}else l=o.x-r*2.5,c=lt(o.z,n.pos.z,.18);l=Z(l,-Yt+1.5,Yt-1.5),c=Z(c,-$e+1.5,$e-1.5);const u=l-t.pos.x,p=c-t.pos.z,g=Math.hypot(u,p);let x=this._speedFor(t,h,f);g<1.6&&(x*=g/1.6);let d=0,m=0;g>.12&&(d=u/g*x,m=p/g*x),h&&g>1.2?(t.stamina=Math.max(0,t.stamina-5.6*e),t.stamina<=.5&&(t.exhausted=!0)):(t.stamina=Math.min(100,t.stamina+7.5*e),t.exhausted&&t.stamina>26&&(t.exhausted=!1)),t.sprinting=h&&g>1.2&&!t.exhausted&&t.stamina>.5,this._movePlayer(t,d,m,e,9),Math.hypot(t.vel.x,t.vel.z)>.4?this._face(t,t.vel.x,t.vel.z,e,10):s&&this._face(t,s.pos.x-t.pos.x,s.pos.z-t.pos.z,e,5)}_updateGK(t,e,n){const s=this.ball,a=this.diff,r=t.attackDir,o=-r*Yt,l=t.team===1?a.keeper:.9;if(t.ai.decisionT-=e,s.possessor===t){t.ai.holdT+=e,this._steerGK(t,o+r*3.6,Z(s.pos.z,-2,2),2.4,e),t.facing=Ns(t.facing,r===1?Math.PI/2:-Math.PI/2,8,e),t.sprinting=!1,t.ai.holdT>.95+this.rand()*.1&&this._gkDistribute(t);return}this._lastKick.playerId===t.id&&this.simTime-this._lastKick.time<.8;const c=o+r*1,h=s.vel.x*(o-s.pos.x)>0&&Math.hypot(s.vel.x,s.vel.z)>3.5,f=h?(c-s.pos.x)/s.vel.x:-1;let u,p,g,x=!1;if(h&&f>-.05&&f<1.9){const d=Z(s.pos.z+s.vel.z*Math.max(f,0),-4.449999999999999,rn.halfW+1.4),m=s.pos.y+s.vel.y*Math.max(f,0)-.5*cs*f*f;u=c+r*Z((.9-m)*.35,-.25,.55),p=d,x=!0,g=8.4*l+1.6;const v=Math.hypot(s.pos.x-t.pos.x,s.pos.z-t.pos.z);f<.36&&v<4.2&&Math.abs(d-t.pos.z)>.5&&t.tackleT<0&&t.tackleCooldown<=0&&(t.triggerTackle(),t.tackleCooldown=.9,t.tackleWindow=0,t.tackleResolved=!0,t.slideVx=Z((u-t.pos.x)*1.5,-2.4,2.4),t.slideVz=Math.sign(d-t.pos.z)*4.2)}else{const d=Math.abs(s.pos.x-o)<10&&Math.abs(s.pos.z)<14,m=Math.hypot(s.pos.x-t.pos.x,s.pos.z-t.pos.z),v=!s.possessor&&(s.lastTouchTeam===t.team||m<4.5);if(d&&v&&!s.possessor&&m<6.5)u=Z(s.pos.x,o-.2,o+r*8.5),p=s.pos.z,x=!0,g=7.4*l;else{const M=Z(1.35+(Yt-Math.abs(s.pos.x))*.085,1.25,4.8);u=o+r*M,p=Z(s.pos.z*.3,-2.9,2.9),g=6.2}}if(u=Z(u,o-r*.3,o+r*9),p=Z(p,-3.05-2.2,rn.halfW+2.2),t.tackleT>=0)this._movePlayer(t,0,0,e);else{const d=u-t.pos.x,m=p-t.pos.z,v=Math.hypot(d,m);let M=0,b=0;if(v>.06){const E=Math.min(g*Math.min(1,v/.8+.15),v*14+.4);M=d/v*E,b=m/v*E}this._movePlayer(t,M,b,e,x?16:9)}t.sprinting=x,this._face(t,s.pos.x-t.pos.x,s.pos.z-t.pos.z,e,x?11:6)}_steerGK(t,e,n,s,a){const r=e-t.pos.x,o=n-t.pos.z,l=Math.hypot(r,o);let c=0,h=0;if(l>.08){const f=Math.min(s,l*8);c=r/l*f,h=o/l*f}this._movePlayer(t,c,h,a,9)}_gkDistribute(t){const e=this.ball;if(e.possessor!==t)return;const n=this._bestAIPass(t,{maxDist:36,minDist:6});if(n&&n.score>.05){this._executePass(t,n.mate,.5,this.diff.passErr*.6,{leader:{lead:Math.max(n.lead,.3)},loft:n.mate.pos.x*t.attackDir>-8}),t.ai.holdT=0,t.ai.decisionT=.5;return}const s=t.attackDir,a=Z((Math.random()-.5)*10,-10,10),r=s*18+s*a,o=(this.rand()-.5)*26;let l=r-e.pos.x,c=o-e.pos.z;const h=Math.hypot(l,c)||1;l/=h,c/=h;const f=25,u=h/f,p=Z((3.2-qc)/u+.5*cs*u,4,10);t.triggerKick(.32),this._kickBall(t,l*f,p,c*f,{pass:!0}),this._pendingPass=null,t.ai.holdT=0,t.ai.decisionT=.5}_resolvePlayerCollisions(){const t=this.players.length;for(let e=0;e<t;e++){const n=this.players[e];for(let s=e+1;s<t;s++){const a=this.players[s];if(n.isGK&&a.isGK)continue;let r=a.pos.x-n.pos.x,o=a.pos.z-n.pos.z,l=Math.hypot(r,o);const c=.68;if(l>=c)continue;l<1e-4&&(r=.01,o=0,l=.01);const h=r/l,f=o/l,u=(c-l)*.5,p=n.tackleT>=0,g=a.tackleT>=0;p&&!g?(a.pos.x+=h*u*2,a.pos.z+=f*u*2,n.tackleWindow>0&&n.team!==a.team&&(a.stumbleT=Math.max(a.stumbleT,.3))):g&&!p?(n.pos.x-=h*u*2,n.pos.z-=f*u*2,a.tackleWindow>0&&n.team!==a.team&&(n.stumbleT=Math.max(n.stumbleT,.3))):!p&&!g&&(n.pos.x-=h*u,n.pos.z-=f*u,a.pos.x+=h*u,a.pos.z+=f*u),this._clampPlayer(n),this._clampPlayer(a)}}}_updateBall(t){const e=this.ball;let n=e.possessor;if(n&&!n.isUser&&!this.players.includes(n)&&(n=e.possessor=null),n&&n.stumbleT>0&&(e.possessor=null,e.vel.set(n.vel.x*.7,.7,n.vel.z*.7),n=null),n){const s=Math.hypot(n.vel.x,n.vel.z),a=Math.sin(n.facing),r=Math.cos(n.facing),o=Math.cos(n.facing),l=-Math.sin(n.facing);let c=Math.sin(n.runPhase)*(.06+.04*Z(s/7,0,1));if(n.feintT>=0){const M=Math.sin(Z(n.feintT/.32,0,1)*Math.PI);c+=n.feintDir*.34*M}const h=.56+Z(s,0,9)*.036+(n.charging>.01?.1:0),f=n.pos.x+a*h+o*c,u=n.pos.z+r*h+l*c,p=1-Math.exp(-20*t),g=e.pos.x,x=e.pos.z;e.pos.x+=(f-g)*p,e.pos.z+=(u-x)*p;const d=ei+Math.abs(Math.sin(n.runPhase))*.035*Z(s/8,0,1);e.pos.y+=(d-e.pos.y)*(1-Math.exp(-16*t));const m=1/Math.max(t,1e-4);e.vel.set((e.pos.x-g)*m,0,(e.pos.z-x)*m),e.lastTouchTeam=n.team,e.lastTouchPlayer=n.id,e.inGoalNet=0;const v=Math.hypot(e.vel.x,e.vel.z);v>.05&&(Kr.set(e.vel.z,0,-e.vel.x).normalize(),e.spinAxis.lerp(Kr,1-Math.exp(-10*t)).normalize(),e.mesh.rotateOnWorldAxis(e.spinAxis,v/e.radius*t)),e.mesh.position.copy(e.pos),e.syncShadow();return}for(let s=0;s<2;s++)e.updateFree(t/2),e.collideGoals();this._drainBallEvents(),this._checkBallBounds()}_drainBallEvents(){const t=this.ball;if(t.events.length){for(const e of t.events)if(e.type==="bounce"){const n=Z(e.impact/10,.15,1.4);this.effects.emitBallBounce(e.x,e.z,e.impact,e.vx,e.vz),this.audio?.bounce(n),Math.hypot(e.x-this.user.pos.x,e.z-this.user.pos.z)<.75&&this.cameraRig.addShake(.08*n)}else if(e.type==="post"){const n=Z(e.impact/12,.2,1.3);this.audio?.post(n),this.effects.emitStrike(e.x,e.z,.35,0,0),this.cameraRig.addShake(.16*n),this._emit("post",{})}t.events.length=0}}_checkBallBounds(){if(this.state!=="play")return;const t=this.ball;if(Math.abs(t.pos.x)>Yt+.34&&Math.abs(t.pos.z)<rn.halfW-.02&&t.pos.y<rn.height-.02){this._scoreGoal(t.pos.x>0?0:1);return}const e=Math.abs(t.pos.z)>$e+.5,n=Math.abs(t.pos.x)>Yt+.5;if(!e&&!n)return;const s=t.lastTouchTeam===0||t.lastTouchTeam===1?t.lastTouchTeam:0;if((e||Math.abs(t.pos.z)>rn.halfW+.5)&&e){const r=1-s,o=Math.sign(t.pos.z)*($e-.3),l=Z(t.pos.x,-Yt+4,Yt-4);this._quickRestart("throw",r,l,o);return}const a=t.pos.x>0?1:0;if(s===a){const r=1-a,o=Math.sign(t.pos.x)*(Yt-.5),l=Math.sign(t.pos.z||1)*($e-.5);this._quickRestart("corner",r,o,l)}else this._quickRestart("goalkick",a,0,0)}_quickRestart(t,e,n,s){const a=this.ball,r=e===0?1:-1;let o=null,l=n,c=s;if(t==="goalkick"){const x=this.gk[e];l=-r*Yt+r*5.6,c=(this.rand()-.5)*4,o=x}else if(t==="corner")o=this.teamPlayers[e].find(x=>x===this.user)||this.teamPlayers[e].find(x=>x.role==="FWD"&&!x.isGK)||this.teamPlayers[e].find(x=>!x.isGK);else{let x=1/0;for(const d of this.teamPlayers[e]){if(d.isGK)continue;const m=Math.hypot(d.pos.x-n,d.pos.z-s);m<x&&(x=m,o=d)}}o||(o=this.gk[e]||this.teamPlayers[e][0]);let h=r,f=0;t==="throw"?(h=-Math.sign(c)*.2,f=-Math.sign(c),c-=Math.sign(c)*.15):t==="corner"?(h=-r,f=-Math.sign(s),l-=r*.55,c-=Math.sign(s)*.55):l-=r*.8;for(const x of this.players){if(x===o)continue;let d=x.pos.x-l,m=x.pos.z-c;const v=Math.hypot(d,m),M=x.team===e?2:3.6;if(v<M){v<.001&&(d=-r,m=.01);const b=Math.hypot(d,m);x.pos.x=l+d/b*M,x.pos.z=c+m/b*M,this._clampPlayer(x),x.vel.set(0,0,0)}}o.place(l,c,Math.atan2(h,f)),o.stumbleT=0,o.tackleT=-1,o.feintT=-1,o.kickT=-1,a.reset(l,c),a.giveTo(o,l+Math.sin(o.facing)*.62,c+Math.cos(o.facing)*.62,ei),a.lastTouchTeam=e,a.lastTouchPlayer=o.id,o.ai.holdT=0,o.ai.decisionT=.3,this._shot=null,this._pendingPass=null,this._lastKick={playerId:-1,time:-10},this.freezeT=Math.max(this.freezeT,o.isUser?.18:.5);const u={throw:["TOUCHE",`REMISE EN JEU · ${Qt[e].short}`],corner:["CORNER",`${Qt[e].short} · COUP DE PIED CORNER`],goalkick:["SORTIE DE BUT",`${Qt[e].short} · DÉGAGEMENT`]},[p,g]=u[t];this._emit("toast",{text:p,kicker:g,tone:"info"}),this.audio?.whistle(.1)}_resolvePickups(){if(this.state!=="play")return;const t=this.ball;if(t.possessor)return;let e=null,n=1/0;for(const s of this.players){if(s.stumbleT>0||s.tackleT>=0&&s.tackleWindow<=0||this._lastKick.playerId===s.id&&this.simTime-this._lastKick.time<.36)continue;const a=s.isGK?$_:s.isUser?Xc+.04:Xc,r=t.pos.x-s.pos.x,o=t.pos.z-s.pos.z,l=Math.hypot(r,o);if(l>a)continue;const c=s.isGK?2.45:1.3;if(t.pos.y>c)continue;const h=Math.hypot(t.vel.x-s.vel.x,t.vel.y,t.vel.z-s.vel.z);if(!(!s.isGK&&h>29)){if(s.isGK&&h>13){if(l>a*.95&&t.pos.y>2.1)continue;this._gkHandleShot(s,h);return}l<n&&(n=l,e=s)}}e&&this._giveBall(e)}_giveBall(t){const e=this.ball,n=e.possessor;if(n===t)return;e.giveTo(t,e.pos.x,e.pos.z,Math.min(e.pos.y,ei+.12)),t.isGK||(e.pos.y=Math.max(ei,Math.min(e.pos.y,.5))),t.ai.holdT=0,t.ai.decisionT=.18+this.rand()*.18,t.charging=0,t.isGK&&(t.ai.decisionT=.4),this._lastTouch={team:t.team,playerId:t.id};const s=this._shot;s&&this.simTime-s.time<3&&(s.onTarget&&s.team!==t.team&&t.isGK&&(this.stats.saves[t.team]++,this._emit("save",{team:t.team,by:t.name}),this.audio?.save()),this._shot=null);const a=this._pendingPass;a&&(a.team===t.team&&a.playerId!==t.id&&(this.stats.passesCompleted[t.team]++,a.team===0&&this.audio?.touch(.5)),this._pendingPass=null),t.isUser?this._emit("userBall",{won:!0}):n&&n.isUser&&this._emit("userBall",{won:!1})}_gkHandleShot(t,e){const n=this.ball,s=this.diff,a=t.team===1?s.keeper:.9,r=Z(a*Z(1.22-e/58,.3,.93),.14,.93),o=this._shot,l=o&&o.onTarget&&o.team!==t.team&&this.simTime-o.time<3;if(this.rand()<r){this._giveBall(t),l||o&&o.team!==t.team&&(this.stats.saves[t.team]++,this._emit("save",{team:t.team,by:t.name})),this.audio?.save(),this.cameraRig.addShake(.12);return}const c=t.attackDir;n.possessor=null,n.vel.x=c*(5.2+this.rand()*5.5)+(this.rand()-.5)*3,n.vel.y=2+this.rand()*2.4,n.vel.z=(this.rand()-.5)*13,n.lastTouchTeam=t.team,n.lastTouchPlayer=t.id,this._lastKick={playerId:t.id,time:this.simTime},l&&this.stats.saves[t.team]++,this._shot=null,this.effects.emitStrike(n.pos.x,n.pos.z,.75,c,0),this.cameraRig.addShake(.2),this.audio?.save(),this._emit("save",{team:t.team,by:t.name,parry:!0})}_updateFootfx(t){for(const e of this.players){const n=Math.hypot(e.vel.x,e.vel.z);if(!(n<3.2||e.stumbleT>0)){if(e._fxT-=t,e._fxT<=0){e._fxT=e.sprinting?.17:.26;const s=Math.sin(e.facing),a=Math.cos(e.facing),r=e.pos.x+s*.25,o=e.pos.z+a*.25;e.sprinting?this.effects.emitStrike(r,o,.52,s,a):this.effects.emitTurf(r,o,{grass:2,dirt:2,power:.35,dirX:s,dirZ:a,spread:.7})}if(e.sprinting&&n>6.4&&(e._breathT-=t,e._breathT<=0)){e._breathT=.34+this.rand()*.2;const s=Math.sin(e.facing),a=Math.cos(e.facing);this.effects.emitBreath(e.pos.x+s*.28,1.62,e.pos.z+a*.28,s,a)}}}}_updateIndicators(t){const n=this.ball.possessor,s=this.user,a=n===s;if(n&&n!==s&&this.state==="play"){const u=this.carrierRing;u.visible=!0,u.position.set(n.pos.x,.045,n.pos.z);const g=n.team!==s.team?[1,.45,.3]:[.5,1.15,1.1];this.carrierRingMat.color.setRGB(g[0],g[1],g[2]);const x=1+Math.sin(t*5)*.06;u.scale.set(x,x,x),this.carrierRingMat.opacity=.42+Math.sin(t*5)*.12}else this.carrierRing.visible=!1;const r=this.charge.shootActive&&a,o=this.charge.passActive&&a;if(!r&&!o){this.aimGroup.visible=!1;return}let l,c;if(r){const u=this._userAim(),p=Z(.24+.76*this.charge.shoot,.24,1),g=this._previewShotDir(s,u.x,u.z,p);l=g.x,c=g.z,this.aimMat.color.setRGB(2.4+.9*p,1.45-.5*p,.3)}else{const u=this._userAim(),p=this._choosePassTarget(s,u.x,u.z);if(!p){this.aimGroup.visible=!1;return}const g=p.mate;l=g.pos.x-s.pos.x,c=g.pos.z-s.pos.z;const x=Math.hypot(l,c)||1;l/=x,c/=x,this.aimMat.color.setRGB(.45,1.7,1.6)}const h=1.75+.55*Math.sin(t*7.5)*.15;this.aimGroup.visible=!0,this.aimGroup.position.set(s.pos.x+l*h,.055,s.pos.z+c*h),this.aimGroup.rotation.y=Math.atan2(-c,l),this.aimMat.opacity=.55+.32*Math.sin(t*9.5);const f=.72+(r?this.charge.shoot*.45:this.charge.pass*.35);this.aimGroup.scale.set(f,f,f)}_previewShotDir(t,e,n,s){const a=this.ball,r=t.attackDir*Yt,o=e,l=n,c=Math.hypot(o,l)||1,h=o/c,f=l/c,u=r-a.pos.x,p=Math.sign(u)||1;if(h*p>.28){const g=u/h;if(g>0){const x=a.pos.z+f*g;if(Math.abs(x)<rn.halfW+2){const d=Z(x,-2.55,rn.halfW-.5),m=lt(x,d,.8);let v=r-a.pos.x,M=m-a.pos.z;const b=Math.hypot(v,M)||1;return{x:v/b,z:M/b}}}}return{x:h,z:f}}}function J_(i,t){return Math.abs(i.pos.z)>$e-t}class Q_{constructor(){this.ctx=null,this.enabled=!0,this.master=null,this.crowdGain=null,this.excite=.35,this._noise=null,this._cheer=null}_ensure(){if(this.ctx)return this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),!0;const t=window.AudioContext||window.webkitAudioContext;if(!t)return!1;try{this.ctx=new t}catch{return!1}const e=this.ctx;this.master=e.createGain(),this.master.gain.value=this.enabled?.85:0;const n=e.createDynamicsCompressor();n.threshold.value=-18,n.knee.value=24,n.ratio.value=5,n.attack.value=.004,n.release.value=.22,this.master.connect(n),n.connect(e.destination);const s=Math.floor(e.sampleRate*3),a=e.createBuffer(2,s,e.sampleRate);for(let g=0;g<2;g++){const x=a.getChannelData(g);let d=0;for(let m=0;m<s;m++){const v=Math.random()*2-1;d=(d+.02*v)/1.02,x[m]=d*3.2+v*.12}}this._noise=a;const r=e.createBufferSource();r.buffer=a,r.loop=!0;const o=e.createBiquadFilter();o.type="bandpass",o.frequency.value=520,o.Q.value=.45;const l=e.createBiquadFilter();l.type="lowpass",l.frequency.value=1800,this.crowdGain=e.createGain(),this.crowdGain.gain.value=.075,r.connect(o),o.connect(l),l.connect(this.crowdGain),this.crowdGain.connect(this.master),r.start();const c=e.createOscillator();c.frequency.value=.11;const h=e.createGain();h.gain.value=.02,c.connect(h),h.connect(this.crowdGain.gain),c.start();const f=e.createBufferSource();f.buffer=a,f.loop=!0;const u=e.createBiquadFilter();u.type="highpass",u.frequency.value=2400;const p=e.createGain();return p.gain.value=.018,f.connect(u),u.connect(p),p.connect(this.master),f.start(),!0}setEnabled(t){this.enabled=t,this.master&&this.ctx&&this.master.gain.setTargetAtTime(t?.85:0,this.ctx.currentTime,.05)}setExcitement(t){!this.ctx||!this.crowdGain||(this.excite=Math.max(0,Math.min(1,t)),this.crowdGain.gain.setTargetAtTime(.055+this.excite*.07,this.ctx.currentTime,.8))}_noiseBurst(t,{type:e="bandpass",freq:n=800,q:s=1,gain:a=.3,decay:r=1,sweepTo:o=null,delay:l=0}={}){if(!this.enabled||!this._ensure())return;const c=this.ctx,h=c.currentTime+l,f=c.createBufferSource();f.buffer=this._noise,f.loop=!0,f.playbackRate.value=.8+Math.random()*.4;const u=c.createBiquadFilter();u.type=e,u.frequency.setValueAtTime(n,h),o&&u.frequency.exponentialRampToValueAtTime(Math.max(30,o),h+t),u.Q.value=s;const p=c.createGain();p.gain.setValueAtTime(1e-4,h),p.gain.exponentialRampToValueAtTime(Math.max(2e-4,a),h+.008),p.gain.exponentialRampToValueAtTime(1e-4,h+t*r+.02),f.connect(u),u.connect(p),p.connect(this.master),f.start(h,Math.random()*2),f.stop(h+t+.1)}_tone(t,e,{type:n="sine",gain:s=.2,sweepTo:a=null,delay:r=0,attack:o=.005,pan:l=0}={}){if(!this.enabled||!this._ensure())return;const c=this.ctx,h=c.currentTime+r,f=c.createOscillator();f.type=n,f.frequency.setValueAtTime(t,h),a&&f.frequency.exponentialRampToValueAtTime(Math.max(20,a),h+e);const u=c.createGain();if(u.gain.setValueAtTime(1e-4,h),u.gain.exponentialRampToValueAtTime(Math.max(2e-4,s),h+o),u.gain.exponentialRampToValueAtTime(1e-4,h+e),f.connect(u),l&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=l,u.connect(p),p.connect(this.master)}else u.connect(this.master);f.start(h),f.stop(h+e+.05)}unlock(){this._ensure()}ui(){this._tone(760,.07,{type:"triangle",gain:.07}),this._tone(1140,.09,{type:"triangle",gain:.05,delay:.04})}kick(t=.7,e=!1){const n=Math.max(.2,Math.min(1.3,t));this._tone(e?130:105,.16,{type:"sine",gain:.32*n,sweepTo:e?42:50,attack:.003}),this._noiseBurst(.09,{type:"lowpass",freq:e?2600:1500,q:.6,gain:.32*n,decay:.6}),e&&this._noiseBurst(.16,{type:"bandpass",freq:1900,q:.8,gain:.14*n,decay:.9})}bounce(t=.5){const e=Math.max(.1,Math.min(1.2,t));this._tone(95,.13,{type:"sine",gain:.2*e,sweepTo:46}),this._noiseBurst(.06,{type:"lowpass",freq:900,q:.5,gain:.14*e,decay:.7})}post(t=.8){const e=Math.max(.2,Math.min(1.2,t));this._tone(420,.55,{type:"triangle",gain:.2*e,sweepTo:380}),this._tone(1130,.38,{type:"sine",gain:.11*e}),this._tone(1690,.26,{type:"sine",gain:.06*e}),this._noiseBurst(.08,{type:"bandpass",freq:2400,q:3,gain:.2*e})}save(){this._noiseBurst(.16,{type:"bandpass",freq:700,q:.8,gain:.3,decay:.9}),this._tone(150,.14,{type:"sine",gain:.24,sweepTo:70}),this._crowdSwell(.25,.22)}tackle(){this._noiseBurst(.22,{type:"lowpass",freq:700,q:.7,gain:.36,decay:.8,sweepTo:180}),this._tone(80,.2,{type:"sine",gain:.26,sweepTo:40}),this._crowdSwell(.2,.18)}miss(){this._noiseBurst(.3,{type:"bandpass",freq:520,q:.7,gain:.2,decay:.9,sweepTo:260})}slide(){this._noiseBurst(.34,{type:"bandpass",freq:1100,q:.5,gain:.18,decay:.9,sweepTo:480})}touch(t=.5){this._tone(150,.08,{type:"sine",gain:.14*t,sweepTo:80}),this._noiseBurst(.045,{type:"lowpass",freq:1100,q:.5,gain:.14*t,decay:.7})}feint(){this._noiseBurst(.18,{type:"bandpass",freq:1600,q:.7,gain:.14,decay:.9,sweepTo:700})}call(){this._tone(520,.08,{type:"square",gain:.04}),this._tone(700,.1,{type:"square",gain:.035,delay:.07})}tired(){this._noiseBurst(.4,{type:"bandpass",freq:600,q:.8,gain:.16,decay:1,sweepTo:300})}whistle(t=.25){if(!this.enabled||!this._ensure())return;const e=this.ctx,n=e.currentTime,s=e.createGain();s.gain.setValueAtTime(1e-4,n),s.gain.exponentialRampToValueAtTime(.11,n+.015),s.gain.setValueAtTime(.11,n+t),s.gain.exponentialRampToValueAtTime(1e-4,n+t+.08);const a=e.createOscillator();a.frequency.value=28;const r=e.createGain();r.gain.value=90,a.connect(r);for(const[o,l,c]of[[2350,"sine",1],[2368,"triangle",.35],[4700,"sine",.12]]){const h=e.createOscillator();h.type=l,h.frequency.value=o,r.connect(h.frequency);const f=e.createGain();f.gain.value=c,h.connect(f),f.connect(s),h.start(n),h.stop(n+t+.12)}a.start(n),a.stop(n+t+.12),s.connect(this.master)}_crowdSwell(t=1.2,e=.3,n=0){if(!this.enabled||!this._ensure())return;const s=this.ctx,a=s.currentTime+n,r=s.createBufferSource();r.buffer=this._noise,r.loop=!0;const o=s.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(420,a),o.frequency.linearRampToValueAtTime(1200,a+t*.35),o.frequency.linearRampToValueAtTime(520,a+t),o.Q.value=.35;const l=s.createGain();l.gain.setValueAtTime(1e-4,a),l.gain.exponentialRampToValueAtTime(e,a+Math.min(.25,t*.3)),l.gain.exponentialRampToValueAtTime(1e-4,a+t+.4),r.connect(o),o.connect(l),l.connect(this.master),r.start(a,Math.random()),r.stop(a+t+.5)}goal(t=0){if(!this.enabled||!this._ensure())return;const e=this.ctx,n=e.currentTime,s=t===0?174.6:196;for(const[a,r,o]of[[1,"sawtooth",.1],[1.5,"sawtooth",.07],[2,"sawtooth",.055]]){const l=e.createOscillator();l.type=r,l.frequency.value=s*a;const c=e.createBiquadFilter();c.type="lowpass",c.frequency.setValueAtTime(500,n),c.frequency.linearRampToValueAtTime(1500,n+.5),c.frequency.linearRampToValueAtTime(600,n+2.2);const h=e.createGain();h.gain.setValueAtTime(1e-4,n),h.gain.exponentialRampToValueAtTime(o,n+.12),h.gain.setValueAtTime(o,n+1.5),h.gain.exponentialRampToValueAtTime(1e-4,n+2.6),l.connect(c),c.connect(h),h.connect(this.master),l.start(n),l.stop(n+2.8)}this._crowdSwell(3.2,.38,.1),this._crowdSwell(2.2,.24,.5),this.whistle(.18)}}const Ut=i=>document.getElementById(i),xi=i=>new Promise(t=>setTimeout(t,i)),Q={loading:Ut("loading"),loadingFill:Ut("loading-fill"),loadingStep:Ut("loading-step"),menu:Ut("menu"),posterMode:Ut("poster-mode"),segMode:Ut("seg-mode"),segDifficulty:Ut("seg-difficulty"),segQuality:Ut("seg-quality"),btnPlay:Ut("btn-play"),btnControls:Ut("btn-controls"),btnFullscreen:Ut("btn-fullscreen"),hud:Ut("hud"),hudHome:Ut("hud-home"),hudAway:Ut("hud-away"),hudClock:Ut("hud-clock"),hudPeriod:Ut("hud-period"),clockBox:document.querySelector(".scoreboard__clock"),possHome:Ut("poss-home"),possAway:Ut("poss-away"),toast:Ut("toast"),toastKicker:Ut("toast-kicker"),toastText:Ut("toast-text"),goalBanner:Ut("goal-banner"),goalKicker:Ut("goal-kicker"),goalTitle:Ut("goal-title"),goalSub:Ut("goal-sub"),hudRole:Ut("hud-role"),staminaBox:document.querySelector(".stamina"),staminaFill:Ut("stamina-fill"),staminaValue:Ut("stamina-value"),hudPossession:Ut("hud-possession"),hudModeTag:Ut("hud-mode-tag"),minimap:Ut("minimap"),charge:Ut("charge"),chargeLabel:Ut("charge-label"),chargePct:Ut("charge-pct"),chargeFill:Ut("charge-fill"),actionHint:Ut("action-hint"),btnPause:Ut("btn-pause"),touchStick:Ut("touch-stick"),touchKnob:Ut("touch-knob"),touchButtons:Array.from(document.querySelectorAll("[data-touch]")),pause:Ut("pause"),pauseScore:Ut("pause-score"),btnResume:Ut("btn-resume"),btnRestart:Ut("btn-restart"),btnPauseControls:Ut("btn-pause-controls"),btnQuit:Ut("btn-quit"),toggleAutoCam:Ut("toggle-autocam"),toggleAudio:Ut("toggle-audio"),fulltime:Ut("fulltime"),ftKicker:Ut("ft-kicker"),ftTitle:Ut("ft-title"),ftHome:Ut("ft-home"),ftAway:Ut("ft-away"),ftStats:Ut("ft-stats"),btnReplay:Ut("btn-replay"),btnFtMenu:Ut("btn-ft-menu"),controls:Ut("controls"),btnControlsClose:Ut("btn-controls-close"),fxFlash:Ut("fx-flash"),fatal:Ut("fatal")},j_=Array.from(Q.actionHint.querySelectorAll("span")),_l=["low","medium","high"],qh="rafale360.settings",ot={booted:!1,screen:"menu",settings:{mode:5,difficulty:"normal",autoCam:!0,audio:!0,quality:"high"},toastT:0,goalBannerT:0,flashT:0,hitValue:0,fulltimeDelay:0,pendingFulltime:null};let Ze=null,hs=null,qn=null,$r=null,Zr=null,$s=null,nr=null,ui=null,xe=null,ye=null,Bt=null,De=null,Vo=null,Xa=0,Kc=0,Yh=!1;function tx(){const i={mode:5,difficulty:"normal",autoCam:!0,audio:!0,quality:null};try{const t=localStorage.getItem(qh);if(t){const e=JSON.parse(t);e&&typeof e=="object"&&((e.mode===3||e.mode===5)&&(i.mode=e.mode),e.difficulty&&Hs[e.difficulty]&&(i.difficulty=e.difficulty),typeof e.autoCam=="boolean"&&(i.autoCam=e.autoCam),typeof e.audio=="boolean"&&(i.audio=e.audio),_l.includes(e.quality)&&(i.quality=e.quality))}}catch{}return i}function Zs(){try{localStorage.setItem(qh,JSON.stringify(ot.settings))}catch{}}function Qs(){for(const i of Q.segMode.querySelectorAll("button[data-mode]"))i.classList.toggle("is-active",Number(i.dataset.mode)===ot.settings.mode);for(const i of Q.segDifficulty.querySelectorAll("button[data-difficulty]"))i.classList.toggle("is-active",i.dataset.difficulty===ot.settings.difficulty);for(const i of Q.segQuality.querySelectorAll("button[data-quality]"))i.classList.toggle("is-active",i.dataset.quality===ot.settings.quality);Q.toggleAutoCam.setAttribute("aria-pressed",String(ot.settings.autoCam)),Q.toggleAudio.setAttribute("aria-pressed",String(ot.settings.audio)),Q.posterMode.textContent=`${ot.settings.mode} contre ${ot.settings.mode}`,Q.hudModeTag.textContent=`${ot.settings.mode} c. ${ot.settings.mode}`}function Pi(i,t){Q.loadingFill&&(Q.loadingFill.style.width=`${Z(i,0,100)}%`),t&&Q.loadingStep&&(Q.loadingStep.textContent=t)}function ex(i){console.error("[RAFALE 360]",i),Q.fatal&&(Q.fatal.textContent=`Impossible de lancer le match : ${i?.message||i}`,Q.fatal.classList.remove("is-hidden")),Q.loading?.classList.add("is-hidden")}function nx(i){let t="";try{const s=i.getContext(),a=s.getExtension("WEBGL_debug_renderer_info");t=a?String(s.getParameter(a.UNMASKED_RENDERER_WEBGL)):""}catch{}const e=/swiftshader|llvmpipe|software|softpipe|basic render/i.test(t);return ot.gpuName=t,e||window.matchMedia?.("(pointer: coarse)")?.matches||(navigator.hardwareConcurrency||8)<=4?"medium":"high"}function Kh(){const i=ot.settings.quality;return i==="high"?1.6:i==="medium"?1.35:1}function ir(){if(!Ze||!qn)return;const i=Math.max(1,window.innerWidth),t=Math.max(1,window.innerHeight);Ze.setPixelRatio(Math.min(window.devicePixelRatio||1,Kh())),Ze.setSize(i,t,!1),qn.aspect=i/t,qn.updateProjectionMatrix(),ye?.setAspect(qn.aspect),ui?.setSize(i,t),$s?.resize(i,t),nr?.setViewport(Ze.domElement.height,qn.fov)}async function ix(){requestAnimationFrame(jh);try{const i=tx();Pi(6,"INITIALISATION DU MOTEUR…"),await xi(20);const t=Ut("scene");Ze=new Dg({canvas:t,antialias:!1,alpha:!1,stencil:!1,depth:!0,powerPreference:"high-performance"}),Ze.outputColorSpace=mn,Ze.toneMapping=sr,Ze.toneMappingExposure=1.04,Ze.shadowMap.enabled=!0,Ze.shadowMap.type=Gs;const n=new URLSearchParams(window.location.search).get("quality");ot.settings={mode:i.mode,difficulty:i.difficulty,autoCam:i.autoCam,audio:i.audio,quality:_l.includes(n)?n:i.quality||nx(Ze)},Ze.setPixelRatio(Math.min(window.devicePixelRatio||1,Kh())),Ze.setSize(window.innerWidth,window.innerHeight,!1),hs=new ef,hs.name="RAFALE360",qn=new bn(56,window.innerWidth/Math.max(1,window.innerHeight),.1,520),ye=new V_(qn),ye.autoFollow=ot.settings.autoCam,ye.setAspect(qn.aspect);try{await Promise.race([document.fonts?.ready,xi(1500)])}catch{}Pi(16,"CIEL DU CRÉPUSCULE…"),await xi(20),$r=await Bg(Ze),Pi(38,"MATÉRIAUX & PELOUSE…"),await xi(20),Zr=s_($r,Ze),Pi(62,"CONSTRUCTION DU STADE…"),await xi(20),$s=new N_(Ze,hs,Zr,$r,ot.settings.quality),Pi(80,"JOUEURS & EFFETS…"),await xi(20),nr=new k_(hs),xe=new H_(t),De=new Q_,De.setEnabled(ot.settings.audio),Bt=new Z_({scene:hs,mats:Zr,effects:nr,stadium:$s,cameraRig:ye,input:xe,audio:De,settings:{mode:ot.settings.mode,difficulty:ot.settings.difficulty,autoCam:ot.settings.autoCam}}),Vo=Q.minimap.getContext("2d"),Pi(92,"POST-TRAITEMENT…"),await xi(20),ui=new __(Ze,hs,qn,{quality:ot.settings.quality}),sx(),ax(),Qs(),ir(),window.addEventListener("resize",ir),Bt.toMenu(),ye.enterMenu(),ye.autoFollow=ot.settings.autoCam,ui.snapHistory(),xe.setEnabled(!1),Pi(100,"PRÊT POUR LE COUP D’ENVOI"),await xi(380),Q.loading.classList.add("is-hidden"),ot.booted=!0,Yh=!0,Xa=performance.now(),Qh()}catch(i){ex(i)}}function sx(){Q.segMode.addEventListener("click",e=>{const n=e.target.closest("button[data-mode]");n&&($h(Number(n.dataset.mode)===3?3:5),De?.ui())}),Q.segDifficulty.addEventListener("click",e=>{const n=e.target.closest("button[data-difficulty]");n&&(Zh(n.dataset.difficulty),De?.ui())}),Q.segQuality.addEventListener("click",e=>{const n=e.target.closest("button[data-quality]");n&&(Jh(n.dataset.quality),De?.ui())}),Q.btnPlay.addEventListener("click",()=>qa()),Q.btnControls.addEventListener("click",()=>$c()),Q.btnControlsClose.addEventListener("click",()=>Jr()),Q.controls.addEventListener("click",e=>{e.target===Q.controls&&Jr()}),Q.btnFullscreen.addEventListener("click",async()=>{De?.ui();try{document.fullscreenElement?await document.exitFullscreen?.():await document.documentElement.requestFullscreen?.()}catch{}}),document.addEventListener("fullscreenchange",()=>{Q.btnFullscreen.querySelector("span").textContent=document.fullscreenElement?"⤢":"⛶",Q.btnFullscreen.title=document.fullscreenElement?"Quitter le plein écran":"Plein écran",ir()}),Q.btnPause.addEventListener("click",()=>zs()),Q.btnResume.addEventListener("click",()=>Wo()),Q.btnRestart.addEventListener("click",()=>qa()),Q.btnPauseControls.addEventListener("click",()=>$c()),Q.btnQuit.addEventListener("click",()=>Xo()),Q.toggleAutoCam.addEventListener("click",()=>{ot.settings.autoCam=!ot.settings.autoCam,ye&&(ye.autoFollow=ot.settings.autoCam,ot.settings.autoCam&&(ye.manualT=99)),Q.toggleAutoCam.setAttribute("aria-pressed",String(ot.settings.autoCam)),Zs(),De?.ui()}),Q.toggleAudio.addEventListener("click",()=>{ot.settings.audio=!ot.settings.audio,De?.setEnabled(ot.settings.audio),ot.settings.audio&&(De?.unlock(),De?.ui()),Q.toggleAudio.setAttribute("aria-pressed",String(ot.settings.audio)),Zs()}),Q.btnReplay.addEventListener("click",()=>qa()),Q.btnFtMenu.addEventListener("click",()=>Xo()),window.addEventListener("keydown",e=>{if(!e.repeat&&(e.code==="Escape"||e.code==="KeyP")){if(!Q.controls.classList.contains("is-hidden")){e.preventDefault(),Jr();return}Bt?.state==="play"?(e.preventDefault(),zs()):Bt?.state==="paused"&&(e.preventDefault(),Wo())}});const i=()=>De?.unlock();window.addEventListener("pointerdown",i,{passive:!0}),window.addEventListener("keydown",i),Ut("scene").addEventListener("click",()=>{Bt?.state==="play"&&xe?.enabled&&!xe.pointerLocked&&!xe.hasTouch&&xe.requestLock()}),document.addEventListener("visibilitychange",()=>{document.hidden&&Bt?.state==="play"&&ot.fulltimeDelay<=0&&zs()}),((navigator.maxTouchPoints||0)>0||window.matchMedia?.("(pointer: coarse)")?.matches)&&document.body.classList.add("is-touch"),window.addEventListener("touchstart",()=>{document.body.classList.add("is-touch"),xe&&(xe.hasTouch=!0)},{passive:!0}),xe.bindTouch({stick:Q.touchStick,knob:Q.touchKnob,buttons:Q.touchButtons}),xe.onLockChange=e=>{!e&&Bt?.state==="play"&&ot.fulltimeDelay<=0&&zs()},window.addEventListener("blur",()=>{Bt?.state==="play"&&xe.clearTransient()})}function ax(){Bt.onEvent=(i,t)=>{switch(i){case"goal":ox(t);break;case"kickoff":ur();break;case"fulltime":lx(t);break;case"toast":rx(t);break;case"shot":t.power>.65&&(ot.hitValue=Math.max(ot.hitValue,.12));break;case"post":ot.hitValue=Math.max(ot.hitValue,.2);break;case"save":ot.hitValue=Math.max(ot.hitValue,.1);break}}}function $h(i){const t=i===3?3:5;ot.settings.mode=t,Bt&&Bt.mode!==t&&Bt.setMode(t),Qs(),Zs(),js()}function Zh(i){Hs[i]&&(ot.settings.difficulty=i,Bt?.setDifficulty(i),Qs(),Zs())}function Jh(i){_l.includes(i)&&i!==ot.settings.quality&&(ot.settings.quality=i,ui?.setQuality(i),ir(),Qs(),Zs())}function Qh(){ot.screen="menu",Q.loading.classList.add("is-hidden"),Q.menu.classList.remove("is-hidden"),Q.hud.classList.add("is-hidden"),Q.pause.classList.add("is-hidden"),Q.fulltime.classList.add("is-hidden"),Q.controls.classList.add("is-hidden")}function xl(){Q.pause.classList.add("is-hidden"),Q.fulltime.classList.add("is-hidden"),Q.controls.classList.add("is-hidden")}function qa(){Yh&&(De?.unlock(),De?.ui(),document.activeElement?.blur?.(),xl(),Q.loading.classList.add("is-hidden"),Q.menu.classList.add("is-hidden"),Q.hud.classList.remove("is-hidden"),ur(!0),Q.toast.classList.remove("is-on"),ot.toastT=0,Q.charge.classList.remove("is-on","is-pass","is-sweet"),Q.fxFlash.classList.remove("is-on"),ot.flashT=0,ot.hitValue=0,ot.fulltimeDelay=0,ot.pendingFulltime=null,Zt.chargeKey="off",Bt.setDifficulty(ot.settings.difficulty),Bt.mode!==ot.settings.mode&&Bt.setMode(ot.settings.mode),Bt.startMatch(),ye.autoFollow=ot.settings.autoCam,ye.attackYaw=0,ye.manualT=99,ye.userPos.set(Bt.user.pos.x,0,Bt.user.pos.z),ye.ball.copy(Bt.ball.pos),ye.enterPlay(Bt.user.pos),ui.snapHistory(),xe.setEnabled(!0),xe.clearTransient(),ot.screen="play",js(),vl(0,!0),xe.requestLock())}function js(){Zt.home=-1,Zt.away=-1,Zt.clock="",Zt.period="",Zt.poss=-1,Zt.stamina=-1,Zt.low=null,Zt.chipKey="",Zt.hintKey="",Zt.chargeKey="",Zt.urgent=null}function zs(){!Bt||Bt.state!=="play"||ot.fulltimeDelay>0||(Bt.pause(),ot.screen="paused",Q.pauseScore.innerHTML=`AMBRE FC <strong>${Bt.score[0]} — ${Bt.score[1]}</strong> MARÉE FC`,Q.hud.classList.add("is-hidden"),Q.pause.classList.remove("is-hidden"),Q.charge.classList.remove("is-on","is-pass","is-sweet"),xe.setEnabled(!1),xe.exitLock(),De?.ui())}function Wo(){!Bt||Bt.state!=="paused"||(xl(),Q.hud.classList.remove("is-hidden"),ot.screen="play",Bt.resume(),xe.setEnabled(!0),xe.clearTransient(),js(),vl(0,!0),De?.ui(),De?.unlock(),xe.requestLock())}function Xo(){Bt&&(document.activeElement?.blur?.(),xl(),ot.screen="menu",ot.fulltimeDelay=0,ot.pendingFulltime=null,ur(!0),Q.toast.classList.remove("is-on"),ot.toastT=0,Q.charge.classList.remove("is-on","is-pass","is-sweet"),xe.setEnabled(!1),xe.exitLock(),Bt.toMenu(),ye.enterMenu(),ye.autoFollow=ot.settings.autoCam,ui.snapHistory(),js(),Qh(),Qs(),De?.ui())}function $c(){Q.controls.classList.remove("is-hidden"),De?.ui(),Q.btnControlsClose.focus?.({preventScroll:!0})}function Jr(){Q.controls.classList.contains("is-hidden")||(Q.controls.classList.add("is-hidden"),De?.ui(),ot.screen==="menu"?Q.btnControls.focus?.({preventScroll:!0}):ot.screen==="paused"&&Q.btnPauseControls.focus?.({preventScroll:!0}))}function rx({text:i="",kicker:t="TEMPS FORT",tone:e="info",short:n=!1}={}){i&&(Q.toastKicker.textContent=t,Q.toastText.textContent=i,Q.toast.classList.toggle("is-danger",e==="danger"),Q.toast.classList.add("is-on"),ot.toastT=n?1.5:2.3)}function ur(i=!1){i||Q.goalBanner.classList.remove("is-on"),Q.goalBanner.classList.remove("is-on"),Q.goalBanner.setAttribute("aria-hidden","true"),ot.goalBannerT=0}function ox(i){const[t,e]=i.score,n=i.ownGoal?"#ff5a45":Qt[i.team].primary;Q.goalBanner.style.setProperty("--gb",n);let s="BUT";i.ownGoal?s="CONTRE SON CAMP":i.score[1-i.team]===0?s=i.score[i.team]===1?"OUVERTURE DU SCORE":"BUT":t===e?s="ÉGALISATION":i.score[i.team]===i.score[1-i.team]+1?s="AVANTAGE":s="BUT",Q.goalKicker.textContent=`${s} · ${Qt[i.team].short}`,Q.goalTitle.textContent="BUT !",Q.goalTitle.style.color=i.ownGoal?"#ffd2c9":"#fff8ea",Q.goalSub.textContent=`${String(i.scorer).toUpperCase()} · ${i.minute}${i.minute===1?"re":"e"} MINUTE · ${Qt[0].short} ${t} — ${e} ${Qt[1].short}`,Q.goalTitle.style.animation="none",Q.goalTitle.offsetWidth,Q.goalTitle.style.animation="",Q.goalBanner.classList.add("is-on"),Q.goalBanner.setAttribute("aria-hidden","false"),ot.goalBannerT=3.5,Q.toast.classList.remove("is-on"),ot.toastT=0,Q.fxFlash.classList.add("is-on"),ot.flashT=.16,ot.hitValue=Math.max(ot.hitValue,.62)}function lx(i){ot.pendingFulltime=i,ot.fulltimeDelay=1.25,ot.screen="fulltime",xe.setEnabled(!1),xe.exitLock(),Q.charge.classList.remove("is-on","is-pass","is-sweet"),Q.toast.classList.remove("is-on"),ot.toastT=0}function us(i,t,e,n,s){const a=n+s,r=a>0?Z(n/a*100,0,100):50,o=100-r,l=a>0?1:.45;return`<div class="ft-stat"><div class="ft-stat__head"><b style="color:#ffc35a">${t}</b><span>${i}</span><b style="color:#63e3dc">${e}</b></div><div class="ft-stat__bar" style="opacity:${l}"><span style="width:${r}%"></span><span style="width:${o}%"></span></div></div>`}function cx(i){return[us("POSSESSION",`${i.possession[0]} %`,`${i.possession[1]} %`,i.possession[0],i.possession[1]),us("TIRS",i.shots[0],i.shots[1],i.shots[0],i.shots[1]),us("TIRS CADRÉS",i.onTarget[0],i.onTarget[1],i.onTarget[0],i.onTarget[1]),us("PASSES RÉUSSIES",`${i.passesCompleted[0]}/${i.passes[0]}`,`${i.passesCompleted[1]}/${i.passes[1]}`,i.passesCompleted[0],i.passesCompleted[1]),us("TACLES",i.tackles[0],i.tackles[1],i.tackles[0],i.tackles[1]),us("ARRÊTS",i.saves[0],i.saves[1],i.saves[0],i.saves[1])].join("")}function hx(i){if(!i)return;const[t,e]=i.score;Q.ftKicker.textContent="TEMPS ÉCOULÉ · MI-TEMPS UNIQUE",Q.ftTitle.textContent=i.winner===0?"VICTOIRE AMBRE FC":i.winner===1?"VICTOIRE MARÉE FC":"MATCH NUL",Q.ftTitle.style.color=i.winner===0?"#ffc35a":i.winner===1?"#63e3dc":"#fff6e4",Q.ftHome.textContent=String(t),Q.ftAway.textContent=String(e),Q.ftStats.innerHTML=cx(i.stats),Q.hud.classList.add("is-hidden"),Q.pause.classList.add("is-hidden"),Q.fulltime.classList.remove("is-hidden"),js()}const Zt={home:-1,away:-1,clock:"",period:"",urgent:null,poss:-1,stamina:-1,low:null,chipKey:"",hintKey:"",chargeKey:""};function Zc(i){i.classList.remove("is-bump"),i.offsetWidth,i.classList.add("is-bump")}function vl(i,t=!1){if(!Bt)return;const e=Bt,n=e.score[0],s=e.score[1];n!==Zt.home&&(Zt.home!==-1&&n>Zt.home&&Zc(Q.hudHome),Q.hudHome.textContent=String(n),Zt.home=n),s!==Zt.away&&(Zt.away!==-1&&s>Zt.away&&Zc(Q.hudAway),Q.hudAway.textContent=String(s),Zt.away=s);const a=Vh(e.state==="menu"?ds:e.timeLeft);a!==Zt.clock&&(Q.hudClock.textContent=a,Zt.clock=a);let r="MI-TEMPS UNIQUE";e.state==="goal"?r="BUT !":e.state==="paused"?r="PAUSE":e.state==="fulltime"?r="TEMPS ÉCOULÉ":e.state==="menu"?r="MI-TEMPS UNIQUE":e.freezeT>0?r="COUP D’ENVOI":e.timeLeft<=15&&(r="DERNIÈRES SECONDES"),r!==Zt.period&&(Q.hudPeriod.textContent=r,Zt.period=r);const o=e.state==="play"&&e.timeLeft<=15&&e.timeLeft>0&&e.freezeT<=0;o!==Zt.urgent&&(Q.clockBox.classList.toggle("is-urgent",o),Zt.urgent=o);let l=50;if(e.state!=="menu"){const m=e.stats.possession,v=m[0]+m[1];l=v>.05?Math.round(m[0]/v*100):50}l!==Zt.poss&&(Q.possHome.style.width=`${l}%`,Q.possAway.style.width=`${100-l}%`,Zt.poss=l);const c=e.user;if(c){const m=Math.round(Z(c.stamina,0,100));m!==Zt.stamina&&(Q.staminaFill.style.width=`${Z(c.stamina,0,100).toFixed(1)}%`,Q.staminaValue.textContent=String(m),Zt.stamina=m);const v=!!c.exhausted||c.stamina<28;v!==Zt.low&&(Q.staminaBox.classList.toggle("is-low",v),Zt.low=v)}const h=e.ball.possessor;let f="BALLON LIBRE",u="",p;e.state==="menu"?(f="PRÊT",u="",p={key:"ball",items:[["Espace","Tir",!0],["F","Passe",!0],["C","Feinte",!0]]}):h===c?(f="BALLON",u="is-on",p={key:"ball",items:[["Espace","Tir",!0],["F","Passe",!0],["C","Feinte",!0]]}):h&&h.team===c.team?(f="APPUI",u="is-on",p={key:"support",items:[["Espace","Tacle",!1],["F","Presser",!1],["C","Feinte",!1]]}):h?(f="DÉFENSE",u="is-def",p={key:"defend",items:[["Espace","Tacle",!0],["F","Presser",!0],["C","Feinte",!1]]}):p={key:"loose",items:[["Espace","Tacle",!0],["F","Presser",!1],["C","Feinte",!1]]};const g=`${f}|${u}`;g!==Zt.chipKey&&(Q.hudPossession.textContent=f,Q.hudPossession.className=`player-card__state${u?` ${u}`:""}`,Zt.chipKey=g),p.key!==Zt.hintKey&&(p.items.forEach(([m,v,M],b)=>{const E=j_[b];E&&(E.innerHTML=`<kbd>${m}</kbd> ${v}`,E.classList.toggle("is-off",!M))}),Zt.hintKey=p.key);const x=e.charge.shootActive&&h===c&&e.state==="play",d=e.charge.passActive&&h===c&&e.state==="play";if(!x&&!d)Zt.chargeKey!=="off"&&(Q.charge.classList.remove("is-on","is-pass","is-sweet"),Zt.chargeKey="off");else{const m=Z(x?e.charge.shoot:e.charge.pass,0,1),v=Math.round(m*100),M=x&&m>=.72&&m<=.92,b=`${x?"shot":"pass"}:${v}:${M?1:0}`;b!==Zt.chargeKey&&(Q.charge.classList.add("is-on"),Q.charge.classList.toggle("is-pass",d),Q.charge.classList.toggle("is-sweet",M),Q.chargeLabel.textContent=x?M?"PUISSANCE DU TIR · IDÉAL":"PUISSANCE DU TIR":"PUISSANCE DE LA PASSE",Q.chargePct.textContent=`${v}%`,Q.chargeFill.style.width=`${v}%`,Zt.chargeKey=b)}}function ux(){if(!Vo||!Bt)return;const i=Vo,t=Q.minimap,e=t.width,n=t.height,{halfL:s,halfW:a,boxDepth:r,boxHalfW:o,sixDepth:l,sixHalfW:c,centerR:h,spotDist:f}=pn,u=9,p=u,g=u,x=e-u,d=n-u,m=s+2.2,v=a+2.8,M=(x-p)/(2*m),b=(d-g)/(2*v),E=V=>(p+x)/2+V*M,T=V=>(g+d)/2+V*b;i.clearRect(0,0,e,n);const _=i.createLinearGradient(0,0,0,n);_.addColorStop(0,"#17372c"),_.addColorStop(1,"#0b211a"),i.fillStyle=_,i.fillRect(0,0,e,n);const S=E(-s),R=E(s),y=T(-a),L=T(a);i.fillStyle="#123a2a",i.fillRect(S,y,R-S,L-y);const D=8;for(let V=0;V<D;V++)V%2||(i.fillStyle="rgba(255,255,255,0.04)",i.fillRect(S+(R-S)*V/D,y,(R-S)/D,L-y));i.lineWidth=1.1,i.strokeStyle="rgba(247,238,220,0.52)",i.strokeRect(S,y,R-S,L-y);const C=(S+R)/2,I=(y+L)/2;i.beginPath(),i.moveTo(C,y),i.lineTo(C,L),i.stroke(),i.beginPath(),i.ellipse(C,I,h*M,h*b,0,0,Math.PI*2),i.stroke(),i.fillStyle="rgba(247,238,220,0.65)",i.beginPath(),i.arc(C,I,1.5,0,Math.PI*2),i.fill();for(const V of[-1,1]){const B=V<0?S:R-r*M;i.strokeRect(B,T(-o),r*M,2*o*b);const H=V<0?S:R-l*M;i.strokeRect(H,T(-c),l*M,2*c*b),i.beginPath(),i.arc(E(V*(s-f)),I,1.4,0,Math.PI*2),i.fill()}const F=Bt.user;if(F){const V=E(F.pos.x),B=T(F.pos.z);i.save(),i.beginPath(),i.moveTo(V,B),i.arc(V,B,34,ye.yaw-.52,ye.yaw+.52),i.closePath();const H=i.createRadialGradient(V,B,2,V,B,34);H.addColorStop(0,"rgba(255,246,224,0.26)"),H.addColorStop(1,"rgba(255,246,224,0)"),i.fillStyle=H,i.fill(),i.restore()}for(const V of Bt.players){const B=E(V.pos.x),H=T(V.pos.z);V!==F&&(i.beginPath(),i.arc(B,H,V.isGK?2.6:3.1,0,Math.PI*2),i.fillStyle=V.isGK?V.team===0?"#d8ef38":"#ff6a45":V.team===0?"#f5a623":"#17b5b2",i.fill(),i.lineWidth=1,i.strokeStyle="rgba(5,9,17,0.78)",i.stroke())}if(F){const V=E(F.pos.x),B=T(F.pos.z);i.beginPath(),i.arc(V,B,6,0,Math.PI*2),i.fillStyle="rgba(245,166,35,0.28)",i.fill(),i.beginPath(),i.arc(V,B,3.4,0,Math.PI*2),i.fillStyle="#fff8ea",i.fill(),i.lineWidth=1.7,i.strokeStyle="#f5a623",i.stroke()}const G=E(Z(Bt.ball.pos.x,-s-3,s+3)),k=T(Z(Bt.ball.pos.z,-a-3,a+3));i.beginPath(),i.arc(G,k,2.8,0,Math.PI*2),i.fillStyle="#ffffff",i.fill(),i.lineWidth=1.2,i.strokeStyle="#0a1220",i.stroke()}function fx(){if(!De)return;let i=.16;if(Bt.state==="menu")i=.16;else if(Bt.state==="paused")i=.05;else if(Bt.state==="goal")i=1;else if(Bt.state==="fulltime")i=.4+(Bt.score[0]!==Bt.score[1]?.3:0);else{const t=Bt.ball.pos.x,e=Math.max(0,1-Math.min(Math.abs(t-36),Math.abs(t+36))/26),n=Bt.timeLeft<20?.24:0,s=Bt.ball.possessor?.12:.04;i=.24+e*.45+n+s}De.setExcitement(i)}let Qr=0,jr=0;function dx(i,t){if(ot.toastT>0&&(ot.toastT-=i,ot.toastT<=0&&Q.toast.classList.remove("is-on")),ot.goalBannerT>0&&(ot.goalBannerT-=i,ot.goalBannerT<=0&&ur()),ot.flashT>0&&(ot.flashT-=i,ot.flashT<=0&&Q.fxFlash.classList.remove("is-on")),ot.hitValue>.001?ot.hitValue*=Math.exp(-5.5*i):ot.hitValue=0,Bt.state==="play"&&xe.enabled){let e=0;xe.isDown("KeyQ")&&(e-=1),xe.isDown("KeyE")&&(e+=1),e!==0&&ye.orbit(e*2,i)}if(ye.userPos.set(Bt.user.pos.x,0,Bt.user.pos.z),ye.ball.copy(Bt.ball.pos),ye.attackYaw=0,Bt.update(i,t),(Bt.state==="fulltime"||Bt.state==="menu")&&nr.update(i),ot.fulltimeDelay>0&&(ot.fulltimeDelay-=i,ot.fulltimeDelay<=0)){const e=ot.pendingFulltime;ot.pendingFulltime=null,hx(e)}ye.update(i,t,xe),$s.update(i,t,qn),ui.setHit(ot.hitValue),ui.render(i,ye),Q.hud.classList.contains("is-hidden")||(vl(),jr+=i,jr>=.05&&(jr=0,ux())),Qr+=i,Qr>=.2&&(Qr=0,fx()),xe.endFrame()}function jh(i){if(requestAnimationFrame(jh),!ot.booted){Xa=i;return}let t=(i-Xa)/1e3;Xa=i,t>0||(t=1/60),t>.1&&(t=.1),Kc+=t;try{dx(t,Kc)}catch(e){console.error("[RAFALE 360] tick error",e)}}window.__RAFALE__={get match(){return Bt},get cameraRig(){return ye},get postfx(){return ui},get stadium(){return $s},get renderer(){return Ze},get input(){return xe},get audio(){return De},get settings(){return ot.settings},get app(){return ot},startMatch:qa,pauseMatch:zs,resumeMatch:Wo,quitToMenu:Xo,selectMode:$h,selectDifficulty:Zh,selectQuality:Jh};ix();
