# Shader node in Olive 0.2

In this wiki you will learn how to create a shader inside Olive video editor and how to integrate it with the node system. Shaders are based on GLSL language and allow to create video effects that are not built-in in Olive.

The GLSL shading language is a C-style language for composing and elaborating images and videos. If you are new to GLSL language, please visit: https://www.khronos.org/opengl/wiki/OpenGL_Shading_Language and https://en.wikipedia.org/wiki/OpenGL_Shading_Language.


> Note: this wiki will be applicable when PR 1839 is merged.

This wiki assumes that you have a basic knowledge of Olive node editing workflow.
Olive provides a “Shader” node that accepts a GLSL script and, by analyzing special comments in the script, can expose some variables as inputs of the node, so that they can be connected to the output of other nodes. We will see the syntax in detail later.


## A first example

Let's start with an example. Let's:

- open Olive and create a new sequence
- import some footage (a video or a still image)
- drag the footage on the timeline and click over the generated clip
- go the node editor

Inside the node editor, right click and select, from context menu: Filter > Shader.

![menu filter shader](./shader/images/menuFilterShader.jpg)

A new node will show with no connectable inputs.
If you watch the node parameters pane, you will see two non-connectable inpus. The are named `Shader code` and `Issues`: both are text field that can be edited by clicking the 'edit' button on the right, (the one with a beam icon). Both can not be edited from  text area shown in `Video Nodes` pane.

![before editing](./shader/images/beforeEditing.jpg)

Next, click the 'edit' button of `Shader code`; a code editor will show.
Now, just trust me and paste the following code. We will dig it later.

```C
//OVE shader_name: colorize
//OVE shader_description: This script takes an image as input and desaturates it
//OVE shader_description: into a gray-scale image.
//OVE shader_version: 1.0

//OVE name: input image
//OVE type: TEXTURE
//OVE flag: NOT_KEYFRAMABLE
//OVE description: input image to be processed
uniform sampler2D input_img;

//OVE name: final tone
//OVE type: COLOR
//OVE default: RGBA(0.7,0.5, 0.3 , 1)
//OVE description: color applied to the gray scale
uniform vec4 tone;

// internal variable
uniform int ove_iteration;

// texture coordinates
varying vec2 ove_texcoord;

//OVE end

void main(void) {

   vec2 pixel_coord = ove_texcoord;
   vec4 composite = texture2D( input_img, pixel_coord);

   // make an average of red, green and blue and apply this mean value to
   // all components. This produces a gray scale.
   // Then multiply the gray scale for a given color

   vec4 colorized = vec4( composite.r*0.333 + composite.g*0.333 + composite.b*0.333,
                          composite.r*0.333 + composite.g*0.333 + composite.b*0.333,
                          composite.r*0.333 + composite.g*0.333 + composite.b*0.333,
                          1.0) * tone;

   gl_FragColor = colorized;
}

```

Click “OK” button, so the code editor hides.
When the editor is closed, the code is parsed. The node has now the label “colorize” and in `Issues` we read "None". This means that Olive can expose some inputs declared in the script, but this does not imply that the shader can be compiled.
We have two new inputs:

![colorize two inputs](./shader/images/colorizeTwoInputs.jpg)

- `input image` is a texture, i.e. you can connect the output of another node or an image or a video;
- `final tone` is a color that can be set by the color picker dialog;

Let's connect the input to the output of a video node and keep the default `final tone`. The result is:

![output_1](./shader/images/output_1.jpg)

We have created a filter that colorizes a video. It can be used to make a Black & White effect or the so called sepia tone. The `final tone` input can be key-framed so that it changes over time.

![keyframe_color](./shader/images/keyframeColor.jpg)

## Analyzing the script

Let’s take a step back and try to understand what we have done.
The purpose of the whole script is to give a value to the `gl_FragColor` variable: this will become the output of the node. The script operates on red, green and blue,(r,g,b), components of the input image and assigns a mean value to each of them; this de-saturates the input image. After that, the result is multiplied by the color selected by the user in the node parameter pane.

If we look at the source code in editor, we can see that commented lines can have two different colors. Regular comments are in light green; Olive special comments are in bluish green. Olive comments all start with `//OVE` , but it is not enough to start with `//OVE` to be highlighted as Olive comments.

![editor](./shader/images/editor.jpg)

Olive comments are the ones where OVE tag is followed by one of the following keywords:

- **shader_name**:
- **shader_description**:
- **shader_version**:
- **name**:
- **type**:
- **flag**:
- **description**:
- **min**:
- **max**:
- **default**:
- **end**:

(note the colon at the end of the keyword).

The first three keywords refer to the whole shader:
+ **shader_name** is the name of the filter that the shader implements; this will become the label of the node in the project.
+ **shader_description** is a description of what the filter does. Currently, this is not used by the application but may be useful if the code is shared.
+ **shader_version** can be used if the shader code evolves, but currently is not used by the application.

The other keywords are used to set the attributes of a *uniform*, i.e. a variable that will be exported as an input in the GUI. If you want to know what exactly an *uniform* is, please see: https://www.khronos.org/opengl/wiki/Uniform_(GLSL) .

Each tag defines an attribute of the *uniform* that is defined below; when the declaration of a *uniform* is found, these attributes are applied to it and, after that, they are reset.
+ **name** is the “human name” of the input, i.e. the name that the GUI will show in node parameter view. Currently, it is not possible to translate this name in a local language.
+ **type** defines the type of input. It’s value must be one of the following:
  - TEXTURE: an image, a video or the output of another node
  - COLOR: a color that can be selected with the color-select widget
  - FLOAT: a floating point value that becomes a spin box in GUI
  - INTEGER: an integral value that becomes a spin box in GUI
  - BOOLEAN: a true/false value that becomes a checkbox in GUI

Attribute **type** should be declared before the ones that are described below because some other attributes, such as minimum, maximum and default, require this information to be converted in a value.

+ **flag** specifies some features of the input. Values can be:
  - ARRAY means that the input is actually a set of inputs
  - NOT_CONNECTABLE means that the input can be set in the parameter view pane, but it is not an input of the node in the node editor. Using this flag makes your node more usable and keeps the node editor interface neat.
  - NOT_KEYFRAMABLE means that the value of this input can’t change over time
  - HIDDEN means that the input is not shown either in node editor or in parameter view pane

If more flags are present, they must be in the same line separated by a space or comma.

+ **description** is a brief description of the input. Olive does not use this attribute
+ **min** is the minimum value. Applicable for FLOAT or INTEGER types
+ **max** is the maximum value. Applicable for FLOAT or INTEGER types
+ **default** is the default value. Applicable for FLOAT, INTEGER or COLOR types. For colors, the value must be written in the form RGBA(*r*,*g*,*b*,*a*), where *r*, *g*, *b* and *a* are red, green, blue and alpha components in range 0.0 to 1.0.

There is a final keyword: end. When a line that begins with `//OVE end` is found, the parser stops reading the code to find inputs. This can save some time in large scripts where all the inputs are  at the begin.

The type of the uniform must be consistent with the type declared in metadata, according to this table:

|  |  |
| :---: | :---: |
| TEXTURE | sampler2D |
| COLOR | vec4 |
| FLOAT | float |
| INTEGER | int |
| BOOLEAN | bool |


When you want to add a new input, you may use a code snippet provided by the editor. As the following picture shows, from menu Edit>Add input, you can add a snippet with all the attributes supported by a given type of input.

![code_snippet](./shader/images/codeSnippet.jpg)

## A more advanced example
Let’s add two new inputs to our shader. They will not really make our filter more useful, but they will show two kinds of input. We will add a floating value in range 0 to 3 to increase or decrease the luma of the final image and a boolean flag to bypass the effect: when checked, the input is passed to the output as is.
Click on the beam icon again and replace the code with the following:

```C
//OVE shader_name: colorize
//OVE shader_description: This script takes an image as input and desaturates it
//OVE shader_description: into a gray-scale image. Then a color is applied to the
//OVE shader_description: gray scale.
//OVE shader_version: 1.1

//OVE name: input image
//OVE type: TEXTURE
//OVE flag: NOT_KEYFRAMABLE
//OVE description: input image to be processed
uniform sampler2D input_img;

//OVE name: final tone
//OVE type: COLOR
//OVE default: RGBA( 0.5,0.4 ,0.1, 1)
//OVE description: color applied to the grayscale
uniform vec4 tone;

//OVE name: intensity
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.0
//OVE max: 3.0
//OVE default: 1.0
//OVE description: a multiplication factor for the final image. Not very
//OVE description: useful, but it's one more input
uniform float intensity;

//OVE name: bypass effect
//OVE type: BOOLEAN
//OVE flag: NOT_CONNECTABLE, NOT_KEYFRAMABLE
//OVE default: false
//OVE description: when True, the input is passed to output as is.
uniform bool disable;

// unused variable
uniform int ove_iteration;

// texture coorinates
varying vec2 ove_texcoord;

//OVE end

void main(void) {

   vec2 pixel_coord = ove_texcoord;
   vec4 composite = texture2D( input_img, pixel_coord);

   if (disable == false)
   {
      // make an average of red, green and blue and apply this mean value to
      // all components. This produces a gray scale.
      // Then multiply the gray scale for a given color

      vec4 colorized = vec4( composite.r*0.333 + composite.g*0.333 + composite.b*0.333,
                             composite.r*0.333 + composite.g*0.333 + composite.b*0.333,
                             composite.r*0.333 + composite.g*0.333 + composite.b*0.333,
                             1.0) * tone;

      colorized *= intensity;

      gl_FragColor = colorized;
   }
   else
   {
      // just pass the input, as is
      gl_FragColor = composite;
   }
}
```

As you can see, the GUI is updated as soon as the editor is closed with the controls for the new inputs. When any of the inputs is changed, the cache is invalidated and the output is produced.

![output_invalidated](./shader/images/outputInvalidated.jpg)


## Errors in metadata
Suppose you mistype the type FLOAT with “FLOA”. This is an invalid type, so the code parser cannot detect if minimum, maximum and default attributes are applicable.

![typo](./shader/images/typo.jpg)

When you close the editor, the input `Issues` shows 4 messages. Clicking the beam button you can visualize them better:

![error_message_box](./shader/images/errorMessageBox.jpg)

As you can see, you are warned that the type of input is invalid and, as a consequence, “min”, “max” and “default” attributes loose sense. For each error, the line number is shown.

Nevertheless, Olive will use other inputs and the GUI is updated: there is one input missing.

You can fix the error to have your input back. Note that the error messages refer to the metadata in the OVE comments, they do NOT refer to the shader code. If you see a black output and suspect it is due to an error in the shader code, you should launch Olive from the command line and reopen the project: there you will see any error in the shader code.


## Share your filter

As the filter that you’ve just created is very cool, I expect you to feel the urge to:

- save it, so you can reuse it in other projects
- share it with all other Olive users, so that anyone can use it for free and thus make Olive more featureful

One possible way would be to save the shader code as a text file, but the users of your filter will likely be video makers and not GLSL programmers, so they don’t want to deal with code. A better way is to copy the full node. If you click on your Shader node from the node editor and hit CTRL+C, (or “copy” from menu), you have copied the node as an XML fragments, that you can paste in a text editor.

![copy_node](./shader/images/copyNode.jpg)

Just for reference, this is the result (in linked file):

[node_copy_text](./shader/colorize_node.xml)

The same text can be pasted in the node editor in another project to create a clone of the original node. This XML text holds the shader code as one of its XML tags. You can save this in a file, or send it by email or post it on a forum. You may also upload it in the official Olive filters database, where users can search (by name or by description) if someone has implemented a filter that they need, but unfortunately such database does not exist.

## Using an external editor
You may have noticed that the built-in shader editor is not a full fledged code editor. It has syntax highlight, find/replace utility, code snippets but nothing more. Hopefully the capabilities of the internal editor will grow over time, but until that day you may find useful to use a different editor for editing your shaders.
Let's go to menu `Tools > preferences` and open the `Text Editor` tab. On top of page there is a selection box where you can choose to use internal or external editor. You can modify the settings for the editor that you have selected.

![settings](./shader/images/settings_editor.jpg)

When you select external editor, you have to fill two lines. The first is the executable of the external editor. On unix-like system, just type the command of the editor without arguments, (ex. `subl` for Sublime or `code` for VS-code). On Windows you must write the full path of the executable, unless it's located in a folder listed in PATH environment variable. If the path contains white spaces, please enclose it in double quotes.
The second line is the list of arguments that the editor requires to open a specific file. You must replace the path of the file to be edited by `%FILE` and the line number (if applicable) with `%LINE`.
With this settings, when you click the beam button for a shader code, a temporary file is created and the external editor is launched with this file. Whenever this file is saved, Olive updates the inputs of the node according to the shader code.
The temporary file is deleted as soon as Olive quits or when the node is deleted. If your external editor detects that the file does not exist anymore, don't try to save it again with the same name: the link with Olive is broken. Instead, return to Olive and click the edit button again.
