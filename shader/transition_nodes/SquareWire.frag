#version 150
//OVE shader_name: Square Wire
//OVE shader_description: by gre (Licence MIT)

//OVE name: Squares Hor.
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 1.0
//OVE default: 10.0
//OVE description: 
uniform float squares_x;

//OVE name: Squares Vert.
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 1.0
//OVE default: 10.0
//OVE description: 
uniform float squares_y;

//OVE name: Direction
//OVE type: POINT
//OVE shape: SQUARE
//OVE default: (0.7, 0.7)
//OVE color: RGBA(1,1,1,0)
//OVE description: 
uniform vec2 direction;

//OVE name: Smoothness
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.0
//OVE max: 1.0
//OVE default: 0.8
//OVE description: 
uniform float smoothness;

//OVE end

const vec2 center = vec2(0.5, 0.5);

#define LINEAR_CURVE 0
#define EXPONENTIAL_CURVE 1
#define LOGARITHMIC_CURVE 2

uniform sampler2D out_block_in;
uniform sampler2D in_block_in;
uniform bool out_block_in_enabled;
uniform bool in_block_in_enabled;
uniform int curve_in;

uniform vec2 resolution_in;
#define ratio (resolution_in.x / resolution_in.y)

/* animated from 0 to 1 */
uniform float ove_tprog_all;

in vec2 ove_texcoord;
out vec4 frag_color;

float progress;

vec4 getFromColor( vec2 p)
{
   return texture( in_block_in, p);
}

vec4 getToColor( vec2 p)
{
   return texture( out_block_in, p);
}

float TransformCurve(float linear) {
    if (curve_in == EXPONENTIAL_CURVE) {
        return linear * linear;
    } else if (curve_in == LOGARITHMIC_CURVE) {
        return sqrt(linear);
    } else {
        return linear;
    }
}


vec4 transition (vec2 p) {
  vec2 v = normalize(direction - center);
  v /= abs(v.x)+abs(v.y);
  float d = v.x * center.x + v.y * center.y;
  float offset = smoothness;
  float pr = smoothstep(-offset, 0.0, v.x * p.x + v.y * p.y - (d-0.5+progress*(1.+offset)));
  vec2 squarep = fract(p*vec2(squares_x, squares_y));
  vec2 squaremin = vec2(pr/2.0);
  vec2 squaremax = vec2(1.0 - pr/2.0);
  float a = (1.0 - step(progress, 0.0)) * step(squaremin.x, squarep.x) * step(squaremin.y, squarep.y) * step(squarep.x, squaremax.x) * step(squarep.y, squaremax.y);
  return mix(getFromColor(p), getToColor(p), a);
}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}
