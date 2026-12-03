import{$ as e,A as t,B as n,C as r,D as i,E as a,G as o,H as s,I as c,J as l,K as u,L as d,M as f,O as p,Q as m,R as h,S as g,T as _,U as ee,V as v,W as y,X as b,Y as te,Z as x,_ as S,a as ne,at as re,b as ie,c as ae,d as C,et as oe,f as se,g as ce,h as le,it as ue,k as de,l as fe,m as pe,nt as me,o as he,p as ge,q as _e,rt as w,s as ve,t as ye,tt as be,u as xe,v as Se,w as Ce,y as we,z as T}from"./flowarrows-x7s4ADq0.js";var E=new C,D=new w,Te=class extends i{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new g([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new g([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let r=new p(n,6,1);return this.setAttribute(`instanceStart`,new t(r,3,0)),this.setAttribute(`instanceEnd`,new t(r,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let r=new p(n,6,1);return this.setAttribute(`instanceColorStart`,new t(r,3,0)),this.setAttribute(`instanceColorEnd`,new t(r,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new re(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new C);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),E.setFromBufferAttribute(t),this.boundingBox.union(E))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new x),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)D.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(D)),D.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(D));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}};ae.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new me},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},ve.line={uniforms:be.merge([ae.common,ae.fog,ae.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var Ee=class extends l{constructor(e){super({type:`LineMaterial`,uniforms:be.clone(ve.line.uniforms),vertexShader:ve.line.vertexShader,fragmentShader:ve.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},O=new ue,k=new w,A=new w,j=new ue,M=new ue,N=new ue,P=new w,F=new d,I=new f,L=new w,De=new C,R=new x,z=new ue,B,Oe;function V(e,t,n){return z.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),z.multiplyScalar(1/z.w),z.x=Oe/n.width,z.y=Oe/n.height,z.applyMatrix4(e.projectionMatrixInverse),z.multiplyScalar(1/z.w),Math.abs(Math.max(z.x,z.y))}function ke(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){I.start.fromBufferAttribute(i,r),I.end.fromBufferAttribute(a,r),I.applyMatrix4(n);let o=new w,s=new w;B.distanceSqToSegment(I.start,I.end,s,o),s.distanceTo(o)<Oe*.5&&t.push({point:s,pointOnLine:o,distance:B.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}function Ae(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,l=o.attributes.instanceEnd,u=Math.min(o.instanceCount,s.count),d=-t.near;B.at(1,N),N.w=1,N.applyMatrix4(t.matrixWorldInverse),N.applyMatrix4(r),N.multiplyScalar(1/N.w),N.x*=i.x/2,N.y*=i.y/2,N.z=0,P.copy(N),F.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=u;t<o;t++){if(j.fromBufferAttribute(s,t),M.fromBufferAttribute(l,t),j.w=1,M.w=1,j.applyMatrix4(F),M.applyMatrix4(F),j.z>d&&M.z>d)continue;if(j.z>d){let e=j.z-M.z,t=(j.z-d)/e;j.lerp(M,t)}else if(M.z>d){let e=M.z-j.z,t=(M.z-d)/e;M.lerp(j,t)}j.applyMatrix4(r),M.applyMatrix4(r),j.multiplyScalar(1/j.w),M.multiplyScalar(1/M.w),j.x*=i.x/2,j.y*=i.y/2,M.x*=i.x/2,M.y*=i.y/2,I.start.copy(j),I.start.z=0,I.end.copy(M),I.end.z=0;let o=I.closestPointToPointParameter(P,!0);I.at(o,L);let u=c.lerp(j.z,M.z,o),f=u>=-1&&u<=1,p=P.distanceTo(L)<Oe*.5;if(f&&p){I.start.fromBufferAttribute(s,t),I.end.fromBufferAttribute(l,t),I.start.applyMatrix4(a),I.end.applyMatrix4(a);let r=new w,i=new w;B.distanceSqToSegment(I.start,I.end,i,r),n.push({point:i,pointOnLine:r,distance:B.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}var je=class extends h{constructor(e=new Te,t=new Ee({color:Math.random()*0xffffff})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,n=e.attributes.instanceStart,r=e.attributes.instanceEnd,i=new Float32Array(2*n.count);for(let e=0,t=0,a=n.count;e<a;e++,t+=2)k.fromBufferAttribute(n,e),A.fromBufferAttribute(r,e),i[t]=t===0?0:i[t-1],i[t+1]=i[t]+k.distanceTo(A);let a=new p(i,2,1);return e.setAttribute(`instanceDistanceStart`,new t(a,1,0)),e.setAttribute(`instanceDistanceEnd`,new t(a,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;B=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;Oe=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),R.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?Oe*.5:V(r,Math.max(r.near,R.distanceToPoint(B.origin)),s.resolution),R.radius+=c,B.intersectsSphere(R)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),De.copy(o.boundingBox).applyMatrix4(a);let l;l=n?Oe*.5:V(r,Math.max(r.near,De.distanceToPoint(B.origin)),s.resolution),De.expandByScalar(l),B.intersectsBox(De)!==!1&&(n?ke(this,t):Ae(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(O),this.material.uniforms.resolution.value.set(O.z,O.w))}},Me=1118481,Ne=1710618;function H(e,t,n){let r=!1;for(let i=0,a=e.length-1;i<e.length;a=i++){let[o,s]=e[i],[c,l]=e[a];s>n!=l>n&&t<(c-o)*(n-s)/(l-s)+o&&(r=!r)}return r}function Pe(e,t){if(!H(t[0],e[0],e[1]))return!1;for(let n=1;n<t.length;n++)if(H(t[n],e[0],e[1]))return!1;return!0}function Fe(e,t=2){let n=e.map(e=>[e[0],e[1]]);for(let e=0;e<t;e++){let e=[];for(let t=0;t<n.length;t++){let r=n[t],i=n[(t+1)%n.length];e.push([.75*r[0]+.25*i[0],.75*r[1]+.25*i[1]]),e.push([.25*r[0]+.75*i[0],.25*r[1]+.75*i[1]])}n=e}return n}function Ie(e,t){let n=e.length,r=e.reduce((e,t)=>e+t[0],0)/n,i=e.reduce((e,t)=>e+t[1],0)/n,a=[];for(let o=0;o<n;o++){let s=e[(o+n-1)%n],c=e[o],l=e[(o+1)%n],u=s[1]-l[1],d=l[0]-s[0],f=Math.hypot(u,d)||1;u/=f,d/=f,(c[0]-r)*u+(c[1]-i)*d<0&&(u=-u,d=-d),a.push([c[0]+u*t,c[1]+d*t])}return a}function Le(e,t,n=.025,{fadeN:r=0}={}){let i=e.length;if(i<2)return null;let a=new Float32Array(i*6),o=new Float32Array(i*8),s=new Uint32Array((i-1)*6);for(let s=0;s<i;s++){let c=e[Math.max(0,s-1)],l=e[s],u=e[Math.min(i-1,s+1)],d=u[0]-c[0],f=u[1]-c[1],p=Math.hypot(d,f)||1,m=-f/p*n,h=d/p*n,g=l[2]+t;a[s*6]=l[0]+m,a[s*6+1]=g,a[s*6+2]=-l[1]-h,a[s*6+3]=l[0]-m,a[s*6+4]=g,a[s*6+5]=-l[1]+h;let _=r>0?Math.min(1,s/r):1,ee=.07*_+.78*(1-_),v=.07*_+.88*(1-_),y=.07*_+.48*(1-_);for(let e=0;e<2;e++){let t=(s*2+e)*4;o[t]=ee,o[t+1]=v,o[t+2]=y,o[t+3]=.2+.8*_}}for(let e=0;e<i-1;e++){let t=e*2,n=e*6;s[n]=t,s[n+1]=t+1,s[n+2]=t+2,s[n+3]=t+1,s[n+4]=t+3,s[n+5]=t+2}let c=new ge;return c.setAttribute(`position`,new se(a,3)),c.setAttribute(`color`,new se(o,4)),c.setIndex(new se(s,1)),c.computeVertexNormals(),c}var Re=(e,t)=>{let n=Math.imul(e|0,374761393)^Math.imul(t|0,668265263);return n=Math.imul(n^n>>>13,0x4bf19f61),((n^n>>>16)>>>0)/4294967296},ze=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),c=Re(n,r),l=Re(n+1,r),u=Re(n,r+1),d=Re(n+1,r+1);return c+(l-c)*o+(u-c)*s+(c-l-u+d)*o*s},Be=(e,t)=>.55*ze(e,t)+.3*ze(e*2.13+7.1,t*2.13+3.7)+.15*ze(e*4.7+1.3,t*4.7+9.1),Ve=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function He(e,t,n,r){if(!e?.at)return r;try{return e.at(t,n)}catch{return r}}async function U(t,i){let{green:l,pin:d,putt:f,surf:p,quality:g=`high`,data:x,elev:re,hole:ae}=i,C=[d[0],d[1]],ue=i.pinDrag!==!1,ge=i.onPinDrag,ve=i.arrows!==!1,be=i.arrowsMove!==!1,E=i.ball?[...i.ball]:[C[0]-5,C[1]],D=f,O=Fe(l.poly[0],3),k=O.map(e=>e[0]),A=O.map(e=>e[1]),j=(Math.min(...k)+Math.max(...k))/2,M=(Math.min(...A)+Math.max(...A))/2,N=g===`low`?1.5:Math.min(window.devicePixelRatio||1,3),P=new fe({antialias:!0,preserveDrawingBuffer:!0,powerPreference:`high-performance`});P.setPixelRatio(N),P.setSize(t.clientWidth,t.clientHeight),P.outputColorSpace=u,P.toneMapping=4,P.toneMappingExposure=1.35,P.shadowMap.enabled=!1,P.shadowMap.type=2,t.innerHTML=``,t.appendChild(P.domElement);let F=new _e;F.background=new S(`#b4d2ee`),F.fog=new r(`#d9e6d4`,90,230);let I=new s(42,t.clientWidth/t.clientHeight,.08,400),L=new he(I,P.domElement);L.enableDamping=!0,L.dampingFactor=.08,L.minDistance=1.5,L.maxDistance=80,L.maxPolarAngle=Math.PI,L.minPolarAngle=0,L.screenSpacePanning=!1;let De={x:0,y:0,w:t.clientWidth,h:t.clientHeight},R=()=>2*I.position.distanceTo(L.target)*Math.tan(c.degToRad(I.fov/2))/Math.max(1,De.h),z=new _(0xfffaf0,8956512,.85);F.add(z);let B=new ie(0xffe2b0,2.15);B.position.set(38,16,10),B.castShadow=!1,B.shadow.mapSize.set(2048,2048),B.shadow.camera.near=1,B.shadow.camera.far=140,B.shadow.camera.left=B.shadow.camera.bottom=-40,B.shadow.camera.right=B.shadow.camera.top=40,B.shadow.bias=-15e-5,B.shadow.normalBias=.04,B.shadow.radius=3,F.add(B),F.add(B.target),F.add(new xe(0xffffff,.35));let Oe=new ie(0xddeeff,.3);Oe.position.set(-18,14,-8),F.add(Oe);let V=new Ce;F.add(V);{let e=new m(330,32,18),t=e.attributes.position,n=new Float32Array(t.count*3),r=new S(`#dbe8d6`),i=new S(`#a9cdee`),a=new S(`#6aa3dc`),o=new S;for(let e=0;e<t.count;e++){let s=Math.max(0,t.getY(e)/330);s<.1?o.copy(r).lerp(i,Ve(0,.1,s)):o.copy(i).lerp(a,Ve(.1,.6,s)),n[e*3]=o.r,n[e*3+1]=o.g,n[e*3+2]=o.b}e.setAttribute(`color`,new se(n,3));let s=new h(e,new T({vertexColors:!0,side:1,fog:!1,depthWrite:!1}));s.renderOrder=-10,s.position.set(j,0,-M),F.add(s)}p.z(C[0],C[1]);let ke=p.z(C[0],C[1]),Ae=1.55,U=(e,t)=>ke+(p.z(e,t)-ke)*Ae,Ue=(e,t)=>{let n=He(re,e,t,null);return n!=null&&Number.isFinite(n)?ke+(n-ke)*Ae-.01:U(e,t)-.015};Fe(Ie(O,14),1);let We=Fe(Ie(O,3.2),1),Ge=Fe(Ie(O,1.7),1),Ke=Fe(Ie(O,.6),1),qe=(e,t)=>{let n=1/0;for(let r=0,i=O.length-1;r<O.length;i=r++){let a=O[i][0],o=O[i][1],s=O[r][0]-a,c=O[r][1]-o,l=Math.max(0,Math.min(1,((e-a)*s+(t-o)*c)/(s*s+c*c||1))),u=e-(a+s*l),d=t-(o+c*l),f=u*u+d*d;f<n&&(n=f)}return H(O,e,t)?-Math.sqrt(n):Math.sqrt(n)},Je=(e,t,n=qe(e,t))=>{if(n<=1)return U(e,t);let r=Ve(1,3.5,n);return U(e,t)*(1-r)+Ue(e,t)*r},Ye=(()=>{let e=ae?.line;if(e&&e.length>1){let t=e[e.length-2],n=e[e.length-1];if(Math.hypot(n[0]-t[0],n[1]-t[1])>1)return Math.atan2(n[1]-t[1],n[0]-t[0])}return Math.atan2(C[1]-M,C[0]-j)})(),Xe=(e,t,n,r)=>{let i=[];for(let a of e||[]){let e=a.poly?.[0];if(!e||e.length<3)continue;let o=1/0,s=-1/0,c=1/0,l=-1/0;for(let t of e)o=Math.min(o,t[0]),s=Math.max(s,t[0]),c=Math.min(c,t[1]),l=Math.max(l,t[1]);s<t-r/2||o>t+r/2||l<n-r/2||c>n+r/2||i.push(e)}return i},Ze=[150,208,74],Qe=[112,170,62],$e=[84,134,52],et=(e,t,n,r,i)=>{let a=t-r/2,o=n-r/2,s=(t,n)=>[(t-a)/r*e,(1-(n-o)/r)*e],c=()=>{let t=document.createElement(`canvas`);t.width=t.height=e;let n=t.getContext(`2d`,{willReadFrequently:!0});return n.fillStyle=`#000`,n.fillRect(0,0,e,e),n.globalCompositeOperation=`lighter`,{c:t,g:n}},l=(e,t,n)=>{e.fillStyle=n;for(let n of t)e.beginPath(),n.forEach((t,n)=>{let[r,i]=s(t[0],t[1]);n?e.lineTo(r,i):e.moveTo(r,i)}),e.closePath(),e.fill()},d=c();l(d.g,Xe(x?.features?.fairway,t,n,r),`rgb(255,0,0)`),l(d.g,Xe(x?.features?.bunker,t,n,r),`rgb(0,255,0)`),l(d.g,Xe(x?.features?.water,t,n,r),`rgb(0,0,255)`);let f=d.g.getImageData(0,0,e,e).data;{let t=(t,n)=>{let i=Math.max(1,Math.round(n/(r/e))),a=e,o=new Float32Array(a*a),s=new Float32Array(a*a);for(let e=0;e<a*a;e++)s[e]=f[e*4+t];for(let e=0;e<2;e++){for(let e=0;e<a;e++){let t=0,n=e*a;for(let e=-i;e<=i;e++)t+=s[n+Math.min(a-1,Math.max(0,e))];for(let e=0;e<a;e++)o[n+e]=t/(2*i+1),t+=s[n+Math.min(a-1,e+i+1)]-s[n+Math.max(0,e-i)]}for(let e=0;e<a;e++){let t=0;for(let n=-i;n<=i;n++)t+=o[Math.min(a-1,Math.max(0,n))*a+e];for(let n=0;n<a;n++)s[n*a+e]=t/(2*i+1),t+=o[Math.min(a-1,n+i+1)*a+e]-o[Math.max(0,n-i)*a+e]}}for(let e=0;e<a*a;e++)f[e*4+t]=s[e]};t(0,.8),t(1,.2)}let p=null;if(i){let t=c();l(t.g,[Ge],`rgb(0,0,255)`),l(t.g,[Ke],`rgb(0,255,0)`),l(t.g,[O],`rgb(255,0,0)`),p=t.g.getImageData(0,0,e,e).data}let m=document.createElement(`canvas`);m.width=m.height=e;let h=m.getContext(`2d`),g=h.createImageData(e,e),_=g.data,ee=Math.cos(Ye),v=Math.sin(Ye),y=r/e;for(let t=0;t<e;t++){let n=o+(1-(t+.5)/e)*r;for(let r=0;r<e;r++){let i=a+(r+.5)*y,o=(t*e+r)*4,s=Be(i*.3,n*.3),c=ze(i*2.7,n*2.7),l=.9+.2*c,u=(46+30*s)*l,d=(78+40*s)*l,m=(38+18*s)*l,h=f[o]/255;if(h>0){let e=(Math.floor((-i*v+n*ee)/3.2)&1?1.07:.93)*l;u+=((92+22*s)*e-u)*h,d+=((146+26*s)*e-d)*h,m+=((64+14*s)*e-m)*h}let g=f[o+1]/255;if(g>0){let e=.92+.12*c;u+=(214*e-u)*g,d+=(198*e-d)*g,m+=(152*e-m)*g}let b=f[o+2]/255;if(b>0&&(u+=(66-u)*b,d+=(108-d)*b,m+=(140-m)*b),p){let e=p[o]/255,t=p[o+1]/255,r=p[o+2]/255;if(r>0){let e=(.86+.28*ze(i*1.4,n*1.4))*(.94+.12*c);u+=($e[0]*e-u)*r,d+=($e[1]*e-d)*r,m+=($e[2]*e-m)*r}if(t>0){let e=.95+.1*c;u+=(Qe[0]*e-u)*t,d+=(Qe[1]*e-d)*t,m+=(Qe[2]*e-m)*t}if(e>0){let t=(.985+.03*s)*(.99+.02*c);u+=(Ze[0]*t-u)*e,d+=(Ze[1]*t-d)*e,m+=(Ze[2]*t-m)*e}}_[o]=u>255?255:u,_[o+1]=d>255?255:d,_[o+2]=m>255?255:m,_[o+3]=255}}h.putImageData(g,0,0);let b=new pe(m);return b.colorSpace=u,b.anisotropy=P.capabilities.getMaxAnisotropy(),b.wrapS=b.wrapT=ce,b},tt=[];{let e=Math.min(...k),t=Math.max(...k),r=Math.min(...A),i=Math.max(...A),a=(e+t)/2,o=(r+i)/2,s=new ee(280,280,112,112),c=s.attributes.position;for(let e=0;e<c.count;e++){let t=a+c.getX(e),n=o+c.getY(e),r=He(re,t,n,null),i=r!=null&&Number.isFinite(r)?ke+(r-ke)*Ae-.14:ke-.25;c.setXYZ(e,t,i,-n)}s.computeVertexNormals();let l=et(1024,a,o,280,!1);tt.push(l),V.add(new h(s,new n({map:l,roughness:1,metalness:0})));let u=Math.max(t-e,i-r)+34,d=Math.min(240,Math.round(u/.3)),f=new ee(u,u,d,d),m=f.attributes.position,_=m.count,v=new Float32Array(_),y=new Float32Array(_),b=new Float32Array(_),te=new Float32Array(_),x=1/0,S=-1/0;for(let e=0;e<_;e++){let t=a+m.getX(e),n=o+m.getY(e),r=qe(t,n),i=Je(t,n,r);b[e]=t,te[e]=n,v[e]=r,y[e]=i,r<0&&(x=Math.min(x,i),S=Math.max(S,i))}let ne=new Float32Array(_*3),ie=Math.max(.05,S-x);for(let e=0;e<_;e++){m.setXYZ(e,b[e],y[e],-te[e]);let t=1,n=1,r=1;if(v[e]<.6){let i=1-Ve(0,.6,v[e]),a=Math.max(0,Math.min(1,(y[e]-x)/ie)),[o,s]=p.grad(b[e],te[e]),c=Math.min(1,Math.hypot(o,s)*14),l=.22,u=1+(-.14+.2*a+.05*c)*l,d=1+(-.03+.04*a)*l,f=1+(-.05-.16*a-.08*c)*l;t=1+(u-1)*i,n=1+(d-1)*i,r=1+(f-1)*i}ne[e*3]=t,ne[e*3+1]=n,ne[e*3+2]=r}f.setAttribute(`color`,new se(ne,3)),f.computeVertexNormals();let ae=et(g===`low`?1024:2048,a,o,u,!0);tt.push(ae);let C=new h(f,new n({map:ae,vertexColors:!0,roughness:.82,metalness:0}));V.add(C)}{let e=.02,n=[];for(let t=0;t<O.length;t++){let r=O[t],i=O[(t+1)%O.length];n.push(r[0],U(r[0],r[1])+e,-r[1],i[0],U(i[0],i[1])+e,-i[1])}let r=new Te;r.setPositions(n);let i=new Ee({color:4024878,linewidth:1.4,transparent:!0,opacity:.45,resolution:new me(t.clientWidth*N,t.clientHeight*N)}),a=new je(r,i);a.renderOrder=5,V.add(a),V.userData.edgeMat=i}let nt=(x?.trees||[]).filter(e=>e[0]?.some(([e,t])=>{let n=O.reduce((e,t)=>e+t[0],0)/O.length,r=O.reduce((e,t)=>e+t[1],0)/O.length;return Math.hypot(e-n,t-r)<55})),rt=[],it=e=>{let t=Math.sin(e*12.9898)*43758.5453;return t-Math.floor(t)},at=k,ot=A,st=0,ct=(e,t)=>{let n=1/0;for(let r of O)n=Math.min(n,Math.hypot(e-r[0],t-r[1]));return n};for(let e=j-55;e<j+55;e+=5)for(let t=M-55;t<M+55;t+=5){st++;let n=e+(it(st)-.5)*3.5,r=t+(it(st+7)-.5)*3.5;if(!H(Ge,n,r)&&!(ct(n,r)<36)&&nt.some(e=>Pe([n,r],e))&&(rt.push([n,r,it(st+3)]),rt.length>100))break}if(rt.length<25)for(let e=0;e<Math.PI*2;e+=.22){let t=40+it(st++)*16,n=j+Math.cos(e)*t,r=M+Math.sin(e)*t;H(Ge,n,r)||ct(n,r)<36||rt.push([n,r,it(st)])}if(rt.length){let e=new a(1,1),t=new de(e,new n({color:`#3f7a35`,roughness:.9,flatShading:!0}),rt.length),r=new we(.14,.24,1,6),i=new de(r,new n({color:`#5a3a22`,roughness:1}),rt.length),o=new v,s=new S;rt.forEach(([e,n,r],a)=>{let c=Ue(e,n),l=5.5+r*4.5,u=1.7+r*1;o.position.set(e,c+l*.55,-n),o.scale.set(u,l*.5,u),o.updateMatrix(),t.setMatrixAt(a,o.matrix),t.setColorAt(a,s.setHSL(.29+r*.04,.4,.28+r*.1));let d=2+r;o.position.set(e,c+d*.5,-n),o.scale.set(1,d,1),o.updateMatrix(),i.setMatrixAt(a,o.matrix)}),t.instanceMatrix.needsUpdate=!0,t.instanceColor&&(t.instanceColor.needsUpdate=!0),i.instanceMatrix.needsUpdate=!0,t.castShadow=!1,i.castShadow=!1,V.add(i),V.add(t)}let W=new Ce;V.add(W),(()=>{for(;W.children.length;){let e=W.children.pop();e.geometry?.dispose(),e.material?.dispose?.()}let e=Math.min(...k),n=Math.max(...k),r=Math.min(...A),i=Math.max(...A),a=Math.floor(e),o=Math.ceil(n),s=Math.floor(r),c=Math.ceil(i),l=[],u=.04,d=(e,t,n,r)=>{let i=(e+n)/2,a=(t+r)/2;H(O,i,a)&&(H(O,e,t)||H(O,n,r))&&l.push(e,U(e,t)+u,-t,n,U(n,r)+u,-r)},f=.25;for(let e=a;e<=o;e++){let t=null;for(let n=s;n<=c+.001;n+=f)H(O,e,n)?t||=n:t!=null&&(d(e,t,e,n-f),t=null);t!=null&&d(e,t,e,c)}for(let e=s;e<=c;e++){let t=null;for(let n=a;n<=o+.001;n+=f)H(O,n,e)?t||=n:t!=null&&(d(t,e,n-f,e),t=null);t!=null&&d(t,e,o,e)}if(!l.length)return;let p=new Te;p.setPositions(l);let m=new Ee({color:0xffffff,linewidth:1.1,transparent:!0,opacity:.1,resolution:new me(t.clientWidth*N,t.clientHeight*N),worldUnits:!1,depthTest:!1,depthWrite:!1}),h=new je(p,m);h.renderOrder=3,h.computeLineDistances(),W.add(h),W.userData.mat=m})(),W.visible=i.grid!==!1;let lt=1.55,ut=[];{let e=Math.min(...at),t=Math.max(...at),n=Math.min(...ot),r=Math.max(...ot);for(let i=Math.ceil(e);i<=t;i+=lt)for(let e=Math.ceil(n);e<=r;e+=lt){let t=i+Math.sin(i*12.1+e)*.12,n=e+Math.cos(e*9.3+i)*.12;if(!H(O,t,n)||!H(O,t+.35,n)||!H(O,t-.35,n)||!H(O,t,n+.35)||!H(O,t,n-.35))continue;let[r,a]=p.grad(t,n);ut.push({x:t,y:n,phase:Math.random(),slope:Math.hypot(r,a)})}}let dt=new de(new m(1,10,8),new n({color:0xffffff,emissive:0xe8eef5,emissiveIntensity:.55,roughness:.45,transparent:!0,opacity:.78,depthWrite:!1}),Math.max(1,ut.length));dt.renderOrder=5,dt.castShadow=!1,V.add(dt);let ft=new v,G=!1,pt=e=>{let t=I.position;for(let n=0;n<ut.length;n++){let{x:r,y:i,phase:a,slope:o}=ut[n],[s,c]=p.grad(r,i),l=Math.hypot(s,c)||1e-6,u=.28+Math.min(1.15,o*18),d=(e*.001*u+a*1.7)%1.7,f=r-s/l*d,m=i-c/l*d;if(!H(O,f,m)||!H(O,f+.1,m)||!H(O,f-.1,m)||!H(O,f,m+.1)||!H(O,f,m-.1))ft.position.set(0,-80,0),ft.scale.setScalar(.001);else{let e=.03+Math.min(.14,l*1.6),n=f,r=U(f,m)+e,i=-m,a=Math.hypot(t.x-n,t.y-r,t.z-i),o=Math.min(.042,Math.max(.014,a/18*(G?.042:.02)));ft.position.set(n,r,i),ft.scale.setScalar(o)}ft.updateMatrix(),dt.setMatrixAt(n,ft.matrix)}dt.instanceMatrix.needsUpdate=!0},mt=(e,t)=>{let n=0,r=0,i=0,a=.7;for(let o=-2;o<=2;o+=a)for(let s=-2;s<=2;s+=a){if(s*s+o*o>4)continue;let a=e+s,c=t+o;if(!H(O,a,c))continue;let[l,u]=p.grad(a,c);n+=l,r+=u,i++}return i?[n/i,r/i]:p.grad(e,t)},ht=(e,t)=>{let n=[],r=Math.min(...at),i=Math.max(...at),a=Math.min(...ot),o=Math.max(...ot),s=0;for(let c=Math.ceil(a)+e*.5;c<=o;c+=e*.866,s++)for(let a=Math.ceil(r)+(s%2?e/2:0);a<=i;a+=e){let e=H(O,a,c);for(let n=0;e&&n<8;n++)e=H(O,a+Math.cos(n*Math.PI/4)*t,c+Math.sin(n*Math.PI/4)*t);if(!e)continue;let[r,i]=mt(a,c),o=Math.hypot(r,i);o<.003||n.push({x:a,y:c,s:o,dx:-r/o,dy:-i/o,ph:Re(Math.round(a*4),Math.round(c*4))*6.283})}return n},gt=ht(.95,.5),_t=ht(1.6,.7),vt=gt,yt=(e,t)=>[e,U(e,t),-t],bt=ye({lanes:gt,place:yt,slopeK:Ae,parent:V,order:5,len:1,wid:.62,maxDist:16}),xt=ye({lanes:_t,place:yt,slopeK:Ae,parent:V,order:5,len:1,wid:.62,alpha:.9}),St=bt,Ct={get visible(){return St.visible}},wt=[],Tt=()=>{vt=G?_t:gt,St=G?xt:bt,wt.length=0;let e=[];if(D?.path)for(let t=0;t<D.path.length;t+=2)e.push([D.path[t][0],D.path[t][1],.32]);e.push([C[0],C[1],.8],[E[0],E[1],.75]),D?.aim&&e.push([D.aim[0],D.aim[1],.6]);let t=new Uint8Array(vt.length);vt.forEach((n,r)=>{for(let[t,r,i]of e)if((n.x-t)**2+(n.y-r)**2<i*i)return;wt.push(r),t[r]=1}),St.setMask(e=>t[e]===1),bt.replace(),xt.replace()},Et=e=>{let t=ve;if(bt.visible=t&&!G&&wt.length>0,xt.visible=t&&G&&wt.length>0,dt.visible=!t,!t)return;let n=ne()||!be;St.setMotion(!n),St.setTime(n?0:e*.001),G?St.setTop(!0,Math.max(.85,Math.min(1.8,16*R()/.85))):St.setTop(!1)},K=new Ce;V.add(K);let Dt=(e,t)=>{for(;K.children.length;)K.children.pop().geometry?.dispose();K.position.set(0,0,0);let r=U(e,t),a=new h(new we(.06,.06,.16,32,1,!0),new n({color:328965,roughness:1,side:2}));a.position.set(e,r-.07,-t),K.add(a);let s=new h(new oe(.072,.012,12,48),new n({color:0xffffff,roughness:.35,metalness:.15,emissive:2236962,emissiveIntensity:.15}));s.rotation.x=Math.PI/2,s.position.set(e,r+.012,-t),s.castShadow=!0,K.add(s);let c=new h(new le(.06,32),new n({color:328965}));c.rotation.x=-Math.PI/2,c.position.set(e,r-.14,-t),K.add(c);let l=new h(new o(.088,.135,40),new T({color:0xffffff,depthTest:!1,depthWrite:!1,transparent:!0,opacity:.95,side:2}));l.rotation.x=-Math.PI/2,l.position.set(e,r+.05,-t),l.renderOrder=14,K.add(l);let d=new h(new le(.09,40),new T({color:0,depthTest:!1,depthWrite:!1}));d.rotation.x=-Math.PI/2,d.position.set(e,r+.052,-t),d.renderOrder=14,K.add(d),K.userData.cupMark=l,K.userData.cupHole=d;let f=new h(new we(.01,.012,2.15,12),new n({color:0xeeeeee,metalness:.55,roughness:.35}));f.position.set(e,r+1.08,-t),f.castShadow=!0,K.add(f);let p=document.createElement(`canvas`);p.width=160,p.height=96;let m=p.getContext(`2d`);m.fillStyle=`#d62828`,m.beginPath(),m.moveTo(6,6),m.lineTo(150,48),m.lineTo(6,90),m.closePath(),m.fill(),m.fillStyle=`#fff`,m.font=`bold 36px system-ui,sans-serif`,m.textAlign=`center`,m.textBaseline=`middle`,m.fillText(String(i.holeRef||ae?.ref||``),58,50);let g=new pe(p);g.colorSpace=u;let _=new h(new ee(.55,.34),new n({map:g,side:2,transparent:!0,roughness:.55}));_.position.set(e+.02,r+2,-t),_.userData.billboard=!0,K.add(_);let v=new h(new le(.04,12),new T({color:0xf5f5f5,depthTest:!1,depthWrite:!1}));v.rotation.x=-Math.PI/2,v.position.set(e,r+.1,-t),v.renderOrder=15,v.visible=!!G,K.add(v);let y=new te;y.moveTo(0,0),y.lineTo(.28,.1),y.lineTo(0,.2),y.closePath();let x=new h(new b(y),new T({color:0xd62828,depthTest:!1,depthWrite:!1,side:2}));x.rotation.x=-Math.PI/2,x.position.set(e+.02,r+.105,-t),x.renderOrder=16,x.visible=!!G,K.add(x),K.userData.flagTop=x,K.userData.flagStickTop=v,Object.assign(K.userData,{x:e,y:t,z:r,flag:_,cupMark:l,cupHole:d}),Ot()},Ot=()=>{let e=K.userData;if(!e.cupMark)return;let t=G?Math.max(1,9*R()/.09):1.05;e.cupMark.scale.setScalar(t),e.cupHole.scale.setScalar(t),e.flagTop&&e.flagTop.scale.setScalar(G?t*.8:1),e.flagStickTop&&e.flagStickTop.scale.setScalar(G?t*.7:1)},kt=(e,t)=>{let n=K.userData;n.cupMark&&K.position.set(e-n.x,U(e,t)-n.z,-(t-n.y))};Dt(C[0],C[1]);let At=.042,q=new h(new m(1,28,20),new T({color:0xf5f5f0}));q.scale.setScalar(At),q.renderOrder=20,q.material.depthTest=!0,V.add(q);let jt=new h(new le(1,24),new T({color:0,transparent:!0,opacity:.35,depthWrite:!1}));jt.rotation.x=-Math.PI/2,jt.renderOrder=19,V.add(jt);let Mt=new h(new o(.16,.22,48),new T({color:Me,transparent:!0,opacity:.9,side:2,depthTest:!1,depthWrite:!1}));Mt.rotation.x=-Math.PI/2,Mt.renderOrder=12,V.add(Mt);let Nt=new h(new le(.035,24),new T({color:Me,depthTest:!1,depthWrite:!1}));Nt.rotation.x=-Math.PI/2,Nt.renderOrder=12,V.add(Nt);let Pt=null,J=null,Ft=null,It=0,Lt=0,Rt=1,zt=new Ce;V.add(zt);let Bt=()=>{if(zt.clear(),Pt=J=Ft=null,It=Lt=0,!D?.path?.length)return;let e=D.path.map(e=>[e[0],e[1],U(e[0],e[1])]),t=G?Math.max(.022,1.6*R()):.022;Rt=R();let n=0,r=G?.25:.45,i=0;for(let t=1;t<e.length;t++)if(i+=Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]),i>=r){n=t;break}let a=Math.max(n+2,Math.floor(e.length*.9));It=n,Lt=a;let o=e.slice(n,a+1),s=Le(o,.03,t,{fadeN:Math.max(4,Math.floor(o.length*.18))});if(!s)return;let c={vertexColors:!0,transparent:!0,depthWrite:!1,depthTest:!0};Pt=new h(s,new T({...c,opacity:G?.85:.5})),Pt.renderOrder=6,zt.add(Pt);let l=s.clone();J=new h(l,new T({...c,opacity:G?.95:.75})),J.renderOrder=7,J.geometry.setDrawRange(0,0),zt.add(J);let u=G?Math.max(2,Math.floor(o.length*.66)):Math.max(1,o.length-3),d=o[Math.max(0,u-1)],f=o[u],p=f[0]-d[0],m=f[1]-d[1];Ft=new h(new Se(G?Math.max(.09,6*R()):.09,G?Math.max(.2,16*R()):.2,8),new T({color:Ne,depthTest:!1,transparent:!0,opacity:.9})),Ft.position.set(f[0],f[2]+.05,-f[1]),Ft.rotation.x=Math.PI/2,Ft.rotation.z=Math.atan2(m,p)-Math.PI/2,Ft.renderOrder=9,Ft.visible=G,zt.add(Ft)},Vt=new h(new m(1.42,24,16),new T({color:657930,side:1,transparent:!0,opacity:.9,depthWrite:!1}));Vt.renderOrder=19,Vt.visible=!1,V.add(Vt);let Ht=new h(new le(1,36),new T({color:9167016,transparent:!0,opacity:.42,side:2,depthWrite:!1,depthTest:!1,toneMapped:!1}));Ht.rotation.x=-Math.PI/2,Ht.renderOrder=17,Ht.visible=!1,V.add(Ht);let Y=new h(new o(1,1.16,48),new T({color:0xffffff,transparent:!0,opacity:.85,side:2,depthWrite:!1,depthTest:!1,toneMapped:!1}));Y.rotation.x=-Math.PI/2,Y.renderOrder=18,Y.visible=!1,V.add(Y);let Ut=e=>{let t=!Z.active&&q.visible;if(Y.visible=Ht.visible=t,!t)return;let n=e%1500/1500,r=q.scale.x,i=U(Wt.x,Wt.y)+.03;Ht.position.set(q.position.x,i,q.position.z),Ht.scale.setScalar(r*2.05),Y.position.copy(Ht.position),Y.scale.setScalar(r*(2.2+3.2*n)),Y.material.opacity=.85*(1-n)},Wt={x:E[0],y:E[1],sink:0},Gt=()=>{let{x:e,y:t,sink:n}=Wt,r=G?Math.max(At*2.2,7*R()):At,i=U(e,t);q.scale.setScalar(r),q.position.set(e,i+r-n,-t),jt.position.set(e,i+.008,-t),jt.scale.setScalar(r*(G?1.7:1.5)),jt.visible=n<.03&&!G,Vt.visible=G&&n<.03,Vt.position.copy(q.position),Vt.scale.setScalar(r)},X=(e,t,n=0)=>{Wt={x:e,y:t,sink:n},Gt(),q.visible=!0};X(E[0],E[1]),Bt(),Tt();let Kt=()=>{if(!D?.aim){Mt.visible=Nt.visible=!1;return}let[e,t]=D.aim,n=Je(e,t)+.04;Mt.position.set(e,n,-t),Nt.position.set(e,n+.002,-t),Mt.visible=Nt.visible=!0;let r=I.position.distanceTo(Mt.position),i=G?Math.max(1.3,10*R()/.22):Math.max(.95,Math.min(2.2,r/14));Mt.scale.setScalar(i),Nt.scale.setScalar(i)},qt=()=>{let e=t.getBoundingClientRect(),n=Math.max(1,t.clientWidth),r=Math.max(1,t.clientHeight),i=document.querySelector(`#view3d .v3bar`),a=document.getElementById(`v3hud`),o=document.getElementById(`v3replay`),s=document.getElementById(`v3top`),c=i?i.getBoundingClientRect().bottom-e.top:56,l=a&&!a.hidden?a.getBoundingClientRect().top-e.top:r-120,u=c;for(let t of[o,s]){if(!t||t.hidden)continue;let n=t.getBoundingClientRect();u=Math.max(u,n.bottom-e.top)}let d=Math.min(r*.38,Math.max(52,Math.max(c,u)+6)),f=Math.max(d+140,Math.min(r-40,l-18));return{x:12,y:d,w:n-12-12,h:f-d,fullW:n,fullH:r,barBottom:c,hudTop:l,rightInset:12}},Jt=()=>{let e=qt();return De={x:e.x,y:e.y,w:e.w,h:e.h},I.aspect=e.w/Math.max(1,e.h),I.setViewOffset(e.w,e.h,-e.x,-e.y,e.fullW,e.fullH),I.updateProjectionMatrix(),e},Yt=(e,t)=>{let n=e.clone().project(I);return{front:n.z<1,x:(n.x*.5+.5)*t.fullW,y:(-n.y*.5+.5)*t.fullH}},Xt=()=>{let e=C[0]-E[0],t=C[1]-E[1],n=Math.hypot(e,t)||1,r=e/n,i=t/n,a=Math.max(2.4,Math.min(6.5,n*.38+2.2));for(let e=0;e<8;e++){let e=E[0]-r*a,t=E[1]-i*a;if(H(We,e,t)||H(O,e,t))break;a=Math.max(2.2,a-.7)}let o=E[0]-r*a,s=E[1]-i*a;if(D?.aim){let e=D.aim[0]-C[0],t=D.aim[1]-C[1],n=Math.hypot(e,t)||1,c=Math.min(3.5,n*.45);o-=e/n*c*.55,s-=t/n*c*.55,!H(We,o,s)&&!H(O,o,s)&&(o=E[0]-r*a,s=E[1]-i*a)}let c=U(E[0],E[1]),l=Je(o,s)+.02,u=E[0]+n*.55*r,d=E[1]+n*.55*i;D?.aim&&(u=E[0]*.2+C[0]*.4+D.aim[0]*.4,d=E[1]*.2+C[1]*.4+D.aim[1]*.4);let f=Je(u,d)+.15,p=Math.max(l,c)+1.4;return{cam:new w(o,p,-s),tgt:new w(u,f,-d)}},Zt=()=>{let e=[E,C];D?.aim&&e.push(D.aim);let t=e.map(e=>e[0]),n=e.map(e=>e[1]),r=Math.min(...t),i=Math.max(...t),a=Math.min(...n),o=Math.max(...n),s=(r+i)/2,c=(a+o)/2,l=Math.max(i-r,o-a)*1.45+6,u=U(s,c),d=Math.max(l*1.2,12)+2,f=C[0]-E[0],p=C[1]-E[1],m=Math.hypot(f,p)||1,h=f/m,g=p/m;return{cam:new w(s-h*l*.02,u+d,-(c-g*l*.02)),tgt:new w(s,u,-c),up:new w(h,0,-g)}},Qt=e=>{let t=Jt(),n=e.cam.distanceTo(e.tgt);L.minDistance=Math.max(1,n*.3),L.maxDistance=Math.max(80,n*5),L.enableDamping=!1,I.position.copy(e.cam),L.target.copy(e.tgt),e.up?I.up.copy(e.up).normalize():I.up.set(0,1,0),I.lookAt(e.tgt),L.update(),L.enableDamping=!0,B.target.position.copy(e.tgt),B.target.updateMatrixWorld();{let t=e.up?e.up.x:e.tgt.x-e.cam.x,n=e.up?e.up.z:e.tgt.z-e.cam.z,r=Math.hypot(t,n);r<.001?(t=0,n=-1):(t/=r,n/=r);let i=1.7,a=t*Math.cos(i)-n*Math.sin(i),o=t*Math.sin(i)+n*Math.cos(i);B.position.set(e.tgt.x+a*40,e.tgt.y+15,e.tgt.z+o*40)}X(E[0],E[1]),$t(t)},$t=t=>{let n=t||Jt(),r=G?48:40,i=[];i.push(q.position.clone());let a=U(C[0],C[1]);if(i.push(new w(C[0],a+.05,-C[1])),D?.aim){let e=Je(D.aim[0],D.aim[1]);i.push(new w(D.aim[0],e,-D.aim[1]))}for(let t=0;t<10;t++){let t=!1;for(let e of i){let i=Yt(e,n);if(!i.front||i.x<n.x+r||i.x>n.x+n.w-r||i.y<n.y+r||i.y>n.y+n.h-r){t=!0;break}}if(!t)break;let a=I.position.clone().sub(L.target),o=new e().setFromVector3(a);o.radius=Math.min(G?48:16,o.radius*1.07),G||(o.phi=Math.max(1.15,Math.min(Math.PI*.46,o.phi))),I.position.copy(L.target.clone().add(new w().setFromSpherical(o))),I.lookAt(L.target),L.update(),n=Jt()}};X(E[0],E[1]),Qt(Xt());let en=()=>{on||Qt(G?Zt():Xt())};setTimeout(en,150),setTimeout(en,500);let Z={active:!1,t0:0,path:null,dur:0,holed:!1,static:!1,plays:0,key:D?.key||null},tn=()=>{Z.active=!1,Z.static=!1,J&&J.geometry.setDrawRange(0,0),X(E[0],E[1])},nn=null,rn=()=>D?.path?.length?(Z.plays++,Z.active=!0,Z.t0=performance.now(),Z.path=D.path,Z.dur=D.tHole??D.T??D.path[D.path.length-1][2],Z.holed=!!D.holed,Z.key=D.key,nn=[...E],ne()?(Z.static=!0,J&&J.geometry.setDrawRange(0,J.geometry.index.count),X(C[0],C[1],Z.holed?.05:0),setTimeout(()=>{Z.static&&tn()},2500),!0):(J&&J.geometry.setDrawRange(0,0),X(E[0],E[1]),!0)):!1,an=e=>{if(!Z.active||!Z.path||Z.static)return;let t=(e-Z.t0)/1e3,n=Z.path;if(t>=Z.dur+(Z.holed?.55:.15)){tn();return}let r=0;for(;r<n.length-1&&n[r+1][2]<t;)r++;let i=n[r],a=n[Math.min(r+1,n.length-1)],o=Math.max(1e-6,a[2]-i[2]),s=Math.max(0,Math.min(1,(t-i[2])/o)),c=i[0]+(a[0]-i[0])*s,l=i[1]+(a[1]-i[1])*s,u=0;if(Z.holed&&t>Z.dur&&(u=Math.min(.08,(t-Z.dur)*.15)),X(c,l,u),J){let e=Math.max(0,r-It),t=Math.max(0,Lt-It),n=Math.min(t,e);J.geometry.setDrawRange(0,n*6+(e<=t?Math.floor(s*6):0))}},on=!1,sn=null;(()=>{let e=document.getElementById(`v3top`);e||(e=document.createElement(`button`),e.id=`v3top`,e.type=`button`,e.textContent=`Ylhäältä`,e.setAttribute(`aria-label`,`Ylhäältä-näkymä`),document.getElementById(`view3d`)?.appendChild(e)),e.hidden=!1,e.onclick=()=>{G=!G,e.textContent=G?`Takaa`:`Ylhäältä`,I.fov=G?52:42,I.updateProjectionMatrix(),Qt(G?Zt():Xt()),Bt(),X(E[0],E[1]),Ot(),Tt()},sn=e})();let cn=()=>{if(on)return;let e=t.clientWidth,n=t.clientHeight;P.setPixelRatio(Math.min(window.devicePixelRatio||1,N)),P.setSize(e,n),Jt();let r=P.getPixelRatio();W.userData.mat&&W.userData.mat.resolution.set(e*r,n*r),V.userData.edgeMat&&V.userData.edgeMat.resolution.set(e*r,n*r)};window.addEventListener(`resize`,cn);let ln=P.domElement,un=new y,dn=new me,Q={on:!1,id:null,touch:!1,gx:0,gy:0,sx:0,sy:0,px:0,py:0,lift:0,t0:0,moved:!1,dirty:!1,start:null,pendingSync:!1,nextCall:0},fn={drags:0,moved:0,frames:0,settles:0},pn=e=>{let t=e.clone().project(I);return{front:t.z<1,x:(t.x*.5+.5)*ln.clientWidth,y:(-t.y*.5+.5)*ln.clientHeight}},mn=()=>{let e=U(C[0],C[1]),t=pn(new w(C[0],e+.05,-C[1]));return{base:t,top:G?t:pn(new w(C[0],e+2,-C[1]))}},hn=e=>e?32:24,gn=(e,t,n,r)=>{let i=r.x-n.x,a=r.y-n.y,o=i*i+a*a,s=o<1e-6?0:Math.max(0,Math.min(1,((e-n.x)*i+(t-n.y)*a)/o));return Math.hypot(e-(n.x+i*s),t-(n.y+a*s))},_n=(e,t)=>{let n=ln.getBoundingClientRect();dn.set((e-n.left)/n.width*2-1,-((t-n.top)/n.height)*2+1),un.setFromCamera(dn,I);let r=un.ray.origin,i=un.ray.direction;if(i.y>-1e-4)return null;let a=U(C[0],C[1]),o=0,s=0;for(let e=0;e<4;e++){let e=(a-r.y)/i.y;if(e<0)return null;o=r.x+i.x*e,s=-(r.z+i.z*e),a=U(o,s)}return[o,s]},$=null,vn=()=>{let e=G?Zt():Xt(),t=I.position.clone(),n=L.target.clone();if(Qt(e),ne())return;let r=I.position.clone(),i=L.target.clone();t.distanceTo(r)+n.distanceTo(i)<.05||(I.position.copy(t),L.target.copy(n),I.lookAt(n),$={c0:t,t0:n,c1:r,t1:i,start:performance.now(),dur:450})},yn=e=>{if(!$)return;let t=Math.min(1,(e-$.start)/$.dur),n=1-(1-t)*(1-t)*(1-t);I.position.lerpVectors($.c0,$.c1,n),L.target.lerpVectors($.t0,$.t1,n),I.lookAt(L.target),t>=1&&($=null)};ln.addEventListener(`pointerdown`,()=>{$=null},!0);let bn=e=>{fn.settles++,Dt(C[0],C[1]),Bt(),Tt(),vn(),e&&D?.path?.length?rn():Z.active&&tn()},xn=e=>{if(Q.on||!ge||!ue||e.pointerType===`mouse`&&e.button!==0)return;let t=ln.getBoundingClientRect(),n=e.pointerType!==`mouse`,{base:r,top:i}=mn();if(!r.front)return;let a=e.clientX-t.left,o=e.clientY-t.top;if(!(gn(a,o,r,i)>hn(n))&&ge(`start`,C.slice())!==!1){e.stopPropagation(),e.preventDefault(),Object.assign(Q,{on:!0,id:e.pointerId,gx:r.x-a,gy:r.y-o,sx:e.clientX,sy:e.clientY,px:e.clientX,py:e.clientY,touch:n,lift:0,t0:performance.now(),moved:!1,dirty:n,start:C.slice(),pendingSync:!1,nextCall:0}),L.enabled=!1,$=null;try{ln.setPointerCapture(e.pointerId)}catch{}fn.drags++}},Sn=e=>{Q.on&&e.pointerId===Q.id&&(Q.px=e.clientX,Q.py=e.clientY,!Q.moved&&Math.hypot(Q.px-Q.sx,Q.py-Q.sy)>(Q.touch?8:4)&&(Q.moved=!0),Q.moved&&(Q.dirty=!0))},Cn=e=>{let t=performance.now();Q.pendingSync=!1,ge(`move`,C.slice()),Q.nextCall=e+(performance.now()-t)},wn=e=>{if(Q.on){if(Q.touch&&G){let t=Math.min(1,(e-Q.t0)/160);Q.lift=36*(1-(1-t)*(1-t)),t<1&&Q.moved&&(Q.dirty=!0)}if(Q.dirty&&Q.moved){Q.dirty=!1;let e=_n(Q.px+Q.gx,Q.py+Q.gy-Q.lift),t=e&&(i.clampPin?i.clampPin(e):e);t&&Math.hypot(t[0]-C[0],t[1]-C[1])>1e-4&&(C=[t[0],t[1]],fn.frames++,Z.active&&tn(),kt(C[0],C[1]),Q.pendingSync=!0)}Q.pendingSync&&e>=(Q.nextCall||0)&&Cn(e)}},Tn=e=>{if(!Q.on||e.pointerId!==Q.id)return;let t=e.type===`pointercancel`;t||(Q.dirty=Q.moved,wn(performance.now()+1e5)),Q.on=!1,L.enabled=!0;try{ln.releasePointerCapture(e.pointerId)}catch{}if(Q.moved&&!t){fn.moved++;let e=fn.settles;ge(`end`,C.slice(),!0),fn.settles===e&&bn(!0)}else ge(`cancel`,Q.start,!1),t&&Q.moved&&Math.hypot(C[0]-Q.start[0],C[1]-Q.start[1])>1e-6&&(C=Q.start.slice(),bn(!1))};t.addEventListener(`pointerdown`,xn,!0);let En=e=>t=>{Q.on&&t.pointerId===Q.id&&(t.stopPropagation(),e(t))},Dn=En(Sn),On=En(Tn);t.addEventListener(`pointermove`,Dn,!0),t.addEventListener(`pointerup`,On,!0),t.addEventListener(`pointercancel`,On,!0);let kn=0,An=0,jn=e=>{if(!on){if(kn=requestAnimationFrame(jn),wn(e),yn(e),L.update(),an(e),pt(e),Et(e),Ut(e),Kt(),K.userData.flag){let e=K.userData.flag;e.lookAt(I.position.x,e.position.y+K.position.y,I.position.z),e.scale.setScalar(G?.55:1)}if(K.userData.flagTop&&(K.userData.flagTop.visible=G),K.userData.flagStickTop&&(K.userData.flagStickTop.visible=G),K.userData.flag&&(K.userData.flag.visible=!G),An++%12==0&&!Q.on&&Jt(),G){Gt(),Ot();let e=R();!Z.active&&Math.abs(e-Rt)/Math.max(1e-6,Rt)>.2&&Bt()}P.render(F,I)}};return kn=requestAnimationFrame(jn),D?.path?.length&&setTimeout(()=>rn(),350),{kind:`putt`,update(e={}){e.player&&(E=[...e.player]),e.ball&&(E=[...e.ball]);let t=e.putt?.pin||e.pin,n=!1;t&&Math.hypot(t[0]-C[0],t[1]-C[1])>1e-6&&(C=[t[0],t[1]],n=!0),e.putt?(D=e.putt,D.ball&&(E=[...D.ball]),Q.on?(Bt(),Tt(),D.key!==Z.key&&(Z.active&&tn(),Z.key=D.key)):n?(X(E[0],E[1]),bn(!0)):(Bt(),Qt(G?Zt():Xt()),Tt(),D.key!==Z.key&&(!nn||Math.hypot(E[0]-nn[0],E[1]-nn[1])>2?rn():(Z.active&&tn(),Z.key=D.key)))):`putt`in e&&D?(D=null,Z.active&&tn(),Bt(),Tt(),n&&!Q.on?(Dt(C[0],C[1]),vn()):Q.on||Qt(G?Zt():Xt())):n&&!Q.on?(Dt(C[0],C[1]),vn(),Tt()):(e.player||e.ball)&&!G&&!Q.on&&Qt(Xt()),X(E[0],E[1])},setOptions(e={}){`arrows`in e&&(ve=!!e.arrows),`arrowsMove`in e&&(be=!!e.arrowsMove),`grid`in e&&(W.visible=!!e.grid),`pinDrag`in e&&(ue=!!e.pinDrag)},setExag(){},playPutt:rn,stopPutt:tn,getPutt(){K.userData;let e=q.position;return{on:!0,visible:!0,bigBall:!1,flagScale:1,previewVisible:!!Pt,active:Z.active,static:Z.static,plays:Z.plays,key:Z.key||D?.key,dur:Z.dur,elapsed:Z.active?(performance.now()-Z.t0)/1e3:null,drawn:J?J.geometry.drawRange.count:0,n:J&&J.geometry.index?J.geometry.index.count:0,holed:Z.holed,ballVisible:q.visible,ball:[e.x,e.y,e.z],cupW:[C[0],U(C[0],C[1]),-C[1]],pin:C.slice(),pinDrag:{on:Q.on,enabled:ue,...fn,tween:!!$},minDistance:L.minDistance,camDist:I.position.distanceTo(L.target),cam:[I.position.x,I.position.y,I.position.z],target:[L.target.x,L.target.y,L.target.z],safe:(()=>{let e=qt();return{x:e.x,y:e.y,w:e.w,h:e.h,fullW:e.fullW,fullH:e.fullH,barBottom:e.barBottom,hudTop:e.hudTop,rightInset:e.rightInset}})(),aim:(()=>{let e=D?.aim,t=qt();if(!e)return{front:!1,x:0,y:0,w:t.fullW,h:t.fullH,inSafe:!1};let n=Je(e[0],e[1]),r=Yt(new w(e[0],n,-e[1]),t),i=r.front&&r.x>=t.x+28&&r.x<=t.x+t.w-28&&r.y>=t.y+28&&r.y<=t.y+t.h-28;return{front:r.front,x:r.x,y:r.y,w:t.fullW,h:t.fullH,inSafe:i}})(),ballScreen:(()=>{let e=qt(),t=Yt(q.position.clone(),e),n=t.front&&t.x>=e.x+28&&t.x<=e.x+e.w-28&&t.y>=e.y+28&&t.y<=e.y+e.h-28;return{x:t.x,y:t.y,front:t.front,inSafe:n,hudTop:e.hudTop,aboveHud:t.y<e.hudTop-40}})(),cupScreen:(()=>{let e=qt(),t=U(C[0],C[1]),n=Yt(new w(C[0],t+.3,-C[1]),e),r=n.front&&n.x>=e.x+28&&n.x<=e.x+e.w-28&&n.y>=e.y+28&&n.y<=e.y+e.h-28;return{x:n.x,y:n.y,front:n.front,inSafe:r}})(),topDown:G,grid:W.visible,arrows:{on:ve,move:be&&!ne(),motion:St.motion,visible:Ct.visible,n:wt.length,total:vt.length,minPinD:wt.reduce((e,t)=>Math.min(e,Math.hypot(vt[t].x-C[0],vt[t].y-C[1])),1/0),seedsNearPin:vt.filter(e=>Math.hypot(e.x-C[0],e.y-C[1])<.8).length},player:[e.x,e.z],pulse:Y.visible,src:D?.src||`laser`}},pinScreen(e){let t=ln.getBoundingClientRect(),{base:n,top:r}=mn();if(e){let t=U(e[0],e[1]);n=pn(new w(e[0],t+.05,-e[1])),r=G?n:pn(new w(e[0],t+2,-e[1]))}return{base:[n.x+t.left,n.y+t.top],top:[r.x+t.left,r.y+t.top],hitMouse:hn(!1),hitTouch:hn(!0),topDown:G}},getAim:()=>({visible:!1}),getFlight:()=>({plays:0,active:!1}),orbit(t=0,n=0,r){let i=L.target.clone(),a=I.position.clone().sub(i),o=new e().setFromVector3(a);o.theta+=t,o.phi=Math.max(.05,Math.min(Math.PI*.48,o.phi+n)),r!=null&&(o.radius=r),I.position.copy(i.clone().add(new w().setFromSpherical(o))),L.update()},refit(){Qt(G?Zt():Xt())},dispose(){on=!0,cancelAnimationFrame(kn),window.removeEventListener(`resize`,cn),sn&&(sn.hidden=!0),t.removeEventListener(`pointerdown`,xn,!0),t.removeEventListener(`pointermove`,Dn,!0),t.removeEventListener(`pointerup`,On,!0),t.removeEventListener(`pointercancel`,On,!0);try{bt.dispose(),xt.dispose()}catch{}L.dispose(),P.dispose(),t.innerHTML=``,tt.forEach(e=>e.dispose())}}}export{U as openPuttView};