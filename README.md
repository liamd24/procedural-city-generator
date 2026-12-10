# Procedural City Generator

| Name | Email |
| - | - |
| Liam DSouza | <liamdsouza@trentu.ca> |
| Duy Nguyen | <duynguyen@trentu.ca> |

## Overview

This project is a procedural city generator. Using Three.js, we create a 3D city that is generated from a few types of buildings and has different types of roads.

The city is laid out on a rectangular grid with a configurable size. World coordinates are calculated from each tile's grid position and an offset that centers the city around the origin. Roads are randomly assigned as two-way main roads or narrow one-way side roads. Buildings are placed in the blocks between streets, with random selections among a few forms and randomized heights.

![Image 1](./src/public/full_city_day_1.png)

The windows on the buildings use custom vertex and fragment shaders. The shader divides a building's UV coordinates into cells and uses a seeded random function to vary which windows are lit. A shared shader uniform lets the scene transition the windows between day and night.

The day and night system maps a normalized time value to an angle around a circular path. The sun's position determines the daulight intensity, which changes the scene's directional and ambient lighting. Sun and moon objects are there to visually represent the cycle. A time slider is there for manual control over the time, as well as a checkbox for automatic time cycling.

Cars move along the generated roads. Three.js Orbit Controls allow the viewer to move around the scene. There is a regeneration button to remake the city.

![Image 2](./src/public/full_city_night_2.png)
