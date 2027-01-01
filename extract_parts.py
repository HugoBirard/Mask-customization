import os
import re
import json
from PIL import Image

SAFE_PART_NAME_RE = re.compile(r"^[A-Za-z0-9_-]{1,64}$")

def slice_mask_texture(image_path, config_path, output_dir="textures"):
    """
    Découpe une image 2D (ex: une texture ou un dessin de masque) en plusieurs parties
    (yeux, bouche, cornes) basées sur des coordonnées fournies dans un fichier JSON.
    """
    
    abs_output_dir = os.path.realpath(output_dir)
    os.makedirs(abs_output_dir, exist_ok=True)
        
    try:
        with open(config_path, 'r', encoding='utf-8') as f:
            config = json.load(f)
    except Exception as e:
        print(f"Erreur lors de la lecture de la configuration: {e}")
        return

    if not isinstance(config, dict):
        print("Erreur: le fichier de configuration doit contenir un objet JSON.")
        return

    try:
        with Image.open(image_path) as img:
            print(f"Découpage de l'image {image_path}...")

            for part_name, coords in config.items():
                if not isinstance(part_name, str) or not SAFE_PART_NAME_RE.match(part_name):
                    print(f"Ignoré (nom de partie invalide) : {part_name!r}")
                    continue
                if not isinstance(coords, dict):
                    print(f"Ignoré (coordonnées invalides pour {part_name})")
                    continue

                try:
                    x = int(coords.get("x", 0))
                    y = int(coords.get("y", 0))
                    w = int(coords.get("width", 100))
                    h = int(coords.get("height", 100))
                except (TypeError, ValueError):
                    print(f"Ignoré (coordonnées non numériques pour {part_name})")
                    continue

                if x < 0 or y < 0 or w <= 0 or h <= 0:
                    print(f"Ignoré (dimensions invalides pour {part_name})")
                    continue

                # Pillow utilise (left, upper, right, lower)
                box = (x, y, x + w, y + h)

                try:
                    output_path = os.path.realpath(os.path.join(abs_output_dir, f"{part_name}.png"))
                    if not output_path.startswith(abs_output_dir + os.sep):
                        print(f"Bloqué (tentative de sortie du dossier cible) : {part_name!r}")
                        continue
                    cropped = img.crop(box)
                    cropped.save(output_path, format="PNG")
                    print(f" -> {part_name} sauvegardé dans {output_path}")
                except Exception as e:
                    print(f"Erreur lors du découpage de {part_name}: {e}")
    except Exception as e:
        print(f"Erreur lors de l'ouverture de l'image: {e}")
        return

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Découper un masque 2D en parties")
    parser.add_argument("--image", required=True, help="Chemin vers l'image du masque complet")
    parser.add_argument("--config", required=True, help="Chemin vers le fichier JSON contenant les coordonnées (x,y,width,height)")
    parser.add_argument("--out", default="textures", help="Dossier de sortie (par défaut 'textures')")
    
    args = parser.parse_args()
    slice_mask_texture(args.image, args.config, args.out)

# Exemple d'utilisation dans le terminal :
# python extract_parts.py --image mon_masque.png --config mask_config.json
