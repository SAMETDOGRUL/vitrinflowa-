from pathlib import Path
from typing import Optional, Tuple
from PIL import Image, ImageOps
from loguru import logger


class MediaProcessor:
    @staticmethod
    def process_image(
        input_path: Path,
        output_path: Path,
        target_size: Tuple[int, int] = (1080, 1080),
        fill_color: Tuple[int, int, int] = (255, 255, 255),
        quality: int = 88
    ) -> bool:
        """
        Processes an image to make it square (1:1) with high quality padding,
        removing EXIF data and optimizing compression for Dolap/Gardrops.
        """
        try:
            with Image.open(input_path) as img:
                # Transpose according to EXIF orientation tag if present
                img = ImageOps.exif_transpose(img)
                
                # Convert RGBA / P to RGB
                if img.mode in ("RGBA", "P"):
                    img = img.convert("RGB")

                # Thumbnail preserving aspect ratio
                img.thumbnail(target_size, Image.Resampling.LANCZOS)

                # Create canvas
                background = Image.new("RGB", target_size, fill_color)

                # Center paste
                offset_x = (target_size[0] - img.width) // 2
                offset_y = (target_size[1] - img.height) // 2
                background.paste(img, (offset_x, offset_y))

                # Save optimized JPEG
                output_path.parent.mkdir(parents=True, exist_ok=True)
                background.save(output_path, "JPEG", quality=quality, optimize=True)

                logger.info(f"Image processed successfully: {output_path.name} ({target_size[0]}x{target_size[1]})")
                return True
        except Exception as e:
            logger.error(f"Error processing image {input_path}: {e}")
            return False

    @staticmethod
    def get_image_info(path: Path) -> dict:
        """Reads width, height, and file size."""
        try:
            with Image.open(path) as img:
                return {
                    "width": img.width,
                    "height": img.height,
                    "format": img.format,
                    "size_bytes": path.stat().st_size
                }
        except Exception as e:
            logger.error(f"Error reading image info {path}: {e}")
            return {}
