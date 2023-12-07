#version 150
//OVE shader_name: Wipe
//OVE shader_description: by Jake Nelson (Licence MIT)

//OVE name: Direction
//OVE type: SELECTION
//OVE values: "UP", "DOWN", "LEFT", "RIGHT"
//OVE default: 0
//OVE description: 
uniform int direction_in;

//OVE name: Smoothness
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.0
//OVE max: 1.0
//OVE default: 0.1
//OVE description: 
uniform float smooth_in;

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

    vec2 p=uv.xy/vec2(1.0).xy;
    vec4 a=getFromColor(p);
    vec4 b=getToColor(p);

    if (direction_in == DIR_UP) {
        return mix(a, b, smoothstep( p.y - smooth_in/2.0,  p.y + smooth_in/2.0,progress));
    } else if (direction_in == DIR_DOWN) {
        return mix(a, b, smoothstep( 1.0 - p.y - smooth_in/2.0, 1.0 - p.y + smooth_in/2.0, progress));
    } else if (direction_in == DIR_LEFT) {
        return mix(a, b, smoothstep( p.x - smooth_in/2.0, p.x + smooth_in/2.0, progress));
    } else {  // DIR_RIGHT
        return mix(a, b, smoothstep( 1.0 - p.x - smooth_in/2.0, 1.0 - p.x + smooth_in/2.0, progress));
    }
}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}