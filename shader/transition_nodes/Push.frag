#version 150
//OVE shader_name: Push
//OVE shader_description: by Jake Nelson (Licence MIT)

//OVE name: Direction
//OVE type: SELECTION
//OVE values: "UP", "DOWN", "LEFT", "RIGHT"
//OVE default: 0
//OVE description: 
uniform int direction_in;


//OVE end

#define DIR_UP     0
#define DIR_DOWN   1
#define DIR_LEFT   2
#define DIR_RIGHT  3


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


vec4 transition(vec2 uv) {

    vec2 p=uv;
    vec4 a;
    vec4 b;

    if (direction_in == DIR_UP) {
        a=getFromColor( vec2(p.x, p.y - progress));
        b=getToColor( vec2(p.x, p.y + 1.0 - progress));
        return mix(a, b, step( p.y,progress));
    } else if (direction_in == DIR_DOWN) {
        a=getFromColor( vec2(p.x, p.y + progress));
        b=getToColor( vec2(p.x, p.y + progress - 1.0));
        return mix(a, b, step( 1.0 - p.y, progress));
    } else if (direction_in == DIR_LEFT) {
        a=getFromColor( vec2(p.x - progress, p.y));
        b=getToColor( vec2(p.x + 1.0 - progress, p.y));
        return mix(a, b, step( p.x, progress));
    } else {  // DIR_RIGHT
        a=getFromColor( vec2(p.x + progress, p.y));
        b=getToColor( vec2(p.x + progress - 1.0, p.y));
        return mix(a, b, step( 1.0 - p.x, progress));
    }
}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}