import os
import json
from PIL import Image

def slice_mask_texture(image_path, config_path, output_dir="textures"):
    """
    Découpe une image 2D (ex: une texture ou un dessin de masque) en plusieurs parties
    (yeux, bouche, cornes) basées sur des coordonnées fournies dans un fichier JSON.
    """
    
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    try:
        img = Image.open(image_path)
    except Exception as e:
        print(f"Erreur lors de l'ouverture de l'image: {e}")
        return

    try:
        with open(config_path, 'r') as f:
            config = json.load(f)
    except Exception as e:
        print(f"Erreur lors de la lecture de la configuration: {e}")
        return

    # Exemple de config.json:
    # {
    #   "corne_gauche": {"x": 10, "y": 10, "width": 50, "height": 100},
    #   "oeil_droit": {"x": 200, "y": 150, "width": 80, "height": 40}
    # }

    print(f"Découpage de l'image {image_path}...")

    for part_name, coords in config.items():
        x = coords.get("x", 0)
        y = coords.get("y", 0)
        w = coords.get("width", 100)
        h = coords.get("height", 100)
        
        # Pillow utilise (left, upper, right, lower)
        box = (x, y, x + w, y + h)
        
        try:
            cropped = img.crop(box)
            output_path = os.path.join(output_dir, f"{part_name}.png")
            cropped.save(output_path, format="PNG")
            print(f" -> {part_name} sauvegardé dans {output_path}")
        except Exception as e:
            print(f"Erreur lors du découpage de {part_name}: {e}")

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
