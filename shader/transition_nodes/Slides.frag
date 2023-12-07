#version 150
//OVE shader_name: Slides
//OVE shader_description: by Mark Craig (License: MIT) 

//OVE name: From
//OVE type: SELECTION
//OVE values: "Bottom", "Right" "Top" "Left" "Bottom-Right", "Top-Right" "Top-Left" "Bottom-Left" "Center"
//OVE default: 0
//OVE description: 
uniform int type;

//OVE name: IN
//OVE type: BOOLEAN
//OVE flag: NOT_CONNECTABLE, NOT_KEYFRAMABLE
//OVE default: false
//OVE description: 
uniform bool In; // = false

//OVE end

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


#define rad2 rad / 2.0

vec4 transition(vec2 uv)
{
   vec2 uv0 = uv;
   float rad = In ? progress : 1.0 - progress;
   float xc1, yc1;
   // I used if/else instead of switch in case it's an old GPU
   if (type == 0) { xc1 = .5 - rad2; yc1 = 0.0; }
   else if (type == 1) { xc1 = 1.0 - rad; yc1 = .5 - rad2; }
   else if (type == 2) { xc1 = .5 - rad2; yc1 = 1.0 - rad; }
   else if (type == 3) { xc1 = 0.0; yc1 = .5 - rad2; }
   else if (type == 4) { xc1 = 1.0 - rad; yc1 = 0.0; }
   else if (type == 5) { xc1 = 1.0 - rad; yc1 = 1.0 - rad; }
   else if (type == 6) { xc1 = 0.0; yc1 = 1.0 - rad; }
   else if (type == 7) { xc1 = 0.0; yc1 = 0.0; }
   else if (type == 8) { xc1 = .5 - rad2; yc1 = .5 - rad2; }
   uv.y = 1.0 - uv.y;
   vec2 uv2;
   
   if ((uv.x >= xc1) && (uv.x <= xc1 + rad) && (uv.y >= yc1) && (uv.y <= yc1 + rad))
   {
       uv2 = vec2((uv.x - xc1) / rad, 1.0 - (uv.y - yc1) / rad);
       return(In ? getToColor(uv2) : getFromColor(uv2));
   }
   return(In ? getFromColor(uv0) : getToColor(uv0));
}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}