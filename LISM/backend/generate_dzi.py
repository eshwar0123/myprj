import os
from openslide import OpenSlide
from openslide.deepzoom import DeepZoomGenerator

# ===========================================
# CONFIG
# ===========================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SCAN_DIR = os.path.join(BASE_DIR, "TCGA")      # directory with .svs files
DZI_DIR = os.path.join(BASE_DIR, "dzi_files")  # Use absolute path
TILE_SIZE = 256
OVERLAP = 0
FORMAT = "jpeg"

os.makedirs(DZI_DIR, exist_ok=True)

# ===========================================
# DZI GENERATION
# ===========================================
def generate_dzi(svs_path, dzi_base):
    """
    Generate a correct DeepZoom (.dzi + <name>_files/) for one SVS.
    """
    try:
        print(f"\nProcessing: {svs_path}")
        print(f"Checking if file exists: {os.path.exists(svs_path)}")
        
        slide = OpenSlide(svs_path)
        print(f"Slide dimensions: {slide.dimensions}")
        
        dz = DeepZoomGenerator(slide, tile_size=TILE_SIZE, overlap=OVERLAP)
        print(f"DeepZoom levels: {dz.level_count}")

        # --- Final DZI paths ---
        dzi_xml_path = os.path.join(DZI_DIR, f"{dzi_base}.dzi")
        tiles_root = os.path.join(DZI_DIR, f"{dzi_base}_files")

        print(f"DZI XML will be saved to: {dzi_xml_path}")
        print(f"Tiles will be saved to: {tiles_root}")

        os.makedirs(tiles_root, exist_ok=True)

        # --- Write the .dzi metadata file ---
        dzi_xml = f'''<?xml version="1.0" encoding="utf-8"?>
<Image TileSize="{TILE_SIZE}" Overlap="{OVERLAP}" Format="{FORMAT}" xmlns="http://schemas.microsoft.com/deepzoom/2008">
  <Size Width="{slide.dimensions[0]}" Height="{slide.dimensions[1]}" />
</Image>'''

        with open(dzi_xml_path, "w", encoding="utf-8") as f:
            f.write(dzi_xml)
        
        print(f"Created .dzi file: {dzi_xml_path}")

        # --- Generate tiles ---
        total_tiles = 0
        for level in range(dz.level_count):
            level_dir = os.path.join(tiles_root, str(level))
            os.makedirs(level_dir, exist_ok=True)

            cols, rows = dz.level_tiles[level]
            print(f"  Level {level}: {cols}x{rows} tiles")

            for col in range(cols):
                for row in range(rows):
                    tile = dz.get_tile(level, (col, row))
                    tile_path = os.path.join(level_dir, f"{col}_{row}.{FORMAT}")
                    tile.save(tile_path)
                    total_tiles += 1
            
            print(f"Completed level {level}")

        print(f"Generated {total_tiles} total tiles")
        print(f"DeepZoom generation complete for: {dzi_base}")
        
        slide.close()
        return True

    except FileNotFoundError as e:
        print(f"✗ File not found: {svs_path}")
        print(f"  Error: {e}")
        return False
    except Exception as e:
        print(f"✗ Error processing {svs_path}")
        print(f"  Error type: {type(e).__name__}")
        print(f"  Error message: {e}")
        import traceback
        traceback.print_exc()
        return False


# ===========================================
# PROCESS ALL SVS FILES IN THE FOLDER
# ===========================================
if __name__ == "__main__":
    print(f"Base directory: {BASE_DIR}")
    print(f"Scan directory: {SCAN_DIR}")
    print(f"DZI output directory: {DZI_DIR}")
    print(f"\nChecking if scan directory exists: {os.path.exists(SCAN_DIR)}")
    
    if not os.path.exists(SCAN_DIR):
        print(f"\n✗ ERROR: Scan directory does not exist: {SCAN_DIR}")
        print("Please create the directory or update SCAN_DIR path")
        exit(1)
    
    svs_files = [f for f in os.listdir(SCAN_DIR) if f.lower().endswith(".svs")]
    
    if not svs_files:
        print(f"\n✗ No .svs files found in {SCAN_DIR}")
        exit(1)
    
    print(f"\nFound {len(svs_files)} .svs file(s):")
    for f in svs_files:
        print(f"  - {f}")
    
    print("\n" + "="*60)
    print("Starting DZI generation...")
    print("="*60)
    
    success_count = 0
    for file in svs_files:
        svs_path = os.path.join(SCAN_DIR, file)
        dzi_base = file[:-4]  # remove ".svs"
        
        if generate_dzi(svs_path, dzi_base):
            success_count += 1
    
    print("\n" + "="*60)
    print(f"Completed: {success_count}/{len(svs_files)} files processed successfully")
    print("="*60)
    
    # List generated files
    if os.path.exists(DZI_DIR):
        print(f"\nGenerated files in {DZI_DIR}:")
        for item in os.listdir(DZI_DIR):
            item_path = os.path.join(DZI_DIR, item)
            if os.path.isfile(item_path):
                print(f"{item}")
            else:
                print(f"{item}/")