import{$ as e,B as t,C as n,D as r,E as i,F as a,G as o,H as s,I as c,J as l,K as u,L as d,O as f,Q as p,R as m,S as h,T as g,U as _,V as v,W as y,X as b,Y as x,Z as S,_ as C,a as ee,c as te,d as ne,et as re,f as ie,g as ae,h as oe,i as se,j as ce,k as le,l as ue,m as de,nt as fe,o as pe,p as me,q as he,rt as w,s as T,tt as E,u as D,v as ge,w as _e,x as O,y as ve,z as k}from"./flight-C4hHbECK.js";var A=new D,j=new E,ye=class extends i{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new O([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new O([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new r(t,6,1);return this.setAttribute(`instanceStart`,new le(n,3,0)),this.setAttribute(`instanceEnd`,new le(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new r(t,6,1);return this.setAttribute(`instanceColorStart`,new le(n,3,0)),this.setAttribute(`instanceColorEnd`,new le(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new w(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new D);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),A.setFromBufferAttribute(t),this.boundingBox.union(A))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new x),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)j.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(j)),j.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(j));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}};T.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new re},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},pe.line={uniforms:e.merge([T.common,T.fog,T.line]),vertexShader:`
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
		`};var be=class extends u{constructor(t){super({type:`LineMaterial`,uniforms:e.clone(pe.line.uniforms),vertexShader:pe.line.vertexShader,fragmentShader:pe.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(t)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},xe=new fe,Se=new E,M=new E,N=new fe,P=new fe,F=new fe,Ce=new E,I=new c,L=new ce,R=new E,we=new D,z=new x,B=new fe,V,H;function Te(e,t,n){return B.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),B.multiplyScalar(1/B.w),B.x=H/n.width,B.y=H/n.height,B.applyMatrix4(e.projectionMatrixInverse),B.multiplyScalar(1/B.w),Math.abs(Math.max(B.x,B.y))}function Ee(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){L.start.fromBufferAttribute(i,r),L.end.fromBufferAttribute(a,r),L.applyMatrix4(n);let o=new E,s=new E;V.distanceSqToSegment(L.start,L.end,s,o),s.distanceTo(o)<H*.5&&t.push({point:s,pointOnLine:o,distance:V.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}function De(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,o=e.matrixWorld,s=e.geometry,c=s.attributes.instanceStart,l=s.attributes.instanceEnd,u=Math.min(s.instanceCount,c.count),d=-t.near;V.at(1,F),F.w=1,F.applyMatrix4(t.matrixWorldInverse),F.applyMatrix4(r),F.multiplyScalar(1/F.w),F.x*=i.x/2,F.y*=i.y/2,F.z=0,Ce.copy(F),I.multiplyMatrices(t.matrixWorldInverse,o);for(let t=0,s=u;t<s;t++){if(N.fromBufferAttribute(c,t),P.fromBufferAttribute(l,t),N.w=1,P.w=1,N.applyMatrix4(I),P.applyMatrix4(I),N.z>d&&P.z>d)continue;if(N.z>d){let e=N.z-P.z,t=(N.z-d)/e;N.lerp(P,t)}else if(P.z>d){let e=P.z-N.z,t=(P.z-d)/e;P.lerp(N,t)}N.applyMatrix4(r),P.applyMatrix4(r),N.multiplyScalar(1/N.w),P.multiplyScalar(1/P.w),N.x*=i.x/2,N.y*=i.y/2,P.x*=i.x/2,P.y*=i.y/2,L.start.copy(N),L.start.z=0,L.end.copy(P),L.end.z=0;let s=L.closestPointToPointParameter(Ce,!0);L.at(s,R);let u=a.lerp(N.z,P.z,s),f=u>=-1&&u<=1,p=Ce.distanceTo(R)<H*.5;if(f&&p){L.start.fromBufferAttribute(c,t),L.end.fromBufferAttribute(l,t),L.start.applyMatrix4(o),L.end.applyMatrix4(o);let r=new E,i=new E;V.distanceSqToSegment(L.start,L.end,i,r),n.push({point:i,pointOnLine:r,distance:V.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}var Oe=class extends d{constructor(e=new ye,t=new be({color:Math.random()*0xffffff})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,i=new Float32Array(2*t.count);for(let e=0,r=0,a=t.count;e<a;e++,r+=2)Se.fromBufferAttribute(t,e),M.fromBufferAttribute(n,e),i[r]=r===0?0:i[r-1],i[r+1]=i[r]+Se.distanceTo(M);let a=new r(i,2,1);return e.setAttribute(`instanceDistanceStart`,new le(a,1,0)),e.setAttribute(`instanceDistanceEnd`,new le(a,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;V=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;H=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),z.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?H*.5:Te(r,Math.max(r.near,z.distanceToPoint(V.origin)),s.resolution),z.radius+=c,V.intersectsSphere(z)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),we.copy(o.boundingBox).applyMatrix4(a);let l;l=n?H*.5:Te(r,Math.max(r.near,we.distanceToPoint(V.origin)),s.resolution),we.expandByScalar(l),V.intersectsBox(we)!==!1&&(n?Ee(this,t):De(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(xe),this.material.uniforms.resolution.value.set(xe.z,xe.w))}},ke=1118481,Ae=1710618;function U(e,t,n){let r=!1;for(let i=0,a=e.length-1;i<e.length;a=i++){let[o,s]=e[i],[c,l]=e[a];s>n!=l>n&&t<(c-o)*(n-s)/(l-s)+o&&(r=!r)}return r}function je(e,t){if(!U(t[0],e[0],e[1]))return!1;for(let n=1;n<t.length;n++)if(U(t[n],e[0],e[1]))return!1;return!0}function Me(e,t=2){let n=e.map(e=>[e[0],e[1]]);for(let e=0;e<t;e++){let e=[];for(let t=0;t<n.length;t++){let r=n[t],i=n[(t+1)%n.length];e.push([.75*r[0]+.25*i[0],.75*r[1]+.25*i[1]]),e.push([.25*r[0]+.75*i[0],.25*r[1]+.75*i[1]])}n=e}return n}function Ne(e,t){let n=e.length,r=e.reduce((e,t)=>e+t[0],0)/n,i=e.reduce((e,t)=>e+t[1],0)/n,a=[];for(let o=0;o<n;o++){let s=e[(o+n-1)%n],c=e[o],l=e[(o+1)%n],u=s[1]-l[1],d=l[0]-s[0],f=Math.hypot(u,d)||1;u/=f,d/=f,(c[0]-r)*u+(c[1]-i)*d<0&&(u=-u,d=-d),a.push([c[0]+u*t,c[1]+d*t])}return a}function Pe(e,t,n=.025,{fadeN:r=0}={}){let i=e.length;if(i<2)return null;let a=new Float32Array(i*6),o=new Float32Array(i*8),s=new Uint32Array((i-1)*6);for(let s=0;s<i;s++){let c=e[Math.max(0,s-1)],l=e[s],u=e[Math.min(i-1,s+1)],d=u[0]-c[0],f=u[1]-c[1],p=Math.hypot(d,f)||1,m=-f/p*n,h=d/p*n,g=l[2]+t;a[s*6]=l[0]+m,a[s*6+1]=g,a[s*6+2]=-l[1]-h,a[s*6+3]=l[0]-m,a[s*6+4]=g,a[s*6+5]=-l[1]+h;let _=r>0?Math.min(1,s/r):1,v=.07*_+.78*(1-_),y=.07*_+.88*(1-_),b=.07*_+.48*(1-_);for(let e=0;e<2;e++){let t=(s*2+e)*4;o[t]=v,o[t+1]=y,o[t+2]=b,o[t+3]=.2+.8*_}}for(let e=0;e<i-1;e++){let t=e*2,n=e*6;s[n]=t,s[n+1]=t+1,s[n+2]=t+2,s[n+3]=t+1,s[n+4]=t+3,s[n+5]=t+2}let c=new ie;return c.setAttribute(`position`,new ne(a,3)),c.setAttribute(`color`,new ne(o,4)),c.setIndex(new ne(s,1)),c.computeVertexNormals(),c}var Fe=(e,t)=>{let n=Math.imul(e|0,374761393)^Math.imul(t|0,668265263);return n=Math.imul(n^n>>>13,0x4bf19f61),((n^n>>>16)>>>0)/4294967296},Ie=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),c=Fe(n,r),l=Fe(n+1,r),u=Fe(n,r+1),d=Fe(n+1,r+1);return c+(l-c)*o+(u-c)*s+(c-l-u+d)*o*s},Le=(e,t)=>.55*Ie(e,t)+.3*Ie(e*2.13+7.1,t*2.13+3.7)+.15*Ie(e*4.7+1.3,t*4.7+9.1),Re=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function ze(e,t,n,r){if(!e?.at)return r;try{return e.at(t,n)}catch{return r}}async function Be(e,r){let{green:i,pin:c,putt:u,surf:x,quality:ie=`high`,data:ce,elev:le,hole:fe}=r,pe=r.arrows!==!1,w=r.ball?[...r.ball]:[c[0]-5,c[1]],T=u,D=Me(i.poly[0],3),O=D.map(e=>e[0]),A=D.map(e=>e[1]),j=(Math.min(...O)+Math.max(...O))/2,xe=(Math.min(...A)+Math.max(...A))/2,Se=ie===`low`?1.5:Math.min(window.devicePixelRatio||1,3),M=new te({antialias:!0,preserveDrawingBuffer:!0,powerPreference:`high-performance`});M.setPixelRatio(Se),M.setSize(e.clientWidth,e.clientHeight),M.outputColorSpace=y,M.toneMapping=4,M.toneMappingExposure=1.35,M.shadowMap.enabled=!1,M.shadowMap.type=2,e.innerHTML=``,e.appendChild(M.domElement);let N=new o;N.background=new ae(`#b4d2ee`),N.fog=new h(`#d9e6d4`,90,230);let P=new v(42,e.clientWidth/e.clientHeight,.08,400),F=new ee(P,M.domElement);F.enableDamping=!0,F.dampingFactor=.08,F.minDistance=1.5,F.maxDistance=80,F.maxPolarAngle=Math.PI,F.minPolarAngle=0,F.screenSpacePanning=!1;let Ce={x:0,y:0,w:e.clientWidth,h:e.clientHeight},I=()=>2*P.position.distanceTo(F.target)*Math.tan(a.degToRad(P.fov/2))/Math.max(1,Ce.h),L=new _e(0xfffaf0,8956512,.85);N.add(L);let R=new ve(0xffe2b0,2.15);R.position.set(38,16,10),R.castShadow=!1,R.shadow.mapSize.set(2048,2048),R.shadow.camera.near=1,R.shadow.camera.far=140,R.shadow.camera.left=R.shadow.camera.bottom=-40,R.shadow.camera.right=R.shadow.camera.top=40,R.shadow.bias=-15e-5,R.shadow.normalBias=.04,R.shadow.radius=3,N.add(R),N.add(R.target),N.add(new ue(0xffffff,.35));let we=new ve(0xddeeff,.3);we.position.set(-18,14,-8),N.add(we);let z=new n;N.add(z);{let e=new b(330,32,18),t=e.attributes.position,n=new Float32Array(t.count*3),r=new ae(`#dbe8d6`),i=new ae(`#a9cdee`),a=new ae(`#6aa3dc`),o=new ae;for(let e=0;e<t.count;e++){let s=Math.max(0,t.getY(e)/330);s<.1?o.copy(r).lerp(i,Re(0,.1,s)):o.copy(i).lerp(a,Re(.1,.6,s)),n[e*3]=o.r,n[e*3+1]=o.g,n[e*3+2]=o.b}e.setAttribute(`color`,new ne(n,3));let s=new d(e,new m({vertexColors:!0,side:1,fog:!1,depthWrite:!1}));s.renderOrder=-10,s.position.set(j,0,-xe),N.add(s)}x.z(c[0],c[1]);let B=x.z(c[0],c[1]),V=1.55,H=(e,t)=>B+(x.z(e,t)-B)*V,Te=(e,t)=>{let n=ze(le,e,t,null);return n!=null&&Number.isFinite(n)?B+(n-B)*V-.01:H(e,t)-.015};Me(Ne(D,14),1);let Ee=Me(Ne(D,3.2),1),De=Me(Ne(D,1.7),1),Be=Me(Ne(D,.6),1),Ve=(e,t)=>{let n=1/0;for(let r=0,i=D.length-1;r<D.length;i=r++){let a=D[i][0],o=D[i][1],s=D[r][0]-a,c=D[r][1]-o,l=Math.max(0,Math.min(1,((e-a)*s+(t-o)*c)/(s*s+c*c||1))),u=e-(a+s*l),d=t-(o+c*l),f=u*u+d*d;f<n&&(n=f)}return U(D,e,t)?-Math.sqrt(n):Math.sqrt(n)},He=(e,t,n=Ve(e,t))=>{if(n<=1)return H(e,t);let r=Re(1,3.5,n);return H(e,t)*(1-r)+Te(e,t)*r},Ue=(()=>{let e=fe?.line;if(e&&e.length>1){let t=e[e.length-2],n=e[e.length-1];if(Math.hypot(n[0]-t[0],n[1]-t[1])>1)return Math.atan2(n[1]-t[1],n[0]-t[0])}return Math.atan2(c[1]-xe,c[0]-j)})(),We=(e,t,n,r)=>{let i=[];for(let a of e||[]){let e=a.poly?.[0];if(!e||e.length<3)continue;let o=1/0,s=-1/0,c=1/0,l=-1/0;for(let t of e)o=Math.min(o,t[0]),s=Math.max(s,t[0]),c=Math.min(c,t[1]),l=Math.max(l,t[1]);s<t-r/2||o>t+r/2||l<n-r/2||c>n+r/2||i.push(e)}return i},Ge=[150,208,74],Ke=[112,170,62],qe=[84,134,52],Je=(e,t,n,r,i)=>{let a=t-r/2,o=n-r/2,s=(t,n)=>[(t-a)/r*e,(1-(n-o)/r)*e],c=()=>{let t=document.createElement(`canvas`);t.width=t.height=e;let n=t.getContext(`2d`,{willReadFrequently:!0});return n.fillStyle=`#000`,n.fillRect(0,0,e,e),n.globalCompositeOperation=`lighter`,{c:t,g:n}},l=(e,t,n)=>{e.fillStyle=n;for(let n of t)e.beginPath(),n.forEach((t,n)=>{let[r,i]=s(t[0],t[1]);n?e.lineTo(r,i):e.moveTo(r,i)}),e.closePath(),e.fill()},u=c();l(u.g,We(ce?.features?.fairway,t,n,r),`rgb(255,0,0)`),l(u.g,We(ce?.features?.bunker,t,n,r),`rgb(0,255,0)`),l(u.g,We(ce?.features?.water,t,n,r),`rgb(0,0,255)`);let d=u.g.getImageData(0,0,e,e).data;{let t=(t,n)=>{let i=Math.max(1,Math.round(n/(r/e))),a=e,o=new Float32Array(a*a),s=new Float32Array(a*a);for(let e=0;e<a*a;e++)s[e]=d[e*4+t];for(let e=0;e<2;e++){for(let e=0;e<a;e++){let t=0,n=e*a;for(let e=-i;e<=i;e++)t+=s[n+Math.min(a-1,Math.max(0,e))];for(let e=0;e<a;e++)o[n+e]=t/(2*i+1),t+=s[n+Math.min(a-1,e+i+1)]-s[n+Math.max(0,e-i)]}for(let e=0;e<a;e++){let t=0;for(let n=-i;n<=i;n++)t+=o[Math.min(a-1,Math.max(0,n))*a+e];for(let n=0;n<a;n++)s[n*a+e]=t/(2*i+1),t+=o[Math.min(a-1,n+i+1)*a+e]-o[Math.max(0,n-i)*a+e]}}for(let e=0;e<a*a;e++)d[e*4+t]=s[e]};t(0,.8),t(1,.2)}let f=null;if(i){let t=c();l(t.g,[De],`rgb(0,0,255)`),l(t.g,[Be],`rgb(0,255,0)`),l(t.g,[D],`rgb(255,0,0)`),f=t.g.getImageData(0,0,e,e).data}let p=document.createElement(`canvas`);p.width=p.height=e;let m=p.getContext(`2d`),h=m.createImageData(e,e),g=h.data,_=Math.cos(Ue),v=Math.sin(Ue),b=r/e;for(let t=0;t<e;t++){let n=o+(1-(t+.5)/e)*r;for(let r=0;r<e;r++){let i=a+(r+.5)*b,o=(t*e+r)*4,s=Le(i*.3,n*.3),c=Ie(i*2.7,n*2.7),l=.9+.2*c,u=(46+30*s)*l,p=(78+40*s)*l,m=(38+18*s)*l,h=d[o]/255;if(h>0){let e=(Math.floor((-i*v+n*_)/3.2)&1?1.07:.93)*l;u+=((92+22*s)*e-u)*h,p+=((146+26*s)*e-p)*h,m+=((64+14*s)*e-m)*h}let y=d[o+1]/255;if(y>0){let e=.92+.12*c;u+=(214*e-u)*y,p+=(198*e-p)*y,m+=(152*e-m)*y}let x=d[o+2]/255;if(x>0&&(u+=(66-u)*x,p+=(108-p)*x,m+=(140-m)*x),f){let e=f[o]/255,t=f[o+1]/255,r=f[o+2]/255;if(r>0){let e=(.86+.28*Ie(i*1.4,n*1.4))*(.94+.12*c);u+=(qe[0]*e-u)*r,p+=(qe[1]*e-p)*r,m+=(qe[2]*e-m)*r}if(t>0){let e=.95+.1*c;u+=(Ke[0]*e-u)*t,p+=(Ke[1]*e-p)*t,m+=(Ke[2]*e-m)*t}if(e>0){let t=(-i*v+n*_)/1,r=(1+.065*Math.max(-1,Math.min(1,Math.sin(Math.PI*t)*5)))*(.97+.06*s)*(.985+.03*c);u+=(Ge[0]*r-u)*e,p+=(Ge[1]*r-p)*e,m+=(Ge[2]*r-m)*e}}g[o]=u>255?255:u,g[o+1]=p>255?255:p,g[o+2]=m>255?255:m,g[o+3]=255}}m.putImageData(h,0,0);let x=new me(p);return x.colorSpace=y,x.anisotropy=M.capabilities.getMaxAnisotropy(),x.wrapS=x.wrapT=oe,x},Ye=[];{let e=Math.min(...O),t=Math.max(...O),n=Math.min(...A),r=Math.max(...A),i=(e+t)/2,a=(n+r)/2,o=new s(280,280,112,112),c=o.attributes.position;for(let e=0;e<c.count;e++){let t=i+c.getX(e),n=a+c.getY(e),r=ze(le,t,n,null),o=r!=null&&Number.isFinite(r)?B+(r-B)*V-.14:B-.25;c.setXYZ(e,t,o,-n)}o.computeVertexNormals();let l=Je(1024,i,a,280,!1);Ye.push(l),z.add(new d(o,new k({map:l,roughness:1,metalness:0})));let u=Math.max(t-e,r-n)+34,f=Math.min(240,Math.round(u/.3)),p=new s(u,u,f,f),m=p.attributes.position,h=m.count,g=new Float32Array(h),_=new Float32Array(h),v=new Float32Array(h),y=new Float32Array(h),b=1/0,S=-1/0;for(let e=0;e<h;e++){let t=i+m.getX(e),n=a+m.getY(e),r=Ve(t,n),o=He(t,n,r);v[e]=t,y[e]=n,g[e]=r,_[e]=o,r<0&&(b=Math.min(b,o),S=Math.max(S,o))}let C=new Float32Array(h*3),ee=Math.max(.05,S-b);for(let e=0;e<h;e++){m.setXYZ(e,v[e],_[e],-y[e]);let t=1,n=1,r=1;if(g[e]<.6){let i=1-Re(0,.6,g[e]),a=Math.max(0,Math.min(1,(_[e]-b)/ee)),[o,s]=x.grad(v[e],y[e]),c=Math.min(1,Math.hypot(o,s)*14),l=.86+.2*a+.05*c,u=.97+.04*a,d=.95-.16*a-.08*c;t=1+(l-1)*i,n=1+(u-1)*i,r=1+(d-1)*i}C[e*3]=t,C[e*3+1]=n,C[e*3+2]=r}p.setAttribute(`color`,new ne(C,3)),p.computeVertexNormals();let te=Je(ie===`low`?1024:2048,i,a,u,!0);Ye.push(te);let re=new d(p,new k({map:te,vertexColors:!0,roughness:.82,metalness:0}));z.add(re)}{let t=.02,n=[];for(let e=0;e<D.length;e++){let r=D[e],i=D[(e+1)%D.length];n.push(r[0],H(r[0],r[1])+t,-r[1],i[0],H(i[0],i[1])+t,-i[1])}let r=new ye;r.setPositions(n);let i=new be({color:4024878,linewidth:1.4,transparent:!0,opacity:.45,resolution:new re(e.clientWidth*Se,e.clientHeight*Se)}),a=new Oe(r,i);a.renderOrder=5,z.add(a),z.userData.edgeMat=i}let Xe=(ce?.trees||[]).filter(e=>e[0]?.some(([e,t])=>{let n=D.reduce((e,t)=>e+t[0],0)/D.length,r=D.reduce((e,t)=>e+t[1],0)/D.length;return Math.hypot(e-n,t-r)<55})),Ze=[],Qe=e=>{let t=Math.sin(e*12.9898)*43758.5453;return t-Math.floor(t)},$e=O,et=A,tt=0,nt=(e,t)=>{let n=1/0;for(let r of D)n=Math.min(n,Math.hypot(e-r[0],t-r[1]));return n};for(let e=j-55;e<j+55;e+=5)for(let t=xe-55;t<xe+55;t+=5){tt++;let n=e+(Qe(tt)-.5)*3.5,r=t+(Qe(tt+7)-.5)*3.5;if(!U(De,n,r)&&!(nt(n,r)<36)&&Xe.some(e=>je([n,r],e))&&(Ze.push([n,r,Qe(tt+3)]),Ze.length>100))break}if(Ze.length<25)for(let e=0;e<Math.PI*2;e+=.22){let t=40+Qe(tt++)*16,n=j+Math.cos(e)*t,r=xe+Math.sin(e)*t;U(De,n,r)||nt(n,r)<36||Ze.push([n,r,Qe(tt)])}if(Ze.length){let e=new g(1,1),n=new f(e,new k({color:`#3f7a35`,roughness:.9,flatShading:!0}),Ze.length),r=new ge(.14,.24,1,6),i=new f(r,new k({color:`#5a3a22`,roughness:1}),Ze.length),a=new t,o=new ae;Ze.forEach(([e,t,r],s)=>{let c=Te(e,t),l=5.5+r*4.5,u=1.7+r*1;a.position.set(e,c+l*.55,-t),a.scale.set(u,l*.5,u),a.updateMatrix(),n.setMatrixAt(s,a.matrix),n.setColorAt(s,o.setHSL(.29+r*.04,.4,.28+r*.1));let d=2+r;a.position.set(e,c+d*.5,-t),a.scale.set(1,d,1),a.updateMatrix(),i.setMatrixAt(s,a.matrix)}),n.instanceMatrix.needsUpdate=!0,n.instanceColor&&(n.instanceColor.needsUpdate=!0),i.instanceMatrix.needsUpdate=!0,n.castShadow=!1,i.castShadow=!1,z.add(i),z.add(n)}let rt=new n;z.add(rt),(()=>{for(;rt.children.length;){let e=rt.children.pop();e.geometry?.dispose(),e.material?.dispose?.()}let t=Math.min(...O),n=Math.max(...O),r=Math.min(...A),i=Math.max(...A),a=Math.floor(t),o=Math.ceil(n),s=Math.floor(r),c=Math.ceil(i),l=[],u=.04,d=(e,t,n,r)=>{let i=(e+n)/2,a=(t+r)/2;U(D,i,a)&&(U(D,e,t)||U(D,n,r))&&l.push(e,H(e,t)+u,-t,n,H(n,r)+u,-r)},f=.25;for(let e=a;e<=o;e++){let t=null;for(let n=s;n<=c+.001;n+=f)U(D,e,n)?t||=n:t!=null&&(d(e,t,e,n-f),t=null);t!=null&&d(e,t,e,c)}for(let e=s;e<=c;e++){let t=null;for(let n=a;n<=o+.001;n+=f)U(D,n,e)?t||=n:t!=null&&(d(t,e,n-f,e),t=null);t!=null&&d(t,e,o,e)}if(!l.length)return;let p=new ye;p.setPositions(l);let m=new be({color:0xffffff,linewidth:1.5,transparent:!0,opacity:.3,resolution:new re(e.clientWidth*Se,e.clientHeight*Se),worldUnits:!1,depthTest:!1,depthWrite:!1}),h=new Oe(p,m);h.renderOrder=3,h.computeLineDistances(),rt.add(h),rt.userData.mat=m})();let it=1.55,at=[];{let e=Math.min(...$e),t=Math.max(...$e),n=Math.min(...et),r=Math.max(...et);for(let i=Math.ceil(e);i<=t;i+=it)for(let e=Math.ceil(n);e<=r;e+=it){let t=i+Math.sin(i*12.1+e)*.12,n=e+Math.cos(e*9.3+i)*.12;if(!U(D,t,n)||!U(D,t+.35,n)||!U(D,t-.35,n)||!U(D,t,n+.35)||!U(D,t,n-.35))continue;let[r,a]=x.grad(t,n);at.push({x:t,y:n,phase:Math.random(),slope:Math.hypot(r,a)})}}let ot=new f(new b(1,10,8),new k({color:0xffffff,emissive:0xe8eef5,emissiveIntensity:.55,roughness:.45,transparent:!0,opacity:.78,depthWrite:!1}),Math.max(1,at.length));ot.renderOrder=5,ot.castShadow=!1,z.add(ot);let st=new t,W=!1,ct=e=>{let t=P.position;for(let n=0;n<at.length;n++){let{x:r,y:i,phase:a,slope:o}=at[n],[s,c]=x.grad(r,i),l=Math.hypot(s,c)||1e-6,u=.28+Math.min(1.15,o*18),d=(e*.001*u+a*1.7)%1.7,f=r-s/l*d,p=i-c/l*d;if(!U(D,f,p)||!U(D,f+.1,p)||!U(D,f-.1,p)||!U(D,f,p+.1)||!U(D,f,p-.1))st.position.set(0,-80,0),st.scale.setScalar(.001);else{let e=.03+Math.min(.14,l*1.6),n=f,r=H(f,p)+e,i=-p,a=Math.hypot(t.x-n,t.y-r,t.z-i),o=Math.min(.042,Math.max(.014,a/18*(W?.042:.02)));st.position.set(n,r,i),st.scale.setScalar(o)}st.updateMatrix(),ot.setMatrixAt(n,st.matrix)}ot.instanceMatrix.needsUpdate=!0},lt=(e,t)=>{let n=0,r=0,i=0,a=.7;for(let o=-2;o<=2;o+=a)for(let s=-2;s<=2;s+=a){if(s*s+o*o>4)continue;let a=e+s,c=t+o;if(!U(D,a,c))continue;let[l,u]=x.grad(a,c);n+=l,r+=u,i++}return i?[n/i,r/i]:x.grad(e,t)},ut=(e,t)=>{let n=[],r=Math.min(...$e),i=Math.max(...$e),a=Math.min(...et),o=Math.max(...et),s=0;for(let c=Math.ceil(a)+e*.5;c<=o;c+=e*.866,s++)for(let a=Math.ceil(r)+(s%2?e/2:0);a<=i;a+=e){let e=U(D,a,c);for(let n=0;e&&n<8;n++)e=U(D,a+Math.cos(n*Math.PI/4)*t,c+Math.sin(n*Math.PI/4)*t);if(!e)continue;let[r,i]=lt(a,c),o=Math.hypot(r,i);o<.003||n.push({x:a,y:c,s:o,dx:-r/o,dy:-i/o,ph:Fe(Math.round(a*4),Math.round(c*4))*6.283})}return n},dt=ut(1.25,.55),ft=ut(2,.8),pt=dt,mt=e=>e<.01?[.97,.98,.94]:e<.02?[1,.95,.55]:e<.03?[1,.75,.22]:e<.04?[1,.48,.08]:[.95,.12,.08],ht=(()=>{let e=new he;e.moveTo(-.5,-.032),e.lineTo(.16,-.032),e.lineTo(.16,-.13),e.lineTo(.5,0),e.lineTo(.16,.13),e.lineTo(.16,.032),e.lineTo(-.5,.032),e.closePath();let t=new l(e);return t.rotateX(-Math.PI/2),t})(),gt=Math.max(1,dt.length,ft.length),_t=(e,t,n)=>{let r=new f(ht,new m({color:e,transparent:!0,opacity:t,depthWrite:!1,side:2,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),gt);return r.renderOrder=n,r.frustumCulled=!1,z.add(r),r},vt=_t(797200,.32,4),G=_t(0xffffff,.72,5);G.userData.col=!0;let yt=[],K=new t,bt=()=>{pt=W?ft:dt,yt.length=0;let e=[];if(T?.path)for(let t=0;t<T.path.length;t+=2)e.push([T.path[t][0],T.path[t][1],.32]);e.push([c[0],c[1],.8],[w[0],w[1],.75]),T?.aim&&e.push([T.aim[0],T.aim[1],.6]),pt.forEach((t,n)=>{for(let[n,r,i]of e)if((t.x-n)**2+(t.y-r)**2<i*i)return;yt.push(n)});let t=new ae;pt.forEach((e,n)=>{let[r,i,a]=mt(e.s);t.setRGB(r,i,a,y),G.setColorAt(n,t)}),G.instanceColor&&(G.instanceColor.needsUpdate=!0),xt=-1},xt=-1,St=e=>{let t=pe;if(G.visible=vt.visible=t&&yt.length>0,ot.visible=!t,!t)return;let n=Math.floor(e/90);if(n===xt)return;xt=n;let r=P.position;for(let t=0;t<yt.length;t++){let n=pt[yt[t]],i=H(n.x,n.y)+.05,a=Math.hypot(r.x-n.x,r.y-i,r.z+n.y);if(!W&&a>19){K.position.set(0,-80,0),K.scale.setScalar(.001),K.updateMatrix(),G.setMatrixAt(t,K.matrix),vt.setMatrixAt(t,K.matrix);continue}let o=W?Math.max(.85,Math.min(1.8,16*I()/.85)):Math.max(.75,Math.min(1.8,a/15)),s=(.38+Math.min(.42,n.s*12))*o*(1+.05*Math.sin(e*.0032+n.ph));K.position.set(n.x,i,-n.y),K.rotation.set(0,Math.atan2(n.dy,n.dx),0),K.scale.set(s,1,s),K.updateMatrix(),G.setMatrixAt(t,K.matrix),K.scale.set(s*1.16,1,s*1.34),K.position.y=i-.004,K.updateMatrix(),vt.setMatrixAt(t,K.matrix);let c=mt(n.s);Ct.setRGB(c[0],c[1],c[2],y),G.setColorAt(t,Ct)}G.count=vt.count=yt.length,G.instanceMatrix.needsUpdate=vt.instanceMatrix.needsUpdate=!0,G.instanceColor&&(G.instanceColor.needsUpdate=!0)},Ct=new ae,q=new n;z.add(q);let wt=(e,t)=>{for(;q.children.length;)q.children.pop().geometry?.dispose();let n=H(e,t),i=new d(new ge(.06,.06,.16,32,1,!0),new k({color:328965,roughness:1,side:2}));i.position.set(e,n-.07,-t),q.add(i);let a=new d(new p(.072,.012,12,48),new k({color:0xffffff,roughness:.35,metalness:.15,emissive:2236962,emissiveIntensity:.15}));a.rotation.x=Math.PI/2,a.position.set(e,n+.012,-t),a.castShadow=!0,q.add(a);let o=new d(new de(.06,32),new k({color:328965}));o.rotation.x=-Math.PI/2,o.position.set(e,n-.14,-t),q.add(o);let c=new d(new _(.088,.135,40),new m({color:0xffffff,depthTest:!1,depthWrite:!1,transparent:!0,opacity:.95,side:2}));c.rotation.x=-Math.PI/2,c.position.set(e,n+.05,-t),c.renderOrder=14,q.add(c);let u=new d(new de(.09,40),new m({color:0,depthTest:!1,depthWrite:!1}));u.rotation.x=-Math.PI/2,u.position.set(e,n+.052,-t),u.renderOrder=14,q.add(u),q.userData.cupMark=c,q.userData.cupHole=u;let f=new d(new ge(.01,.012,2.15,12),new k({color:0xeeeeee,metalness:.55,roughness:.35}));f.position.set(e,n+1.08,-t),f.castShadow=!0,q.add(f);let h=document.createElement(`canvas`);h.width=160,h.height=96;let g=h.getContext(`2d`);g.fillStyle=`#d62828`,g.beginPath(),g.moveTo(6,6),g.lineTo(150,48),g.lineTo(6,90),g.closePath(),g.fill(),g.fillStyle=`#fff`,g.font=`bold 36px system-ui,sans-serif`,g.textAlign=`center`,g.textBaseline=`middle`,g.fillText(String(r.holeRef||fe?.ref||``),58,50);let v=new me(h);v.colorSpace=y;let b=new d(new s(.55,.34),new k({map:v,side:2,transparent:!0,roughness:.55}));b.position.set(e+.02,n+2,-t),b.userData.billboard=!0,q.add(b);let x=new d(new de(.04,12),new m({color:0xf5f5f5,depthTest:!1,depthWrite:!1}));x.rotation.x=-Math.PI/2,x.position.set(e,n+.1,-t),x.renderOrder=15,x.visible=!!W,q.add(x);let S=new he;S.moveTo(0,0),S.lineTo(.28,.1),S.lineTo(0,.2),S.closePath();let C=new d(new l(S),new m({color:0xd62828,depthTest:!1,depthWrite:!1,side:2}));C.rotation.x=-Math.PI/2,C.position.set(e+.02,n+.105,-t),C.renderOrder=16,C.visible=!!W,q.add(C),q.userData.flagTop=C,q.userData.flagStickTop=x,Object.assign(q.userData,{x:e,y:t,z:n,flag:b,cupMark:c,cupHole:u}),Tt()},Tt=()=>{let e=q.userData;if(!e.cupMark)return;let t=W?Math.max(1,9*I()/.09):1.05;e.cupMark.scale.setScalar(t),e.cupHole.scale.setScalar(t),e.flagTop&&e.flagTop.scale.setScalar(W?t*.8:1),e.flagStickTop&&e.flagStickTop.scale.setScalar(W?t*.7:1)};wt(c[0],c[1]);let Et=.042,J=new d(new b(1,28,20),new m({color:0xf5f5f0}));J.scale.setScalar(Et),J.renderOrder=20,J.material.depthTest=!0,z.add(J);let Dt=new d(new de(1,24),new m({color:0,transparent:!0,opacity:.35,depthWrite:!1}));Dt.rotation.x=-Math.PI/2,Dt.renderOrder=19,z.add(Dt);let Ot=new d(new _(.16,.22,48),new m({color:ke,transparent:!0,opacity:.9,side:2,depthTest:!1,depthWrite:!1}));Ot.rotation.x=-Math.PI/2,Ot.renderOrder=12,z.add(Ot);let kt=new d(new de(.035,24),new m({color:ke,depthTest:!1,depthWrite:!1}));kt.rotation.x=-Math.PI/2,kt.renderOrder=12,z.add(kt);let At=null,Y=null,jt=null,Mt=0,Nt=0,Pt=1,Ft=new n;z.add(Ft);let It=()=>{if(Ft.clear(),At=Y=jt=null,Mt=Nt=0,!T?.path?.length)return;let e=T.path.map(e=>[e[0],e[1],H(e[0],e[1])]),t=W?Math.max(.022,1.6*I()):.022;Pt=I();let n=0,r=W?.25:.45,i=0;for(let t=1;t<e.length;t++)if(i+=Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]),i>=r){n=t;break}let a=Math.max(n+2,Math.floor(e.length*.9));Mt=n,Nt=a;let o=e.slice(n,a+1),s=Pe(o,.03,t,{fadeN:Math.max(4,Math.floor(o.length*.18))});if(!s)return;let c={vertexColors:!0,transparent:!0,depthWrite:!1,depthTest:!0};At=new d(s,new m({...c,opacity:W?.85:.5})),At.renderOrder=6,Ft.add(At);let l=s.clone();Y=new d(l,new m({...c,opacity:W?.95:.75})),Y.renderOrder=7,Y.geometry.setDrawRange(0,0),Ft.add(Y);let u=W?Math.max(2,Math.floor(o.length*.66)):Math.max(1,o.length-3),f=o[Math.max(0,u-1)],p=o[u],h=p[0]-f[0],g=p[1]-f[1];jt=new d(new C(W?Math.max(.09,6*I()):.09,W?Math.max(.2,16*I()):.2,8),new m({color:Ae,depthTest:!1,transparent:!0,opacity:.9})),jt.position.set(p[0],p[2]+.05,-p[1]),jt.rotation.x=Math.PI/2,jt.rotation.z=Math.atan2(g,h)-Math.PI/2,jt.renderOrder=9,jt.visible=W,Ft.add(jt)},Lt=new d(new b(1.42,24,16),new m({color:657930,side:1,transparent:!0,opacity:.9,depthWrite:!1}));Lt.renderOrder=19,Lt.visible=!1,z.add(Lt);let X=new d(new de(1,36),new m({color:9167016,transparent:!0,opacity:.42,side:2,depthWrite:!1,depthTest:!1,toneMapped:!1}));X.rotation.x=-Math.PI/2,X.renderOrder=17,X.visible=!1,z.add(X);let Z=new d(new _(1,1.16,48),new m({color:0xffffff,transparent:!0,opacity:.85,side:2,depthWrite:!1,depthTest:!1,toneMapped:!1}));Z.rotation.x=-Math.PI/2,Z.renderOrder=18,Z.visible=!1,z.add(Z);let Rt=e=>{let t=!$.active&&J.visible;if(Z.visible=X.visible=t,!t)return;let n=e%1500/1500,r=J.scale.x,i=H(zt.x,zt.y)+.03;X.position.set(J.position.x,i,J.position.z),X.scale.setScalar(r*2.05),Z.position.copy(X.position),Z.scale.setScalar(r*(2.2+3.2*n)),Z.material.opacity=.85*(1-n)},zt={x:w[0],y:w[1],sink:0},Bt=()=>{let{x:e,y:t,sink:n}=zt,r=W?Math.max(Et*2.2,7*I()):Et,i=H(e,t);J.scale.setScalar(r),J.position.set(e,i+r-n,-t),Dt.position.set(e,i+.008,-t),Dt.scale.setScalar(r*(W?1.7:1.5)),Dt.visible=n<.03&&!W,Lt.visible=W&&n<.03,Lt.position.copy(J.position),Lt.scale.setScalar(r)},Q=(e,t,n=0)=>{zt={x:e,y:t,sink:n},Bt(),J.visible=!0};Q(w[0],w[1]),It(),bt();let Vt=()=>{if(!T?.aim){Ot.visible=kt.visible=!1;return}let[e,t]=T.aim,n=He(e,t)+.04;Ot.position.set(e,n,-t),kt.position.set(e,n+.002,-t),Ot.visible=kt.visible=!0;let r=P.position.distanceTo(Ot.position),i=W?Math.max(1.3,10*I()/.22):Math.max(.95,Math.min(2.2,r/14));Ot.scale.setScalar(i),kt.scale.setScalar(i)},Ht=()=>{let t=e.getBoundingClientRect(),n=Math.max(1,e.clientWidth),r=Math.max(1,e.clientHeight),i=document.querySelector(`#view3d .v3bar`),a=document.getElementById(`v3hud`),o=document.getElementById(`v3replay`),s=document.getElementById(`v3top`),c=i?i.getBoundingClientRect().bottom-t.top:56,l=a&&!a.hidden?a.getBoundingClientRect().top-t.top:r-120,u=c;for(let e of[o,s]){if(!e||e.hidden)continue;let n=e.getBoundingClientRect();u=Math.max(u,n.bottom-t.top)}let d=Math.min(r*.38,Math.max(52,Math.max(c,u)+6)),f=Math.max(d+140,Math.min(r-40,l-18));return{x:12,y:d,w:n-12-12,h:f-d,fullW:n,fullH:r,barBottom:c,hudTop:l,rightInset:12}},Ut=()=>{let e=Ht();return Ce={x:e.x,y:e.y,w:e.w,h:e.h},P.aspect=e.w/Math.max(1,e.h),P.setViewOffset(e.w,e.h,-e.x,-e.y,e.fullW,e.fullH),P.updateProjectionMatrix(),e},Wt=(e,t)=>{let n=e.clone().project(P);return{front:n.z<1,x:(n.x*.5+.5)*t.fullW,y:(-n.y*.5+.5)*t.fullH}},Gt=()=>{let e=c[0]-w[0],t=c[1]-w[1],n=Math.hypot(e,t)||1,r=e/n,i=t/n,a=Math.max(2.4,Math.min(6.5,n*.38+2.2));for(let e=0;e<8;e++){let e=w[0]-r*a,t=w[1]-i*a;if(U(Ee,e,t)||U(D,e,t))break;a=Math.max(2.2,a-.7)}let o=w[0]-r*a,s=w[1]-i*a;if(T?.aim){let e=T.aim[0]-c[0],t=T.aim[1]-c[1],n=Math.hypot(e,t)||1,l=Math.min(3.5,n*.45);o-=e/n*l*.55,s-=t/n*l*.55,!U(Ee,o,s)&&!U(D,o,s)&&(o=w[0]-r*a,s=w[1]-i*a)}let l=H(w[0],w[1]),u=He(o,s)+.02,d=w[0]+n*.55*r,f=w[1]+n*.55*i;T?.aim&&(d=w[0]*.2+c[0]*.4+T.aim[0]*.4,f=w[1]*.2+c[1]*.4+T.aim[1]*.4);let p=He(d,f)+.15,m=Math.max(u,l)+1.4;return{cam:new E(o,m,-s),tgt:new E(d,p,-f)}},Kt=()=>{let e=[w,c];T?.aim&&e.push(T.aim);let t=e.map(e=>e[0]),n=e.map(e=>e[1]),r=Math.min(...t),i=Math.max(...t),a=Math.min(...n),o=Math.max(...n),s=(r+i)/2,l=(a+o)/2,u=Math.max(i-r,o-a)*1.45+6,d=H(s,l),f=Math.max(u*1.2,12)+2,p=c[0]-w[0],m=c[1]-w[1],h=Math.hypot(p,m)||1,g=p/h,_=m/h;return{cam:new E(s-g*u*.02,d+f,-(l-_*u*.02)),tgt:new E(s,d,-l),up:new E(g,0,-_)}},qt=e=>{let t=Ut(),n=e.cam.distanceTo(e.tgt);F.minDistance=Math.max(1,n*.3),F.maxDistance=Math.max(80,n*5),F.enableDamping=!1,P.position.copy(e.cam),F.target.copy(e.tgt),e.up?P.up.copy(e.up).normalize():P.up.set(0,1,0),P.lookAt(e.tgt),F.update(),F.enableDamping=!0,R.target.position.copy(e.tgt),R.target.updateMatrixWorld();{let t=e.up?e.up.x:e.tgt.x-e.cam.x,n=e.up?e.up.z:e.tgt.z-e.cam.z,r=Math.hypot(t,n);r<.001?(t=0,n=-1):(t/=r,n/=r);let i=1.7,a=t*Math.cos(i)-n*Math.sin(i),o=t*Math.sin(i)+n*Math.cos(i);R.position.set(e.tgt.x+a*40,e.tgt.y+15,e.tgt.z+o*40)}Q(w[0],w[1]),Jt(t)},Jt=e=>{let t=e||Ut(),n=W?48:40,r=[];r.push(J.position.clone());let i=H(c[0],c[1]);if(r.push(new E(c[0],i+.05,-c[1])),T?.aim){let e=He(T.aim[0],T.aim[1]);r.push(new E(T.aim[0],e,-T.aim[1]))}for(let e=0;e<10;e++){let e=!1;for(let i of r){let r=Wt(i,t);if(!r.front||r.x<t.x+n||r.x>t.x+t.w-n||r.y<t.y+n||r.y>t.y+t.h-n){e=!0;break}}if(!e)break;let i=P.position.clone().sub(F.target),a=new S().setFromVector3(i);a.radius=Math.min(W?48:16,a.radius*1.07),W||(a.phi=Math.max(1.15,Math.min(Math.PI*.46,a.phi))),P.position.copy(F.target.clone().add(new E().setFromSpherical(a))),P.lookAt(F.target),F.update(),t=Ut()}};Q(w[0],w[1]),qt(Gt());let Yt=()=>{en||qt(W?Kt():Gt())};setTimeout(Yt,150),setTimeout(Yt,500);let $={active:!1,t0:0,path:null,dur:0,holed:!1,static:!1,plays:0,key:T?.key||null},Xt=()=>{$.active=!1,$.static=!1,Y&&Y.geometry.setDrawRange(0,0),Q(w[0],w[1])},Zt=null,Qt=()=>T?.path?.length?($.plays++,$.active=!0,$.t0=performance.now(),$.path=T.path,$.dur=T.tHole??T.T??T.path[T.path.length-1][2],$.holed=!!T.holed,$.key=T.key,Zt=[...w],se()?($.static=!0,Y&&Y.geometry.setDrawRange(0,Y.geometry.index.count),Q(c[0],c[1],$.holed?.05:0),setTimeout(()=>{$.static&&Xt()},2500),!0):(Y&&Y.geometry.setDrawRange(0,0),Q(w[0],w[1]),!0)):!1,$t=e=>{if(!$.active||!$.path||$.static)return;let t=(e-$.t0)/1e3,n=$.path;if(t>=$.dur+($.holed?.55:.15)){Xt();return}let r=0;for(;r<n.length-1&&n[r+1][2]<t;)r++;let i=n[r],a=n[Math.min(r+1,n.length-1)],o=Math.max(1e-6,a[2]-i[2]),s=Math.max(0,Math.min(1,(t-i[2])/o)),c=i[0]+(a[0]-i[0])*s,l=i[1]+(a[1]-i[1])*s,u=0;if($.holed&&t>$.dur&&(u=Math.min(.08,(t-$.dur)*.15)),Q(c,l,u),Y){let e=Math.max(0,r-Mt),t=Math.max(0,Nt-Mt),n=Math.min(t,e);Y.geometry.setDrawRange(0,n*6+(e<=t?Math.floor(s*6):0))}},en=!1,tn=null;(()=>{let e=document.getElementById(`v3top`);e||(e=document.createElement(`button`),e.id=`v3top`,e.type=`button`,e.textContent=`Ylhäältä`,e.setAttribute(`aria-label`,`Ylhäältä-näkymä`),document.getElementById(`view3d`)?.appendChild(e)),e.hidden=!1,e.onclick=()=>{W=!W,e.textContent=W?`Takaa`:`Ylhäältä`,P.fov=W?52:42,P.updateProjectionMatrix(),qt(W?Kt():Gt()),It(),Q(w[0],w[1]),Tt(),bt()},tn=e})();let nn=()=>{if(en)return;let t=e.clientWidth,n=e.clientHeight;M.setPixelRatio(Math.min(window.devicePixelRatio||1,Se)),M.setSize(t,n),Ut();let r=M.getPixelRatio();rt.userData.mat&&rt.userData.mat.resolution.set(t*r,n*r),z.userData.edgeMat&&z.userData.edgeMat.resolution.set(t*r,n*r)};window.addEventListener(`resize`,nn);let rn=0,an=0,on=e=>{if(!en){if(rn=requestAnimationFrame(on),F.update(),$t(e),ct(e),St(e),Rt(e),Vt(),q.userData.flag){let e=q.userData.flag;e.lookAt(P.position.x,e.position.y,P.position.z),e.scale.setScalar(W?.55:1)}if(q.userData.flagTop&&(q.userData.flagTop.visible=W),q.userData.flagStickTop&&(q.userData.flagStickTop.visible=W),q.userData.flag&&(q.userData.flag.visible=!W),an++%12==0&&Ut(),W){Bt(),Tt();let e=I();!$.active&&Math.abs(e-Pt)/Math.max(1e-6,Pt)>.2&&It()}M.render(N,P)}};return rn=requestAnimationFrame(on),T?.path?.length&&setTimeout(()=>Qt(),350),{kind:`putt`,update(e={}){e.player&&(w=[...e.player]),e.ball&&(w=[...e.ball]),e.putt?(T=e.putt,T.ball&&(w=[...T.ball]),It(),wt(T.pin?.[0]??c[0],T.pin?.[1]??c[1]),qt(W?Kt():Gt()),bt(),T.key!==$.key&&(!Zt||Math.hypot(w[0]-Zt[0],w[1]-Zt[1])>2?Qt():($.active&&Xt(),$.key=T.key))):(e.player||e.ball)&&!W&&qt(Gt()),Q(w[0],w[1])},setOptions(e={}){`arrows`in e&&(pe=!!e.arrows,xt=-1)},setExag(){},playPutt:Qt,stopPutt:Xt,getPutt(){let e=q.userData,t=J.position;return{on:!0,visible:!0,bigBall:!1,flagScale:1,previewVisible:!!At,active:$.active,static:$.static,plays:$.plays,key:$.key||T?.key,dur:$.dur,elapsed:$.active?(performance.now()-$.t0)/1e3:null,drawn:Y?Y.geometry.drawRange.count:0,n:Y&&Y.geometry.index?Y.geometry.index.count:0,holed:$.holed,ballVisible:J.visible,ball:[t.x,t.y,t.z],cupW:[e.x,e.z,-e.y],minDistance:F.minDistance,camDist:P.position.distanceTo(F.target),cam:[P.position.x,P.position.y,P.position.z],target:[F.target.x,F.target.y,F.target.z],safe:(()=>{let e=Ht();return{x:e.x,y:e.y,w:e.w,h:e.h,fullW:e.fullW,fullH:e.fullH,barBottom:e.barBottom,hudTop:e.hudTop,rightInset:e.rightInset}})(),aim:(()=>{let e=T?.aim,t=Ht();if(!e)return{front:!1,x:0,y:0,w:t.fullW,h:t.fullH,inSafe:!1};let n=He(e[0],e[1]),r=Wt(new E(e[0],n,-e[1]),t),i=r.front&&r.x>=t.x+28&&r.x<=t.x+t.w-28&&r.y>=t.y+28&&r.y<=t.y+t.h-28;return{front:r.front,x:r.x,y:r.y,w:t.fullW,h:t.fullH,inSafe:i}})(),ballScreen:(()=>{let e=Ht(),t=Wt(J.position.clone(),e),n=t.front&&t.x>=e.x+28&&t.x<=e.x+e.w-28&&t.y>=e.y+28&&t.y<=e.y+e.h-28;return{x:t.x,y:t.y,front:t.front,inSafe:n,hudTop:e.hudTop,aboveHud:t.y<e.hudTop-40}})(),cupScreen:(()=>{let e=Ht(),t=H(c[0],c[1]),n=Wt(new E(c[0],t+.3,-c[1]),e),r=n.front&&n.x>=e.x+28&&n.x<=e.x+e.w-28&&n.y>=e.y+28&&n.y<=e.y+e.h-28;return{x:n.x,y:n.y,front:n.front,inSafe:r}})(),topDown:W,arrows:{on:pe,visible:G.visible,n:yt.length,total:pt.length},player:[t.x,t.z],pulse:Z.visible,src:T?.src||`laser`}},getAim:()=>({visible:!1}),getFlight:()=>({plays:0,active:!1}),orbit(e=0,t=0,n){let r=F.target.clone(),i=P.position.clone().sub(r),a=new S().setFromVector3(i);a.theta+=e,a.phi=Math.max(.05,Math.min(Math.PI*.48,a.phi+t)),n!=null&&(a.radius=n),P.position.copy(r.clone().add(new E().setFromSpherical(a))),F.update()},refit(){qt(W?Kt():Gt())},dispose(){en=!0,cancelAnimationFrame(rn),window.removeEventListener(`resize`,nn),tn&&(tn.hidden=!0),F.dispose(),M.dispose(),e.innerHTML=``,Ye.forEach(e=>e.dispose())}}}export{Be as openPuttView};