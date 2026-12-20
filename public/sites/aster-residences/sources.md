# Aster Residences asset credits

This fictional presentation adapts [3BedroomHouseWithMezzanine.sh3x](https://www.sweethome3d.com/examples/3BedroomHouseWithMezzanine.sh3x) by Véronique Puybaret and Emmanuel Puybaret. The architecture, furniture placement, openings, levels and eight named viewpoints come from that file. The 44 linked catalogue models are by Emmanuel Puybaret. Sweet Home 3D, copyright © 2024 Space Mushrooms, info@sweethome3d.com. Used under [Creative Commons Attribution 3.0 Unported](https://creativecommons.org/licenses/by/3.0/).

The model is a design example, not a measured survey. Floor polygons are used for room areas and rectangular extents. The plot inputs are adjustable examples, not legal parcels or planning requirements. No geographic location, address, availability or price is asserted.

## Conversion

1. Extract Home.xml from the SH3X archive. For each model URL in the XML, download the corresponding ZIP over HTTPS from [the Sweet Home 3D catalogue](https://www.sweethome3d.com/models/) and extract into a directory beside Home.xml named after the archive without its extension.
2. Run `node scripts/aster-assets.mjs <directory-containing-Home.xml>`. It converts centimetres to metres, normalizes OBJ parts for reuse, preserves material slots, and exports house.json and furniture.glb.
3. The runtime uses the source wall lines, room polygons and openings. Finishes, vegetation, lighting, camera field of view and animations are interpretive. Door leaves authored open use the matching closed door mesh to enable interaction. Slabs use the source's 12 cm thickness. The stair walk uses an inclined collision surface. The gallery and fallback WebP files are renders of this adaptation.

## Environment

[Poly Haven](https://polyhaven.com/license), CC0. Diffuse maps converted to WebP.

- [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky)
- [Wood Floor](https://polyhaven.com/a/wood_floor)
- [Concrete Wall 004](https://polyhaven.com/a/concrete_wall_004)
- [Grass Path 2](https://polyhaven.com/a/grass_path_2)

The illustrative landscape reuses the project's existing Long Sunday oak tree asset.
