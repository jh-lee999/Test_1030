# Worldtree residents, companions61

These lossless WebP masters retain the ImageGen artwork. Each has four equal
columns (front, left, right, back) and three rows (idle, blink/quiet, gesture).
See `assets/worldtree-elias/CREDITS.md` for the character reference sources and
the distinction between canonical portraits and fan-authored turnarounds.

Run `python tools/pack-worldtree-npcs.py` from the repository root to build the
runtime atlas. The packer removes near-transparent residue, uses a single scale
per person and a fixed crop across each facing's three poses, and reduces all
poses of that person to one 32-colour palette. It does not draw replacement
faces, deform body parts, or change the approved Butter and Erpin assets.

The resulting `journey-npcs.webp` is 256×1920. Character order is Gabia, Naia,
Ifrit, Belita, Posher, Maison, Sari, Veroo, Mistletoe, Eshur. Keep this order in
sync with `NPC_ROWS` in `worldtree-npc-art.js`.
